const express = require("express");
const requireJwt = require("../middleware/requireJwt");
const memory = require("../services/memory");
const { db, ensureSchema } = require("../db");

const router = express.Router();
router.use(requireJwt);

const fail = (res, e) => {
    console.error("[memories]", e.message);
    res.status(500).json({ error: { message: "Erreur serveur." } });
};

router.get("/", async (req, res) => {
    try {
        await ensureSchema();
        const enabled = await memory.isEnabled(req, req.user.userId);
        res.json({ enabled, facts: await memory.list(req.user.userId) });
    } catch (e) { fail(res, e); }
});

router.put("/settings", async (req, res) => {
    try {
        await ensureSchema();
        await memory.setEnabled(req.user.userId, Boolean((req.body || {}).enabled));
        res.json({ enabled: Boolean((req.body || {}).enabled) });
    } catch (e) { fail(res, e); }
});

router.delete("/:id", async (req, res) => {
    try {
        await ensureSchema();
        res.json({ removed: await memory.remove(req.user.userId, req.params.id) });
    } catch (e) { fail(res, e); }
});

router.delete("/", async (req, res) => {
    try {
        await memory.clear(req.user.userId);
        res.json({ message: "Mémoire effacée." });
    } catch (e) { fail(res, e); }
});

module.exports = router;
