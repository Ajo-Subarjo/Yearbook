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

## Project map

- `src/App.jsx` — root layout, class selection state, and swipe navigation.
- `src/main.jsx` — React application entry point.
- `src/data/archives.js` — loads and organizes class records, photos, and page helpers.
- `src/components/Header.jsx` — top bar and class dropdown menu.
- `src/components/PageFrame.jsx` — decorative corner frame SVG variants per class.
- `src/components/PageSlide.jsx` — single yearbook page with cover, navigation, portraits, and footer.
- `src/styles/global.css` — page layout and styling.
- `vite.config.js` — creates numbered static routes during builds.
- `output/` — processed yearbook records and portrait images.
