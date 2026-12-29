---
title: The microVM that booted 4 KiB at a time
searchTitle: Huge pages, madvise and slow KVM guest boots
description: The same guest took half a second to start or more than a minute. The difference was one hint about memory, and an odd number nearly undid it.
topic: Straddle
art: 5
published: "2026-12-29T19:42:56Z"
image: /social/four-kilobytes-at-a-time.png
---

<p class="lead">We gave a microVM more memory and it took longer to start. With 1 GiB it needed a few seconds. With 3 GiB, on a host that had been busy for a while, it could take more than 50.</p>

Straddle gave up on a guest after ten seconds. We raised the limit to 30, which made the message appear later.

Then we changed one setting on the Linux host. The same guests started in 0.6 seconds, whatever their size.

## How big is a page?

An operating system hands out memory in pages. Ask yours for its size.

<details class="shell-step" data-machine="Local" open>
<summary><span>Local</span><strong>Print the page size</strong></summary>

```sh
getconf PAGESIZE
```

</details>

A Mac with Apple silicon answers `16384`, or 16 KiB. Ubuntu on arm64 answers `4096`. Our guests use 4 KiB pages on both. It’s the host that differs.

The host doesn’t hand over a guest’s memory when the guest starts. It waits until the guest touches a page, stops it, finds some memory and lets it continue. Smaller pages mean more stops.

One of our 1 GiB guests used about 160 MiB on the host during a boot test. Choose a page size to see how many pages that takes.

<figure id="illustration" class="plate pagesizes">
  <fieldset>
    <legend>Host page size</legend>
    <label><input type="radio" name="page-size" checked> 4 KiB</label>
    <label><input type="radio" name="page-size"> 16 KiB</label>
    <label><input type="radio" name="page-size"> 64 KiB</label>
    <label><input type="radio" name="page-size"> 2 MiB</label>
  </fieldset>
  <div class="sizes" aria-live="polite">
    <div style="--cols:32;--rows:16;--time:4s"><div class="block"><i></i></div><p><span>This 2 MiB block</span><b>512 pages</b></p><p><span>All 160 MiB</span><b>40,960 pages</b></p></div>
    <div style="--cols:16;--rows:8;--time:1s"><div class="block"><i></i></div><p><span>This 2 MiB block</span><b>128 pages</b></p><p><span>All 160 MiB</span><b>10,240 pages</b></p></div>
    <div style="--cols:8;--rows:4;--time:0.25s"><div class="block"><i></i></div><p><span>This 2 MiB block</span><b>32 pages</b></p><p><span>All 160 MiB</span><b>2,560 pages</b></p></div>
    <div style="--cols:1;--rows:1;--time:0.01s"><div class="block"><i></i></div><p><span>This 2 MiB block</span><b>1 page</b></p><p><span>All 160 MiB</span><b>80 pages</b></p></div>
  </div>
  <figcaption>The block fills one page at a time, slowed down so you can watch. Every page takes the same time here. A real host needs longer to prepare a large page than a small one.</figcaption>
</figure>

## Ubuntu was waiting to be asked

Linux can use 2 MiB pages for ordinary memory. The feature is called transparent huge pages, and it has three settings. `always` tries to use them everywhere. `never` turns them off. Ubuntu uses the one in the middle, `madvise`, which gives them to programs that ask.

[libkrun](https://github.com/containers/libkrun), the library that runs our guests, didn’t ask.

Here’s the time from starting the host process to the guest’s first request for its configuration. The host was an Ubuntu 24.04 virtual machine on an M5 Pro Mac.

| Guest memory | `madvise` | `madvise`, little free memory | `always` |
| --- | --- | --- | --- |
| 1 GiB | 3.5 s | 5.3 s | 0.6 s |
| 3 GiB | 6 to 8 s | More than 30 s | 0.6 s |
| 4 GiB | 9 to 10 s | Not measured | 0.6 s |

By default Straddle gives a guest half of the host’s memory. The better your computer, the longer you’d have waited.

## See the difference without a microVM

You’ll need Linux, Python 3 and a little over 1 GiB of free memory. This script asks for 1 GiB, touches every 4 KiB of it and prints the time. It does that with small pages, then with large ones.

Save this as `pages.py`.

```python
import mmap, time

size = 1 << 30
for name, advice in ("4 KiB", mmap.MADV_NOHUGEPAGE), ("2 MiB", mmap.MADV_HUGEPAGE):
    memory = mmap.mmap(-1, size, flags=mmap.MAP_PRIVATE | mmap.MAP_ANONYMOUS)
    memory.madvise(advice)
    start = time.perf_counter()
    for offset in range(0, size, 4096):
        memory[offset] = 1
    print(name, f"{time.perf_counter() - start:.2f} s")
    memory.close()
```

<details class="shell-step" data-machine="Local" open>
<summary><span>Linux</span><strong>Check the setting, then run it three times</strong></summary>

```sh
cat /sys/kernel/mm/transparent_hugepage/enabled
for i in 1 2 3; do python3 pages.py; done
```

</details>

The setting in brackets is the active one. If it’s `never`, expect both times to be similar.

On our Ubuntu machine the first run was slow and varied from one attempt to the next. After that it settled at about 0.14 seconds for small pages and 0.05 for large ones.

That’s a smaller gap than the one we saw at boot. We think the rest came from layers. A microVM’s missing page has to be handled by Linux, and our Linux was itself a guest on a Mac. Each stop had further to travel.

## Ask for the large ones

The fix was a hint from libkrun to Linux, `madvise` with `MADV_HUGEPAGE`, for each region of guest memory. If the kernel can’t help, it carries on with small pages. You don’t change any settings.

| Test | Before | After |
| --- | --- | --- |
| Boot a 1 GiB guest and convert an image | 4.2 to 5.2 s | 0.6 to 0.7 s |
| The same, three guests at once | 13.8 s | 0.7 s |
| Boot with 3 to 6 GiB, nine attempts | Five failed | All passed, 0.7 s or less |
| Most memory used by one guest | 152 to 165 MiB | 159 to 163 MiB |

We’d expected to pay for this in memory. A guest that touches one byte in each large page makes the host supply all 2 MiB. In a short test there was almost no difference. We haven’t measured a long session.

We also tried the sizes in between, in a smaller boot test with 1 GiB.

| Host page size | Time to boot |
| --- | --- |
| 4 KiB | 4.4 to 4.9 s |
| 16 KiB, the size a Mac uses | 2.6 s |
| 64 KiB | 2.3 s |
| 2 MiB | 0.4 s |

The middle two need a change to the host’s settings, so 2 MiB was faster and easier to ship.

## Then we met an odd number

With the fix in place, a guest started quickly and Claude Code sometimes took about 20 seconds to open inside it. On other runs it took two.

The slow guests had an odd number of MiB. Half of a host’s memory is whatever it happens to be, and nobody had thought to check whether an amount such as 2,955 was a good one.

A 2 MiB page has to begin on a 2 MiB boundary. Our best guess is that an odd size pushes the host’s memory and the guest’s memory out of step, so the large pages can’t line up. We haven’t proved that. Rounding down to an even number fixed the delay, and it costs you at most 1 MiB.

## Try it on your own Linux computer

Both fixes are in [Straddle v0.5.0](/straddle/docs/releases/#v0-5-0), the first version to run on arm64 Linux. If you have a computer with Ubuntu 24.04 or Debian 12, the install script checks what it needs before it changes anything.

<details class="shell-step" data-machine="Local" open>
<summary><span>Linux</span><strong>Install Straddle</strong></summary>

```sh
curl -fsSL https://virtualplain.cc/straddle/install.sh | sh
```

</details>

The [Linux guide](/straddle/docs/linux/) covers KVM, the sandbox and the version of Git you’ll need. After that, run `straddle go` in a Git project to give a coding agent a machine of its own. It works with Claude Code today.
