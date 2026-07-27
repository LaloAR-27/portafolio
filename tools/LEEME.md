# Generador de imágenes (Nano Banana / Gemini 2.5 Flash Image)

Script local para crear imágenes con IA y guardarlas en `assets/`.
La clave de API **se queda en tu PC** (en `tools/.env`) y nunca se sube a git.

## Configuración (una sola vez)

1. Copia `tools/.env.example` a `tools/.env`.
2. Abre `tools/.env` y pega tu clave real de Gemini en `GEMINI_API_KEY`.
   - Consíguela en https://aistudio.google.com/apikey (empieza con `AIza`).

## Generar una imagen

Desde la raíz del proyecto:

```bash
node --env-file=tools/.env tools/generar-imagenes.mjs -p "tu descripción" -o assets/hero.png
```

- `-p` / `--prompt`: qué quieres dibujar.
- `-o` / `--out`: dónde guardar (por defecto `assets/generada.png`).

### Ejemplos

```bash
node --env-file=tools/.env tools/generar-imagenes.mjs -p "banner abstracto azul para portafolio de programador, minimalista" -o assets/banner.png

node --env-file=tools/.env tools/generar-imagenes.mjs -p "icono de candado estilo flat para sección de ciberseguridad" -o assets/icono-seguridad.png
```

## Seguridad

- Nunca pongas la clave dentro de archivos `.js`, `.html` ni en el código que ve el navegador.
- `tools/.env` está en `.gitignore`. Verifica con `git status` que no aparezca antes de hacer commit.
