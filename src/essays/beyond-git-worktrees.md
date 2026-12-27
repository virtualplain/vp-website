---
art: 3
published: "2026-12-26T23:15:54Z"
image: /social/beyond-git-worktrees.png
title: Two agents, one machine. Beyond Git worktrees.
searchTitle: Git worktrees vs microVMs for coding agents
topic: Straddle
description: Give two coding agents the same bug, the same starting commit and the same port. Compare their fixes without disturbing your checkout.
---

<p class="lead">Both agents say the fix is ready. Both tell you to open <code>localhost:5173</code>. Which one are you looking at?</p>

Git worktrees make it easy to give each agent a directory of its own. One can change the shopping cart while the other rewrites the checkout page. You can keep working on your branch without stashing anything.

Then both agents start the development server.

The first gets port 5173. The second might fail, pick another port or find a perfectly healthy server already running. That last one is particularly awkward. An agent can run a browser test against the other agent’s fix and report that its own code works.

You can give each worktree a port. Once the project needs a database, you might give each one a database name too. Soon you have a little script that allocates resources, writes an environment file and remembers what to clean up when a branch goes away.

One question behind [Straddle](/straddle/) was how much of that bookkeeping we could leave to the operating system.

## What does each agent get?

Here’s the comparison for two ordinary Git worktrees running under the same Mac account and two Straddle microVMs on that Mac.

<table>
  <thead>
    <tr><th scope="col">Capability</th><th scope="col">Git worktrees</th><th scope="col">Straddle microVMs</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Working files</th><td>Separate directories</td><td>Separate clones</td></tr>
    <tr><th scope="row">Operating system</th><td>Shared macOS</td><td>Linux per guest</td></tr>
    <tr><th scope="row">Dependencies</th><td>Local installs can differ</td><td>Separate tools and installs per guest</td></tr>
    <tr><th scope="row">Port 5173</th><td>Shared on the Mac</td><td>Available in each guest</td></tr>
    <tr><th scope="row">Writable storage</th><td>Mac account permissions</td><td>A disk per guest</td></tr>
    <tr><th scope="row">Credentials</th><td>Whatever the process inherits</td><td>Grants set by policy</td></tr>
    <tr><th scope="row">Outbound access</th><td>Host network rules</td><td>Cell rules plus guest policy</td></tr>
    <tr><th scope="row">Code review</th><td>Compare branches</td><td>Compare saved work</td></tr>
  </tbody>
</table>

A worktree is a good fit for a second branch of a Mac app you need to build in Xcode. It’s quick to create and uses the tools you already have. Two Linux guests take time to boot, need memory and disk space, and won’t run Xcode.

For a web app where both agents need to install packages, start services and run tests, I’d give each its own machine. I’d also check [what the default policy grants](/straddle/docs/policy/#git-grants). Two separate guests can still have permission to push to the same GitHub repository.

## One bug, two reasonable answers

Our little shop crashes when a customer removes the last item from their cart. The code adds up the prices with `reduce`. Give it an empty list and it has no value to start from.

One agent proposes showing a total of £0.00. The other suggests an invitation to add the first item. Both fixes stop the crash. We’d like to see both before deciding.

You can play both parts in two terminals. You’ll need [Straddle v0.4.0](/straddle/docs/#install) on an Apple silicon Mac and Git configured for commits. This exercise uses a local repository and the Node.js image. You can leave Claude and GitHub out of it.

In the first Mac terminal, create a disposable shop. Start with an unused directory name so you don’t overwrite an existing project.

<details id="commands" class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Create the demo shop</strong></summary>

```sh
mkdir ~/straddle-cart-demo && cd ~/straddle-cart-demo
git init
cat > cart.cjs <<'JS'
module.exports = prices => {
  const total = prices.reduce((a, b) => a + b)
  return 'Total £' + total.toFixed(2)
}
JS
cat > server.cjs <<'JS'
const cart = require('./cart.cjs')
require('node:http').createServer((req, res) => {
  res.end(cart([]))
}).listen(5173, '127.0.0.1')
JS
git add cart.cjs server.cjs
git commit -m "Show the cart total"
```

</details>

Leave a note on the Mac and start the first guest. Confirm sharing when prompted. Straddle copies committed history, so the note stays behind.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Leave a local note and start the first guest</strong></summary>

```sh
echo "Ask about delivery charges" > notes.txt
git status --short
straddle go --no-agent --image node:22
```

</details>

In the guest, run the one-line test below. You should see `Reduce of empty array with no initial value`.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Guest</span><strong>Reproduce the empty cart error</strong></summary>

```sh
node -p "require('./cart.cjs')([])"
```

</details>

Give the sum a starting value of zero. Commit the fix and leave the server running.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Guest</span><strong>Start the total at zero in the first guest</strong></summary>

```sh
cat > cart.cjs <<'JS'
module.exports = prices => {
  const total = prices.reduce((a, b) => a + b, 0)
  return 'Total £' + total.toFixed(2)
}
JS
node -p "require('./cart.cjs')([])"
git commit -am "Start the total at zero"
node server.cjs
```

</details>

In the **second Mac terminal**, ask for a new guest. Without `--new`, Straddle would try to return you to the first one.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Start a second guest</strong></summary>

```sh
cd ~/straddle-cart-demo
straddle go --new --no-agent --image node:22
```

</details>

Run the same test here. It should still fail. The first agent’s commit is already in Git inside its guest, but the branch on the Mac hasn’t moved.

This time, handle the empty cart before adding up the prices.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Guest</span><strong>Show an invitation in the second guest</strong></summary>

```sh
cat > cart.cjs <<'JS'
module.exports = prices => {
  if (!prices.length) return 'Add your first item'
  const total = prices.reduce((a, b) => a + b)
  return 'Total £' + total.toFixed(2)
}
JS
node -p "require('./cart.cjs')([])"
git commit -am "Invite the customer to add an item"
node server.cjs
```

</details>

The first terminal should show `Total £0.00` and the second `Add your first item`. Both servers can now listen on `127.0.0.1:5173`. Each one has its own loopback interface. If you want to see both from the Mac, [forward the two guests to different Mac ports](/straddle/docs/ports/#mapping). You only have to choose those ports when you want to bring the previews together.

## Which fix would you merge?

In **each guest**, press **Ctrl+C** to stop Node, then type `exit` to shut down cleanly. Each terminal should print a different branch ending in `/saved/work`.

On the Mac, replace `FIRST` and `SECOND` with the printed microVM IDs.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Compare the two fixes</strong></summary>

```sh
git status --short
git diff straddle/FIRST/saved/work straddle/SECOND/saved/work
```

</details>

The only thing in the status output should still be `?? notes.txt`. Both fixes are available for review, and neither has touched the file you left on the Mac.

I’d take the second fix for this shop, then ask the agent to turn “Add your first item” into a link back to the catalogue. If we were writing a function to calculate an invoice total, I’d take the first. Zero is exactly the answer I’d want from that function.

Once you’ve [reviewed and merged the work you want](/straddle/docs/collect/), you can [remove the two guest disks](/straddle/docs/sessions/#stop-or-delete) and keep the commits on your Mac.
