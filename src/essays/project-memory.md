---
art: 2
published: "2026-12-26T23:15:52Z"
image: /social/project-memory.png
title: Which project made that decision?
searchTitle: Search notes by project and meaning
topic: Forgetmenot
description: How to narrow a note search before comparing meanings.
---
Two repositories can belong to one project. A handbook might live in one and the website that publishes it in another. A decision about hosting belongs to both. A preference for short commit messages might belong everywhere.

## Give the decision a home

In Forgetmenot, the project is an identifier you choose. Try saving two notes with different scopes.

<details id="commands" class="shell-step" data-machine="Local" open>
<summary><span>Local</span><strong>Save a project decision and a global preference</strong></summary>

```sh
fmn remember --project atlas --kind decision "Publish the handbook with GitHub Pages."
fmn remember --global --kind preference "Keep commit messages short."
```

</details>

The project ID stays the same when you change folders. Use `atlas` in both repositories and the decision travels with the work.

## Check the candidates first

Start with a list. On a fresh database the following command returns both notes.

<details class="shell-step" data-machine="Local" open>
<summary><span>Local</span><strong>List both sets of notes</strong></summary>

```sh
fmn list --project atlas --include-global
```

</details>

Now ask a specific question and limit the candidates to project decisions.

<details class="shell-step" data-machine="Local" open>
<summary><span>Local</span><strong>Search project decisions</strong></summary>

```sh
fmn recall --project atlas --kind decision "How is the handbook hosted?"
```

</details>

The hosting decision is the only eligible note in this example. Even a perfect semantic match outside that set would be excluded. When a useful result goes missing, checking the candidate list is a good first debugging step.

## Where the boundary ends

Anyone who can read the database can leave out the filter. Scopes organise results. Keep that distinction in mind when choosing where to store sensitive information.

[Read the guide to projects and scopes](/forgetmenot/docs/projects/)
