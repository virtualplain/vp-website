// Text of each demo.
// Markup: {g|text} green, {r|text} red, {d|text} dim, {c|text} cyan, {b|text} bold.
const id = '94245979';
const webId = '45800fc3';
const shopPrompt = '{p|straddle@straddle:~/shop$} ';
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
  // Recorded from a local build on 2026-12-26, in one session with the review demo. A browser on the
  // Mac loaded the page and changed after the edit. The set-up, some Vite output and the end of the
  // server are cut, and the pauses are longer than the real ones.
  ports: {
    note: 'Shortened recording',
    duration: 21,
    poster: 16.5,
    chapters: [
      [0, 'Start the server'],
      [5, 'Forward the port'],
      [10.5, 'Edit the page'],
      [16.8, 'Close the port'],
    ],
    lines: [
      { t: 0.4, pane: 'guest', ask: shopPrompt, cmd: 'npm run dev < /dev/null &' },
      {
        t: 2.6,
        pane: 'guest',
        out: '  {g|VITE v8.4.6}  ready in 73 ms\n  ➜  Local:   {c|http://localhost:5173/}\n ',
      },
      { t: 5.2, pane: 'mac', cmd: 'straddle forward 5173' },
      { t: 7, pane: 'mac', out: `127.0.0.1:5173 -> shop (${webId}) 127.0.0.1:5173\n ` },
      { t: 8.4, pane: 'browser', out: 'Your cart is empty' },
      {
        t: 10.7,
        pane: 'guest',
        ask: shopPrompt,
        cmd: "sed -i 's/Your cart is empty/Start with a coffee/' index.html",
      },
      {
        t: 14,
        pane: 'guest',
        out: '{d|4:57:14 PM} {c|[vite]} (client) {g|page reload} index.html',
      },
      { t: 14.2, pane: 'browser', clear: true },
      { t: 14.2, pane: 'browser', out: 'Start with a coffee' },
      { t: 17, pane: 'mac', cmd: 'straddle forward stop 5173' },
      { t: 19, pane: 'mac', out: `closed 127.0.0.1:5173 -> shop (${webId}) 127.0.0.1:5173` },
    ],
  },
  // Git output from a disposable repo with a sample collected ref. Headers omitted.
  recover: {
    note: 'Git walkthrough',
    duration: 22,
    poster: 19,
    chapters: [
      [0, 'Inspect'],
      [7, 'Check the branch'],
      [11, 'Apply'],
      [16, 'Review'],
    ],
    lines: [
      { t: 0.2, cmd: `git show straddle/${webId}/saved/uncommitted` },
      { t: 2.6, out: '    Uncommitted files of work\n ' },
      { t: 3.8, out: '+++ b/review-note.txt\n@@ -0,0 +1 @@\n{g|+Review the cart}\n ' },
      { t: 7, cmd: 'git status --short --branch' },
      { t: 9, out: '## main' },
      { t: 11, cmd: `git cherry-pick --no-commit straddle/${webId}/saved/uncommitted` },
      { t: 16, cmd: 'git diff --cached' },
      {
        t: 17.5,
        out: 'new file mode 100644\n+++ b/review-note.txt\n@@ -0,0 +1 @@\n{g|+Review the cart}',
      },
      { t: 19.3, cmd: 'git status --short' },
      { t: 20.7, out: '{g|A}  review-note.txt' },
    ],
  },
  // The same session as the ports demo. The boot messages and Git headers are cut.
  review: {
    note: 'Shortened recording',
    duration: 34,
    poster: 24.8,
    chapters: [
      [0, 'Save the work'],
      [11.8, 'Leave the guest'],
      [17.3, 'Inspect the changes'],
      [25, 'Merge'],
    ],
    worlds: [
      [0, 'guest', 'Guest', 'Linux microVM'],
      [13.4, 'mac', 'Mac', '~/code/shop'],
    ],
    lines: [
      { t: 0.4, ask: shopPrompt, cmd: 'git status --short' },
      { t: 1.9, out: ' M index.html' },
      { t: 2.8, ask: shopPrompt, cmd: 'git commit -am "Suggest a coffee in the empty cart"' },
      {
        t: 5.8,
        out: `[agents/${webId}/work 634ba94] Suggest a coffee in the empty cart\n 1 file changed, 1 insertion(+), 1 deletion(-)`,
      },
      { t: 7, ask: shopPrompt, cmd: 'git status --short' },
      { t: 8.5, ask: shopPrompt, cmd: 'git log -1 --oneline' },
      {
        t: 10,
        out: `634ba94 (HEAD -> agents/${webId}/work) Suggest a coffee in the empty cart`,
      },
      { t: 12, ask: shopPrompt, cmd: 'exit' },
      { t: 12.8, out: 'logout' },
      { t: 13.6, out: ` \n{d|○} ${webId} stopped, and its disk stays` },
      { t: 14.2, out: `{g|✓} {b|Commits    } 1 new commit in {c|straddle/${webId}/saved/work}` },
      { t: 14.2, out: `  {d|See them:  git log -p ..straddle/${webId}/saved/work}` },
      { t: 14.2, out: `  {d|Take them: git merge straddle/${webId}/saved/work}` },
      { t: 14.2, out: '  {d|Open it again with: straddle go}\n ' },
      { t: 17.5, cmd: `git log -p ..straddle/${webId}/saved/work` },
      { t: 20, out: '    {b|Suggest a coffee in the empty cart}\n ' },
      {
        t: 20,
        out: '   <body>\n{r|-    <h1>Your cart is empty</h1>}\n{g|+    <h1>Start with a coffee</h1>}\n ',
      },
      { t: 25.2, cmd: 'git status --short --branch' },
      { t: 27.2, out: '## main' },
      { t: 28.2, cmd: `git merge straddle/${webId}/saved/work` },
      {
        t: 30.6,
        out: 'Updating 8cc37b5..634ba94\nFast-forward\n index.html | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)',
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
