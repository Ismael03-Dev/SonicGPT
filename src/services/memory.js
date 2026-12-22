const { db, ensureSchema } = require("../db");
const { callMistralOnce } = require("./mistral");

const MAX_FACTS = 40;

const TRIGGER = /\b(je suis|j['’]suis|j['’]ai \d|j['’]ai un|j['’]ai une|j['’]habite|je vis|je travaille|je m['’]appelle|appelle[- ]moi|mon (nom|prénom|métier|travail|projet|école|pays|âge)|ma (ville|société|boîte|boite)|mes (projets|études)|je préfère|j['’]aime|j['’]adore|je déteste|je n['’]aime pas|retiens|souviens[- ]toi|rappelle[- ]toi|n['’]oublie pas|i am|i'm|my name|i live|i work)\b/i;

const EXTRACT_PROMPT =
    "Tu extrais des faits durables sur l'utilisateur à partir de son dernier message : prénom, métier, ville, pays, projets, outils utilisés, " +
    "centres d'intérêt, préférences de réponse, langue préférée. Réponds UNIQUEMENT en JSON : {\"facts\":[\"...\"]}. " +
    "Chaque fait est une phrase courte à la 3e personne (exemples : \"S'appelle Daniel\", \"Vit à Abidjan\", \"Développe des bots Messenger\"). " +
    "N'enregistre JAMAIS : santé, religion, orientation sexuelle, opinions politiques, argent ou données bancaires, mots de passe, " +
    "numéros d'identité, informations sur d'autres personnes, ni rien de temporaire. S'il n'y a rien de durable, réponds {\"facts\":[]}.";

const subjectOf = (req, callerId) => (req.user ? req.user.userId : callerId ? `fb:${callerId}` : null);
const allowed = req => !(req.user && req.user.viaApiKey);
const normalize = text => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

async function isEnabled(req, subject) {
    if (!req.user) return true;
    const result = await db.execute({ sql: "SELECT memory_enabled FROM users WHERE id = ?", args: [subject] });
    return result.rows[0] ? Number(result.rows[0].memory_enabled) !== 0 : true;
}

async function list(subject) {
    await ensureSchema();
    const result = await db.execute({ sql: "SELECT id, fact FROM memories WHERE subject = ? ORDER BY id ASC", args: [subject] });
    return result.rows.map(r => ({ id: r.id, fact: r.fact }));
}

async function context(req, callerId) {
    try {
        const subject = allowed(req) ? subjectOf(req, callerId) : null;
        if (!subject || !(await isEnabled(req, subject))) return { subject: null, facts: [] };
        return { subject, facts: (await list(subject)).map(f => f.fact) };
    } catch (e) {
        console.error("[memory] contexte :", e.message);
        return { subject: null, facts: [] };
    }
}

async function remember(subject, userText) {
    if (!TRIGGER.test(String(userText || ""))) return;
    const result = await callMistralOnce({
        model: "openai/gpt-oss-20b",
        messages: [{ role: "system", content: EXTRACT_PROMPT }, { role: "user", content: String(userText).slice(0, 1500) }],
        temperature: 0,
        maxTokens: 300,
        reasoningEffort: "low"
    });
    const match = String(result.message?.content || "").match(/\{[\s\S]*\}/);
    if (!match) return;
    let facts;
    try { facts = JSON.parse(match[0]).facts; } catch (e) { return; }
    if (!Array.isArray(facts)) return;

    const seen = new Set((await list(subject)).map(f => normalize(f.fact)));
    for (const fact of facts.slice(0, 5)) {
        const text = String(fact || "").trim().slice(0, 160);
        if (text.length < 4 || seen.has(normalize(text))) continue;
        seen.add(normalize(text));
        await db.execute({ sql: "INSERT INTO memories (subject, fact) VALUES (?, ?)", args: [subject, text] });
    }
    await db.execute({
        sql: "DELETE FROM memories WHERE subject = ? AND id NOT IN (SELECT id FROM memories WHERE subject = ? ORDER BY id DESC LIMIT ?)",
        args: [subject, subject, MAX_FACTS]
    });
}

async function rememberSafe(subject, userText) {
    try {
        await remember(subject, userText);
    } catch (e) {
        console.error("[memory] extraction :", e.message);
    }
}

async function remove(subject, id) {
    const result = await db.execute({ sql: "DELETE FROM memories WHERE id = ? AND subject = ?", args: [id, subject] });
    return result.rowsAffected > 0;
}

async function clear(subject) {
    await ensureSchema();
    await db.execute({ sql: "DELETE FROM memories WHERE subject = ?", args: [subject] });
}

async function setEnabled(userId, enabled) {
    await db.execute({ sql: "UPDATE users SET memory_enabled = ? WHERE id = ?", args: [enabled ? 1 : 0, userId] });
}

module.exports = { subjectOf, isEnabled, list, context, rememberSafe, remove, clear, setEnabled };
