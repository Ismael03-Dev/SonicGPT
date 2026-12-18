const jwt = require("jsonwebtoken");

const ALLOWED = [
    { method: "POST", pattern: /^\/conversations\/[^/]+\/messages$/ },
    { method: "POST", pattern: /^\/audio\/transcriptions$/ }
];

module.exports = function publicGuard(req, res, next) {
    const allowed = ALLOWED.some(rule => rule.method === req.method && rule.pattern.test(req.path));
    if (!allowed) {
        return res.status(404).json({ error: { message: "Route introuvable." } });
    }

    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (e) {
        res.status(401).json({ error: { message: "Connexion requise." } });
    }
};
