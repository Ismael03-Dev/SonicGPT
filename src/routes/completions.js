const express = require("express");
const crypto = require("crypto");
const { db, ensureSchema } = require("../db");
const { MODELS, DEFAULT_MODEL, buildSystemPrompt, resolveModel } = require("../config/models");
const { consume, reject } = require("../services/quota");
const { runToolLoop } = require("../services/agent");
const { TOOLS } = require("../config/tools");
const { simulateStream } = require("../utils/streamText");

const router = express.Router();

router.get("/models", (req, res) => {
    res.json({
        object: "list",
        data: Object.entries(MODELS).map(([id, m]) => ({
            id,
            object: "model",
            owned_by: "sonicgpt",
            description: m.description,
            label: m.label
        }))
    });
});

router.post("/chat/completions", async (req, res) => {
    try {
        const {
            model = DEFAULT_MODEL,
            messages,
            stream = false,
            temperature: tempIn,
            max_tokens: maxIn,
            conversation_id,
            webAccess = true,
            callerId
        } = req.body || {};

        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                error: { message: "Le champ 'messages' (array non vide) est requis.", type: "invalid_request_error" }
            });
        }

        const quota = await consume(req, callerId);
        if (!quota.allowed) return reject(res, quota);

        const modelConfig = resolveModel(model);
        const temperature = tempIn ?? modelConfig.temperature;
        const max_tokens = maxIn ?? modelConfig.maxTokens;
        const reasoningEffort = modelConfig.reasoning || "medium";
        const caller = req.user ? req.user.userId : callerId;
        const fullMessages = [{ role: "system", content: buildSystemPrompt(caller, null, "api", modelConfig) }, ...messages];
        const completionId = `chatcmpl-${crypto.randomUUID()}`;
        const created = Math.floor(Date.now() / 1000);

        const persist = async (assistantContent) => {
            if (!conversation_id) return;
            try {
                await ensureSchema();
                const owned = await db.execute({ sql: "SELECT owner_id FROM conversations WHERE id = ?", args: [conversation_id] });
                if (!owned.rows[0] || (req.user && owned.rows[0].owner_id !== req.user.userId)) return;
                const lastUserMsg = [...messages].reverse().find(m => m.role === "user");
                if (lastUserMsg) {
                    await db.execute({
                        sql: "INSERT INTO messages (conversation_id, role, content) VALUES (?, 'user', ?)",
                        args: [conversation_id, lastUserMsg.content]
                    });
                }
                await db.execute({
                    sql: "INSERT INTO messages (conversation_id, role, content) VALUES (?, 'assistant', ?)",
                    args: [conversation_id, assistantContent]
                });
                await db.execute({
                    sql: "UPDATE conversations SET updated_at = datetime('now') WHERE id = ?",
                    args: [conversation_id]
                });
            } catch (e) {
                console.error("[persist] échec silencieux:", e.message);
            }
        };

        if (stream) {
            res.setHeader("Content-Type", "text/event-stream");
            res.setHeader("Cache-Control", "no-cache");
            res.setHeader("Connection", "keep-alive");
            res.flushHeaders();

            const sendChunk = (delta, finishReason = null) => {
                const chunk = {
                    id: completionId,
                    object: "chat.completion.chunk",
                    created,
                    model,
                    choices: [{ index: 0, delta: delta, finish_reason: finishReason }]
                };
                res.write(`data: ${JSON.stringify(chunk)}\n\n`);
            };

            try {
                sendChunk({ role: "assistant" });
                const { content, finishReason } = await runToolLoop({
                    models: [modelConfig.mistralModel],
                    messages: fullMessages,
                    tools: webAccess ? TOOLS : undefined,
                    temperature,
                    maxTokens: max_tokens,
                    reasoningEffort
                });

                await simulateStream(content, (chunk) => sendChunk({ content: chunk }));

                sendChunk({}, finishReason);
                res.write("data: [DONE]\n\n");
                res.end();
                await persist(content);
            } catch (e) {
                console.error(e);
                res.write(`data: ${JSON.stringify({ error: { message: "Erreur du modèle." } })}\n\n`);
                res.end();
            }
            return;
        }

        const mediaResults = [];
        const { content, finishReason, usage } = await runToolLoop({
            models: [modelConfig.mistralModel],
            messages: fullMessages,
            tools: webAccess ? TOOLS : undefined,
            temperature,
            maxTokens: max_tokens,
            reasoningEffort,
            onToolResult: ({ name, result }) => {
                if ((name === "generate_image" || name === "generate_voice") && result && result.url) {
                    mediaResults.push({ tool: name, mediaType: result.type, url: result.url });
                }
            }
        });

        await persist(content);

        res.json({
            id: completionId,
            object: "chat.completion",
            created,
            model,
            choices: [
                {
                    index: 0,
                    message: { role: "assistant", content },
                    finish_reason: finishReason
                }
            ],
            media: mediaResults,
            usage: usage
                ? {
                      prompt_tokens: usage.prompt_tokens,
                      completion_tokens: usage.completion_tokens,
                      total_tokens: usage.total_tokens
                  }
                : undefined
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: { message: "Erreur serveur.", type: "server_error" } });
    }
});

module.exports = router;
