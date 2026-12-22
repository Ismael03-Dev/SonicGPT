const jwt = require("jsonwebtoken");
const { PREFIX, findKey, touchKey, retryAfter } = require("../services/keyStore");

module.exports = async function auth(req, res, next) {
    const authHeader = req.headers.authorization || req.headers["x-api-key"];

    if (!authHeader) {
        return res.status(401).json({ error: { message: "Authentification requise." } });
    }

    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;

    if (token.startsWith(PREFIX)) {
        try {
            const key = await findKey(token);
            if (!key) return res.status(401).json({ error: { message: "Clé API invalide ou supprimée." } });
            const wait = await retryAfter(key.id);
            if (wait) {
                res.set("Retry-After", String(wait));
                return res.status(429).json({ error: { message: "Trop de requêtes avec cette clé. Réessaie dans un instant.", type: "rate_limit_error" } });
            }
            touchKey(key.id);
            req.user = { userId: key.user_id, apiKeyId: key.id, viaApiKey: true };
            return next();
        } catch (e) {
            console.error("[auth] clé API :", e.message);
            return res.status(500).json({ error: { message: "Erreur serveur." } });
        }
    }

    if (token.startsWith("ey")) {
        try {
            req.user = jwt.verify(token, process.env.JWT_SECRET);
            return next();
        } catch (e) {
            return res.status(401).json({ error: { message: "Token JWT invalide ou expiré." } });
        }
    }

    const apiKey = process.env.SONICGPT_API_KEY;
    if (!apiKey || token !== apiKey) {
        return res.status(401).json({ error: { message: "Clé API invalide." } });
    }

    next();
};
