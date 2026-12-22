const express = require("express");
const jwt = require("jsonwebtoken");
const { createKey, listKeys, deleteKey } = require("../services/keyStore");

const router = express.Router();

router.use((req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (e) {
        res.status(401).json({ error: { message: "Connexion requise." } });
    }
});

router.get("/", async (req, res) => {
    try {
        res.json({ keys: await listKeys(req.user.userId) });
    } catch (e) {
        console.error("[keys]", e.message);
        res.status(500).json({ error: { message: "Erreur serveur." } });
    }
});

router.post("/", async (req, res) => {
    const name = String((req.body || {}).name || "").trim().slice(0, 40);
    if (!name) return res.status(400).json({ error: { message: "Donne un nom à ta clé." } });
    try {
        res.status(201).json(await createKey(req.user.userId, name));
    } catch (e) {
        if (e.code === "LIMIT") return res.status(400).json({ error: { message: "Tu as atteint la limite de 5 clés. Supprime-en une d'abord." } });
        console.error("[keys]", e.message);
        res.status(500).json({ error: { message: "Erreur serveur." } });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const removed = await deleteKey(req.user.userId, req.params.id);
        if (!removed) return res.status(404).json({ error: { message: "Clé introuvable." } });
        res.json({ message: "Clé supprimée." });
    } catch (e) {
        console.error("[keys]", e.message);
        res.status(500).json({ error: { message: "Erreur serveur." } });
    }
});

module.exports = router;
