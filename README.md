# Portafolio — Eduardo Andias

Portafolio personal tipo CV de **Eduardo Andias**, estudiante de Ingeniería en Informática en INACAP (Chile), orientado a desarrollo de software y ciberseguridad. En búsqueda de práctica profesional y oportunidades laborales en TI.

🔗 **Demo:** https://portafolio-black-ten-94.vercel.app/

## ✨ Características

- Pantalla de carga con monograma "EA" que se rellena y entra por capas (con botón para saltarla)
- Efecto Matrix (lluvia de caracteres) en canvas, escalado a la densidad de pantalla y pausado en segundo plano
- Efecto de escritura (typing), tilt 3D en tarjetas, parallax con el mouse y reveals en cascada
- Diseño oscuro moderno, 100% responsive
- **Funciona sin JavaScript**: el contenido nunca queda invisible, con watchdog por si el script no carga
- **Accesible**: enlace "saltar al contenido", foco visible, menú móvil con `aria-expanded` y cierre con Escape, respeta `prefers-reduced-motion`
- **SEO**: Open Graph y Twitter Card para previsualizaciones al compartir, datos estructurados JSON-LD, `robots.txt` y `sitemap.xml`
- Sin frameworks ni dependencias: HTML, CSS y JavaScript puro

## 🚀 Uso local

Abre `index.html` en tu navegador. No requiere instalación ni build.

Para probarlo tal como se verá publicado (rutas absolutas, `robots.txt`, `404.html`):

```bash
npx http-server -p 8080 -c-1
```

## 🚢 Despliegue

Conectado a Vercel: **cada push a `main` publica automáticamente**.

## ⚙️ Configuración pendiente

| Qué | Dónde |
|---|---|
| Clave de [Web3Forms](https://web3forms.com) para recibir los mensajes del formulario | `js/main.js` → `WEB3FORMS_KEY` |
| Perfil de LinkedIn (hay bloques comentados listos para activar) | `index.html` → hero, footer y `sameAs` del JSON-LD |
| CV en PDF: guárdalo como `assets/CV-Eduardo-Andias.pdf` y descomenta el botón | `index.html` → `hero__actions` |
| Enlaces a los repositorios reales de cada proyecto | `index.html` → sección Proyectos |

## 📦 Estructura

```
├── index.html        # Página única con todas las secciones
├── 404.html          # Página de error
├── robots.txt        # Indexación
├── sitemap.xml       # Mapa del sitio
├── css/style.css     # Estilos y animaciones
├── js/main.js        # Preloader, Matrix, typing, observers, formulario
├── assets/           # Foto de perfil, imagen social, iconos y logo INACAP
└── tools/            # Scripts locales de apoyo (no forman parte del sitio)
```

## 📬 Contacto

- Email: lalosmile27@gmail.com
- GitHub: [@LaloAR-27](https://github.com/LaloAR-27)
