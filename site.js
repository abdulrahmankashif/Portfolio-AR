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
