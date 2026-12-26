const { db, ensureSchema } = require("../db");
const { CREATOR_INFO } = require("../config/models");

const HOUR = 3600000;
const WINDOWS = { session: 5 * HOUR, week: 7 * 24 * HOUR };
const env = (name, fallback) => Number(process.env[name]) || fallback;
const LIMITS = {
    free: { session: env("LIMIT_SESSION_FREE", 30), week: env("LIMIT_WEEK_FREE", 200) },
    pro: { session: env("LIMIT_SESSION_PRO", 300), week: env("LIMIT_WEEK_PRO", 3000) },
    bot: { session: env("LIMIT_SESSION_BOT", 40), week: env("LIMIT_WEEK_BOT", 250) }
};

let ready = null;
function prepare() {
    if (!ready) {
        ready = ensureSchema()
            .then(() => db.execute("CREATE TABLE IF NOT EXISTS usage_windows (subject TEXT NOT NULL, kind TEXT NOT NULL, start INTEGER NOT NULL, units INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (subject, kind))"))
            .catch(e => { ready = null; throw e; });
    }
    return ready;
}

async function planOf(userId) {
    const result = await db.execute({ sql: "SELECT plan FROM users WHERE id = ?", args: [userId] });
    return result.rows[0]?.plan === "pro" ? "pro" : "free";
}

function costOf(content) {
    const text = String(content || "");
    if (/\b(dessine|image|photo|logo|affiche|illustration)\b/i.test(text)) return 5;
    if (/```|\b(code|script)\b|module\.exports/i.test(text)) return 3;
    return 1;
}

async function read(subject, plan) {
    const result = await db.execute({ sql: "SELECT kind, start, units FROM usage_windows WHERE subject = ?", args: [subject] });
    const now = Date.now();
    const state = {};
    for (const [kind, length] of Object.entries(WINDOWS)) {
        const row = result.rows.find(r => r.kind === kind);
        const active = row && Number(row.start) + length > now;
        const used = active ? Number(row.units) : 0;
        const limit = LIMITS[plan][kind];
        state[kind] = { used, limit, percent: Math.min(100, Math.round(used / limit * 100)), resetAt: active ? Number(row.start) + length : null };
    }
    return state;
}

async function charge(subject, kind, cost) {
    const now = Date.now();
    const length = WINDOWS[kind];
    const fresh = kind === "week" ? "start + ((?3 - start) / ?5) * ?5" : "?3";
    await db.execute({
        sql: `INSERT INTO usage_windows (subject, kind, start, units) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(subject, kind) DO UPDATE SET units = CASE WHEN start + ?5 <= ?3 THEN ?4 ELSE units + ?4 END, start = CASE WHEN start + ?5 <= ?3 THEN ${fresh} ELSE start END`,
        args: [subject, kind, now, cost, length]
    });
}

async function consume(req, callerId) {
    try {
        await prepare();
        let subject;
        let plan;
        if (req.user) {
            subject = req.user.userId;
            plan = await planOf(subject);
        } else if (callerId && !CREATOR_INFO.creatorIds.includes(String(callerId))) {
            subject = `fb:${callerId}`;
            plan = "bot";
        } else {
            return { allowed: true };
        }
        const state = await read(subject, plan);
        const blocked = ["week", "session"].find(kind => state[kind].used >= state[kind].limit);
        if (blocked) return { allowed: false, kind: blocked, ...state[blocked] };
        const cost = costOf(req.body?.content || req.body?.messages?.at(-1)?.content);
        await Promise.all(Object.keys(WINDOWS).map(kind => charge(subject, kind, cost)));
        return { allowed: true };
    } catch (e) {
        console.error("[quota]", e.message);
        return { allowed: true };
    }
}

function reject(res, quota) {
    const minutes = Math.max(1, Math.ceil((quota.resetAt - Date.now()) / 60000));
    const days = Math.floor(minutes / 1440);
    const delay = days ? `${days} j ${Math.floor(minutes % 1440 / 60)} h` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
    res.set("Retry-After", String(minutes * 60));
    return res.status(429).json({
        error: {
            message: `Tu as atteint ta limite ${quota.kind === "week" ? "de la semaine" : "de la session"}. Elle se réinitialise dans ${delay}.`,
            type: "rate_limit_error",
            code: "daily_limit"
        }
    });
}

async function usageOf(userId) {
    await prepare();
    const plan = await planOf(userId);
    return { plan, ...(await read(userId, plan)) };
}

module.exports = { consume, reject, usageOf };
