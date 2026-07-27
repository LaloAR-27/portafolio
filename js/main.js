// ============================================
// Portafolio — Eduardo Andias
// ============================================

// ─────────────────────────────────────────────
//  CONFIGURACIÓN
// ─────────────────────────────────────────────
// Clave de Web3Forms para recibir los mensajes del formulario en tu correo.
// Cómo obtenerla (gratis, 30 segundos, sin registro):
//   1. Entra a https://web3forms.com
//   2. Escribe tu email (lalosmile27@gmail.com) y pulsa "Create Access Key"
//   3. Te llega la clave al correo: pégala entre las comillas de abajo
// Mientras esté vacía, el formulario abre tu cliente de correo (mailto) como respaldo.
const WEB3FORMS_KEY = '';

const EMAIL = 'lalosmile27@gmail.com';

// Avisa al watchdog del <head> que el script arrancó bien.
window.__portfolioReady = true;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover)').matches;

// ===== Pantalla de carga (EA) =====
const preloader = document.getElementById('preloader');
const preloaderLogo = document.getElementById('preloaderLogo');
const preloaderSkip = document.getElementById('preloaderSkip');
const logoFill = document.getElementById('logoFill');
const preloaderPercent = document.getElementById('preloaderPercent');
const preloaderHint = document.getElementById('preloaderHint');
const PRELOAD_MS = 1200;
let preloaderReady = false;
let entered = false;
let preloadStart = null;

function preloaderStep(now) {
  if (preloadStart === null) preloadStart = now;
  const t = Math.min((now - preloadStart) / PRELOAD_MS, 1);
  const eased = 1 - Math.pow(1 - t, 3); // ease-out cúbico
  const pct = Math.round(eased * 100);

  // el EA se "llena" de abajo hacia arriba
  logoFill.style.clipPath = `inset(${100 - pct}% 0 0 0)`;
  preloaderPercent.textContent = `${pct}%`;

  if (t < 1) {
    requestAnimationFrame(preloaderStep);
    return;
  }
  preloaderReady = true;
  preloaderLogo.disabled = false;
  preloaderLogo.classList.add('ready');
  preloaderPercent.hidden = true;
  preloaderHint.hidden = false;

  // Entra solo: nadie debería quedarse esperando en una pantalla de carga.
  setTimeout(enterSite, 350);
}

function enterSite() {
  if (entered) return;
  entered = true;

  preloader.classList.add('exit');           // las cortinas se levantan por capas
  document.body.classList.remove('loading'); // navbar y foto se liberan
  setTimeout(startPage, 300);                // el contenido entra en cascada
  setTimeout(() => preloader.remove(), 1300);
}

preloader.addEventListener('click', () => {
  if (preloaderReady) enterSite();
});
preloaderSkip.addEventListener('click', event => {
  event.stopPropagation();
  enterSite();
});

// ===== Efecto Matrix (lluvia de caracteres) =====
const matrixCanvas = document.getElementById('matrix');
const mctx = matrixCanvas.getContext('2d');
const glyphs = 'アァカサタナハマヤラワガザダバパイィキシチニヒミ0123456789ABCDEF<>{}[]=+*/#$%&';
const fontSize = 16;
let columns = 0;
let drops = [];

function resizeMatrix() {
  // Escalar por densidad de píxeles para que los glifos no se vean borrosos
  // en pantallas retina, limitando a 2x para no penalizar el rendimiento.
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;

  matrixCanvas.width = Math.floor(w * dpr);
  matrixCanvas.height = Math.floor(h * dpr);
  matrixCanvas.style.width = `${w}px`;
  matrixCanvas.style.height = `${h}px`;
  mctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  columns = Math.ceil(w / fontSize);
  // cada columna parte en una altura aleatoria por encima de la pantalla
  drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -80));
}

function drawMatrix() {
  const h = window.innerHeight;

  // velo semitransparente que genera la estela
  mctx.fillStyle = 'rgba(10, 14, 26, 0.10)';
  mctx.fillRect(0, 0, window.innerWidth, h);
  mctx.font = `${fontSize}px monospace`;

  for (let i = 0; i < columns; i++) {
    const char = glyphs[Math.floor(Math.random() * glyphs.length)];
    const x = i * fontSize;
    const y = drops[i] * fontSize;

    // cabeza de la gota brillante, cola en verde Matrix
    mctx.fillStyle = '#c8ffdf';
    mctx.fillText(char, x, y);
    mctx.fillStyle = 'rgba(34, 197, 94, 0.85)';
    mctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], x, y - fontSize);

    if (y > h && Math.random() > 0.975) {
      drops[i] = Math.floor(Math.random() * -20);
    }
    drops[i]++;
  }
}

if (!reducedMotion) {
  let matrixFrame = null;
  let lastFrame = 0;

  function matrixLoop(now) {
    // ~18 fps para el ritmo clásico de Matrix
    if (now - lastFrame > 55) {
      drawMatrix();
      lastFrame = now;
    }
    matrixFrame = requestAnimationFrame(matrixLoop);
  }

  function startMatrix() {
    if (matrixFrame === null) matrixFrame = requestAnimationFrame(matrixLoop);
  }
  function stopMatrix() {
    if (matrixFrame !== null) {
      cancelAnimationFrame(matrixFrame);
      matrixFrame = null;
    }
  }

  // pre-calentamiento: avanzar la simulación para que la lluvia
  // ya esté en pleno flujo desde el primer frame visible
  resizeMatrix();
  for (let k = 0; k < 120; k++) drawMatrix();
  startMatrix();

  window.addEventListener('resize', () => {
    resizeMatrix();
    for (let k = 0; k < 120; k++) drawMatrix();
  });

  // No gastar CPU ni batería mientras la pestaña está en segundo plano
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopMatrix();
    else startMatrix();
  });
}

// ===== Parallax de luces de fondo con el mouse =====
const glow1 = document.getElementById('glow1');
const glow2 = document.getElementById('glow2');
let targetX = 0, targetY = 0, currentX = 0, currentY = 0;

if (!reducedMotion && canHover) {
  document.addEventListener('mousemove', e => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function parallaxLoop() {
    // interpolación suave hacia la posición del mouse
    currentX += (targetX - currentX) * 0.05;
    currentY += (targetY - currentY) * 0.05;
    glow1.style.transform = `translate(${currentX * -40}px, ${currentY * -40}px)`;
    glow2.style.transform = `translate(${currentX * 30}px, ${currentY * 30}px)`;
    requestAnimationFrame(parallaxLoop);
  }
  parallaxLoop();
}

// ===== Tilt 3D en tarjetas =====
if (!reducedMotion && canHover) {
  document.querySelectorAll('.project-card, .skill-group, .stat-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform =
        `perspective(800px) rotateX(${py * -7}deg) rotateY(${px * 7}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ===== Reacciones al scroll (progreso, navbar, botón subir) =====
// Un solo listener con rAF en lugar de tres handlers independientes:
// evita recalcular estilos varias veces por frame.
const scrollProgress = document.getElementById('scrollProgress');
const navbar = document.getElementById('navbar');
const scrollTopBtn = document.getElementById('scrollTop');
let scrollTicking = false;

function onScrollFrame() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;

  scrollProgress.style.width = max > 0 ? `${(y / max) * 100}%` : '0%';
  navbar.classList.toggle('scrolled', y > 30);
  scrollTopBtn.classList.toggle('visible', y > 600);

  scrollTicking = false;
}

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(onScrollFrame);
  }
}, { passive: true });

onScrollFrame();

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
});

// ===== Efecto de escritura (typing) =====
const roles = [
  'Estudiante de Ingeniería en Informática',
  'Desarrollador junior en formación',
  'Interesado en ciberseguridad',
  'En búsqueda de práctica profesional'
];

const typedEl = document.getElementById('typed');
let roleIndex = 0;
// El HTML ya trae escrito roles[0] (para que se vea sin JS): arrancamos
// desde ahí y con el borrado pendiente, sin saltos visuales.
let charIndex = roles[0].length;
let deleting = true;

function type() {
  const current = roles[roleIndex];

  if (!deleting) {
    typedEl.textContent = current.slice(0, ++charIndex);
    if (charIndex === current.length) {
      deleting = true;
      setTimeout(type, 2200); // pausa al terminar la frase
      return;
    }
  } else {
    typedEl.textContent = current.slice(0, --charIndex);
    if (charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }
  setTimeout(type, deleting ? 40 : 75);
}

// ===== Menú móvil =====
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

function setMenu(open) {
  navToggle.classList.toggle('open', open);
  navLinks.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
}

navToggle.addEventListener('click', () => {
  setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => setMenu(false));
});

// Escape cierra el menú y devuelve el foco al botón
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    navToggle.focus();
  }
});

// Un clic fuera también lo cierra
document.addEventListener('click', e => {
  if (navToggle.getAttribute('aria-expanded') !== 'true') return;
  if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) setMenu(false);
});

// ===== Animaciones de aparición (reveal) =====
// dentro de cada grupo, los elementos aparecen escalonados (por capas)
document.querySelectorAll('.hero__content, .skills, .projects, .about__stats, .timeline').forEach(group => {
  group.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${i * 130}ms`;
  });
});

function revealNow(el) {
  el.classList.add('visible');
  // limpiar el delay del stagger para que el hover/tilt responda al instante
  el.addEventListener('transitionend', () => {
    el.style.transitionDelay = '';
  }, { once: true });
}

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      revealNow(entry.target);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

// el contenido empieza a revelarse recién al entrar desde la pantalla de carga
function startPage() {
  setTimeout(type, 2200);
  const vh = window.innerHeight;
  document.querySelectorAll('.reveal').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.92 && rect.bottom > 0) {
      // ya está en pantalla: revelar de inmediato (la cascada la dan los delays)
      revealNow(el);
    } else {
      revealObserver.observe(el);
    }
  });
}

// ===== Contadores animados =====
function animateCount(el) {
  const target = parseInt(el.dataset.count, 10);
  const duration = 1400;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cúbico
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const countObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCount(entry.target);
      countObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-count]').forEach(el => countObserver.observe(el));

// ===== Enlace activo según sección visible =====
const sections = document.querySelectorAll('section[id]');
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
      });
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });

sections.forEach(section => sectionObserver.observe(section));

// ===== Formulario de contacto =====
const contactForm = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const formStatus = document.getElementById('formStatus');

function setStatus(mensaje, tipo) {
  formStatus.textContent = mensaje;
  formStatus.className = `form-status${tipo ? ` ${tipo}` : ''}`;
}

// Respaldo: si no hay clave configurada o la petición falla,
// se abre el cliente de correo con el mensaje ya redactado.
function abrirMailto({ nombre, email, mensaje }) {
  const asunto = encodeURIComponent(`Contacto desde el portafolio — ${nombre}`);
  const cuerpo = encodeURIComponent(`Nombre: ${nombre}\nEmail: ${email}\n\n${mensaje}`);
  window.location.href = `mailto:${EMAIL}?subject=${asunto}&body=${cuerpo}`;
}

contactForm.addEventListener('submit', async e => {
  e.preventDefault();

  if (!contactForm.checkValidity()) {
    setStatus('Revisa los campos: faltan datos o el email no es válido.', 'error');
    contactForm.querySelector(':invalid')?.focus();
    return;
  }

  const datos = {
    nombre: document.getElementById('nombre').value.trim(),
    email: document.getElementById('email').value.trim(),
    mensaje: document.getElementById('mensaje').value.trim()
  };

  if (!WEB3FORMS_KEY) {
    setStatus('Abriendo tu cliente de correo...', null);
    abrirMailto(datos);
    return;
  }

  submitBtn.disabled = true;
  setStatus('Enviando...', null);

  try {
    const respuesta = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: `Contacto desde el portafolio — ${datos.nombre}`,
        from_name: 'Portafolio Eduardo Andias',
        name: datos.nombre,
        email: datos.email,
        message: datos.mensaje,
        botcheck: contactForm.botcheck.checked
      })
    });

    const resultado = await respuesta.json();

    if (respuesta.ok && resultado.success) {
      contactForm.reset();
      setStatus('¡Mensaje enviado! Te respondo lo antes posible. 🚀', 'ok');
    } else {
      throw new Error(resultado.message || 'Error del servidor');
    }
  } catch (error) {
    console.error('Error al enviar el formulario:', error);
    setStatus('No se pudo enviar. Abriendo tu cliente de correo...', 'error');
    abrirMailto(datos);
  } finally {
    submitBtn.disabled = false;
  }
});

// Con la clave configurada, el <form> también envía sin JavaScript
if (WEB3FORMS_KEY) {
  contactForm.action = 'https://api.web3forms.com/submit';
  const claveOculta = document.createElement('input');
  claveOculta.type = 'hidden';
  claveOculta.name = 'access_key';
  claveOculta.value = WEB3FORMS_KEY;
  contactForm.prepend(claveOculta);
}

// ===== Año actual en el footer =====
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Arranque =====
if (reducedMotion) {
  // sin animaciones: entrar directo al contenido
  entered = true;
  preloader.remove();
  document.body.classList.remove('loading');
  typedEl.textContent = roles[0];
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
} else {
  requestAnimationFrame(preloaderStep);
}
