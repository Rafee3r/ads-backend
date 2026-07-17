import { HttpError } from "../httpError.js";
import * as openai from "./openai.js";

// ============================================================
//  REGISTRO DE PROVEEDORES
//  Para agregar una nueva API en el futuro:
//   1. Crea  lib/providers/miapi.js  con  export async function generateImage(...)
//   2. Importalo arriba:  import * as miapi from "./miapi.js";
//   3. Agregalo aqui:     miapi,
//   4. Agrega su key como variable de entorno (ej: MIAPI_KEY).
//  Nada mas cambia. Las keys siguen solo en el servidor.
// ============================================================
const providers = {
  openai,
  // stability,   <- ejemplo futuro
  // fal,         <- ejemplo futuro
};

export function getProvider(name) {
  const provider = providers[name || "openai"];
  if (!provider) {
    throw new HttpError(400, `Proveedor desconocido: "${name}".`);
  }
  return provider;
}
