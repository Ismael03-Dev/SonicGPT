const express = require("express");
const requireJwt = require("../middleware/requireJwt");
const { db, ensureSchema } = require("../db");

const router = express.Router();
router.use(requireJwt);

router.get("/export", async (req, res) => {
    try {
        await ensureSchema();
        const uid = req.user.userId;
        const user = (await db.execute({ sql: "SELECT id, email, name, created_at FROM users WHERE id = ?", args: [uid] })).rows[0] || null;
        const conversations = (await db.execute({ sql: "SELECT id, title, model, created_at, updated_at FROM conversations WHERE owner_id = ? ORDER BY created_at", args: [uid] })).rows;
        const messages = (await db.execute({
            sql: "SELECT m.conversation_id, m.role, m.content, m.created_at FROM messages m JOIN conversations c ON c.id = m.conversation_id WHERE c.owner_id = ? ORDER BY m.id",
            args: [uid]
        })).rows;
        const memories = (await db.execute({ sql: "SELECT fact, created_at FROM memories WHERE subject = ? ORDER BY id", args: [uid] })).rows;
        const byConversation = {};
        messages.forEach(m => (byConversation[m.conversation_id] = byConversation[m.conversation_id] || []).push({ role: m.role, content: m.content, createdAt: m.created_at }));
        res.setHeader("Content-Disposition", "attachment; filename=sonicgpt-donnees.json");
        res.json({
            exportedAt: new Date().toISOString(),
            user,
            memories,
            conversations: conversations.map(c => ({ ...c, messages: byConversation[c.id] || [] }))
        });
    } catch (e) {
        console.error("[account] export :", e.message);
        res.status(500).json({ error: { message: "Erreur serveur." } });
    }
});

router.delete("/", async (req, res) => {
    if (!(req.body && req.body.confirm === true)) {
        return res.status(400).json({ error: { message: "Confirmation requise." } });
    }
    try {
        await ensureSchema();
        const uid = req.user.userId;
        await db.batch([
            { sql: "DELETE FROM messages WHERE conversation_id IN (SELECT id FROM conversations WHERE owner_id = ?)", args: [uid] },
            { sql: "DELETE FROM conversations WHERE owner_id = ?", args: [uid] },
            { sql: "DELETE FROM memories WHERE subject = ?", args: [uid] },
            { sql: "DELETE FROM api_keys WHERE user_id = ?", args: [uid] },
            { sql: "DELETE FROM usage_daily WHERE user_id = ?", args: [uid] },
            { sql: "DELETE FROM users WHERE id = ?", args: [uid] }
        ], "write");
        res.json({ message: "Compte supprimé." });
    } catch (e) {
        console.error("[account] suppression :", e.message);
        res.status(500).json({ error: { message: "Erreur serveur." } });
    }
});

module.exports = router;
