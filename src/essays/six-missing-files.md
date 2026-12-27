---
title: The agent changed six files. Where did they go?
searchTitle: Recover a coding agent’s uncommitted work
description: A warning arrived too late to be useful. Here’s how Straddle now brings unfinished work home without disturbing the guest checkout.
topic: Straddle
art: 5
published: "2027-01-12T09:00:00Z"
image: /social/six-missing-files.png
---

<p class="lead">Claude had changed six files. We quit Claude, typed <code>exit</code> and went looking for the diff on the Mac. There wasn’t one.</p>

The six files were still on the microVM’s disk. Opening the project again brought them back. Straddle had done exactly what we’d designed it to do. It had collected every commit the agent made.

The agent had made zero commits.

## A warning with no useful answer

The old shutdown message told us how many files had changed and where they would stay. By the time it appeared, the shell where we could have typed `git commit` was already gone.

We went back in to commit the files. Git asked who we were.

These are small interruptions when you know how the system works. On a first run they make it remarkably difficult to answer a simple question. Is it safe to throw this machine away?

One possible fix was to ask whether to save the files each time someone typed `exit`. But a guest can also stop because someone ran `straddle stop` from another terminal. There may be no one sitting at the guest prompt to answer.

So we changed what a clean stop saves.

## The file with two different edits

Imagine changing the heading on a page, staging that edit, then changing the same heading again. You now have three versions of one file. There’s the last commit, the version in Git’s staging area and the version on disk.

A shutdown routine that runs `git add -A` in your checkout would replace the carefully staged version with the last one. A routine that commits only the staging area would leave your latest edit behind.

Straddle v0.4.0 uses a temporary Git index. An index is the list of file versions Git will use to build a commit. The guest agent starts the temporary one at the current commit, adds the working files to it and writes a snapshot commit. It sends that commit to a separate local branch in the cell.

The guest’s own index, working files and current branch stay where you left them. The snapshot records the final contents. It can’t tell you which lines you had staged.

<figure id="illustration" class="plate ledger">
  <div class="sheets">
    <div><small>01 / Last commit</small>Your basket</div>
    <div><small>02 / Staged</small>Your cart</div>
    <div><small>03 / Working file</small>Your cart is empty</div>
  </div>
  <div class="snapshot"><small>↓ Temporary index → saved/uncommitted</small><del>− Your basket</del><ins>+ Your cart is empty</ins></div>
  <figcaption>The snapshot diff skips the middle sheet. The staged heading still exists in the guest.</figcaption>
</figure>

## Try it with one file

In an **unused** directory on your Mac, make a small repository. You’ll need [Straddle](/straddle/docs/) and a Git identity.

<details id="commands" class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Create the demo repository</strong></summary>

```sh
mkdir ~/straddle-snapshot-demo
cd ~/straddle-snapshot-demo
git init
echo "Your basket" > heading.txt
echo "scratch.log" > .gitignore
git add heading.txt .gitignore
git commit -m "Start with a basket heading"
straddle go --no-agent
```

</details>

In the guest, stage one heading, leave a second on disk and add two new files.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Guest</span><strong>Stage one edit and leave another on disk</strong></summary>

```sh
echo "Your cart" > heading.txt
git add heading.txt
echo "Your cart is empty" > heading.txt
echo "Link back to the shop" > review.txt
echo "Local test output" > scratch.log
git status --short
exit
```

</details>

Back on the Mac, find the **Files** line. Use the printed microVM ID in place of `ID`.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Inspect the saved patch</strong></summary>

```sh
git show straddle/ID/saved/uncommitted
```

</details>

Look for “Your cart is empty” and the new review note. The ignored log should be absent. Take a moment to check what else is in the patch. A new file full of credentials would come back too if Git didn’t ignore it. Ignore rules don’t protect files you already track.

Before taking the patch, run `straddle go --no-agent` again in the same Mac checkout. In the guest, ask Git for the staged version and the shell for the file on disk.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Guest</span><strong>Compare the index with the file on disk</strong></summary>

```sh
git show :heading.txt
cat heading.txt
```

</details>

You should see “Your cart” followed by “Your cart is empty”. That first answer is the reason for the temporary index.

## What you can take home

Exit cleanly again. On your Mac, check that the working tree is clean. If the guest made regular commits, [review and merge those first](/straddle/docs/collect/). Then, if you want the unfinished edits, apply them without creating a commit.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Apply the snapshot without committing</strong></summary>

```sh
git cherry-pick --no-commit straddle/ID/saved/uncommitted
git diff --cached
```

</details>

A clean stop gives us a chance to make this copy. A crash, timeout or failed save can leave the only copy on the guest disk. A later save can also replace the snapshot. Keep the guest until you’ve checked the files you care about.

The best time to find out whether you can delete a machine is while you still have it.

[Recover unfinished work after a failed save](/straddle/docs/recover/#missing)
