// Each unit of progress adds a cell. Interpolate the same landscape in both directions.
function paint(root, t) {
  const get = (s) => root.querySelector(s),
    clamp = (n) => Math.min(1, Math.max(0, n)),
    a = clamp(t),
    b = clamp(t - 1);
  const transform = (el, x, y, s) =>
    el.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + s + ')');
  transform(
    get('.setting-sun'),
    435 + 130 * a + 102 * b,
    280 - 32 * a - 58 * b,
    1.45 - 0.35 * a - 0.17 * b,
  );
  transform(
    get('.mesh'),
    -605 + 130 * a + 205 * b,
    154 - 10 * a + 10 * b,
    0.99 - 0.09 * a - 0.09 * b,
  );
  const pts = [
    [410 - 184 * a - 98 * b, 295 + 45 * a + 42 * b, 0.76 - 0.32 * a - 0.15 * b],
    [594 - 165 * b, 227 + 30 * b, 0.37 - 0.09 * b],
    [687, 153, 0.25],
  ];
  root.querySelectorAll('.node').forEach((el, i) => {
    const [x, y, s] = pts[i],
      v = [1, a, b][i];
    transform(el, x, y + 40 * (1 - v), s);
    el.setAttribute('opacity', v);
    transform(el.querySelector('.label'), 0, -227, 1 / s);
  });
  root.querySelectorAll('.route').forEach((el, i) => {
    const [x, y] = pts[i],
      [u, v] = pts[i + 1],
      k = [a, b][i];
    el.setAttribute(
      'd',
      'M' + x + ' ' + y + ' Q' + (x + u) / 2 + ' ' + (v - 98) + ' ' + u + ' ' + v,
    );
    el.setAttribute('opacity', k);
    el.setAttribute('stroke-dashoffset', -k * 60);
  });
}
function run() {
  const stage = document.querySelector('.stage'),
    steps = [...document.querySelectorAll('.story section')];
  let prev = -1;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function draw() {
    const mobile = innerWidth <= 900;
    const y = mobile ? stage.offsetHeight + steps[0].offsetHeight * 0.39 : innerHeight * 0.5;
    const points = steps.map(
      (e) => e.getBoundingClientRect().top + e.offsetHeight * (mobile ? 0.39 : 0.5),
    );
    const i = points[1] > y ? 0 : 1;
    let t = i + Math.min(1, Math.max(0, (y - points[i]) / (points[i + 1] - points[i])));
    const n = Math.floor(t),
      p = Math.min(1, Math.max(0, (t - n - 0.21) / 0.58));
    t = n + p * p * (3 - 2 * p);
    if (reducedMotion.matches) t = Math.round(t);
    if (prev !== t) paint(stage, t);
    prev = t;
  }
  draw();
  addEventListener('resize', draw);
  reducedMotion.addEventListener('change', draw);
  addEventListener('scroll', draw, { passive: true });
  document.fonts.ready.then(draw);
}

run();
