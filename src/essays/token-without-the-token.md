---
title: What can an agent do with a token it can’t read?
searchTitle: Limit what a coding agent can do with a GitHub token
description: Follow a GitHub request from a guest to the Mac and find the permission that matters most.
topic: Straddle
art: 6
published: "2027-01-19T09:00:00Z"
image: /social/token-without-the-token.png
---

<p class="lead">Suppose you give a coding agent access to a private repository so it can open a pull request. Can it open a pull request in your other private repository?</p>

It’s tempting to start by looking for the GitHub token inside the machine running the agent. With a managed credential in Straddle, the value the guest sees is a placeholder. Copy that string to another computer and GitHub won’t recognise it.

You still haven’t answered the question about the other repository.

## Two requests and no secrets

Start with the simplest part of the decision. Which destinations can the guest reach?

On a Mac with [Straddle installed](/straddle/docs/#install), open a shell with one explicit grant. This example assumes a fresh cell. If you’ve added destinations to the cell-wide baseline, those permissions still apply.

<details id="commands" class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Allow one destination</strong></summary>

```sh
straddle run --no-agent --no-default-policy --allow example.com:443
```

</details>

In the guest, ask two sites for their response headers.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Guest</span><strong>Contact both sites</strong></summary>

```sh
curl -sSI --max-time 10 https://example.com
curl -sSI --max-time 10 https://example.org
```

</details>

Press **Ctrl+]** to detach. On the Mac, find this guest’s ID and substitute it for `ID`.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Inspect the audit log</strong></summary>

```sh
straddle list
straddle audit --vm ID --kind egress --limit 10
```

</details>

Look for `egress.allow` for the first destination and `egress.deny` with `reason=policy` for the second. An allowed request can still time out or get an error from the site. The audit entry tells you which decision the cell made. You can stop the test guest with `straddle stop ID`.

That gives us a way to keep a guest away from a particular host. It doesn’t help us distinguish two repositories served by the same host.

## Where the real value enters

Consider a GitHub API request from a guest that has been granted a managed token. A program in the guest constructs an HTTPS request with a placeholder in the authorization header.

For this credentialed destination, Straddle’s proxy terminates the guest’s TLS connection on the Mac. The guest trusts a certificate authority belonging to the cell. The proxy can now see the header, obtain the granted value from the secrets process and replace the placeholder. It opens a separate TLS connection to GitHub.

There’s a cost to this design. The proxy handles the real credential and can see the request in plain text. It belongs inside the set of programs you have to trust. Ordinary allowed HTTPS traffic without a configured credential can stay encrypted through the proxy.

The [request diagram](/straddle/docs/architecture/#https) follows the same exchange for a Claude credential.

## The checkbox that changes the answer

Imagine two repositories called `shop` and `payroll`. Both belong to the same organisation. You create a fine-grained token, select both projects and grant the token to the default policy.

Now start a microVM with just the shop checkout. There’s no payroll directory anywhere on its disk.

<figure id="illustration" class="plate grant">
  <div class="permissions">
    <div><small>GitHub / Token scope</small><strong>Read access</strong><label><input type="checkbox" checked> shop</label><label><input type="checkbox" checked> payroll</label></div>
    <div><small>Guest / API results</small><strong>Private repositories</strong><span>shop <b>Readable</b><em>Denied</em></span><span>payroll <b>Readable</b><em>Denied</em></span></div>
  </div>
  <figcaption>Try changing the token’s repository selection. In this model the guest always has the shop checkout, a token grant and a route to the API.</figcaption>
</figure>

A program in that guest can still ask the GitHub API about payroll if the policy allows the API host and the token grants the relevant access. GitHub sees a valid credential for both repositories. The list of folders on the guest disk never enters its decision.

Straddle’s Git server checks which branches a guest may push through the cell. A separate API request takes a different route. Don’t rely on a branch check in one route to protect the other.

## Start with the job

For a code review, I’d use a [read-only checkout](/straddle/docs/review/) and leave GitHub access out of the guest entirely. For a change I intend to merge myself, the guest can make commits and send them back to my Mac without a GitHub login.

If the agent needs to open a pull request, I’d start with one repository, grant the permissions needed for that job and check what the guest inherits.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Inspect the default policy</strong></summary>

```sh
straddle policy show default
straddle list -v
```

</details>

Adding a narrow policy to a broad default can leave the broad permissions in place. Check the [combined grants](/straddle/docs/policy/#git-grants) and create a new guest after changing them. If an older guest must lose access immediately, revoke the credential at its provider.

Keeping a token on the Mac makes a copied placeholder useless elsewhere. Choosing only `shop` when you create the token is what keeps this particular credential out of `payroll`.
