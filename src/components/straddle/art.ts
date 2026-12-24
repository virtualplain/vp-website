const loop = (n: number, fn: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join('');

const path = (d: string, s: string, f = 'none', width = 1) =>
  `<path d="${d}" stroke="${s}" fill="${f}" stroke-width="${width}" stroke-linejoin="round"/>`;
const txt = (x: number, y: number, t: string, c = '#ffbc92', size = 13) =>
  `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-family="IBM Plex Mono,monospace">${t}</text>`;
const ink = '#171a1e';
export function cell() {
  const pt = (x: number, y: number, z: number) =>
    [350 + (x - y) * 0.866, 368 + (x + y) * 0.48 - z].map((v) => v.toFixed(2)).join(',');
  const line = (a: [number, number, number], b: [number, number, number], c = '#4e555b', w = 1) =>
    path('M' + pt(...a) + 'L' + pt(...b), c, 'none', w);
  function plate(
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    h: number,
    face: string,
    side: string,
    top: string,
    stroke: string,
  ) {
    const a = pt(x, y, z),
      b = pt(x + w, y, z),
      c = pt(x + w, y + d, z),
      e = pt(x, y + d, z);
    return (
      path('M' + a + 'L' + b + 'L' + c + 'L' + e + 'Z', stroke, top, 1.25) +
      path(
        'M' + e + 'L' + c + 'L' + pt(x + w, y + d, z - h) + 'L' + pt(x, y + d, z - h) + 'Z',
        stroke,
        face,
        1.25,
      ) +
      path(
        'M' + b + 'L' + c + 'L' + pt(x + w, y + d, z - h) + 'L' + pt(x + w, y, z - h) + 'Z',
        stroke,
        side,
        1.25,
      )
    );
  }
  let body = '';
  body +=
    plate(-164, -164, -12, 328, 328, 17, '#252c33', '#1b2128', '#323b42', '#798691') +
    plate(-164, -164, 16, 328, 328, 14, '#252c33', '#1b2128', '#232a31', '#bec8cd');
  body += loop(
    16,
    (i) =>
      line([-160 + i * 20, -160, 17], [-160 + i * 20, 160, 17], '#39444b') +
      line([-160, -160 + i * 20, 17], [160, -160 + i * 20, 17], '#39444b'),
  );
  for (const [x, y, h, n] of [
    [-136, -136, 108, 1],
    [-136, 14, 80, 2],
    [14, -136, 140, 3],
    [14, 14, 102, 4],
  ]) {
    body += plate(x - 4, y - 4, 30, 128, 128, 10, '#515960', '#333b42', '#171a1e', '#f0b08a');
    body += loop(4, (i) =>
      line(
        [x + 120 * (i % 2), y + 120 * Math.floor(i / 2), 30],
        [x + 120 * (i % 2), y + 120 * Math.floor(i / 2), 60],
        '#f2b386',
      ),
    );
    const lit = n === 3,
      color = lit ? '#ffc29b' : '#a2b0bc';
    body += plate(
      x,
      y,
      60 + h,
      120,
      120,
      h,
      lit ? '#ed9059' : '#34404a',
      lit ? '#a85127' : '#222930',
      lit ? '#ffb786' : '#47535c',
      color,
    );
    body += loop(
      11,
      (i) =>
        line(
          [x + i * 10 + 10, y + 120, 60],
          [x + i * 10 + 10, y + 120, 60 + h],
          lit ? '#bd663b' : '#53606a',
        ) +
        line(
          [x + 120, y + i * 10 + 10, 60],
          [x + 120, y + i * 10 + 10, 60 + h],
          lit ? '#763d22' : '#404a53',
        ),
    );
    body += loop(
      9,
      (i) =>
        line(
          [x, y + 120, 60 + (h * (i + 1)) / 10],
          [x + 120, y + 120, 60 + (h * (i + 1)) / 10],
          lit ? '#c87545' : '#53606a',
        ) +
        line(
          [x + 120, y, 60 + (h * (i + 1)) / 10],
          [x + 120, y + 120, 60 + (h * (i + 1)) / 10],
          lit ? '#994620' : '#404a53',
        ),
    );
    const [cx, cy] = pt(x + 60, y + 60, 60 + h).split(',');
    body += `<g transform="translate(${cx} ${cy}) matrix(.866 .48 -.866 .48 0 0)">${txt(-36, 7, 'VM 0' + n, lit ? ink : '#e4e9ed', 21)}</g>`;
  }
  return body;
}
export function terrain() {
  const project = (i: number, j: number) => {
    const z = j / 39,
      x = 720 + (i - 56) * (14 + z * 18),
      hill = (a: number, b: number, c: number, d: number) =>
        Math.exp(-(((x - a) / c) ** 2 + ((z - b) / d) ** 2));
    return (
      x.toFixed(1) +
      ',' +
      (
        429 +
        236 * z * z -
        203 * hill(1270, 0.23, 228, 0.26) -
        82 * hill(760, 0.21, 196, 0.23) -
        110 * hill(970, 0.62, 241, 0.25) -
        50 * hill(100, 0.45, 250, 0.29) +
        9 * Math.sin(x / 80 + z * 9)
      ).toFixed(1)
    );
  };
  const rows = Array.from({ length: 40 }, (_, j) =>
    Array.from({ length: 113 }, (_, i) => project(i, j)),
  );
  // Paint strips from back to front and skip grid lines outside both viewports.
  return loop(39, (j) => {
    const count = Math.ceil(780 / (14 + (j / 39) * 18));
    const near = rows[j + 1].slice(56 - count, 57 + count);
    const far = rows[j].slice(56 - count, 57 + count);
    const lines = far.map((point, i) => 'M' + point + 'L' + near[i]).join('');
    return path(
      'M' + far.join(' ') + 'L' + near.reverse().join(' ') + 'Z' + lines,
      'currentColor',
      'var(--paper)',
      0.86,
    );
  });
}
