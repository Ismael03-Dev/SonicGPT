const express = require("express");
const { renderLegal } = require("../web/legalPages");

const router = express.Router();

router.get("/:page", (req, res) => {
    const html = renderLegal(req.params.page);
    if (!html) return res.status(404).json({ error: { message: "Page introuvable." } });
    res.set("Content-Type", "text/html");
    res.send(html);
});

module.exports = router;
