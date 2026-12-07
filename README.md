# Interactive demos site

A plain HTML, CSS and JavaScript site that hosts the studio demos from the videos, one clean link per demo, for the `[INTERACTIVE LINK]` in each video description. No framework and no build step; Vercel serves the files as they are.

## Links for video descriptions

Once deployed, replace `<your-site>` with your Vercel domain (for example `hidden-game-mechanics.vercel.app`):

| Video | Paste this as `[INTERACTIVE LINK …]` | Short alias |
| --- | --- | --- |
| Episode 1: Game feel | `https://<your-site>/game-feel` | `/ep1` |
| Episode 2: Camera tricks | `https://<your-site>/camera-tricks` | `/ep2` |
| Episode 3: Fake randomness | `https://<your-site>/fake-randomness` | `/ep3` |
| Episode 4: Combat juice | `https://<your-site>/combat-juice` | `/ep4` |
| Bonus: Ranking Lab (disabled for now) | `https://<your-site>/ranking-lab` once enabled | none |

The home page (`https://<your-site>/`) lists every demo, and each card has a **Copy link** button.

## Put it online (one time)

1. **Create the GitHub repo.** In a terminal inside this folder (`Youtube RT DEV\interactive-demos`):
   ```bash
   git init
   git add .
   git commit -m "Interactive demos site"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo-name>.git
   git push -u origin main
   ```
   Create the empty repo on github.com first (no README, so the first push is clean).
2. **Import it into Vercel.** On vercel.com, choose **Add New > Project** and pick the repo. Set **Framework Preset** to **Other**, leave the **Build Command** empty, and leave the **Output Directory** as the default (the repo root). Click **Deploy**.
3. **Fill in the links.** Copy your `*.vercel.app` domain into the descriptions using the table above. To use a custom domain, add it under the project's **Settings > Domains**.

After that, every `git push` to `main` redeploys automatically.

## Adding a new episode's demo

Put the studio HTML in `Youtube RT DEV` as usual, then from this folder run:

```bash
node scripts/demos.mjs add ../my_new_studio_episode_5.html loot-tables "Loot Tables" --episode 5 --blurb "One sentence on what it shows." --tags "Drop rates,Pity,Weights" --accent "#60a5fa"
git add . && git commit -m "Add episode 5 demo" && git push
```

This copies the file to `loot-tables/index.html` (served at `/loot-tables`), adds a card to the home page, and points `/ep5` at it. Slugs are lowercase words joined by dashes. Keep them short, since they go in video descriptions, and never rename one after its video is published.

Other commands:

| Command | What it does |
| --- | --- |
| `node scripts/demos.mjs list` | Show every demo, its route and its source file |
| `node scripts/demos.mjs sync` | Re-copy every demo from its source HTML (run after you fix a studio page) |
| `node scripts/demos.mjs add …` with an existing slug | Update that demo's details and re-copy it |
| `node scripts/demos.mjs disable <slug>` | Hide a demo for now: off the home page and the live site. Its copy waits in `_disabled/`, which is never uploaded |
| `node scripts/demos.mjs enable <slug>` | Bring a disabled demo back |
| `node scripts/demos.mjs remove <slug>` | Take a demo off the site for good |

Needs Node 18 or newer and nothing else. You can also edit `demos.js` by hand: it's plain JSON between the `DEMOS:START` and `DEMOS:END` markers. Add a YouTube URL to a demo's `"video"` field to show a **Watch video** button, and set `SITE.youtube` to show a channel link at the top.

## Preview locally

```bash
npx serve .
```
Then open the address it prints. `serve` handles clean URLs like `/combat-juice` the same way Vercel does. Opening `index.html` straight from disk won't resolve those routes.

## How it's put together

| Path | Role |
| --- | --- |
| `index.html`, `assets/app.js`, `assets/styles.css` | Home page, built from `demos.js` |
| `demos.js` | Site title, tagline and the list of demos |
| `<slug>/index.html` | Each demo: an unmodified copy of its studio HTML |
| `404.html` | Shown for any wrong link, with a way back to the home page |
| `vercel.json` | Clean URLs, the `/epN` short links, and basic headers |
| `scripts/demos.mjs` | Add, update, sync, disable and remove demos |
| `.vercelignore` | Keeps `_disabled/`, `scripts/` and this README off the live site |

The demo copies are never edited. They load their styles and fonts from public CDNs, exactly as they do on your computer.
