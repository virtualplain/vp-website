const ease = (t, a, b) => {
  const p = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return p * p * (3 - 2 * p);
};
const move = (el, x, y) => el.setAttribute('transform', `translate(${x} ${y})`);
export const scenes = {
  boundary(root) {
    const $ = (s) => root.querySelector(s);
    if (!$('.gate')) return;
    return (t) => {
      const out = ease(t, 3.2, 4.6),
        no = ease(t, 8.9, 9.8);
      const a = $('.req-allow'),
        b = $('.req-deny');
      move(a, 215 + 385 * out, 176 - 86 * ease(out, 0.45, 1));
      a.setAttribute('opacity', t > 3 ? 1 : 0);
      // The refused request reaches the proxy and stays there.
      move(b, 215 + 121 * no, 176);
      b.setAttribute('opacity', t > 8.7 ? 1 : 0);
      root.dataset.allowed = t >= 4.6;
      root.dataset.denied = t >= 9.8;
    };
  },
  credential(root) {
    const card = root.querySelector('.request'),
      lane = root.querySelector('.lane'),
      stops = [...root.querySelectorAll('.station')];
    return (t) => {
      const pts = stops.map((s) => {
        const slot = s.querySelector('.slot');
        return [s.offsetLeft + slot.offsetLeft, s.offsetTop + slot.offsetTop];
      });
      const a = ease(t, 1.6, 3.6),
        b = ease(t, 8, 9.8);
      const at = (i) => pts[0][i] + (pts[1][i] - pts[0][i]) * a + (pts[2][i] - pts[1][i]) * b;
      card.style.transform = `translate(${at(0)}px, ${at(1)}px)`;
      card.style.setProperty('--swap', ease(t, 5, 6.2));
      lane.dataset.step = t < 3.6 ? 0 : t < 8 ? 1 : 2;
      lane.dataset.secret = t >= 4.1 && t < 8;
      lane.dataset.done = t >= 9.8;
    };
  },
};
