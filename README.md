# ads-backend

Backend seguro (proxy) para generar imagenes de anuncios con OpenAI — y agregar
mas APIs despues — **sin exponer nunca tus API keys**.

Tu app (chileno-ads-agent, baraticimo, iafacil, etc.) llama a **este** backend.
Este backend guarda las keys en el servidor y habla con OpenAI. La key jamas
llega al navegador ni al celular.

```
Tu app  ──POST /api/image──►  ads-backend (Vercel)  ──►  OpenAI
                                   ▲
                          aqui viven las keys
```

---

## Que hace

- `POST /api/image` — genera imagenes. Body JSON: `{ prompt, size?, n?, provider? }`
- `GET  /api/health` — revisa que este vivo y configurado.
- Pagina de prueba en la raiz (`/`) para probar sin escribir codigo.

---

## Paso 1 — Subirlo a Vercel

1. Sube esta carpeta a un repo de GitHub (o usa la CLI de Vercel).
2. En [vercel.com](https://vercel.com) → **Add New → Project** → elige el repo.
3. Vercel detecta las funciones en `/api/` solo. Dale **Deploy**.

## Paso 2 — Poner tus keys (lo importante)

En Vercel: **Project → Settings → Environment Variables**. Agrega:

| Nombre | Valor | Obligatorio |
|---|---|---|
| `OPENAI_API_KEY` | tu key de OpenAI (`sk-...`) | ✅ Si |
| `OPENAI_IMAGE_MODEL` | `gpt-image-2` | opcional (ya es el default) |
| `OPENAI_IMAGE_QUALITY` | `high` | opcional (ya es el default) |
| `ALLOWED_ORIGINS` | `https://tusitio.com,https://www.tusitio.com` | recomendado |
| `PROXY_SECRET` | un texto secreto cualquiera | opcional |

Despues de agregarlas, **vuelve a hacer Deploy** (Deployments → ... → Redeploy)
para que tomen efecto.

> **Modelo y calidad:** usamos **GPT Image 2** siempre en calidad **high**. Ya
> vienen como default en el codigo, asi que no necesitas configurar nada — solo
> si algun dia quieres bajar la calidad para pruebas, cambias `OPENAI_IMAGE_QUALITY`.

## Paso 3 — Probar

Abre `https://tu-backend.vercel.app/` — sale la pagina de prueba. Escribe una
descripcion y presiona **Generar**. Si ves la imagen, funciona. 🎉

---

## Como lo llamo desde mis apps

Desde cualquier app (incluido chileno-ads-agent, que es HTML puro):

```js
const r = await fetch("https://tu-backend.vercel.app/api/image", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ prompt: "zapatilla blanca fondo azul, estilo anuncio" })
});
const data = await r.json();
document.querySelector("img").src = data.images[0]; // imagen lista para usar
```

Si configuraste `PROXY_SECRET`, agrega el header `"x-proxy-secret": "tu-secreto"`.

---

## Seguridad — como quedan protegidas las keys

- **La key nunca sale del servidor.** El navegador solo ve tu backend, jamas la key.
- **`ALLOWED_ORIGINS`** limita que dominios pueden llamarlo desde un navegador.
- **`PROXY_SECRET`** (opcional) exige un secreto — util para llamadas
  servidor-a-servidor (ej: desde iafacil), donde el secreto no queda expuesto.
- Nunca subas `.env.local` a GitHub (ya esta en `.gitignore`).

---

## Como agregar OTRA API en el futuro

Todo esta preparado para esto. Para sumar, por ejemplo, Stability o fal.ai:

1. Crea `lib/providers/miapi.js` con:
   ```js
   export async function generateImage({ prompt, size, n }) {
     const key = process.env.MIAPI_KEY; // se lee del servidor
     // ...llama a la API...
     return { provider: "miapi", model: "...", images: ["data:image/png;base64,..."] };
   }
   ```
2. Registralo en `lib/providers/index.js` (hay instrucciones dentro del archivo).
3. Agrega su key en Vercel como variable de entorno (ej: `MIAPI_KEY`).
4. Llama con `{ "prompt": "...", "provider": "miapi" }`.

Las keys nuevas quedan igual de protegidas: solo en el servidor.

---

## Probar en tu computador (opcional)

```bash
npm i -g vercel     # una sola vez
cp .env.example .env.local   # y pon tu OPENAI_API_KEY dentro
vercel dev          # abre http://localhost:3000
```
