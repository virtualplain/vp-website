---
title: Which version would you ship?
searchTitle: Compare two versions of a web app side by side
description: Put two versions of the same shop side by side. Both servers can keep port 5173.
topic: Straddle
art: 4
published: "2027-01-05T09:00:00Z"
image: /social/which-version-would-you-ship.png
---

<p class="lead">The pull request says “Fix empty cart”. The tests pass. What will someone see when they remove the last item?</p>

In [Two agents, one machine](/writing/beyond-git-worktrees/) we gave two Linux microVMs the same broken shop. One fix gives the customer a total of £0.00. The other says “Add your first item”.

Read the two patches and the first one has a lot going for it. A single zero gives the sum a sensible starting value. No special case. No new copy to translate.

Open the two pages and a different question comes to mind. What would you do next if this were your basket?

<figure id="illustration" class="plate baskets">
  <div class="shops">
    <div><small>127.0.0.1:15173</small><strong>Basket</strong><span>Notebook × 1</span><b><span>Total £8.00</span><em>Total £0.00</em></b></div>
    <div><small>127.0.0.1:25173</small><strong>Basket</strong><span>Notebook × 1</span><b><span>Total £8.00</span><em>Add your first item</em></b></div>
  </div>
  <label><input type="checkbox"> Remove the last item from both baskets</label>
  <figcaption>A mock shop with the two replies we’ll serve below. Which one would help you find your way back to the shelves?</figcaption>
</figure>

## Give each version an address

Let’s get both answers into the same browser. You can follow along with [Straddle](/straddle/docs/) on an Apple silicon Mac. You won’t need an agent account.

If you still have the two servers running from the first article, skip ahead to the Mac commands. If you stopped the guests, find their IDs with `straddle list`. In a separate terminal for each one, run `straddle start ID`, then `straddle attach ID`. Run `node server.cjs` in each guest checkout. Starting a guest brings back its disk. You start the process again yourself.

Starting from scratch? Here’s a smaller experiment that serves just the two replies. Run this on the Mac in each of two terminals.

<details id="commands" class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Start each Node guest</strong></summary>

```sh
straddle run --no-agent --no-default-policy --image node:22
```

</details>

In the first guest, use the following command. In the second, change the message to `Add your first item`. Leave both running.

<details class="shell-step" data-machine="Guest" open>
<summary><span>Guest</span><strong>Serve the basket response</strong></summary>

```sh
node -e "
  require('node:http').createServer((req, res) => {
    res.end('Total £0.00')
  }).listen(5173, '127.0.0.1')
"
```

</details>

In a third terminal on the Mac, run `straddle list`. Match the IDs to the two sessions. Replace `FIRST` and `SECOND` below with those IDs.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Open both forwards</strong></summary>

```sh
straddle forward --vm FIRST 15173:5173
straddle forward --vm SECOND 25173:5173
straddle forward list
```

</details>

The number on the left is the port you open on the Mac. The number on the right belongs to the app. We’ve given the browser two addresses without changing either server’s configuration.

## Check the route before the design

Start with a plain request from the Mac.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Check the two replies</strong></summary>

```sh
curl -sS http://127.0.0.1:15173/
echo
curl -sS http://127.0.0.1:25173/
echo
```

</details>

The first should give you the total, the second the invitation. If the results are backwards, check the IDs in `straddle forward list`. A perfectly healthy server can still be the wrong one.

Now open those addresses side by side in a separate browser profile with no signed-in accounts. Use the numeric addresses so you reach the IPv4 listeners you just created.

There’s a small trap here. Different ports let you reach different servers, but cookies for `127.0.0.1` can be shared across ports. If you’re testing two versions of a signed-in checkout, use separate disposable profiles and test data. Otherwise one shop can look as though it remembered the other shop’s customer.

Any JavaScript the page delivers also runs in your Mac browser. The guest’s outbound policy doesn’t follow the page there.

## Close one window into the guest

Leave both servers running and close the first forward on the Mac.

<details class="shell-step" data-machine="Mac" open>
<summary><span>Mac</span><strong>Close the first forward</strong></summary>

```sh
straddle forward stop 15173
straddle forward list
```

</details>

Try the two curl commands again. Only the second should work. Reopen the first mapping and the total is back, without restarting Node. When you’re finished, close the remaining forwards, interrupt each server with **Ctrl+C** and type `exit` in each guest.

I’d ship the invitation, with one change. “Add your first item” makes sense when you’ve just arrived. It sounds a little odd when you’ve spent ten minutes choosing things and then taken them all out again. “Your cart is empty” with a link back to the shop works for both visits.

There’s the change I’d put in the pull request. You can leave the port numbers out of it.

[Follow a browser request through the cell](/straddle/docs/architecture/#forwarding)
