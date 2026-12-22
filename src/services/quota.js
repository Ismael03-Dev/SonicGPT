const { db, ensureSchema } = require("../db");
const { CREATOR_INFO } = require("../config/models");

const LIMITS = {
    free: Number(process.env.DAILY_LIMIT_FREE) || 50,
    pro: Number(process.env.DAILY_LIMIT_PRO) || 1000
};
const BOT_LIMIT = Number(process.env.DAILY_LIMIT_BOT) || 100;

const today = () => new Date().toISOString().slice(0, 10);
const limitFor = plan => LIMITS[plan] || LIMITS.free;

async function planOf(userId) {
    const result = await db.execute({ sql: "SELECT plan FROM users WHERE id = ?", args: [userId] });
    return result.rows[0]?.plan || "free";
}

async function consume(req, callerId) {
    try {
        await ensureSchema();
        let subject;
        let limit;
        if (req.user) {
            subject = req.user.userId;
            limit = limitFor(await planOf(subject));
        } else if (callerId && !CREATOR_INFO.creatorIds.includes(String(callerId))) {
            subject = `fb:${callerId}`;
            limit = BOT_LIMIT;
        } else {
            return { allowed: true };
        }
        const result = await db.execute({
            sql: "INSERT INTO usage_daily (user_id, day, count) VALUES (?, ?, 1) ON CONFLICT(user_id, day) DO UPDATE SET count = count + 1 RETURNING count",
            args: [subject, today()]
        });
        const used = Number(result.rows[0]?.count || 1);
        return { allowed: used <= limit, used, limit, remaining: Math.max(0, limit - used) };
    } catch (e) {
        console.error("[quota]", e.message);
        return { allowed: true };
    }
}

function reject(res, quota) {
    res.set("X-RateLimit-Limit-Day", String(quota.limit));
    res.set("X-RateLimit-Remaining-Day", "0");
    return res.status(429).json({
        error: {
            message: `Tu as atteint ta limite de ${quota.limit} messages pour aujourd'hui. Elle se réinitialise à minuit (UTC).`,
            type: "rate_limit_error",
            code: "daily_limit"
        }
    });
}

async function usageOf(userId) {
    await ensureSchema();
    const plan = await planOf(userId);
    const result = await db.execute({ sql: "SELECT count FROM usage_daily WHERE user_id = ? AND day = ?", args: [userId, today()] });
    return { plan, used: Number(result.rows[0]?.count || 0), limit: limitFor(plan) };
}

module.exports = { consume, reject, usageOf };
