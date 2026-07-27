// Generador de imágenes con Gemini 2.5 Flash Image ("Nano Banana").
//
// Uso (desde la raíz del proyecto):
//   node --env-file=tools/.env tools/generar-imagenes.mjs -p "tu prompt" -o assets/hero.png
//
// La clave NUNCA va aquí: se lee de la variable de entorno GEMINI_API_KEY,
// que se carga desde tools/.env (archivo ignorado por git).

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, extname } from "node:path";

const API_KEY = process.env.GEMINI_API_KEY;
// Modelo "Nano Banana". Si tu cuenta no tiene el GA, prueba con el preview:
//   gemini-2.5-flash-image-preview
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash-image";

// --- Parseo simple de argumentos ---
function getArg(...names) {
  for (const name of names) {
    const i = process.argv.indexOf(name);
    if (i !== -1 && process.argv[i + 1]) return process.argv[i + 1];
  }
  return null;
}

const prompt = getArg("-p", "--prompt");
const out = getArg("-o", "--out") || "assets/generada.png";

const ext = { "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp" };

async function main() {
  if (!API_KEY) {
    console.error("✗ Falta la clave. Crea tools/.env con: GEMINI_API_KEY=tu_clave");
    return 1;
  }
  if (!prompt) {
    console.error('✗ Falta el prompt. Ej: node --env-file=tools/.env tools/generar-imagenes.mjs -p "un robot amistoso" -o assets/robot.png');
    return 1;
  }

  console.log(`→ Modelo: ${MODEL}`);
  console.log(`→ Prompt: ${prompt}`);

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": API_KEY,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    console.error(`✗ Error HTTP ${res.status} ${res.statusText}`);
    console.error(body);
    if (res.status === 400 || res.status === 403) {
      console.error("\n💡 Suele ser la API key (inválida, sin permisos o de otro servicio).");
      console.error("   Genera una clave de Gemini en https://aistudio.google.com/apikey");
    } else if (res.status === 429) {
      console.error("\n💡 Sin cuota o sin saldo. Revisa tu facturación en https://ai.studio/projects");
    }
    return 1;
  }

  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  let guardadas = 0;

  for (const part of parts) {
    const inline = part.inlineData || part.inline_data;
    if (inline?.data) {
      const mime = inline.mimeType || inline.mime_type || "image/png";
      // Si el archivo de salida no trae extensión, la deducimos del tipo.
      let destino = out;
      if (!extname(destino)) destino += ext[mime] || ".png";

      mkdirSync(dirname(destino), { recursive: true });
      writeFileSync(destino, Buffer.from(inline.data, "base64"));
      console.log(`✓ Imagen guardada en: ${destino}`);
      guardadas++;
    } else if (part.text) {
      console.log(`ℹ Texto del modelo: ${part.text}`);
    }
  }

  if (guardadas === 0) {
    console.error("✗ La respuesta no trajo ninguna imagen. Respuesta completa:");
    console.error(JSON.stringify(data, null, 2));
    return 1;
  }
  return 0;
}

process.exitCode = await main();
