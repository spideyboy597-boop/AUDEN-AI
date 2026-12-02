// AUDEN AI — Vercel Serverless Function: /api/tts
// Required Vercel environment variable: ELEVENLABS_API_KEY
// Optional: ELEVENLABS_VOICE_ID

const DEFAULT_VOICE_ID = "c6SfcYrb2t09NHXiT80T";

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST for this endpoint." });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "ELEVENLABS_API_KEY is not configured in Vercel environment variables."
    });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const text = typeof body.text === "string" ? body.text.trim() : "";

  if (!text || text.length > 5000) {
    return res.status(400).json({ error: "Text must be between 1 and 5000 characters." });
  }

  const voiceId = process.env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE_ID;

  try {
    const upstream = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          "Accept": "audio/mpeg"
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.2,
            use_speaker_boost: true
          }
        })
      }
    );

    if (!upstream.ok) {
      const detail = await upstream.text();
      return res.status(upstream.status).json({
        error: `ElevenLabs error (${upstream.status}): ${detail.slice(0, 500)}`
      });
    }

    const audioBuffer = Buffer.from(await upstream.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", String(audioBuffer.length));
    return res.status(200).send(audioBuffer);
  } catch (error) {
    return res.status(502).json({
      error: "Could not reach ElevenLabs: " + (error.message || "Unknown network error.")
    });
  }
};
