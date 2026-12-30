// Kites over the skyline. They sway on their own and lean toward the pointer.
(() => {
  const svg = document.querySelector('.kites'), hero = document.querySelector('.hero');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';
  // x, y: resting place as a share of the hero. to: where the string meets the rooftops.
  const kites = [
    { x: 0.80, y: 0.21, size: 1.25, body: '#c2185b', tail: '#ffc233', to: 0.58, pull: 0.09, speed: 0.7 },
    { x: 0.62, y: 0.35, size: 0.72, body: '#ffb300', tail: '#0c7a55', to: 0.74, pull: 0.05, speed: 0.9 },
    { x: 0.93, y: 0.40, size: 0.58, body: '#0c7a55', tail: '#fff3d6', to: 0.86, pull: 0.035, speed: 1.1 },
  ].map((k) => {
    const string = svg.appendChild(document.createElementNS(NS, 'path')), g = svg.appendChild(document.createElementNS(NS, 'g'));
    string.setAttribute('fill', 'none'); string.setAttribute('stroke', '#17233d'); string.setAttribute('style', 'stroke-opacity:var(--string)');
    g.innerHTML = `<path fill="${k.body}" d="M0-62 68 0 0 66-68 0Z"/><path fill="#fff" fill-opacity=".22" d="M0-62 68 0H-68Z"/><path fill="${k.tail}" d="M0 50 22 88H-22Z"/>
      <path fill="none" stroke="#17233d" stroke-opacity=".55" stroke-width="2.5" d="M0-62V88M-68 0Q0-58 68 0"/>`;
    return { ...k, string, g, dx: 0, dy: 0 };
  });
  const skyline = document.querySelector('.day');
  let w, h, pointer = null, frame = 0, visible = true;
  const draw = (now) => {
    const t = now / 1000, scale = Math.min(1, Math.max(0.5, w / 1300));
    for (const k of kites) {
      const goalX = pointer ? (pointer.x - k.x * w) * k.pull * 2 : 0, goalY = pointer ? (pointer.y - k.y * h) * k.pull * 2 : 0;
      k.dx += (goalX - k.dx) * 0.04; k.dy += (goalY - k.dy) * 0.04;
      const x = (w < 820 && k.x < 0.7 ? 0.68 : k.x) * w + k.dx + Math.sin(t * k.speed) * 16 * scale, y = (w < 820 ? (k.x < 0.7 ? 0.075 : k.y * 0.36 + 0.03) : k.y) * h + k.dy + Math.sin(t * k.speed * 1.7 + k.x * 9) * 9 * scale;
      const tilt = 12 + Math.sin(t * k.speed + 0.6) * 7 + k.dx * 0.12, endX = (w < 820 ? 0.82 + k.to * 0.15 : k.to) * w, endY = skyline.offsetTop + skyline.offsetHeight * 0.45;
      k.g.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt}) scale(${k.size * scale})`);
      k.string.setAttribute('d', `M${x} ${y}Q${x + (endX - x) * 0.25} ${y + (endY - y) * 0.75} ${endX} ${endY}`);
    }
  };
  const loop = (now) => { draw(now); frame = visible && !still.matches ? requestAnimationFrame(loop) : 0; };
  const start = () => { if (!frame) frame = requestAnimationFrame(loop); };
  new ResizeObserver(() => { w = hero.clientWidth; h = hero.clientHeight; svg.style.setProperty('--string', w < 820 ? 0.22 : 0.45); draw(performance.now()); }).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(hero);
  still.addEventListener('change', start);
  hero.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { const r = hero.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top }; } });
  hero.addEventListener('pointerleave', () => { pointer = null; });
})();

// The knee sketch: the slider bends the joint and compares it with the limit.
(() => {
  const LIMIT = 100, box = document.querySelector('.knee'), input = box.querySelector('input'), $ = (s) => box.querySelector(s);
  const point = (deg, r) => { const a = deg * Math.PI / 180; return `${220 + r * Math.cos(a)} ${130 + r * Math.sin(a)}`; };
  const arc = (deg, r) => `M${point(0, r)}A${r} ${r} 0 0 1 ${point(deg, r)}`;
  $('.range').setAttribute('d', `${arc(LIMIT, 178)}L220 130Z`);
  const update = () => {
    const deg = Number(input.value), past = deg > LIMIT, status = $('.reading span'), text = past ? 'Past the limit' : 'Within the limit';
    box.querySelectorAll('.shin').forEach((g) => { g.style.transform = `rotate(${deg}deg)`; });
    $('.arc').setAttribute('d', arc(Math.max(deg, 0.1), 64)); $('output').textContent = `${deg}°`;
    box.classList.toggle('past', past); if (status.textContent !== text) status.textContent = text;
  };
  input.addEventListener('input', update); update();
})();
