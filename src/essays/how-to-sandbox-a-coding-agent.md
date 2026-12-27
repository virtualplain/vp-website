---
title: How to sandbox a coding agent
description: Compare worktrees, built-in sandboxes, containers and microVMs. Then test what your own setup lets an agent read, change and contact.
topic: Straddle
art: 9
published: "2026-12-27T20:34:20Z"
image: /social/how-to-sandbox-a-coding-agent.png
---

<p class="lead">You want to give a coding agent a task and go to lunch. What could it read, change or send somewhere while you’re away?</p>

An agent runs commands with the access you give it. Start it in an ordinary terminal and that can include your other projects, your SSH keys and every website you can reach. It doesn’t take a malicious agent to cause trouble. A mistaken `rm`, a compromised package or an instruction hidden in an issue can use the same access.

“Sandbox” can describe several quite different limits. Before choosing one, ask three questions.

1. **What can it read?** Think about credentials and private files as well as source code.
2. **What can it change?** Include files that your own tools will run later.
3. **Where can it connect?** Anything it can read, it can send to a destination it can reach.

## Compare the options

<table class="even">
  <thead>
    <tr><th scope="col">Setup</th><th scope="col">Read</th><th scope="col">Change</th><th scope="col">Connect</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Git worktree</th><td>Whatever you can</td><td>Whatever you can</td><td>Whatever you can</td></tr>
    <tr><th scope="row">Built-in sandbox</th><td>Depends on the agent, often most files</td><td>Usually the project</td><td>Usually restricted</td></tr>
    <tr><th scope="row">Container</th><td>The image and what you mount</td><td>The container and writable mounts</td><td>Open by default in Docker</td></tr>
    <tr><th scope="row">MicroVM</th><td>The guest disk and what you share</td><td>The guest disk and writable shares</td><td>Depends on the tool</td></tr>
  </tbody>
</table>

**A worktree keeps changes apart.** Each agent gets its own directory and branch. It’s a good way to [stop two agents editing the same files](/writing/beyond-git-worktrees/). It places no limit on what either agent can reach.

**A built-in sandbox limits commands.** Several agents can ask the operating system to restrict the commands they run. This is quick to try and works with the tools you already have installed. Read the details for your agent. [Codex](https://learn.chatgpt.com/docs/sandboxing) applies its sandbox by default. [Claude Code](https://code.claude.com/docs/en/sandboxing) leaves it off until you enable it, and its documentation says that the feature isn’t a security boundary.

**A container gives the agent its own files.** You choose the image and which directories to mount. Containers on one machine [share a kernel](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/), so a kernel vulnerability matters more here than it does with separate machines. On a desktop, that shared kernel may already be inside a virtual machine.

**A microVM gives the agent its own kernel.** It’s a small virtual machine with a separate disk. You pay for that with memory, disk space and a little time to boot. It also won’t run tools that need your host’s operating system.

The strongest wall in that list can still have a door in it. Let’s look for one.

## Try it with a container

You’ll need Git and Docker. Use an empty directory. The commands create a file outside a small project, then check whether a container can see it.

<details id="commands" class="shell-step" data-machine="Local" open>
<summary><span>Local</span><strong>Create a project with a private file beside it</strong></summary>

```sh
echo "Only for the host" > canary.txt
mkdir sandbox-demo && cd sandbox-demo
git init
echo "hello" > app.txt
git add app.txt
git commit -m "Start the demo"
```

</details>

Start a container with just the project mounted.

<details class="shell-step" data-machine="Local" open>
<summary><span>Local</span><strong>Open a shell in the container</strong></summary>

```sh
docker run --rm -it -v "$PWD":/work -w /work alpine:3.23 sh
```

</details>

Inside the container, try the first and third questions.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Container</span><strong>Look for the private file and contact a website</strong></summary>

```sh
cat ../canary.txt
wget -qO- https://example.org | grep "<title>"
```

</details>

The file isn’t there. The website is. An agent in this container couldn’t read your private file, but it could send the project anywhere.

Now for the second question. Add a Git hook, then leave.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Container</span><strong>Add a harmless hook to the project</strong></summary>

```sh
cat > .git/hooks/pre-commit <<'HOOK'
#!/bin/sh
echo "Hook running on $(uname -n)"
HOOK
chmod +x .git/hooks/pre-commit
exit
```

</details>

Back on your computer, check the project and make a commit.

<details class="shell-step" data-machine="Local" open>
<summary><span>Local</span><strong>Commit outside the container</strong></summary>

```sh
git status --short
git commit --allow-empty -m "Check the hook"
```

</details>

`git status` prints nothing. The commit prints your computer’s name. A file written inside the container has just run outside it, with your permissions.

If you use a custom `core.hooksPath`, Git may skip this particular hook. Build scripts and editor tasks raise the same question.

A microVM with your project mounted for writing has this door too. The kernel boundary did its job. We shared the directory.

## Close the gaps that matter

**Give the agent a copy.** A separate clone means its edits wait for you. Git doesn’t copy hooks when you clone or fetch, so the trick above stays behind. Review the commits before you run them, especially changes to build scripts and CI.

**Allow the destinations it needs.** Start with the model provider and add a package registry when a build asks for one. An allowed service can still receive your source code, so keep the list short.

**Keep credentials outside.** Don’t mount your home directory. Don’t mount the Docker socket either, because it lets the container control Docker on the host. If the agent needs a token, [limit what the token can do](/straddle/docs/policy/#git-grants) at the provider.

## Which one would I use?

| The job | Where I’d start |
| --- | --- |
| Small edits while you watch | The agent’s built-in sandbox |
| Two branches of code you trust | A worktree for each |
| A repeatable build with a known image | A container with restricted networking |
| Unattended work, or code you don’t trust | A microVM with its own clone |

If you need a tool that only runs on your host, a Linux container or guest won’t help. Use the built-in sandbox and stay nearby.

We make [Straddle](/straddle/) for the last row, so weigh that recommendation accordingly. It gives each agent a clone of your committed history, checks connections against a policy and brings commits back on a separate branch. It’s in beta, and the [setup guide](/straddle/docs/#check-your-mac) lists the hosts and agents it supports today.

Whichever you choose, repeat the experiment there. Put a canary beside the project, contact a site you haven’t allowed and check what comes back. For Straddle, the [boundary test](/straddle/docs/boundary/) walks through the network part.

Then go to lunch.
