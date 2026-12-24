# Yearbook

A React and Vite yearbook archive.

## Run

```sh
npm install
npm run dev
```

Open `/yearbook/1`. Pages and photos are read from `output/data` and `output/images`.

## Build

```sh
npm run build
```

## Project map

- `src/App.jsx` — archive data, page layout, portrait cards, and swipe navigation.
- `src/main.jsx` — React application entry point.
- `src/styles/global.css` — page layout and styling.
- `vite.config.js` — creates numbered static routes during builds.
- `output/` — processed yearbook records and portrait images.
