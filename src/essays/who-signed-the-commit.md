---
title: Who signed the agent’s commit?
description: Your email, a green badge and a change you haven’t read. Verify a guest commit on your Mac without a GitHub account.
topic: Straddle
art: 8
draftOrder: 5
image: /social/who-signed-the-commit.png
---

<p class="lead">A colleague opens a pull request. The latest commit has your name on it, your email address and a verified signature. You’re reading the patch for the first time.</p>

All three details can be accurate. The awkward part is deciding what your colleague can infer from them.

Let’s make a commit like that, without giving a guest access to GitHub.

## The name on the commit

In a fresh local Git repository on your Mac, give this project its own identity. These example details are for the experiment only.

```sh
mkdir ~/straddle-signing-demo
cd ~/straddle-signing-demo
git init
git config user.name "Shop demo"
git config user.email shop@example.org
git commit --allow-empty -m "Start the shop"
straddle go --no-agent
```

Accept the share prompt. With the default configuration in [Straddle v0.4.0](/straddle/docs/), the Git line should show the project identity. Using a work email in one repository doesn’t have to change the name you use on your personal projects. An explicit [guest config set](/straddle/docs/config/#set-your-git-identity) can override that choice.

In the guest, make a small change.

```sh
echo "Your cart is empty" > message.txt
git add message.txt
git commit -m "Explain the empty cart"
git log -1 --format='%an <%ae>'
exit
```

The name and email are ordinary Git fields. We just chose them ourselves. No mail was sent to that address.

## The key on the Mac

For a new project microVM, Straddle normally sets up SSH signing. A helper in the guest sends a digest of the commit through the proxy channel. The secrets process on the Mac signs the request with the granted key. The signature travels back to Git in the guest.

On the Mac, print the public half of that key.

```sh
straddle secret pubkey github-signing
```

The name is a little misleading in a project with no remote. It’s the default name even when you never connect to GitHub. If you use a custom policy, find the signing key in `straddle secret list` and substitute its name below.

There are two useful distinctions here. An SSH **login** key can authenticate a connection to a Git server. An SSH **signing** key can sign a commit while you’re offline. And when several guests use the same signing key, a signature alone can’t tell you which guest asked for it.

## Check the signature yourself

Git needs to know whose keys you trust. We’ll give it a temporary file with just the key we retrieved from the local cell. The word `straddle` is a label we choose. It doesn’t have to be an email address.

Use the ID printed on exit. Run this from the Mac repository with a version of Git that supports SSH signatures.

```sh
signers=$(mktemp) &&
key=$(straddle secret pubkey github-signing) &&
printf 'straddle %s\n' "$key" > "$signers" &&
git -c gpg.ssh.allowedSignersFile="$signers" verify-commit straddle/ID/saved/work
```

Look for a good signature for `straddle` and a successful exit. The temporary file holds the public key. The trust setting applies only to this command.

For comparison, reopen the same guest with `straddle go --no-agent`. In the guest checkout, turn signing off for a single commit.

```sh
git -c commit.gpgsign=false commit --allow-empty -m "Unsigned comparison"
git log -2 --format='%h %an <%ae>'
exit
```

Repeat the verification on the Mac. The latest commit should fail verification even though the names match. To check the signed parent, use `straddle/ID/saved/work^` in place of the work ref.

## What a reviewer knows

For a Git host to display its own verification result, it needs the public signing key and an identity it can associate with the account. [Registering the key](/straddle/docs/signing/#register) is separate from giving the guest permission to push.

Any process with the signing grant can request a signature. It doesn’t have to wait for you to open the diff. If your team requires a person to read a change, record that decision in the review process.

When my colleague asks “Did you sign this?”, I can now give a precise answer. The guest used the key I gave it. I’m still reading the patch.
