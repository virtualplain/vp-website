---
title: The upload that froze a microVM
searchTitle: How a stalled upload froze a libkrun microVM
description: A server stopped reading. The guest console stopped answering. Our first fix broke a perfectly good upload.
topic: Straddle
art: 7
published: "2027-01-26T09:00:00Z"
image: /social/upload-that-froze-a-microvm.png
---

<p class="lead">We started a 100 MB upload and arranged for the server at the other end to stop reading. Then we tried to type something in the guest console.</p>

Twelve seconds later we still had no answer.

That was the end of the observation window. We didn’t know how long the pause would last. A request to another destination from the same guest also went nowhere. A second microVM on the same Mac carried on working.

That last detail gave us a useful place to start looking.

## How a slow reader reached the keyboard

In Straddle, traffic leaving a guest passes through a proxy on the Mac. If the destination stops reading, the Mac can keep accepting data for a while. Eventually its send buffer fills up. The proxy has to wait before it can write more, so it stops taking bytes from the guest.

That’s the usual way a slow reader tells a fast writer to slow down. Otherwise the proxy would have to keep finding places to put the incoming data.

The surprise was **which thread ended up waiting**. In the version of libkrun we were using, 1.19.8, a write to the host socket could block the thread serving the microVM’s virtual devices. The console depended on that thread too.

The second microVM had its own worker. That explained why it could still make requests while the first one appeared to have gone away.

## Four seconds to make a decision

Shutting down the guest gave us a deadline. The guest agent had six seconds to save work during a stop. Spending that entire budget waiting for a remote server could cost us the chance to bring a commit home.

We made the proxy watch progress while it had data waiting to go out. If the socket accepted less than 16 KiB in four seconds, the proxy closed the connection and recorded `reason=stalled`.

Why count bytes at all? Even with our test server doing no reading, macOS occasionally accepted another three or four KiB. Treating a single successful write as evidence of recovery could keep the connection alive.

We also extended the guest agent’s wait for a connection to the host from two seconds to eight. A save request could otherwise give up before the blocked device thread got a chance to run again.

Then we tried a slow network.

## The upload that should have worked

A 20 MB transfer over a 1 Mbit/s connection failed seven seconds in. The server was receiving data throughout.

Our proxy could observe how much data the Mac accepted from it. We had treated that as a useful approximation of what the server received. The automatic sizing of the Mac’s send buffer pulled those measurements apart. As the buffer shrank, the network kept draining it while a new write waited for room.

We ran 45-second uploads from the Mac at 1 Mbit/s and varied the send buffer. Here’s the longest wait for a single write and the least data accepted in any four-second window.

<figure id="illustration" class="plate progress">
  <small>Send buffer / Least data in four seconds</small>
  <div class="bars">
    <div><span>Automatic</span><i style="--width:0%"></i><b>0 bytes</b><small>Longest write &nbsp; 5.3 s and 10.0 s (two runs)</small></div>
    <div><span>128 KiB</span><i style="--width:98.4%"></i><b>246 KB</b><small>Longest write &nbsp; 1.6 s</small></div>
    <div><span>256 KiB</span><i style="--width:32.8%"></i><b>82 KB</b><small>Longest write &nbsp; 3.5 s</small></div>
    <div><span>1 MiB</span><i style="--width:0.0256%"></i><b>64 bytes</b><small>Longest write &nbsp; 3.8 s</small></div>
  </div>
  <figcaption>The dotted line marks the 16 KiB cutoff. The largest buffer fell short by a factor of 256.</figcaption>
</figure>

The last row is easy to miss. Even with the longest individual wait under four seconds, the amount accepted could still fall far below our threshold.

We settled on a fixed 256 KiB buffer. The 20 MB transfer completed in 178 seconds.

## What the fix buys us

We repeated the original stalled-server experiment with real guests, the daemon, proxy and worker. We’d redirected name resolution and connection setup in the test proxy so the destination could be a controlled server on the Mac.

The console responded after roughly four seconds. A stop that had previously taken ten seconds and ended uncleanly now completed cleanly in about four seconds or less. In eight runs, a commit made before the stall reached the cell every time.

Those are measurements from this setup. The pause is still there. An 8 Kbit/s upload still tripped the detector, and a fixed buffer can limit throughput on distant connections. The timer covers a pending upload, not the initial connection or every possible cause of a stuck guest.

If you see [a stalled upload in the audit log](/straddle/docs/troubleshooting/#stalled), the proxy is reporting what it observed at its end of the socket. One of our most useful test cases was a server doing everything right.
