const root = document.documentElement;
const pauseButton = document.querySelector('#motion');
const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
let paused = preference.matches;
let animationContext;

function tiltProjects() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  const cleanups = Array.from(document.querySelectorAll('.project-art'), art => {
    const mock = art.querySelector('.mock');
    const baseRotation = art.classList.contains('people-art') ? -5 : 5;
    const setters = {
      rotationX: gsap.quickTo(mock, 'rotationX', { duration: 0.45, ease: 'power3.out' }),
      rotationY: gsap.quickTo(mock, 'rotationY', { duration: 0.45, ease: 'power3.out' }),
      rotation: gsap.quickTo(mock, 'rotation', { duration: 0.45, ease: 'power3.out' }),
      scale: gsap.quickTo(mock, 'scale', { duration: 0.45, ease: 'power3.out' }),
    };
    const move = event => {
      const bounds = art.getBoundingClientRect();
      setters.rotationX((0.5 - (event.clientY - bounds.top) / bounds.height) * 21);
      setters.rotationY(((event.clientX - bounds.left) / bounds.width - 0.5) * 24);
      setters.rotation(0);
      setters.scale(1.08);
    };
    const reset = () => {
      setters.rotationX(0);
      setters.rotationY(0);
      setters.rotation(baseRotation);
      setters.scale(1);
    };
    art.addEventListener('pointermove', move);
    art.addEventListener('pointerleave', reset);
    return () => {
      art.removeEventListener('pointermove', move);
      art.removeEventListener('pointerleave', reset);
      gsap.killTweensOf(mock);
      gsap.set(mock, { clearProps: 'transform' });
    };
  });
  return () => cleanups.forEach(cleanup => cleanup());
}

function applyMotion(playEntrance = false) {
  root.classList.toggle('motion-paused', paused);
  pauseButton.setAttribute('aria-pressed', String(paused));
  pauseButton.textContent = paused ? 'Resume motion' : 'Pause motion';
  document.dispatchEvent(new Event('portfolio-motion-change'));

  animationContext?.revert();
  if (paused || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  animationContext = gsap.matchMedia();
  animationContext.add('all', () => {
    if (playEntrance) {
      gsap.timeline({ defaults: { ease: 'power4.out', clearProps: 'opacity,transform' } })
        .from('.intro-line', { yPercent: 105, duration: 0.95, stagger: 0.1 })
        .from('.intro', { y: 20, opacity: 0, duration: 0.6, stagger: 0.08 }, 0.21)
        .from('.hero-visual', { y: 25, scale: 0.96, opacity: 0, duration: 0.85 }, 0.09);
    }
    gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: {
      start: 0, end: 'max', scrub: 0.25,
    } });
    const heroScrub = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.55 };
    gsap.to('.scene', { yPercent: 14, scale: 1.12, ease: 'none', scrollTrigger: heroScrub });
    gsap.to('.art-star', { rotation: 110, y: 60, ease: 'none', scrollTrigger: heroScrub });
    gsap.fromTo('.contact', { backgroundColor: '#141414' }, {
      backgroundColor: '#203014', ease: 'none',
      scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'top 30%', scrub: true },
    });

    gsap.utils.toArray('.reveal').forEach(panel => {
      gsap.fromTo(panel, { y: 42, opacity: 0.68 }, {
        y: 0, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: panel, start: 'top 99%', end: 'top 66%', scrub: 0.4 },
      });
    });
    if (playEntrance) {
      gsap.from('.art-grid', { clipPath: 'inset(50% 50%)', duration: 1.15, ease: 'power3.inOut' });
      gsap.from('.art-foot span', { y: 14, opacity: 0, stagger: 0.12, delay: 0.45 });
    }
    gsap.utils.toArray('.project-art').forEach(art => {
      const sequence = gsap.timeline({ scrollTrigger: {
        trigger: art, start: 'top 90%', toggleActions: 'play none none none'
      } });
      sequence.from(art.querySelector('.mock-body'), { clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'power3.out' })
        .from(art.querySelectorAll('.mock-row'), { x: 24, opacity: 0, stagger: 0.12, duration: 0.45 }, 0.3);
      gsap.fromTo(art.querySelector('.art-ring'), { rotation: -30 }, { rotation: 24, ease: 'none',
        scrollTrigger: { trigger: art, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    gsap.utils.toArray('.service').forEach(service => {
      gsap.from(service.querySelectorAll(':scope > h3, :scope > p, :scope > span'), { x: 18, opacity: 0, stagger: 0.08, duration: 0.5,
        scrollTrigger: { trigger: service, start: 'top 88%' } });
    });
    if (playEntrance) {
      gsap.from('.kinetic-word b', { yPercent: 85, rotation: 14, opacity: 0, duration: 0.65, stagger: 0.055, delay: 0.36, ease: 'back.out(1.25)' });
    }
    gsap.from('#work-title', { clipPath: 'inset(0 100% 0 0)', duration: 0.85,
      ease: 'power2.out', scrollTrigger: { trigger: '#work-title', start: 'top 92%' } });
    gsap.utils.toArray('.project-copy').forEach(copy => {
      gsap.from(copy.children, { y: 15, opacity: 0, stagger: 0.08, duration: 0.48,
        scrollTrigger: { trigger: copy, start: 'top 95%' } });
    });
    const stopTilts = tiltProjects();
    return stopTilts;
  });
}

pauseButton.hidden = false;
pauseButton.addEventListener('click', () => {
  paused = !paused;
  applyMotion();
});
preference.addEventListener('change', event => {
  paused = event.matches;
  applyMotion();
});
document.querySelectorAll('details').forEach(details => details.addEventListener('toggle', () => {
  window.ScrollTrigger?.refresh();
}));
const kineticWord = document.querySelector('.kinetic-word');
if (kineticWord) {
  const word = kineticWord.textContent;
  kineticWord.setAttribute('aria-label', word);
  kineticWord.replaceChildren(...Array.from(word, (letter, index) => {
    const glyph = document.createElement('b');
    glyph.setAttribute('aria-hidden', 'true');
    glyph.style.setProperty('--letter', index);
    glyph.textContent = letter;
    return glyph;
  }));
}
applyMotion(true);

const fallback = document.querySelector('#orb');
const context = fallback.getContext('2d');

function drawFallback() {
  if (!context || fallback.hidden) return;
  const { clientWidth: width, clientHeight: height } = fallback;
  fallback.width = width;
  fallback.height = height;
  context.translate(width / 2, height / 2);
  const radius = Math.min(width, height) * 0.22;
  const turn = Math.PI * 2;
  for (let strand = 0; strand < 26; strand++) {
    const phase = strand / 26 * turn;
    context.beginPath();
    for (let step = 0; step <= 240; step++) {
      const t = step / 240 * turn;
      const swell = 1.04 + 0.45 * Math.cos(t * 3);
      const x = (Math.cos(t * 2) * swell + Math.cos(phase + 2 * t) * 0.2) * radius;
      const y = (Math.sin(t * 2) * swell + Math.sin(phase + t) * 0.25) * radius * 0.78;
      if (step === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.strokeStyle = strand % 3 === 0 ? '#cfff8a' : '#589323aa';
    context.stroke();
  }
}

drawFallback();
new ResizeObserver(drawFallback).observe(fallback);
import('./hero-three.js')
  .then(({ mountOrb }) => mountOrb(fallback))
  .catch(() => { /* Keep the canvas illustration on systems without WebGL. */ });

const demoButton = document.querySelector('#demo-next');
const demoSteps = [...document.querySelectorAll('.demo-track li')];
const demoMessages = ['Application submitted.', 'Interview stage reached.', 'Offer received.'];
const demoActions = ['Move to interview', 'Mark offer received', 'Restart demo'];
let demoStage = 0;
demoButton.addEventListener('click', () => {
  demoStage = (demoStage + 1) % demoSteps.length;
  demoSteps.forEach((step, index) => {
    step.classList.toggle('done', index < demoStage);
    if (index === demoStage) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });
  document.querySelector('#demo-badge').textContent = demoSteps[demoStage].textContent;
  document.querySelector('#demo-status').textContent = demoMessages[demoStage];
  demoButton.textContent = demoActions[demoStage];
});

for (const target of document.querySelectorAll('nav a, .button[href], .service h3')) {
  const windowSpan = document.createElement('span');
  const label = document.createElement('span');
  windowSpan.className = 'roll-window';
  label.className = 'roll-label';
  label.textContent = target.textContent;
  windowSpan.append(label);
  target.replaceChildren(windowSpan);
}

const briefOptions = [...document.querySelectorAll('.brief input')];
const briefNote = document.querySelector('#brief-note');
const enquiry = document.querySelector('a[href^="mailto:"]');
const emailAddress = enquiry.href.split('?')[0];

function updateEnquiry() {
  const services = briefOptions.filter(option => option.checked).map(option => option.value);
  const subject = services.join(' + ') || 'Website project enquiry';
  const body = ['Hi Ankith,', services.length ? 'I am interested in: ' + services.join(', ') + '.' : '', briefNote.value.trim()].filter(Boolean).join('\n\n');
  enquiry.href = emailAddress + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}
briefOptions.forEach(option => option.addEventListener('change', updateEnquiry));
briefNote.addEventListener('input', updateEnquiry);
document.querySelectorAll('.brief-link').forEach(link => link.addEventListener('click', () => {
  const option = briefOptions.find(item => item.value === link.dataset.service);
  option.checked = true;
  updateEnquiry();
}));
updateEnquiry();
