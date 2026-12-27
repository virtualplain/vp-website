---
art: 1
published: "2026-12-26T23:15:53Z"
image: /social/second-command.png
title: The second time you copy a file
searchTitle: Copy files from a terminal menu
topic: pplz
description: A terminal menu can teach you the command that replaces it.
---
The first time you copy a file into a new folder, you need to answer two questions. What did I call the file? Where should it go? By the second time, the question might simply be how to spell the command.

## Start with the names

Try the [sample packing list](/pplz/docs/#first-file). Give it a destination and start the menu.

<details id="commands" class="shell-step" data-machine="Local" open>
<summary><span>Local</span><strong>Create the trips folder and open the menu</strong></summary>

```sh
pplz create folder trips
pplz
```

</details>

Choose **Copy**. Press `/`, type `pack`, then press Enter to finish filtering. Pick `packing.txt`, open `trips` and choose **Use this folder**.

The interesting part comes after the copy. You can see the paths involved and the command that describes the operation. Quit with `q`. From the original folder the equivalent command looks like this.

<details class="shell-step" data-machine="Local" open>
<summary><span>Local</span><strong>Copy the packing list</strong></summary>

```sh
pplz copy packing.txt to trips
```

</details>

## Leave a useful trace

If you repeat the command, the destination already exists. The existing copy is protected. To check the result without trying the copy again, read the file.

<details class="shell-step" data-machine="Local" open>
<summary><span>Local</span><strong>Read the copy in the trips folder</strong></summary>

```sh
pplz read trips/packing.txt
```

</details>

You should see Notebook, Camera and Raincoat. Change the source file and read the copy again. You can now tell which version you have without relying on the success message.

There’s a useful design test here. After completing a task in a menu, can someone describe that same task to a colleague in one line? For a file copy, the source and destination are all the context the next person needs.

[Watch the copy in the terminal guide](/pplz/docs/menu/)
