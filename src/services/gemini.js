const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";

function prepare(body) {
    return {
        ...body,
        model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
        max_tokens: Math.max(body.max_tokens || 0, 2048),
        messages: body.messages.map(message => !message.tool_calls ? message : {
            ...message,
            tool_calls: message.tool_calls.map(call => call.extra_content ? call : { ...call, extra_content: { google: { thought_signature: "skip_thought_signature_validator" } } })
        })
    };
}

function stripExtras(body) {
    return {
        ...body,
        messages: body.messages.map(message => !message.tool_calls ? message : {
            ...message,
            tool_calls: message.tool_calls.map(({ extra_content, ...call }) => call)
        })
    };
}

async function geminiFallback(body, cause) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw cause;
    console.error("[secours] Groq indisponible, passage à Gemini :", cause.message.slice(0, 150));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
        const response = await fetch(GEMINI_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
            body: JSON.stringify(prepare(body)),
            signal: controller.signal
        });
        if (!response.ok) {
            const text = await response.text().catch(() => "");
            throw new Error(`Gemini API error ${response.status}: ${text.slice(0, 200)}`);
        }
        return response;
    } finally {
        clearTimeout(timer);
    }
}

module.exports = { geminiFallback, stripExtras };
