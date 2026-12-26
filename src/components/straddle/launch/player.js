import { casts } from './casts.js';
import { scenes } from './scenes.js';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const RATE = 24; // Typed characters per second.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const markup = (s) => esc(s).replace(/\{(\w)\|(.*?)\}(?=\s|$)/gm, '<span class="t-$1">$2</span>');
const clock = (t) => '0:' + String(Math.floor(t)).padStart(2, '0');

// Everything on screen is a function of the time, so a reader can scrub in both directions.
function screen(lines, t, terminal) {
  let start = 0;
  lines.forEach((l, i) => l.clear && l.t <= t && (start = i + 1));
  const shown = lines.slice(start).filter((l) => l.t <= t);
  let html = '';
  shown.forEach((l, i) => {
    if (l.out !== undefined) return void (html += `<div>${markup(l.out)}</div>`);
    const n = Math.max(0, Math.floor((t - l.t - (l.wait ?? 0.3)) * RATE));
    const caret = i === shown.length - 1 ? '<i class="caret"></i>' : '';
    html += `<div>${l.ask ? markup(l.ask) : '<span class="t-p">$</span> '}${esc(l.cmd.slice(0, n))}${caret}</div>`;
  });
  if (!terminal) return html;
  return html || '<div><span class="t-p">$</span> <i class="caret"></i></div>';
}

for (const root of document.querySelectorAll('[data-cast]')) {
  const cast = casts[root.dataset.cast];
  const $ = (s) => root.querySelector(s);
  const toggle = $('.toggle'),
    range = $('input[type=range]'),
    chapters = [...root.querySelectorAll('.chapters button')];
  const panes = [...root.querySelectorAll('[data-pane]')].map((el) => ({
    el,
    lines: cast.lines.filter((l) => (l.pane ?? 'main') === el.dataset.pane),
  }));
  const scene = scenes[root.dataset.cast]?.(root);
  let t = 0,
    playing = false,
    last = 0,
    touched = false,
    heldOffscreen = false;

  function render() {
    for (const p of panes) {
      const html = screen(p.lines, t, p.el.dataset.pane !== 'browser');
      if (html === p.html) continue;
      p.el.innerHTML = p.html = html;
      p.el.scrollTop = p.el.scrollHeight;
    }
    if (cast.worlds) {
      const [, world, name, place] = cast.worlds.findLast((w) => w[0] <= t);
      if (root.dataset.world !== world) {
        root.dataset.world = world;
        $('.place').innerHTML = `<b>${name}</b> ${place}`;
      }
    }
    const now = cast.chapters.findLastIndex((c) => c[0] <= t + 0.01);
    chapters.forEach((b, i) => b.setAttribute('aria-current', i === now ? 'step' : 'false'));
    range.value = t;
    range.style.setProperty('--at', (t / cast.duration) * 100 + '%');
    range.setAttribute(
      'aria-valuetext',
      `${clock(t)} of ${clock(cast.duration)}, ${cast.chapters[now][1]}`,
    );
    $('.time').textContent = `${clock(t)} / ${clock(cast.duration)}`;
    scene?.(t);
  }
  function frame(now) {
    if (!playing) return;
    t = Math.min(cast.duration, t + Math.min(0.1, Math.max(0, now - last) / 1000));
    last = now;
    render();
    if (t >= cast.duration) return set(false);
    requestAnimationFrame(frame);
  }
  function set(on) {
    playing = on;
    toggle.dataset.state = on ? 'pause' : t >= cast.duration ? 'replay' : 'play';
    toggle.setAttribute(
      'aria-label',
      on ? 'Pause demo' : t >= cast.duration ? 'Replay demo' : 'Play demo',
    );
    if (on) {
      if (t >= cast.duration) t = 0;
      last = performance.now();
      requestAnimationFrame(frame);
    }
  }
  const seek = (to, play) => {
    touched = true;
    heldOffscreen = false;
    t = to;
    set(play);
    render();
  };
  toggle.onclick = () => {
    touched = true;
    heldOffscreen = false;
    set(!playing);
    render();
  };
  range.oninput = () => seek(+range.value, false);
  // With reduced motion, a chapter shows its finished state and does not play.
  const open = (i) =>
    reduced.matches
      ? seek((cast.chapters[i + 1]?.[0] ?? cast.duration + 0.05) - 0.05, false)
      : seek(cast.chapters[i][0], true);
  chapters.forEach((b, i) => (b.onclick = () => open(i)));
  document.querySelectorAll(`[data-seek="${root.dataset.cast}"]`).forEach((b) => {
    b.onclick = () => {
      root.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'auto' : 'smooth' });
      open(+b.dataset.chapter);
    };
  });
  t = reduced.matches ? cast.poster : 0;
  set(false);
  render();
  addEventListener('resize', render);
  document.fonts.ready.then(render);
  new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting && playing) {
        heldOffscreen = true;
        set(false);
      } else if (
        e.intersectionRatio >= 0.45 &&
        !playing &&
        (heldOffscreen || (!touched && !reduced.matches))
      ) {
        touched = true;
        heldOffscreen = false;
        set(true);
      }
    },
    { threshold: [0, 0.45] },
  ).observe($('.watch') ?? root);
}
