// Text of each demo.
// Markup: {g|text} green, {r|text} red, {d|text} dim, {c|text} cyan, {b|text} bold.
const id = '94245979';
const guestPrompt = '{p|straddle@straddle:~$} ';
const curl = 'curl -sSI --max-time 10 https://example.';
export const casts = {
  // Recorded from a local build with Claude Code 2.1.347 on 2026-12-26, in a sample project.
  // Repeated status lines, parts of the reply and Git headers are cut. The project path is shorter,
  // and the pauses are longer than the real ones.
  go: {
    note: 'Shortened recording',
    duration: 34,
    poster: 26.9,
    chapters: [
      [0, 'Share the project'],
      [5.6, 'Claude works'],
      [20.2, 'Leave the guest'],
      [27.4, 'Review the commit'],
    ],
    worlds: [
      [0, 'mac', 'Mac', '~/code/shop'],
      [5.6, 'guest', 'Guest', 'Linux microVM'],
      [23, 'mac', 'Mac', '~/code/shop'],
    ],
    lines: [
      { t: 0.4, cmd: 'straddle go --image node:22-slim' },
      { t: 2.2, out: '{b|Share shop with a MicroVM?}  {d|~/code/shop, branch main}' },
      {
        t: 2.2,
        out: '  {d|It gets the committed files and their history. It cannot change your checkout.}',
      },
      { t: 2.2, ask: '{b|[Y/n]} ', cmd: 'y', wait: 1.3 },
      { t: 4.2, out: `{g|✓} {b|MicroVM    } ${id} for ~/code/shop` },
      { t: 5.6, clear: true },
      { t: 5.7, out: '{b|Claude Code} v2.1.347\n{d|Sonnet 5.5 · Claude API}\n{d|~/shop}\n ' },
      { t: 6.4, ask: '{d|❯} ', cmd: 'Add a test for an empty cart. Fix it and commit.' },
      { t: 9.6, out: ' \n  {d|Ran 1 shell command}' },
      {
        t: 11,
        out: ' \n● The bug: reduce without an initial value throws on an empty array.',
      },
      { t: 13, out: ' \n  {d|Ran 1 shell command}' },
      {
        t: 14.6,
        out: ' \n● I added a test for an empty cart, fixed the bug it exposed, and committed both as 1f14a35. All 3 tests pass.',
      },
      {
        t: 14.6,
        out: " \n  I didn't run the new test before the fix, so I haven't seen it fail.\n ",
      },
      { t: 18.8, ask: '{d|❯} ', cmd: '/exit' },
      { t: 20.2, out: ' ' },
      { t: 20.2, ask: '{p|straddle@straddle:~/shop$} ', cmd: 'git status --short' },
      { t: 21.8, ask: '{p|straddle@straddle:~/shop$} ', cmd: 'exit' },
      { t: 22.6, out: 'logout' },
      { t: 23.4, out: ` \n{d|○} ${id} stopped, and its disk stays` },
      { t: 24, out: `{g|✓} {b|Commits    } 1 new commit in {c|straddle/${id}/saved/work}` },
      { t: 24, out: `  {d|See them:  git log -p ..straddle/${id}/saved/work}` },
      { t: 24, out: `  {d|Take them: git merge straddle/${id}/saved/work}` },
      { t: 24, out: '  {d|Open it again with: straddle go}\n ' },
      { t: 27.4, cmd: `git log -p ..straddle/${id}/saved/work` },
      { t: 30, out: '    {b|Fix total() for an empty cart}\n ' },
      { t: 30, out: '{r|-  return prices.reduce(add);}\n{g|+  return prices.reduce(add, 0);}\n ' },
      {
        t: 30,
        out: "{g|+test('totals an empty cart as zero', () => {}\n{g|+  assert.equal(total([]), 0);}\n{g|+});}",
      },
    ],
  },
  // Recorded from a local build on 2026-12-26. Volatile headers and the TIME and SEQ columns are cut,
  // and the pauses are longer than the real ones.
  boundary: {
    note: 'Shortened recording',
    duration: 20,
    poster: 20,
    chapters: [
      [0, 'Allowed'],
      [6.4, 'Blocked'],
      [12.6, 'Logged'],
    ],
    lines: [
      { t: 0.4, pane: 'guest', ask: guestPrompt, cmd: curl + 'com' },
      {
        t: 4.8,
        pane: 'guest',
        out: '{g|HTTP/1.1 200 Connection Established}\n \nHTTP/2 200\ncontent-type: text/html; charset=utf-8\n ',
      },
      { t: 6.6, pane: 'guest', ask: guestPrompt, cmd: curl + 'org' },
      {
        t: 10.2,
        pane: 'guest',
        out: '{r|HTTP/1.1 403 Forbidden}\ncurl: (7) CONNECT tunnel failed, response 403',
      },
      { t: 12.8, pane: 'mac', cmd: 'straddle audit --kind egress --limit 10' },
      { t: 15.4, pane: 'mac', out: '{d|KIND          VM        DETAILS}' },
      { t: 15.4, pane: 'mac', out: '{g|egress.allow}  bfa819e5  host=example.com port=443' },
      {
        t: 15.4,
        pane: 'mac',
        out: '{r|egress.deny}   bfa819e5  host=example.org port=443 reason=policy',
      },
    ],
  },
  credential: {
    duration: 13,
    poster: 6.3,
    chapters: [
      [0, 'The guest sends a placeholder'],
      [3.6, 'Your Mac swaps in the token'],
      [8, 'GitHub gets a normal request'],
    ],
    lines: [],
  },
};
export const plain = (text) => text.replace(/\{\w\|(.*?)\}(?=\s|$)/gm, '$1');
