// ============================================
// Portafolio — Eduardo Andias
// ============================================

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== Pantalla de carga (EA) =====
const preloader = document.getElementById('preloader');
const preloaderLogo = document.getElementById('preloaderLogo');
const logoFill = document.getElementById('logoFill');
const preloaderPercent = document.getElementById('preloaderPercent');
const preloaderHint = document.getElementById('preloaderHint');
const PRELOAD_MS = 2400;
let preloaderReady = false;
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
}

function enterSite() {
  preloader.classList.add('exit');           // las cortinas se levantan por capas
  document.body.classList.remove('loading'); // navbar y foto se liberan
  setTimeout(startPage, 300);                // el contenido entra en cascada
  setTimeout(() => preloader.remove(), 1300);
}

preloader.addEventListener('click', () => {
  if (preloaderReady) enterSite();
});

// ===== Efecto Matrix (lluvia de caracteres) =====
const matrixCanvas = document.getElementById('matrix');
const mctx = matrixCanvas.getContext('2d');
const glyphs = 'アァカサタナハマヤラワガザダバパイィキシチニヒミ0123456789ABCDEF<>{}[]=+*/#$%&';
const fontSize = 16;
let columns = 0;
let drops = [];

function resizeMatrix() {
  matrixCanvas.width = window.innerWidth;
  matrixCanvas.height = window.innerHeight;
  columns = Math.ceil(matrixCanvas.width / fontSize);
  // cada columna parte en una altura aleatoria por encima de la pantalla
  drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -80));
}

function drawMatrix() {
  // velo semitransparente que genera la estela
  mctx.fillStyle = 'rgba(10, 14, 26, 0.10)';
  mctx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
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

    if (y > matrixCanvas.height && Math.random() > 0.975) {
      drops[i] = Math.floor(Math.random() * -20);
    }
    drops[i]++;
  }
}

if (!reducedMotion) {
  resizeMatrix();
  // pre-calentamiento: avanzar la simulación para que la lluvia
  // ya esté en pleno flujo desde el primer frame visible
  for (let k = 0; k < 120; k++) drawMatrix();
  window.addEventListener('resize', () => {
    resizeMatrix();
    for (let k = 0; k < 120; k++) drawMatrix();
  });

  let lastFrame = 0;
  function matrixLoop(now) {
    // ~18 fps para el ritmo clásico de Matrix
    if (now - lastFrame > 55) {
      drawMatrix();
      lastFrame = now;
    }
    requestAnimationFrame(matrixLoop);
  }
  requestAnimationFrame(matrixLoop);
}

// ===== Parallax de luces de fondo con el mouse =====
const glow1 = document.getElementById('glow1');
const glow2 = document.getElementById('glow2');
let targetX = 0, targetY = 0, currentX = 0, currentY = 0;

if (!reducedMotion && window.matchMedia('(hover: hover)').matches) {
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
if (!reducedMotion && window.matchMedia('(hover: hover)').matches) {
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

// ===== Barra de progreso de scroll =====
const scrollProgress = document.getElementById('scrollProgress');
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = `${(window.scrollY / max) * 100}%`;
}, { passive: true });

// ===== Efecto de escritura (typing) =====
const roles = [
  'Estudiante de Ingeniería en Informática',
  'En búsqueda de práctica profesional',
  'Desarrollador junior en formación',
  'Disponible para nuevos desafíos'
];

const typedEl = document.getElementById('typed');
let roleIndex = 0;
let charIndex = 0;
let deleting = false;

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

// ===== Navbar: fondo al hacer scroll =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });

// ===== Menú móvil =====
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('open');
  navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
  });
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
  type();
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

// ===== Botón subir =====
const scrollTopBtn = document.getElementById('scrollTop');
window.addEventListener('scroll', () => {
  scrollTopBtn.classList.toggle('visible', window.scrollY > 600);
}, { passive: true });

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== Formulario de contacto (abre el cliente de correo) =====
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const nombre = document.getElementById('nombre').value.trim();
  const email = document.getElementById('email').value.trim();
  const mensaje = document.getElementById('mensaje').value.trim();

  const asunto = encodeURIComponent(`Contacto desde el portafolio — ${nombre}`);
  const cuerpo = encodeURIComponent(`Nombre: ${nombre}\nEmail: ${email}\n\n${mensaje}`);

  window.location.href = `mailto:lalosmile27@gmail.com?subject=${asunto}&body=${cuerpo}`;
});

// ===== Año actual en el footer =====
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Arranque =====
if (reducedMotion) {
  // sin animaciones: entrar directo al contenido
  preloader.remove();
  document.body.classList.remove('loading');
  startPage();
} else {
  requestAnimationFrame(preloaderStep);
}
