import { HttpError } from "../httpError.js";

const OPENAI_URL = "https://api.openai.com/v1/images/generations";

// Genera imagen(es) usando la API de OpenAI.
// La key se lee del entorno del servidor: nunca sale de aqui.
export async function generateImage({ prompt, size, n }) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new HttpError(500, "Falta OPENAI_API_KEY en el servidor.");
  }

  const model = process.env.OPENAI_IMAGE_MODEL || "gpt-image-2";
  // Calidad: low | medium | high. Nosotros usamos SIEMPRE high.
  const quality = process.env.OPENAI_IMAGE_QUALITY || "high";

  const resp = await fetch(OPENAI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      prompt,
      quality,
      size: size || "1024x1024",
      n: Math.min(Number(n) || 1, 4), // tope de seguridad
    }),
  });

  const data = await resp.json().catch(() => ({}));

  if (!resp.ok) {
    const msg = data?.error?.message || "Error llamando a OpenAI.";
    throw new HttpError(resp.status, msg);
  }

  // gpt-image-1 devuelve la imagen en base64 (b64_json).
  const images = (data.data || []).map((item) =>
    item.b64_json ? `data:image/png;base64,${item.b64_json}` : item.url
  );

  return { provider: "openai", model, quality, images };
}
