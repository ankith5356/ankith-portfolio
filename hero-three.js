import * as THREE from './vendor/three.module.js';

export function mountOrb(fallback) {
  const host = fallback.parentElement;
  const visual = host.closest('.hero-visual');
  const canvas = document.createElement('canvas');
  canvas.className = 'three-orb';
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
  const sculpture = new THREE.Group();
  sculpture.scale.setScalar(0.72);

  // The solid knot and contour lines use the same path, with different radii.
  const geometry = new THREE.TorusKnotGeometry(1, 0.27, 192, 24, 2, 3);
  const material = new THREE.MeshPhongMaterial({
    color: '#578f26', specular: '#eff7e5', shininess: 83, emissive: '#152508',
  });
  sculpture.add(new THREE.Mesh(geometry, material));

  const filamentGeometry = new THREE.TorusKnotGeometry(1, 0.285, 120, 14, 2, 3);
  const filaments = new THREE.MeshBasicMaterial({ color: '#cfff8a', wireframe: true, transparent: true, opacity: 0.17 });
  sculpture.add(new THREE.Mesh(filamentGeometry, filaments));
  scene.add(sculpture, new THREE.HemisphereLight('#e9ffcf', '#16280c', 2.0));
  const key = new THREE.DirectionalLight('#e3efd8', 3.3);
  key.position.set(-3, 4, 5);
  const rim = new THREE.DirectionalLight('#a0f532', 2.4);
  rim.position.set(4, -2, -3);
  scene.add(key, rim);

  const pointer = { x: 0, y: 0 };
  let onScreen = false;
  let angle = 0.65;
  let lastTime;
  let frame;

  function draw() {
    renderer.render(scene, camera);
  }

  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = 6.3 / Math.min(1, camera.aspect);
    camera.updateProjectionMatrix();
    draw();
  }

  function animate(time) {
    const dt = lastTime === undefined ? 0 : Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;
    angle += dt * 0.42;
    sculpture.rotation.x = THREE.MathUtils.damp(sculpture.rotation.x, 0.43 + pointer.y * 0.42, 4, dt);
    sculpture.rotation.y = THREE.MathUtils.damp(sculpture.rotation.y, angle + pointer.x * 0.55, 4, dt);
    sculpture.rotation.z = Math.sin(angle * 0.85) * 0.28;
    draw();
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    lastTime = undefined;
    if (onScreen && !document.hidden && !document.documentElement.classList.contains('motion-paused')) {
      frame = requestAnimationFrame(animate);
    }
  }

  function move(event) {
    if (event.pointerType === 'touch') return;
    const rect = visual.getBoundingClientRect();
    pointer.x = 2 * (event.clientX - rect.left) / rect.width - 1;
    pointer.y = 2 * (event.clientY - rect.top) / rect.height - 1;
  }

  function resetPointer() {
    pointer.x = 0;
    pointer.y = 0;
  }

  sculpture.rotation.set(0.43, angle, -0.25);
  resize();
  host.append(canvas);
  fallback.hidden = true;

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    syncMotion();
  });
  visibilityObserver.observe(visual);
  visual.addEventListener('pointermove', move);
  visual.addEventListener('pointerleave', resetPointer);
  document.addEventListener('portfolio-motion-change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);

  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    visual.removeEventListener('pointermove', move);
    visual.removeEventListener('pointerleave', resetPointer);
    document.removeEventListener('portfolio-motion-change', syncMotion);
    document.removeEventListener('visibilitychange', syncMotion);
    canvas.remove();
    fallback.hidden = false;
    geometry.dispose();
    filamentGeometry.dispose();
    material.dispose();
    filaments.dispose();
    renderer.dispose();
  }, { once: true });
}
