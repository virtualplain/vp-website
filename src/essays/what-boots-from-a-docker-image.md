---
title: What boots when you give a microVM a Docker image?
description: Change the Linux distribution under your tools, then look for the parts of the machine that stayed the same.
topic: Straddle
art: 9
draftOrder: 6
image: /social/what-boots-from-a-docker-image.png
---

<p class="lead">Choose a Node image and you get Node. Choose a Debian image and you get Debian. Which of them supplied the kernel?</p>

That question mattered when we wanted people to bring their own development environments to Straddle. Teams already had Dockerfiles for their builds. Asking them to maintain a second recipe for a microVM would have made it very easy for the two environments to drift.

We wanted to reuse the files those teams had already assembled. We also needed the machine to boot reliably when the image knew absolutely nothing about Straddle.

## Change one half of the machine

On an Apple silicon Mac with [Straddle installed](/straddle/docs/), start a guest from the Debian image. You’ll need access to the registry for the first download.

```sh
straddle run --no-agent --no-default-policy --image debian:13-slim
```

Inside the guest, read the name of the distribution, the kernel release and the architecture. Then check for Node.

```sh
cat /etc/os-release
uname -r
uname -m
command -v node || echo "No Node on this path"
exit
```

On the Mac, start a second guest.

```sh
straddle run --no-agent --no-default-policy --image node:22-alpine
```

Repeat the four checks. This time run `node --version` before exiting. With the same Straddle installation you should see two distributions and the same kernel release. Each microVM boots its own instance of that Linux kernel. Your Mac is still running macOS.

The file under `/etc` describes the user space you chose. The answer to `uname -r` comes from the kernel that’s running it.

## From a pile of layers to a disk

An OCI image describes a filesystem as a sequence of changes, along with configuration for running software in it. One layer can add a file, another replace it and a later one remove it. A program opening that path expects to see the final result.

Straddle downloads the image for Linux ARM64 and checks the content against its digests. Those checks tell us whether we got the expected bytes. We still have to decide where to unpack them.

Consider two files called `Makefile` and `makefile`. They can coexist on a Linux filesystem. Unpacking both into a typical case-insensitive Mac directory would be a poor way to preserve the distinction. There’s also the question of how much archive parsing we want running with access to someone’s Mac files.

So a temporary microVM gets the layers on a read-only disk and writes the merged filesystem to a second disk. It has no project checkout, secrets or proxy connection. The result is a compressed, read-only SquashFS image. The Mac stores it without mounting it.

## The parts we keep separate

At boot, the Straddle release supplies the Linux kernel and a small initial filesystem called an initramfs. It contains the code that starts the guest and an agent that talks to the daemon on the Mac. Keeping those together lets us update both ends of that conversation without rebuilding anyone’s Node image.

The selected image supplies the base files. Changes go to a writable disk belonging to this microVM. Start a second machine from the same image and it gets its own changes. Restart the first one and its disk is still there.

There’s also a tools disk mounted at `/run/tools`. That’s how a small image can still offer a shell and Git. The image’s own tools take precedence on the normal search path. Claude Code, when supplied separately by Straddle, has its own optional disk.

Splitting those pieces has a practical benefit. We can change a guest tool without replacing a project’s choice of C library. That matters when one image uses Debian’s glibc and the other uses Alpine’s musl.

## Why your service hasn’t started

If your Dockerfile ends with a command to start a web server, you may be surprised to get a shell. Straddle uses the image’s files and environment, ignores `ENTRYPOINT`, `CMD` and `USER`, and opens a session as an unprivileged user. Start the service yourself. If it needs system packages, build them into the image.

There’s one more distinction worth remembering when debugging a team build. The tag `node:22-alpine` can move. An existing microVM records the digest of the image it started with. Pulling a newer copy won’t silently replace its base.

When two developers report different results with “the same image”, ask for the image digest and the Straddle version. The experiment above is a quick reminder of why you need both.

[Import an image built from your own Dockerfile](/straddle/docs/images/#import-a-local-image)
