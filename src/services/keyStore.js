const crypto = require("crypto");
const { db, ensureSchema } = require("../db");

const PREFIX = "hg-sonic-";
const MAX_KEYS = 5;
const WINDOW_MS = 60 * 1000;
const LIMIT = Number(process.env.API_KEY_RPM) || 60;

const hash = key => crypto.createHash("sha256").update(key).digest("hex");

async function createKey(userId, name) {
    await ensureSchema();
    const count = await db.execute({ sql: "SELECT COUNT(*) AS total FROM api_keys WHERE user_id = ?", args: [userId] });
    if (Number(count.rows[0]?.total || 0) >= MAX_KEYS) {
        const error = new Error("LIMIT");
        error.code = "LIMIT";
        throw error;
    }
    const key = PREFIX + crypto.randomBytes(32).toString("base64url");
    const id = crypto.randomUUID();
    const hint = `${key.slice(0, PREFIX.length + 4)}…${key.slice(-4)}`;
    await db.execute({
        sql: "INSERT INTO api_keys (id, user_id, name, key_hash, hint) VALUES (?, ?, ?, ?, ?)",
        args: [id, userId, name, hash(key), hint]
    });
    return { id, name, hint, key };
}

async function listKeys(userId) {
    await ensureSchema();
    const result = await db.execute({
        sql: "SELECT id, name, hint, created_at, last_used_at FROM api_keys WHERE user_id = ? ORDER BY created_at DESC",
        args: [userId]
    });
    return result.rows.map(r => ({ id: r.id, name: r.name, hint: r.hint, createdAt: r.created_at, lastUsedAt: r.last_used_at }));
}

async function deleteKey(userId, id) {
    await ensureSchema();
    const result = await db.execute({ sql: "DELETE FROM api_keys WHERE id = ? AND user_id = ?", args: [id, userId] });
    return result.rowsAffected > 0;
}

async function findKey(key) {
    await ensureSchema();
    const result = await db.execute({ sql: "SELECT id, user_id FROM api_keys WHERE key_hash = ?", args: [hash(key)] });
    return result.rows[0] || null;
}

function touchKey(id) {
    db.execute({ sql: "UPDATE api_keys SET last_used_at = datetime('now') WHERE id = ?", args: [id] }).catch(() => {});
}

async function retryAfter(id) {
    const bucket = `key:${id}`;
    const now = Date.now();
    const result = await db.execute({ sql: "SELECT count, window_start FROM rate_limits WHERE ip = ?", args: [bucket] });
    const row = result.rows[0];
    if (!row) {
        await db.execute({ sql: "INSERT INTO rate_limits (ip, count, window_start) VALUES (?, 1, ?)", args: [bucket, new Date(now).toISOString()] });
        return 0;
    }
    const start = new Date(row.window_start).getTime();
    if (now - start > WINDOW_MS) {
        await db.execute({ sql: "UPDATE rate_limits SET count = 1, window_start = ? WHERE ip = ?", args: [new Date(now).toISOString(), bucket] });
        return 0;
    }
    if (Number(row.count) >= LIMIT) return Math.max(1, Math.ceil((WINDOW_MS - (now - start)) / 1000));
    await db.execute({ sql: "UPDATE rate_limits SET count = count + 1 WHERE ip = ?", args: [bucket] });
    return 0;
}

module.exports = { PREFIX, createKey, listKeys, deleteKey, findKey, touchKey, retryAfter };
