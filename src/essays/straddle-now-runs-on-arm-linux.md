---
title: Straddle now runs on Arm Linux
searchTitle: Straddle v0.5.0 adds arm64 Linux support
description: Give a coding agent its own microVM on an arm64 Linux computer. See what v0.5.0 brings, how it differs from the Mac and what you’ll need.
topic: Straddle
art: 10
published: "2026-12-29T21:44:37Z"
image: /social/straddle-now-runs-on-arm-linux.png
---

<p class="lead">Until now, Straddle needed a Mac. With v0.5.0, you can run a coding agent in its own microVM on an arm64 Linux computer too.</p>

It’s the biggest change we’ve made since the first release. Your laptop no longer has to be the machine that does the work. A Linux computer in the corner can hold the project, run the agent and keep the commits until you’re ready to read them.

The commands are the same. Open a Git project, run `straddle go` and the agent gets a copy of your committed files on a machine of its own. It reaches the websites you allow. Its commits come back on a separate branch, and your checkout stays as you left it.

## Try it

Check the computer first.

<details class="shell-step" data-machine="Local" open>
<summary><span>Linux</span><strong>Look for the right processor and KVM</strong></summary>

```sh
uname -m
ls -l /dev/kvm
```

</details>

You want to see `aarch64` and a device called `/dev/kvm`. A physical computer usually has the second one. Many rented virtual machines don’t, because their provider hasn’t turned on nested virtualization.

Then install Straddle.

<details class="shell-step" data-machine="Local" open>
<summary><span>Linux</span><strong>Install Straddle</strong></summary>

```sh
curl -fsSL https://virtualplain.cc/straddle/install.sh | sh
```

</details>

The script checks the kernel, the processor and the download before it installs anything. It uses `sudo` to put the programs in `/opt/straddle` and set up the sandbox. If there’s something left for you to do, such as joining the `kvm` group, it tells you.

Now open a project.

<details class="shell-step" data-machine="Local" open>
<summary><span>Linux</span><strong>Give the agent a machine</strong></summary>

```sh
cd ~/code/shop
straddle go
```

</details>

Straddle works with Claude Code today. If you’d like to look around before you connect an account, the [network test](/straddle/docs/boundary/) doesn’t need one.

## The same guest on a different host

We kept the part your agent sees the same. The guest’s kernel and tools have the same version on both systems. A project image such as `node:22-slim` works on either.

Underneath, almost everything that touches the host had to change.

| | On a Mac | On Linux |
| --- | --- | --- |
| Starts the microVMs | Apple’s Hypervisor framework | KVM |
| Limits the helper programs | Seatbelt | Namespaces, Landlock and seccomp |
| Holds the key to your secrets | Keychain | A private file |
| Installs with | Homebrew or the script | The script |

The second row took the most work. A microVM needs programs on the host to serve its disks and network, and those programs run as you. We didn’t want a Linux version that skipped their sandbox, so until it was finished Straddle refused to start a microVM there. It still refuses if any part of the sandbox is missing.

The third row matters less than it looks. On either system, another program running as you can read the key, and a microVM can’t. On Linux, keep the key file out of any backup that holds the rest of Straddle’s data, because the two together open the vault. [See where secrets are kept](/straddle/docs/secrets/#where-values-are-kept) before you store a token.

## Better on the Mac too

Building for a second system showed us things we’d been living with on the first.

**The terminal is much faster.** Guests used to send their output one byte at a time. Printing 60 KB took 180 milliseconds on a Mac. It now takes two. `tmux` works as well, where before it showed a blank screen.

**Git has a stronger boundary.** Straddle’s Git server can no longer write to the main copy of a shared repository, and your own Git no longer runs inside a repository that the server can change. We recommend this update for everyone on v0.4.0 or earlier.

**Updating is one command.** From this version on, `straddle update` finds the new release and installs it the way you installed the last one. It asks first.

If you’re already using Straddle on a Mac, [update from v0.4.0](/straddle/docs/#update-older) once by hand. The new version moves your repository data to a new layout, so don’t go back to an older one afterwards. The [release notes](/straddle/docs/releases/#v0-5-0) have the full list.

## What to know before you start

v0.5.0 is a beta. You’ll need Linux 6.1 or later. We tested on Ubuntu 24.04 and Debian 12, in virtual machines.

There’s no x86-64 version yet. We plan to build one, and we’d rather give you a release than a date.

To let a guest push to GitHub over HTTPS, the host needs Git 2.47 or later. Ubuntu 24.04 and Debian 12 both come with something older. You can still fetch the agent’s commits and push them yourself.

The [Linux guide](/straddle/docs/linux/) goes through each of these. If you want to know what the port taught us about memory, read [The microVM that booted 4 KiB at a time](/writing/four-kilobytes-at-a-time/).

Then give the computer in the corner something to do. If it doesn’t work, [tell us what you saw](https://github.com/virtualplain/straddle-releases/issues) and include the output of `straddle version`.
