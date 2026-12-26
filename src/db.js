const { createClient } = require("@libsql/client");

if (!process.env.TURSO_DATABASE_URL) {
    console.warn("[db] TURSO_DATABASE_URL manquant.");
}

const db = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN
});

let initPromise = null;

async function migrateAddColumn(table, column, definition) {
    try {
        await db.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    } catch (e) {
        if (!String(e.message || "").toLowerCase().includes("duplicate column")) {
            console.error(`[db] Migration ${table}.${column} échouée :`, e.message);
        }
    }
}

function ensureSchema() {
    if (!initPromise) {
        initPromise = db
            .batch(
                [
                    `CREATE TABLE IF NOT EXISTS users (
                        id TEXT PRIMARY KEY,
                        email TEXT UNIQUE NOT NULL,
                        name TEXT,
                        avatar_url TEXT,
                        created_at TEXT NOT NULL DEFAULT (datetime('now'))
                    )`,
                    `CREATE TABLE IF NOT EXISTS conversations (
                        id TEXT PRIMARY KEY,
                        title TEXT NOT NULL DEFAULT 'Nouvelle conversation',
                        model TEXT NOT NULL DEFAULT 'sonicgpt-1',
                        owner_id TEXT,
                        created_at TEXT NOT NULL DEFAULT (datetime('now')),
                        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
                    )`,
                    `CREATE INDEX IF NOT EXISTS idx_conversations_owner ON conversations(owner_id)`,
                    `CREATE TABLE IF NOT EXISTS messages (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
                        role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
                        content TEXT NOT NULL,
                        created_at TEXT NOT NULL DEFAULT (datetime('now'))
                    )`,
                    `CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id)`,
                    `CREATE TABLE IF NOT EXISTS rate_limits (
                        ip TEXT PRIMARY KEY,
                        count INTEGER NOT NULL DEFAULT 0,
                        window_start TEXT NOT NULL
                    )`,
                    `CREATE TABLE IF NOT EXISTS api_keys (
                        id TEXT PRIMARY KEY,
                        user_id TEXT NOT NULL,
                        name TEXT NOT NULL,
                        key_hash TEXT UNIQUE NOT NULL,
                        hint TEXT NOT NULL,
                        created_at TEXT NOT NULL DEFAULT (datetime('now')),
                        last_used_at TEXT
                    )`,
                    `CREATE INDEX IF NOT EXISTS idx_api_keys_user ON api_keys(user_id)`,
                    `CREATE TABLE IF NOT EXISTS usage_daily (
                        user_id TEXT NOT NULL,
                        day TEXT NOT NULL,
                        count INTEGER NOT NULL DEFAULT 0,
                        PRIMARY KEY (user_id, day)
                    )`,
                    `CREATE TABLE IF NOT EXISTS memories (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        subject TEXT NOT NULL,
                        fact TEXT NOT NULL,
                        created_at TEXT NOT NULL DEFAULT (datetime('now'))
                    )`,
                    `CREATE INDEX IF NOT EXISTS idx_memories_subject ON memories(subject)`
                ],
                "write"
            )
            .then(() => migrateAddColumn("messages", "extra", "TEXT"))
            .then(() => migrateAddColumn("conversations", "last_image_base64", "TEXT"))
            .then(() => migrateAddColumn("conversations", "last_image_mime", "TEXT"))
            .then(() => migrateAddColumn("conversations", "last_image_url", "TEXT"))
            .then(() => migrateAddColumn("users", "plan", "TEXT NOT NULL DEFAULT 'free'"))
            .then(() => migrateAddColumn("users", "memory_enabled", "INTEGER NOT NULL DEFAULT 1"))
            .catch(e => {
                initPromise = null;
                throw e;
            });
    }
    return initPromise;
}

module.exports = { db, ensureSchema };