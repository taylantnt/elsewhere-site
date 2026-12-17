/* Elsewhere — quiet motion and interaction polish. */
document.documentElement.classList.add('js');

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Falling petals ---------------------------------------------------------- */
const petals = document.querySelector('#petals');

function scatterPetals() {
  petals.replaceChildren();
  if (motion.matches) return;
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < 32; index += 1) {
    const petal = document.createElement('i');
    const duration = 13 + Math.random() * 16;
    petal.className = 'petal';
    petal.style.setProperty('--left', `${Math.random() * 106}%`);
    petal.style.setProperty('--size', `${5 + Math.random() * 9}px`);
    petal.style.setProperty('--duration', `${duration}s`);
    petal.style.setProperty('--delay', `${-Math.random() * duration}s`);
    petal.style.setProperty('--angle', `${Math.random() * 360}deg`);
    petal.style.setProperty('--opacity', 0.2 + Math.random() * 0.55);
    fragment.append(petal);
  }
  petals.append(fragment);
}
scatterPetals();
motion.addEventListener('change', scatterPetals);

/* Title theme ------------------------------------------------------------- */
const sound = document.querySelector('#sound');
const theme = document.querySelector('#theme');
const soundLabel = document.querySelector('#sound-label');

function updateSound() {
  const playing = !theme.paused && !theme.ended;
  sound.setAttribute('aria-pressed', String(playing));
  soundLabel.textContent = playing ? 'Pause title theme' : 'Play title theme';
}
theme.volume = 0.45;
sound.hidden = false;
sound.addEventListener('click', async () => {
  if (!theme.paused) {
    theme.pause();
    return;
  }
  try {
    await theme.play();
  } catch (error) {
    if (error.name !== 'AbortError') soundLabel.textContent = 'Theme unavailable';
  }
});
['playing', 'pause', 'ended'].forEach(event => theme.addEventListener(event, updateSound));

/* Header, progress and parallax ------------------------------------------- */
const header = document.querySelector('#siteHeader');
const progress = document.querySelector('.reading-progress');
const hero = document.querySelector('#hero');
const scene = document.querySelector('.scene');
const train = document.querySelector('.last-train');
let ticking = false;

function onScrollFrame() {
  const y = window.scrollY;
  header.classList.toggle('is-scrolled', y > 24);

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0;
  progress.style.setProperty('--reading-progress', fraction);

  if (!motion.matches) {
    hero.style.setProperty('--hero-shift', `${Math.min(y * 0.13, 100)}px`);

    const sceneRect = scene.getBoundingClientRect();
    if (sceneRect.top < window.innerHeight && sceneRect.bottom > 0) {
      const amount = (window.innerHeight - sceneRect.top) / (window.innerHeight + sceneRect.height);
      scene.style.setProperty('--scene-shift', `${(amount - 0.5) * 38}px`);
    }
    const trainRect = train.getBoundingClientRect();
    if (trainRect.top < window.innerHeight && trainRect.bottom > 0) {
      const amount = (window.innerHeight - trainRect.top) / (window.innerHeight + trainRect.height);
      train.style.setProperty('--train-shift', `${(amount - 0.5) * 56}px`);
    }
  }
  ticking = false;
}
function requestScrollFrame() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(onScrollFrame);
  }
}
window.addEventListener('scroll', requestScrollFrame, { passive: true });
window.addEventListener('resize', requestScrollFrame);
window.addEventListener('load', requestScrollFrame);
onScrollFrame();

/* Mobile navigation ------------------------------------------------------- */
const nav = document.querySelector('#nav');
const menuToggle = document.querySelector('#menuToggle');

function closeMenu() {
  nav.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
}
menuToggle.addEventListener('click', () => {
  const open = !nav.classList.contains('is-open');
  nav.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
nav.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
document.addEventListener('click', event => {
  if (nav.classList.contains('is-open') && !event.target.closest('.header-inner')) closeMenu();
});

/* Reveal, active section and counters ------------------------------------- */
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !motion.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const siblings = [...entry.target.parentElement.children].filter(node => node.classList.contains('reveal'));
      const position = siblings.indexOf(entry.target);
      entry.target.style.setProperty('--reveal-delay', `${Math.min(position * 70, 420)}ms`);
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  revealItems.forEach(element => revealObserver.observe(element));
} else {
  revealItems.forEach(element => element.classList.add('is-visible'));
}

const navLinks = [...nav.querySelectorAll('a')];
const sections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      navLinks.forEach(link => link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`));
    }
  }, { rootMargin: '-42% 0px -52% 0px' });
  sections.forEach(section => sectionObserver.observe(section));
}

const counters = document.querySelectorAll('[data-count]');
function runCounters() {
  counters.forEach(element => {
    const target = Number(element.dataset.count);
    if (motion.matches) {
      element.textContent = String(target);
      return;
    }
    const started = performance.now();
    const step = now => {
      const t = Math.min(1, (now - started) / 1300);
      const eased = 1 - Math.pow(1 - t, 3);
      element.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
if ('IntersectionObserver' in window) {
  const statsObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      runCounters();
      statsObserver.disconnect();
    }
  }, { threshold: 0.4 });
  statsObserver.observe(document.querySelector('.stats'));
} else {
  runCounters();
}

/* Screenshot viewer -------------------------------------------------------- */
const cards = [...document.querySelectorAll('.postcard')];
const viewer = document.querySelector('#viewer');
const viewerImage = document.querySelector('#viewer-image');
const caption = document.querySelector('#viewer-caption');
const indexLabel = document.querySelector('#viewer-index');
const totalLabel = document.querySelector('#viewer-total');
const filmstrip = document.querySelector('#filmstrip');
let activeCard = 0;
let touchStartX = 0;

totalLabel.textContent = String(cards.length).padStart(2, '0');

cards.forEach((card, index) => {
  const thumb = document.createElement('button');
  thumb.type = 'button';
  thumb.setAttribute('aria-label', `Show screenshot ${index + 1}: ${card.dataset.caption}`);
  thumb.style.backgroundImage = `url("${card.querySelector('img').src}")`;
  thumb.addEventListener('click', () => showCard(index));
  filmstrip.append(thumb);
});
const thumbs = [...filmstrip.children];

function showCard(index) {
  activeCard = (index + cards.length) % cards.length;
  const card = cards[activeCard];
  viewerImage.alt = card.querySelector('img').alt;
  viewerImage.src = card.href;
  caption.textContent = card.dataset.caption;
  indexLabel.textContent = String(activeCard + 1).padStart(2, '0');
  thumbs.forEach((thumb, position) => thumb.classList.toggle('is-active', position === activeCard));
}

if (typeof viewer.showModal === 'function') {
  cards.forEach((card, index) => {
    card.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showCard(index);
      viewer.showModal();
    });
  });
  document.querySelector('#prev').addEventListener('click', () => showCard(activeCard - 1));
  document.querySelector('#next').addEventListener('click', () => showCard(activeCard + 1));
  document.querySelector('#close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showCard(activeCard + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
  viewer.addEventListener('touchend', event => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) > 45) showCard(activeCard + (distance < 0 ? 1 : -1));
  }, { passive: true });
  viewer.addEventListener('click', event => {
    const bounds = viewer.getBoundingClientRect();
    if (event.target === viewer &&
        (event.clientX < bounds.left || event.clientX > bounds.right ||
         event.clientY < bounds.top || event.clientY > bounds.bottom)) viewer.close();
  });
}
