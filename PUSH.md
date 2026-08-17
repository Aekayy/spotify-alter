# Pushing this to GitHub

The repository is already initialised with one clean commit on `main`. Nothing
is staged or uncommitted. You only need to create the remote and push.

I can't do this part for you — pushing needs your GitHub credentials, and I
don't handle those.

## 1 · Create the empty repo

Go to <https://github.com/new> and create it under **Aekayy**:

- **Name** — `altered` (or `spotify-altered`)
- **Visibility** — Public, if this is going in your portfolio
- **Do not** tick "Add a README", ".gitignore", or "Choose a license" —
  this repo already has all three, and pre-filling them causes a conflict on
  your first push

## 2 · Push

From inside the unzipped folder:

```bash
git remote add origin https://github.com/Aekayy/altered.git
git push -u origin main
```

If you use SSH instead:

```bash
git remote add origin git@github.com:Aekayy/altered.git
git push -u origin main
```

### If GitHub asks for a password

It won't accept your account password over HTTPS. Use a personal access token
as the password — <https://github.com/settings/tokens>, "Generate new token
(classic)", tick `repo`. Or install the GitHub CLI and run `gh auth login`,
which handles it for you.

### If the push is rejected

That almost always means the remote already has commits, because a README got
created with the repo. Either delete and recreate it without the extra files,
or:

```bash
git pull --rebase origin main
git push -u origin main
```

## 3 · Deploy it (optional, ~2 minutes)

A live link is worth far more than a repo link when someone is skimming your
portfolio.

**Vercel** — <https://vercel.com/new>, import the repo. It detects Vite on its
own. Framework preset `Vite`, build `npm run build`, output `dist`.

**Netlify** — <https://app.netlify.com/start>, same settings.

**GitHub Pages** — works because `vite.config.ts` already sets `base: './'`:

```bash
npm run build
npx gh-pages -d dist
```

Then add the live URL to the repo's About section, top-right of the GitHub page.

## 4 · Worth doing before you share it

- Add topics to the repo: `web-audio-api`, `react`, `typescript`,
  `design-engineering`, `dsp`
- Put the Figma file link in the README so the design and the code sit together
- Record a 20-second screen capture with audio. The pitch shifter is the whole
  point and it cannot be heard in a screenshot
