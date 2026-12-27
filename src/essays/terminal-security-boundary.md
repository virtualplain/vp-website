---
title: Your terminal is part of the security boundary
searchTitle: Terminal escape sequences and microVM security
description: A guest can change how your terminal interprets a mouse movement. What happens when you detach halfway through?
topic: Straddle
art: 11
published: "2027-02-23T09:00:00Z"
image: /social/terminal-security-boundary.png
---

<p class="lead">You press <strong>Ctrl+]</strong> to leave a guest. Your Mac prompt comes back. You move the mouse, and characters appear at the prompt.</p>

A terminal program can ask to receive mouse events. While you’re using a full-screen editor, that’s how it knows which line you clicked. The terminal sends the event back as a sequence of bytes on the same channel it uses for typing.

If the program leaves that mode switched on, the next reader of the channel gets the events. The next reader might be your shell.

This is an easy boundary to miss when drawing a microVM. We draw the disk, the proxy and the sockets. We draw a little line for the console. That line ends in a program running on your Mac, and the program takes instructions.

## Output can ask for input

Some of those instructions are familiar. Use a different colour for the next line. Move the cursor. Clear the screen.

Others ask questions. Where is the cursor now? What’s the background colour? An application can use the answers to decide how much space it has or which colours to choose.

We saw this while testing the GitHub CLI. Even a command as ordinary as `gh auth status` asked the terminal about its appearance and cursor position. When we delayed the replies, the command waited. Stripping every question out of guest output would have broken a tool people use every day.

Straddle therefore keeps a small record of the questions it lets through during a live session. For a limited time it can match a reply of the expected form to one of those questions. An unexpected sequence simply arriving on the input side doesn’t get the same treatment as a reply we were waiting for.

There’s a limit to what the host can know. If a guest application asks a question and exits immediately, another process inside that guest might read its reply. The Mac sees one guest console.

## Replay is a different job

Try this with a guest you can leave running. In the guest shell, print a line you’ll recognise.

<details id="commands" class="shell-step" data-machine="Guest" open>
<summary><span>Guest</span><strong>Print a line to replay</strong></summary>

```sh
echo "The cart has three items"
```

</details>

Press **Ctrl+]**. On your Mac, find the running guest with `straddle list` and reconnect with `straddle attach ID`.

You can see earlier output even though the command that produced it finished before you detached. That’s useful for a line of text. What if the earlier output was a request to copy a paragraph to your clipboard?

A literal replay could replace whatever you copied on your Mac while you were away.

<figure id="illustration" class="plate replay">
  <div class="tape">
    <small>Guest output</small>
    <div>The cart has three items</div>
    <div>→ Copy “cart” to clipboard</div>
    <div>→ Ask for cursor position</div>
    <small>Mac clipboard</small>
    <b>cart</b><em>My shopping list</em>
  </div>
  <label><input type="checkbox"> Replay after copying “My shopping list”</label>
  <figcaption>A simulated terminal that supports clipboard writes. Crossed-out instructions are suppressed on replay. Your real clipboard stays untouched.</figcaption>
</figure>

Straddle treats the saved history differently from live output. It suppresses old clipboard writes and terminal queries during replay. It keeps track of display modes as old output drops out of the history buffer. A full-screen application might have entered its current mode thousands of lines ago.

There’s a little detail at the join. The last saved byte can be halfway through a terminal instruction. The first live byte might complete it. The client carries the same parser across the join, changing which actions it allows as it goes.

## Handing the keyboard back

Detaching takes more than restoring the settings that say whether to echo keystrokes or wait for a complete line.

First the client ends any unfinished control sequence and resets modes a guest application could have left behind. That includes mouse reporting, alternate screens and keyboard modes. The reset has to work even if the guest disappeared without sending its usual cleanup instructions.

Then the client asks the terminal one last status question of its own. A terminal that answers in order will normally send earlier replies before this one. The client waits for a bounded time and allows a short quiet period. Finally it discards unread input and restores the original line settings in one operating system call.

Why combine those operations? A late reply or the tail of a paste can arrive between two separate calls. We confirmed with a Mac pseudo-terminal that unread bytes survived an ordinary restore.

## One habit worth keeping

A live guest can still write text to your clipboard if your terminal supports it. That’s how copying from Claude Code can work. Straddle filters clipboard reads and strips unwanted control characters from writes, but a perfectly ordinary line of text can still be a shell command.

Read what you copied before pasting it at a Mac prompt. The machine that wrote the text and the machine about to act on it may have very different permissions.

[What reaches your terminal during a session](/straddle/docs/sessions/#terminal)
