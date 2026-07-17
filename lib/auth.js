import { HttpError } from "./httpError.js";

// Si hay un PROXY_SECRET configurado, se exige el header x-proxy-secret.
// Si no hay secreto configurado, no se exige nada (util para el sitio publico
// protegido solo por CORS).
export function checkSecret(req) {
  const required = process.env.PROXY_SECRET;
  if (!required) return;

  const provided = req.headers["x-proxy-secret"];
  if (provided !== required) {
    throw new HttpError(401, "No autorizado (secreto invalido o ausente).");
  }
}
