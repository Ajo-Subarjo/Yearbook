# Yearbook

A React and Vite yearbook archive.

## Run

```sh
npm install
npm run dev
```

Open `/yearbook/1`. Pages and photos are read from `output/Kelas */data` and `output/Kelas */images`.

## Build

```sh
npm run build
```

## Memo messages (Cloudflare Pages + D1)

Memo messages are stored in Cloudflare D1 through the Pages Function at
`functions/api/messages.js`. The browser checks for updates every five seconds
and keeps existing rain animations mounted while new messages arrive.

1. Create a D1 database and apply the migration:

   ```sh
   npx wrangler login
   npx wrangler d1 create exverty33-memos
   npx wrangler d1 migrations apply exverty33-memos --remote
   ```

2. Deploy this repository as a **Cloudflare Pages** project with build command
   `npm run build` and output directory `dist`.
3. In the Pages project, open **Settings → Functions → D1 database bindings**.
   Add a binding named `DB`, select `exverty33-memos`, enable it for production
   and preview as needed, then redeploy.

The current GitHub Actions workflow deploys static files to GitHub Pages.
GitHub Pages cannot run Pages Functions, so the memo API will only work when
the site is deployed on Cloudflare Pages with the `DB` binding configured.

## Project map

- `src/App.jsx` — root layout, class selection state, and swipe navigation.
- `src/main.jsx` — React application entry point.
- `src/data/archives.js` — loads and organizes class records, photos, and page helpers.
- `src/components/Header.jsx` — top bar and class dropdown menu.
- `src/components/PageFrame.jsx` — decorative corner frame SVG variants per class.
- `src/components/PageSlide.jsx` — single yearbook page with cover, navigation, portraits, and footer.
- `functions/api/messages.js` — D1-backed memo messages API.
- `migrations/` — D1 schema migrations.
- `src/styles/global.css` — page layout and styling.
- `vite.config.js` — creates numbered static routes during builds.
- `output/` — processed yearbook records and portrait images.
