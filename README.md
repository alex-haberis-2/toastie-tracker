# Phil's Toastie Tracker

A mobile-first web app of ranked cheese toastie reviews. It's plain HTML, CSS and JavaScript with no build step. It works offline and can be added to an iPhone home screen.

- Venues are fictional. Toasties are spiritually real.
- No cookies, analytics, trackers or third-party requests. Fonts are hosted in this repo.
- Each visitor's own scores and "Want to try" list live only in their browser (`localStorage`).

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page shell, icon sprite, header and tab bar |
| `data.js` | **All the content**: reviews, areas, About text, footer |
| `app.js` | Rendering, sorting and filtering, map, Your Verdict, sharing |
| `styles.css` | The whole look |
| `sw.js` | Service worker for offline use |
| `manifest.json` | PWA manifest (name, icons, colours) |
| `icons/` | App icons, including `apple-touch-icon.png` for iOS |
| `fonts/` | Alfa Slab One and IBM Plex Mono (SIL Open Font License) |

## Adding a review

1. Open `data.js` and copy one of the objects in the `toasties` list.
2. Give it a new, unique `id` (lowercase with dashes, e.g. `"the-big-melt"`). The `id` becomes the share link, e.g. `#/toastie/the-big-melt`.
3. Fill in `name`, `cafe`, `area`, `price` (a number, e.g. `8.5`), `filling`, the five `scores`, `overall`, `review` and `structuralNote`. Scores run from 0 to 5 in steps of 0.5.
4. `area` must match a name in `areas` at the top of the file. For a new area, add it there with `x`/`y` pin coordinates on the map (the map is 400 × 420; top-left is 0,0).
5. `bread` and `cheese` are colours for the drawn placeholder photo.
6. **Open `sw.js` and bump `CACHE_VERSION`** (e.g. `"v1"` → `"v2"`). Otherwise people who added the app to their home screen may keep seeing the old list.

Rankings are worked out automatically from `overall`. Ties keep the order they appear in `data.js`.

## Preview on your computer

Service workers need a web server, so opening `index.html` straight from disk only partly works. From this folder, run:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Deploy to GitHub Pages

### Before you start: two privacy settings

- **Your username is in the URL.** The site will live at `https://USERNAME.github.io/REPO/`. If your GitHub username contains your full name, create a separate account with a neutral username for this site.
- **Hide your email on commits.** The repository is public, and every commit records an author email. Go to GitHub **Settings → Emails**, tick **Keep my email addresses private** and **Block command line pushes that expose my email**.

### Option A: upload in the browser (no git needed)

1. Sign in at <https://github.com> and click **+ → New repository**.
2. Name it, for example `toastie-tracker`. Set it to **Public** (free Pages hosting needs a public repo) and click **Create repository**.
3. On the new repo page, click **uploading an existing file**.
4. Drag in **everything inside this folder**: `index.html`, `app.js`, `data.js`, `styles.css`, `sw.js`, `manifest.json`, `.nojekyll`, `README.md`, and the `icons` and `fonts` folders. Upload the folders themselves so the paths stay the same. Then click **Commit changes**.
   - `.nojekyll` is a hidden file. If your file picker won't show it, skip it; the site works without it.
5. Go to **Settings → Pages**. Under **Build and deployment**, set **Source** to **Deploy from a branch**, then **Branch** to `main` and folder `/ (root)`. Click **Save**.
6. Wait a minute or two and refresh the Pages settings. It will show **Your site is live at `https://USERNAME.github.io/toastie-tracker/`**.

### Option B: git on the command line

```sh
cd path/to/ToastieTracker
git init
git add .
git commit -m "Phil's Toastie Tracker"
git branch -M main
git remote add origin https://github.com/USERNAME/toastie-tracker.git
git push -u origin main
```

Then do step 5 above.

### Updating later

Edit `data.js`, bump `CACHE_VERSION` in `sw.js`, and upload both files again (**Add file → Upload files**, which replaces files with the same name), or commit and push. Pages redeploys in about a minute.

## Add it to your iPhone home screen

1. Open the site link in **Safari**.
2. Tap **Share**, then **Add to Home Screen**, then **Add**.
3. It opens full-screen like an app, and works offline after the first visit.

To share it, send the link. Each toastie page has a **Share this toastie** button that opens the iOS share sheet. Where sharing isn't available, it copies the link instead.

## Credits

- Fonts: [Alfa Slab One](https://fonts.google.com/specimen/Alfa+Slab+One) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono), both under the SIL Open Font License 1.1 (see `fonts/LICENSE.md`).
- Illustrations, icons and the map are drawn in SVG for this project.
