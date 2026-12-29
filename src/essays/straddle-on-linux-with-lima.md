---
title: Give your cell a Linux machine of its own
searchTitle: Run Straddle on Linux with Lima and nested KVM on a Mac
description: Start a Linux host on your Mac with Lima, run a Straddle cell inside it and open a guest’s web page in your own browser.
topic: Straddle
art: 3
published: "2026-12-30T09:00:00Z"
image: /social/straddle-on-linux-with-lima.png
---

<p class="lead">You have a Mac. You’d like to see how Straddle behaves on a Linux host before you put it on one. You don’t need another computer for that.</p>

Straddle groups its microVMs into a cell. A cell has one daemon, one set of secrets and one place where commits come home. It needs a host that can start virtual machines, which on Linux means a file called `/dev/kvm`.

A Linux virtual machine on a Mac doesn’t usually have that file. [Lima](https://lima-vm.io/) can provide it, using a feature called nested virtualization.

Straddle runs on macOS directly, and that’s the shorter route if you only want to use it. A Linux host inside Lima gives you something else. It’s a complete cell that you can stop, break and delete without touching the one on your Mac.

## Start the Linux host

You’ll need an M3 Mac or later, macOS 15 or later and Homebrew. This machine gets four processors and 8 GiB of memory.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Create the machine and open a shell in it</strong></summary>

```sh
brew install lima
limactl start --tty=false --name=straddle-cell --vm-type=vz --nested-virt --cpus=4 --memory=8 --mount-none template:ubuntu-24.04
limactl shell --workdir / straddle-cell
```

</details>

**Keep `--mount-none`.** Without it, Lima’s Ubuntu template lets the machine read your Mac’s home directory. A cell doesn’t need your other projects.

Now install Straddle and give your user access to KVM.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Ubuntu</span><strong>Install Straddle</strong></summary>

```sh
ls -l /dev/kvm
sudo usermod -aG kvm "$USER"
curl -fsSL https://virtualplain.cc/straddle/install.sh | sh
exit
```

</details>

The installer notices that Ubuntu needs an AppArmor profile for Straddle’s sandbox, shows it to you and installs it. It also mentions Ubuntu’s older version of Git. That only matters if you want guests to [push to GitHub over HTTPS](/straddle/docs/linux/#git).

Lima keeps its connection open between shells, so ask for a new one. Your access to KVM starts there.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Reconnect and check the sandbox</strong></summary>

```sh
limactl shell --reconnect --workdir / straddle-cell
straddle setup sandbox
```

</details>

You should see `The sandbox works.`

## Go one level deeper

Start a microVM that can reach one website. You don’t need an agent account for this.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Ubuntu</span><strong>Open a guest with one allowed destination</strong></summary>

```sh
uname -r
straddle run --no-agent --no-default-policy --allow example.com:443
```

</details>

<details class="shell-step" data-machine="Guest" open>
<summary><span>microVM</span><strong>Check the kernel, then try two websites</strong></summary>

```sh
uname -r
curl -sSI --max-time 10 https://example.com
curl -sSI --max-time 10 https://example.org
```

</details>

Ubuntu reported kernel 6.8 for us and the microVM reported 6.18. With macOS underneath, that’s three operating systems on one laptop. The first site answers. The second gets `403 Forbidden` from the cell’s proxy.

Type `exit` to stop the microVM.

## Open its web page on your Mac

A guest that can only talk to itself isn’t much use for building a website. Here’s a very small shop.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Ubuntu</span><strong>Create a project and open it in a microVM</strong></summary>

```sh
git config --global user.name "Sam"
git config --global user.email "sam@example.com"
mkdir ~/shop && cd ~/shop
git init -b main
echo "require('http').createServer((q, r) => r.end('Hello from the shop\n')).listen(5173, '127.0.0.1')" > server.js
git add server.js
git commit -m "Start the shop"
straddle go --shell --no-agent --image node:22-slim
```

</details>

Straddle asks before it shares the project, and again before it downloads the Node.js image. Start the server when you reach the guest’s prompt.

<details class="shell-step" data-machine="Guest" open>
<summary><span>microVM</span><strong>Start the shop</strong></summary>

```sh
node server.js &
```

</details>

Press **Ctrl+]** to leave the guest running. Back on Ubuntu, forward the port.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Ubuntu</span><strong>Forward the port</strong></summary>

```sh
straddle forward 5173
```

</details>

Open `http://localhost:5173` in the browser on your Mac. You should see `Hello from the shop`.

There were two hops and you asked for one. Straddle carried the port from the microVM to Ubuntu. Lima noticed a new port on Ubuntu and carried it to your Mac.

## Bring a commit all the way home

Run `straddle go --shell` in `~/shop` to return to the guest, then make a change.

<details class="shell-step" data-machine="Guest" open>
<summary><span>microVM</span><strong>Commit and stop</strong></summary>

```sh
echo "# Shop" > README.md
git add README.md
git commit -m "Add a README"
exit
```

</details>

Straddle saves the commit in Ubuntu’s copy of the project, on a branch whose name starts with `straddle/`. Your checkout there hasn’t changed.

You turned off shared folders, so how does it reach the Mac? Git can fetch it over the SSH connection Lima already set up. Run this in a new terminal on your Mac.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Fetch the project and the guest’s branch</strong></summary>

```sh
git init shop-from-linux && cd shop-from-linux
GIT_SSH_COMMAND="ssh -F ~/.lima/straddle-cell/ssh.config" git fetch lima-straddle-cell:shop "refs/remotes/straddle/*:refs/remotes/straddle/*"
git log --all --oneline
```

</details>

Both commits are there, with nothing checked out. You can read the change before any of it runs on your Mac.

To work on a real project, clone it inside Ubuntu and run `straddle go`. That opens Claude Code, so check [what you’re granting it](/straddle/docs/claude/) first.

## How this helped us build Straddle

We made the Linux version of Straddle on a Mac, in machines like this one. Having somewhere cheap to be wrong changed how we worked.

**We could test one layer at a time.** QEMU went first, to see whether a guest would start at all. Then a small C program made the same library calls as Straddle and booted our kernel 11 times out of 11. After that came a trial build of Straddle itself. When something failed, we had a short list of suspects.

**A throwaway program settled a design.** We needed to know whether Landlock alone could sandbox our helper programs. We allowed a test program nothing and watched it connect to a Unix socket anyway. That sent us to Linux namespaces before we’d built the wrong thing.

**The extra layer exaggerated our mistakes.** Printing 60 KB in a guest took 180 milliseconds on the Mac. You might not notice that. In a guest inside Lima it took 7.4 seconds. The cause was a console that sent one byte at a time, and replacing it brought both down to a few milliseconds.

**An older computer was one command away.** Straddle supports Linux 6.1, so we tested a second machine with Debian 12 and that kernel. Its Git was too old to push through the cell, and the message told us which version to get.

## What it couldn’t tell us

Our sandbox lists the requests a worker may make to KVM. We built much of that list by watching microVMs start in Lima. Later, reading the source of libkrun, the library that runs our guests, we found one it had never made.

It’s only used on processors with a feature called SVE, such as AWS Graviton3. No number of test runs on our Mac would have shown it. We added the request before v0.5.0.

So treat a cell in Lima as a rehearsal. It’s a good place to learn the commands, try a policy or test an upgrade. Measure speed on the computer you plan to use.

## Put it away

Stop any microVMs first, so they can save their commits. `straddle list` shows what’s running. Then stop the Linux machine from your Mac.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Stop the machine and keep its cell</strong></summary>

```sh
limactl stop straddle-cell
```

</details>

`limactl start straddle-cell` brings it back, with your microVMs stopped and their disks intact. When you’ve finished with it, `limactl delete --force straddle-cell` removes the host, the cell and everything in it.

If you’re moving to a real Linux computer next, the [setup guide](/straddle/docs/linux/) starts with the same checks. You’ll have seen all of them pass once.
