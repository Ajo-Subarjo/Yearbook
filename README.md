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

## Memo messages (Cloudflare Workers + D1)

Memo messages are stored in Cloudflare D1 through `worker/index.js`, which
routes `/api/messages` to the shared API handler and serves the Vite build using
Cloudflare Workers Static Assets. The browser checks for updates every five
seconds and keeps existing rain animations mounted while new messages arrive.

1. Create a D1 database:

   ```sh
   npx wrangler login
   npx wrangler d1 create exverty33-memos
   ```

2. Copy its database ID into `wrangler.jsonc` at
   `d1_databases[0].database_id`. Set `name` to the name of your existing Worker
   to keep using its current `workers.dev` address.
3. Apply the schema and deploy:

   ```sh
   npx wrangler d1 migrations apply exverty33-memos --remote
   npm run build
   npx wrangler deploy
   ```

The Worker binding in `wrangler.jsonc` must be named `DB`, matching the API
handler. The repository's GitHub Actions workflow still deploys static files
to GitHub Pages; use `wrangler deploy` to publish the Worker and its assets to
Cloudflare. The Pages Function at `functions/api/messages.js` remains available
if you also deploy the site as a Cloudflare Pages project.

## Project map

- `src/App.jsx` — root layout, class selection state, and swipe navigation.
- `src/main.jsx` — React application entry point.
- `src/data/archives.js` — loads and organizes class records, photos, and page helpers.
- `src/components/Header.jsx` — top bar and class dropdown menu.
- `src/components/PageFrame.jsx` — decorative corner frame SVG variants per class.
- `src/components/PageSlide.jsx` — single yearbook page with cover, navigation, portraits, and footer.
- `functions/api/messages.js` — shared D1-backed memo messages API.
- `worker/index.js` — Workers entry point for the API and static assets.
- `migrations/` — D1 schema migrations.
- `wrangler.jsonc` — Workers Static Assets and D1 binding configuration.
- `src/styles/global.css` — page layout and styling.
- `vite.config.js` — creates numbered static routes during builds.
- `output/` — processed yearbook records and portrait images.
