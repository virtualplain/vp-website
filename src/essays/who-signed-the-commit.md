---
title: Who signed the agent’s commit?
searchTitle: Verify a coding agent’s signed Git commits
description: Your email, a green badge and a change you haven’t read. Verify a guest commit on your Mac without a GitHub account.
topic: Straddle
art: 8
published: "2027-02-02T09:00:00Z"
image: /social/who-signed-the-commit.png
---

<p class="lead">A colleague opens a pull request. The latest commit has your name on it, your email address and a verified signature. You’re reading the patch for the first time.</p>

All three details can be accurate. The awkward part is deciding what your colleague can infer from them.

Let’s make a commit like that, without giving a guest access to GitHub.

## The name on the commit

In a fresh local Git repository on your Mac, give this project its own identity. These example details are for the experiment only.

<details id="commands" class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Set a project identity and start the guest</strong></summary>

```sh
mkdir ~/straddle-signing-demo
cd ~/straddle-signing-demo
git init
git config user.name "Shop demo"
git config user.email shop@example.org
git commit --allow-empty -m "Start the shop"
straddle go --no-agent
```

</details>

Accept the share prompt. With the default configuration in [Straddle v0.4.0](/straddle/docs/), the Git line should show the project identity. Using a work email in one repository doesn’t have to change the name you use on your personal projects. An explicit [guest config set](/straddle/docs/config/#set-your-git-identity) can override that choice.

In the guest, make a small change.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Guest</span><strong>Commit the message</strong></summary>

```sh
echo "Your cart is empty" > message.txt
git add message.txt
git commit -m "Explain the empty cart"
git log -1 --format='%an <%ae>'
exit
```

</details>

The name and email are ordinary Git fields. We just chose them ourselves. No mail was sent to that address.

## The key on the Mac

For a new project microVM, Straddle normally sets up SSH signing. A helper in the guest sends a digest of the commit through the proxy channel. The secrets process on the Mac signs the request with the granted key. The signature travels back to Git in the guest.

<figure id="illustration" class="plate signing">
  <svg viewBox="0 0 560 242" role="img" aria-label="A commit digest travels from Git through the proxy to the Mac. Only a signature comes back.">
    <path fill="#c1d0da" d="M280 0H560V242H280z"/>
    <g fill="none" stroke="#171a1e" stroke-width="2">
      <path stroke-dasharray="4 5" d="M280 0V242"/>
      <path d="M112 112H402l-14 -10m14 10-14 10M432 150H148l14 10m-14 -10 14 -10"/>
      <path fill="#fff" d="M64 86h55l19 19v67H64zM119 86v20h19M78 120h45m-45 11h31m-31 11h39"/>
      <circle cx="458" cy="129" r="49" fill="#a0e8c9"/>
      <path fill="#171a1e" d="M447 139a17 17 0 1 1 0 -20h39v13h-7v7h-9v-7h-23z"/>
      <circle cx="430" cy="129" r="5" fill="#a0e8c9"/>
    </g>
    <g fill="#171a1e" font-size="19" text-anchor="middle">
      <text x="101" y="36">Guest</text><text x="458" y="36">Mac</text>
      <text x="101" y="212">Git commit</text><text x="458" y="212">Private key</text>
      <rect x="194" y="92" width="172" height="40" fill="#171a1e"/><text x="280" y="119" fill="white">Commit digest</text>
      <rect x="213" y="133" width="134" height="36" fill="#384550"/><text x="280" y="157" fill="white">Signature</text>
    </g>
  </svg>
  <figcaption>The private key stays in the Mac’s secrets process. The guest gets a way to ask for signatures.</figcaption>
</figure>

On the Mac, print the public half of that key.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Print the public key</strong></summary>

```sh
straddle secret pubkey github-signing
```

</details>

The name is a little misleading in a project with no remote. It’s the default name even when you never connect to GitHub. If you use a custom policy, find the signing key in `straddle secret list` and substitute its name below.

There are two useful distinctions here. An SSH **login** key can authenticate a connection to a Git server. An SSH **signing** key can sign a commit while you’re offline. And when several guests use the same signing key, a signature alone can’t tell you which guest asked for it.

## Check the signature yourself

Git needs to know whose keys you trust. We’ll give it a temporary file with just the key we retrieved from the local cell. The word `straddle` is a label we choose. It doesn’t have to be an email address.

Use the ID printed on exit. Run this from the Mac repository with a version of Git that supports SSH signatures.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Verify the saved commit</strong></summary>

```sh
signers=$(mktemp) &&
key=$(straddle secret pubkey github-signing) &&
printf 'straddle %s\n' "$key" > "$signers" &&
git -c gpg.ssh.allowedSignersFile="$signers" verify-commit straddle/ID/saved/work
```

</details>

Look for a good signature for `straddle` and a successful exit. The temporary file holds the public key. The trust setting applies only to this command.

For comparison, reopen the same guest with `straddle go --no-agent`. In the guest checkout, turn signing off for a single commit.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Guest</span><strong>Make an unsigned commit</strong></summary>

```sh
git -c commit.gpgsign=false commit --allow-empty -m "Unsigned comparison"
git log -2 --format='%h %an <%ae>'
exit
```

</details>

Repeat the verification on the Mac. The latest commit should fail verification even though the names match. To check the signed parent, use `straddle/ID/saved/work^` in place of the work ref.

## What a reviewer knows

For a Git host to display its own verification result, it needs the public signing key and an identity it can associate with the account. [Registering the key](/straddle/docs/signing/#register) is separate from giving the guest permission to push.

Any process with the signing grant can request a signature. It doesn’t have to wait for you to open the diff. If your team requires a person to read a change, record that decision in the review process.

When my colleague asks “Did you sign this?”, I can now give a precise answer. The guest used the key I gave it. I’m still reading the patch.
