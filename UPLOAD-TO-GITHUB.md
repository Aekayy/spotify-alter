# Getting this onto GitHub

The repository already exists and is empty, waiting for you:

**https://github.com/Aekayy/spotify-alter**

This folder is a complete git repository. It has 21 commits of history, the
remote is already pointed at that URL, and the branch is already `main`. All
that is left is the push, which needs your GitHub sign-in, so it has to be you.

Pick whichever of these you prefer.

> **First, one small thing.** This repository was prepared on a filesystem that
> could not delete its own temporary files, so a few `.lock` files may be left
> inside the hidden `.git` folder. Git refuses to run while those exist.
> `push-to-github.bat` clears them automatically. If you use GitHub Desktop
> instead and it reports that another git process is running, run the .bat once
> first, or delete any file ending in `.lock` inside `.git`.

## Easiest: GitHub Desktop, no terminal

1. Install GitHub Desktop from <https://desktop.github.com> and sign in.
2. **File → Add local repository**, then choose this folder.
3. It will show the existing history. Click **Publish repository**, or
   **Push origin** if it recognises the remote.

That is it.

## If you have Git installed

Double-click **push-to-github.bat** in this folder. A browser window may open
asking you to sign in to GitHub. That is expected, and it only happens once.

## Then deploy

1. Go to <https://vercel.com/new>.
2. Import **Aekayy/spotify-alter**.
3. Vercel reads `vercel.json` and needs no configuration. Framework is Vite,
   build command `npm run build`, output directory `dist`.
4. Deploy.

Two pages ship: the marketing site at `/` and the product prototype at
`/app.html`.

## What is in here

| | |
|---|---|
| `src/site/` | the marketing website, including the case study |
| `src/audio/` | the WSOLA engine, the worklet and the DSP |
| `src/screens/`, `src/components/` | the product prototype |
| `tools/` | the test suites and the asset generators |
| `docs/` | brand voice and the developer handoff spec |
| `spotify-alter-standalone.html` | one file, opens from disk, no server needed |

Run `npm install` then `npm test` to see the audio measurements for yourself.
