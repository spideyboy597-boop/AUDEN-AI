// AUDEN AI — Vercel Serverless Function: /api/chat
// Required Vercel environment variable: OPENROUTER_API_KEY
// Optional: OPENROUTER_MODEL, APP_URL

const DEFAULT_MODEL = "openrouter/free";

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST for this endpoint." });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "OPENROUTER_API_KEY is not configured in Vercel environment variables."
    });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const messages = Array.isArray(body.messages) ? body.messages : [];

  if (!messages.length || messages.length > 40) {
    return res.status(400).json({ error: "Send between 1 and 40 conversation messages." });
  }

  const safeMessages = messages
    .filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string")
    .map(m => ({ role: m.role, content: m.content.slice(0, 12000) }));

  if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") {
    return res.status(400).json({ error: "The last message must be a user message." });
  }

  const model = process.env.OPENROUTER_MODEL || body.model || DEFAULT_MODEL;

  try {
    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.APP_URL || "https://vercel.com",
        "X-Title": "AUDEN AI"
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: "You are AUDEN AI, a capable, direct, practical assistant. Reply in the language the user uses (Hindi, English, or Hinglish). Be clear, accurate, and useful. If uncertain, say so. Do not claim tools or actions you did not perform."
          },
          ...safeMessages
        ],
        temperature: 0.7
      })
    });

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: result.error?.message || `OpenRouter returned ${upstream.status}.`
      });
    }

    const reply = result.choices?.[0]?.message?.content;
    if (!reply) {
      return res.status(502).json({ error: "OpenRouter returned no message content." });
    }

    return res.status(200).json({ reply, model: result.model || model });
  } catch (error) {
    return res.status(502).json({
      error: "Could not reach OpenRouter: " + (error.message || "Unknown network error.")
    });
  }
};
