// GET /api/health  -> revisa que el backend este vivo y configurado.
export default function handler(req, res) {
  res.status(200).json({
    ok: true,
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
    model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2",
    quality: process.env.OPENAI_IMAGE_QUALITY || "high",
  });
}
