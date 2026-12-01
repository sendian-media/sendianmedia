import {
  ACESFilmicToneMapping,
  Box3,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshLambertMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import type { Object3D } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function createHeroModel(source: Object3D): Group {
  const bounds = new Box3().setFromObject(source);
  const size = bounds.getSize(new Vector3());
  const extent = Math.max(size.x, size.y, size.z);
  if (!Number.isFinite(extent) || extent <= 0) throw new Error('Hero model has no geometry');
  source.position.sub(bounds.getCenter(new Vector3()));
  source.traverse((object) => {
    if (object instanceof Mesh && object.material instanceof MeshPhysicalMaterial) {
      // Chromatic dispersion triples refraction sampling without benefiting the copper palette.
      object.material.dispersion = 0;
    }
  });
  const model = new Group();
  model.add(source);
  model.scale.setScalar(6.5 / extent);
  model.updateMatrixWorld(true);
  return model;
}

export async function mountHeroModel(root: HTMLElement): Promise<void> {
  const canvas = root.querySelector<HTMLCanvasElement>('canvas');
  const modelUrl = root.dataset.modelSrc;
  if (!canvas || !modelUrl) return;

  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!context) return;
  const { scene: source } = await new GLTFLoader().loadAsync(modelUrl);
  const model = createHeroModel(source);
  model.rotation.set(-0.12, -0.22, -0.06);
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true, premultipliedAlpha: false });
  renderer.transmissionResolutionScale = 0.5;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const scene = new Scene();
  scene.background = new Color('#000000');
  scene.add(model);

  // A local studio environment gives the supplied glass reflections without an external HDR download.
  const room = new RoomEnvironment();
  room.traverse((object) => {
    if (object instanceof Mesh) {
      if (object.material instanceof MeshStandardMaterial) object.material.color.set('#8f5532');
      if (object.material instanceof MeshLambertMaterial) object.material.emissive.set('#f8a36e');
    }
  });
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 2.5;
  room.dispose();
  pmrem.dispose();

  const keyLight = new DirectionalLight('#fff0da', 4);
  keyLight.position.set(-3, 5, 6);
  const copperLight = new DirectionalLight('#f75d00', 7);
  copperLight.position.set(4, -2, 3);
  const hoverLight = new PointLight('#ff762f', 0, 12);
  scene.add(keyLight, copperLight, hoverLight);
  const camera = new PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 9;
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const lastPointer = new Vector2();
  const velocity = new Vector2();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const panel = root.closest('.hero-visual')?.querySelector<HTMLElement>('.hero-panel');
  let paused = reducedMotion.matches;
  let visible = false;
  let hovering = false;
  let panelHovered = false;
  let dragging = false;
  let disposed = false;
  let frame = 0;
  let previousTime = 0;

  function render() {
    if (!disposed) renderer.render(scene, camera);
  }

  function updateControl() {
    const label = (paused ? canvas!.dataset.resumeLabel : canvas!.dataset.pauseLabel) ?? '';
    canvas!.setAttribute('aria-label', label);
    canvas!.setAttribute('aria-pressed', String(paused));
    root.dataset.motion = paused ? 'paused' : 'playing';
  }

  function tick(now: number) {
    const delta = previousTime ? Math.min((now - previousTime) / 1000, 0.05) : 0;
    previousTime = now;
    if (!dragging && !panelHovered) {
      model.rotation.y += velocity.x * delta * 60 + delta * (hovering ? 0.1 : 0.18);
      model.rotation.x = Math.max(
        -Math.PI * 0.45,
        Math.min(Math.PI * 0.45, model.rotation.x + velocity.y * delta * 60),
      );
      velocity.multiplyScalar(Math.pow(0.9, delta * 60));
    }
    render();
    frame = requestAnimationFrame(tick);
  }

  function syncAnimation() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    const running = !disposed && !paused && visible && !document.hidden;
    root.dataset.running = String(running);
    if (running) frame = requestAnimationFrame(tick);
  }

  function resize() {
    // shortcut: cap glass at 512px to bound refraction cost; raise after real-device profiling.
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 512 / Math.max(1, root.clientWidth, root.clientHeight)),
    );
    renderer.setSize(root.clientWidth, root.clientHeight, false);
    camera.aspect = root.clientWidth / Math.max(1, root.clientHeight);
    camera.updateProjectionMatrix();
    render();
  }

  function resetHover() {
    hovering = false;
    hoverLight.intensity = 0;
    if (!frame) render();
  }

  function releasePointer(event: PointerEvent) {
    dragging = false;
    canvas!.classList.remove('dragging');
    if (canvas!.hasPointerCapture(event.pointerId)) canvas!.releasePointerCapture(event.pointerId);
  }

  canvas.addEventListener(
    'pointerdown',
    (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      dragging = true;
      velocity.set(0, 0);
      lastPointer.set(event.clientX, event.clientY);
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add('dragging');
    },
    { signal: events.signal },
  );
  canvas.addEventListener(
    'pointermove',
    (event) => {
      if (!event.isPrimary) return;
      hovering = true;
      if (dragging) {
        const dx = (event.clientX - lastPointer.x) * 0.0025;
        const dy = (event.clientY - lastPointer.y) * 0.0025;
        model.rotation.y += dx;
        model.rotation.x = Math.max(-Math.PI * 0.45, Math.min(Math.PI * 0.45, model.rotation.x + dy));
        velocity.set(dx, dy);
        lastPointer.set(event.clientX, event.clientY);
      }
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((event.clientY - rect.top) / rect.height) * 2,
      );
      raycaster.setFromCamera(pointer, camera);
      model.updateMatrixWorld();
      const hit = raycaster.intersectObject(model, true)[0];
      hoverLight.intensity = hit ? 20 : 0;
      if (hit) hoverLight.position.copy(hit.point).z += 2;
      if (!frame) render();
    },
    { signal: events.signal },
  );
  canvas.addEventListener('pointerup', releasePointer, { signal: events.signal });
  canvas.addEventListener('pointercancel', releasePointer, { signal: events.signal });
  canvas.addEventListener(
    'lostpointercapture',
    () => {
      dragging = false;
      canvas.classList.remove('dragging');
    },
    { signal: events.signal },
  );
  canvas.addEventListener('pointerleave', resetHover, { signal: events.signal });
  canvas.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        paused = !paused;
        velocity.set(0, 0);
        updateControl();
        syncAnimation();
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        model.rotation.y += event.key === 'ArrowRight' ? 0.2 : -0.2;
        render();
      }
    },
    { signal: events.signal },
  );
  panel?.addEventListener(
    'pointerenter',
    () => {
      panelHovered = true;
    },
    { signal: events.signal },
  );
  panel?.addEventListener(
    'pointerleave',
    () => {
      panelHovered = false;
    },
    { signal: events.signal },
  );
  reducedMotion.addEventListener(
    'change',
    () => {
      paused = reducedMotion.matches;
      velocity.set(0, 0);
      updateControl();
      syncAnimation();
    },
    { signal: events.signal },
  );
  document.addEventListener('visibilitychange', syncAnimation, { signal: events.signal });

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(root);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    syncAnimation();
  });
  visibilityObserver.observe(root);

  function dispose() {
    if (disposed) return;
    disposed = true;
    syncAnimation();
    events.abort();
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    model.traverse((object) => {
      if (object instanceof Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) material.dispose();
      }
    });
    environment.dispose();
    renderer.dispose();
    root.dataset.state = 'fallback';
  }

  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      dispose();
    },
    { signal: events.signal },
  );
  window.addEventListener(
    'pagehide',
    (event) => {
      if (!event.persisted) dispose();
    },
    { signal: events.signal },
  );

  resize();
  root.dataset.state = 'ready';
  updateControl();
}
