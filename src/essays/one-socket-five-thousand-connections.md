---
title: How 5,000 connections shared one VM socket
searchTitle: Multiplex port forwards over one vsock connection
description: The first port forward served a page perfectly. A few hundred connections later the whole guest stopped.
topic: Straddle
art: 10
published: "2027-02-16T09:00:00Z"
image: /social/one-socket-five-thousand-connections.png
---

<p class="lead">The first prototype passed the test we cared about most. We opened a page on the Mac and a Node server inside a Linux microVM answered.</p>

Then we made a lot of short connections. At stream 796 the worker process aborted. The guest went down with it.

We’d built a quick way to preview a website and an equally quick way to lose the machine running it.

## Who calls whom?

When you type `straddle forward 15173:5173`, a listener opens on the Mac. A browser connects to that listener. Something inside the guest needs to connect to port 5173 and carry the response back.

There’s a wrinkle. Straddle has a rule for the virtual sockets that join the two machines. The guest initiates the connection to the host. We wanted to keep that rule even though the person opening the page is sitting on the Mac.

Our first design kept eight connections open from the guest, waiting for work. When a browser connected, the host took one from the pool. The guest could open a replacement. Each browser connection had a corresponding virtual socket, or vsock, across the boundary.

It made tracing one request wonderfully simple.

## The cost of a closed socket

We tested the pool on an Apple M5 Pro with libkrun 1.19.8 and a Node server in the guest. The part we’d missed was the time after the browser closed its connection.

The virtual device kept a file descriptor around for another five seconds. Data from the guest could still be on its way. With rapid turnover, the worker could be holding hundreds of descriptors for connections the application had finished with. Eight idle connections told us very little about the number still being accounted for.

The worker hit its open-file limit. That was the failure at stream 796. The number belonged to that run, with that process and its other files open.

Two more tests exposed problems that a higher limit wouldn’t solve.

**A client stopped reading.** A write blocked the thread serving the guest’s devices. The console gave no answer for 60 seconds.

**A client finished sending.** It uploaded 64 MiB and closed just its sending side, expecting a reply. The guest received the upload. The client never got the answer. The virtual socket had treated the end of one direction as the end of both.

## Keep the connection. Number the conversations.

The second prototype used one persistent vsock connection. The guest opened it at boot. When a browser connected, the host sent an instruction over that existing channel with a stream number and the destination port.

You can think of the traffic as a short conversation.

| Sender | Stream | Message |
| --- | --- | --- |
| Mac | 41 | Open guest port 5173 |
| Guest | 41 | Accepted |
| Mac | 41 | Here’s the first request |
| Mac | 42 | Open guest port 5173 |
| Guest | 42 | Accepted |
| Guest | 41 | Here’s the first response |

That table leaves out one important message. A receiver also tells the sender how many bytes it has consumed. That gives the sender permission to send more.

Each stream starts with 256 KiB of credit. If the browser on stream 41 stops reading, eventually the sender uses up that allowance. The shared reader can keep handling stream 42. It never has to wait for the slow browser to take another byte.

<figure id="illustration" class="plate mux">
  <div class="channel">
    <div><small>Guest</small><small>One vsock</small><small>Mac</small></div>
    <div><b>41</b><span><i></i></span><strong>Reading</strong><em>Waiting</em></div>
    <div><b>42</b><span><i></i></span><strong>Reading</strong></div>
  </div>
  <label><input type="checkbox"> Stop reading on stream 41</label>
  <figcaption>Watch two responses travel towards the browser. Once stream 41 runs out of credit, stream 42 can still deliver data.</figcaption>
</figure>

And when a client finishes sending, it can say so with a message for its stream. The other direction stays open for the reply.

## What changed in the measurements?

Both prototypes took a median of 0.4 milliseconds to open a connection and complete a GET in our local test. A benchmark of just that operation would have given us little reason to choose between them.

The second design handled **5,000 connections, 20 at a time**, in 0.7 seconds. The worker didn’t need a new descriptor for each one. With 100 other streams whose clients weren’t reading, a GET completed in 1.8 milliseconds. The half-close test worked in both directions.

Those figures describe prototype runs. The version we shipped limits each microVM to 128 simultaneous streams across its forwards. At 256 KiB per stream that puts a 32 MiB ceiling on those host-side stream buffers. Browser sockets and application memory have their own costs.

One shared channel also means that losing it ends every stream using it. We kept it separate from the channel that carries shutdown requests and terminal resizes. A broken page preview shouldn’t take away the way you stop the machine.

The test we’d start with next time is the one that taught us the most. Serve a page, leave one client reading nothing, and see whether a second client can still load the shop.

[See how a browser request reaches the guest](/straddle/docs/architecture/#forwarding)
