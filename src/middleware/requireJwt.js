const jwt = require("jsonwebtoken");

module.exports = function requireJwt(req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (e) {
        res.status(401).json({ error: { message: "Connexion requise." } });
    }
};
