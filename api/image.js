import { applyCors } from "../lib/cors.js";
import { checkSecret } from "../lib/auth.js";
import { getProvider } from "../lib/providers/index.js";
import { HttpError } from "../lib/httpError.js";

// POST /api/image
// Body JSON: { prompt, size?, n?, provider? }
// Respuesta:  { provider, model, images: [ "data:image/png;base64,...." ] }
export default async function handler(req, res) {
  applyCors(req, res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Usa POST." });
  }

  try {
    checkSecret(req);

    const { prompt, size, n, provider } = req.body || {};
    if (!prompt || typeof prompt !== "string") {
      throw new HttpError(400, "Falta 'prompt' (el texto que describe la imagen).");
    }

    const p = getProvider(provider);
    const result = await p.generateImage({ prompt, size, n });

    return res.status(200).json(result);
  } catch (err) {
    const status = err.status || 500;
    return res.status(status).json({ error: err.message || "Error interno." });
  }
}
