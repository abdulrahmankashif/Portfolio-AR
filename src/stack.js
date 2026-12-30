// The hero scene: the three layers of a web app, floating in 3D, with requests travelling between them.
// Built with: npx esbuild src/stack.js --bundle --minify --format=iife --outfile=stack.js
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Object3D, CanvasTexture, Color, Vector3,
  MeshStandardMaterial, MeshBasicMaterial, CylinderGeometry, BoxGeometry, SphereGeometry, PlaneGeometry,
  DirectionalLight, HemisphereLight, PMREMGenerator, ACESFilmicToneMapping, SRGBColorSpace, PCFShadowMap,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const box = document.querySelector('.stack');
const hero = document.querySelector('.hero');
const still = matchMedia('(prefers-reduced-motion: reduce)');

let renderer;
try { renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch { /* the picture in the page stays */ }

if (renderer) {
  const COBALT = '#2f5bff', CORAL = '#ff6b4a', SUN = '#ffc53d', MINT = '#35d0a5', ICE = '#e9efff', NIGHT = '#1a2a63';
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const camera = new PerspectiveCamera(26, 1, 0.1, 100);

  const sun = new DirectionalLight('#ffffff', 2.6);
  sun.position.set(-4, 9, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 6;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 22 });
  scene.add(sun, new HemisphereLight('#bcd0ff', '#1b2f7a', 0.9));

  const model = new Group();
  scene.add(model);
  const paint = (color, extra = {}) => new MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.05, ...extra });
  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const slab = (w, h, d, r = 0.12) => new RoundedBoxGeometry(w, h, d, 5, r);
  const layer = (y) => { const g = new Group(); g.position.y = y; g.userData.y = y; model.add(g); return g; };

  // Top: what people see. A page with a sidebar, a chart and a list.
  const page = layer(1.75);
  add(page, slab(3.7, 0.2, 2.7, 0.1), paint(ICE));
  const screen = document.createElement('canvas');
  screen.width = 1480; screen.height = 1080;
  const c = screen.getContext('2d');
  const block = (x, y, w, h, color, r = 18) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  c.fillStyle = '#f6f8ff'; c.fillRect(0, 0, 1480, 1080);
  block(0, 0, 1480, 96, '#dfe7ff', 0);
  [CORAL, SUN, MINT].forEach((color, i) => { c.fillStyle = color; c.beginPath(); c.arc(56 + i * 46, 48, 15, 0, 7); c.fill(); });
  block(230, 28, 700, 40, '#ffffff', 20);
  block(0, 96, 280, 984, '#e8eeff', 0);
  block(40, 146, 200, 46, COBALT);
  for (let i = 0; i < 5; i++) block(40, 230 + i * 66, 200 - (i % 3) * 30, 26, '#b9c7f2', 13);
  block(330, 146, 420, 42, NIGHT, 12);
  block(330, 206, 280, 22, '#aebce8', 11);
  for (let i = 0; i < 6; i++) { block(330, 806 + i * 44, 520 - (i % 3) * 70, 20, '#c5d0f3', 10); block(1240, 806 + i * 44, 180, 20, i % 3 ? '#c5d0f3' : MINT, 10); }
  const face = new CanvasTexture(screen);
  face.colorSpace = SRGBColorSpace;
  face.anisotropy = 8;
  const sheet = add(page, new PlaneGeometry(3.5, 2.5), new MeshStandardMaterial({ map: face, roughness: 0.5 }), 0, 0.102, 0);
  sheet.rotation.x = -Math.PI / 2;
  sheet.castShadow = false;
  const bars = [0.24, 0.42, 0.34, 0.6, 0.5, 0.82].map((height, i) => {
    const bar = add(page, slab(0.2, 1, 0.2, 0.04), paint(i === 5 ? CORAL : COBALT), -0.72 + i * 0.4, 0.1, 0.2);
    bar.userData.height = height;
    return bar;
  });

  // Middle: the server. Chips on a board, joined by raised tracks.
  const server = layer(0);
  add(server, slab(3.7, 0.24, 2.7, 0.12), paint(COBALT, { roughness: 0.34 }));
  const chip = paint(NIGHT, { roughness: 0.3 });
  add(server, slab(1.15, 0.28, 1.15, 0.07), chip, 0, 0.25, 0);
  add(server, slab(0.62, 0.06, 0.62, 0.03), paint(SUN, { roughness: 0.3 }), 0, 0.42, 0);
  [[-1.3, -0.75], [-1.3, 0.75], [1.3, -0.75], [1.3, 0.75]].forEach(([x, z], i) => {
    add(server, slab(0.62, 0.18, 0.5, 0.05), chip, x, 0.2, z);
    add(server, new SphereGeometry(0.05, 16, 12), new MeshBasicMaterial({ color: i % 2 ? MINT : SUN }), x + 0.17, 0.3, z + 0.1);
  });
  const track = paint('#9db5ff', { roughness: 0.3 });
  [[-1.3, -0.75], [-1.3, 0.75], [1.3, -0.75], [1.3, 0.75]].forEach(([x, z]) => {
    [-0.09, 0.09].forEach((gap) => {
      add(server, new BoxGeometry(0.62, 0.03, 0.05), track, x * 0.62, 0.13, z * 0.42 + gap);
      add(server, new BoxGeometry(0.05, 0.03, Math.abs(z) * 0.55), track, x * 0.84 + gap, 0.13, z * 0.66);
    });
  });

  // Bottom: the database.
  const data = layer(-1.75);
  add(data, slab(3.7, 0.24, 2.7, 0.12), paint(NIGHT));
  [[-1.05, 3, CORAL], [0.1, 4, ICE], [1.2, 2, MINT]].forEach(([x, count, color], n) => {
    for (let i = 0; i < count; i++) {
      add(data, new CylinderGeometry(0.44, 0.44, 0.17, 48), paint(color), x, 0.23 + i * 0.22, n === 1 ? -0.25 : 0.25);
    }
  });

  // Requests: small cubes that ride up and down between the layers.
  const paths = [[-1.62, 1.12], [1.62, 1.12], [1.62, -1.12], [-1.62, -1.12], [0, 1.16]];
  const COUNT = 20, cubes = new InstancedMesh(slab(0.11, 0.11, 0.11, 0.02), paint('#ffffff', { roughness: 0.3 }), COUNT);
  const colors = [SUN, CORAL, MINT, ICE].map((x) => new Color(x));
  for (let i = 0; i < COUNT; i++) cubes.setColorAt(i, colors[i % 4]);
  cubes.frustumCulled = false;
  model.add(cubes);
  const spot = new Object3D();

  const labels = [...box.querySelectorAll('.layer')].map((el, i) => ({ el, group: [page, server, data][i] }));
  const corner = new Vector3();
  let w = 1, h = 1, spread = 1, goal = { x: 0, y: 0 }, turn = { x: 0, y: 0 }, frame = 0, visible = true, began = 0;

  const draw = (now) => {
    if (!began) began = now;
    const t = still.matches ? 8 : (now - began) / 1000;
    const open = 1 - Math.pow(1 - Math.min(1, t / 1.6), 4);
    turn.x += (goal.x - turn.x) * 0.06; turn.y += (goal.y - turn.y) * 0.06;
    model.rotation.y = -0.62 + turn.x * 0.42 + (still.matches ? 0 : Math.sin(t * 0.35) * 0.07);
    model.rotation.x = turn.y * 0.16;
    [page, server, data].forEach((g, i) => { g.position.y = g.userData.y * open * spread + (still.matches ? 0 : Math.sin(t * 0.9 + i * 1.3) * 0.05); });
    bars.forEach((bar, i) => {
      const grow = Math.max(0.02, Math.min(1, (t - 0.7 - i * 0.09) / 0.7));
      const height = bar.userData.height * (1 - Math.pow(1 - grow, 3));
      bar.scale.y = height; bar.position.y = 0.1 + height / 2;
    });
    const floor = data.position.y + 0.15, roof = page.position.y - 0.12;
    for (let i = 0; i < COUNT; i++) {
      const [x, z] = paths[i % paths.length], up = i % 2 ? 1 : -1;
      const share = ((t * 0.16 + i * 0.381) % 1 + 1) % 1, at = up > 0 ? share : 1 - share;
      spot.position.set(x, floor + (roof - floor) * at, z);
      spot.rotation.set(t * 0.8 + i, t * 0.6, 0);
      spot.scale.setScalar(open * Math.min(1, Math.sin(share * Math.PI) * 5));
      spot.updateMatrix(); cubes.setMatrixAt(i, spot.matrix);
    }
    cubes.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
    // Pin each label beside the right corner of its layer.
    labels.forEach(({ el, group }) => {
      corner.set(1.9, 0, -1.4).applyMatrix4(group.matrixWorld).project(camera);
      el.style.transform = `translate(${((corner.x + 1) / 2) * w}px, ${((1 - corner.y) / 2) * h}px)`;
    });
  };
  const loop = (now) => { draw(now); frame = visible && !still.matches ? requestAnimationFrame(loop) : 0; };
  const start = () => { if (!frame) frame = requestAnimationFrame(loop); };

  new ResizeObserver(() => {
    w = box.clientWidth; h = box.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h);
    camera.aspect = w / h;
    // Leave room on the right for the labels, except on narrow screens, where they are hidden.
    const side = innerWidth > 1240 ? 0.38 : 0;
    // Step back far enough for the whole model to fit the shorter side.
    const far = Math.max(14.4, 13.2 / camera.aspect);
    camera.position.set(0, far * 0.5, far * 0.87);
    camera.position.x = side; camera.lookAt(side, 0.05, 0);
    camera.updateProjectionMatrix();
    draw(performance.now());
    start();
  }).observe(box);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(box);
  still.addEventListener('change', start);
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    goal = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
  });
  hero.addEventListener('pointerleave', () => { goal = { x: 0, y: 0 }; });
  renderer.domElement.addEventListener('webglcontextlost', () => box.classList.remove('live'));

  box.append(renderer.domElement);
  box.classList.add('live');
}
