const express = require("express");
const requireJwt = require("../middleware/requireJwt");
const { usageOf } = require("../services/quota");

const router = express.Router();

router.get("/", requireJwt, async (req, res) => {
    try {
        res.json(await usageOf(req.user.userId));
    } catch (e) {
        console.error("[usage]", e.message);
        res.status(500).json({ error: { message: "Erreur serveur." } });
    }
});

module.exports = router;
