# Easy Design

Easy Design is a Manifest V3 Chrome extension for graphic designers exploring visual styles, art movements, palettes, and reference directions.

## Features

- React + Vite extension with a compact toolbar popup and a full library page.
- Curated local catalogue of 158 design styles and art movements.
- Live search across names, aliases, tags, eras, origins, and visual traits.
- Filter chips for fast discovery by visual language and obscurity.
- Random “Surprise” and two-style “Mashup” creative prompt generator.
- Palette swatches with click-to-copy colors.
- Mixed reference links: generated searches plus handpicked links for major movements.
- Favorites and recent styles saved locally with Chrome extension storage.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Load the built extension from `dist`:

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Choose “Load unpacked”.
4. Select the `dist` folder.

## Project Structure

- `src/data/styles.js` contains the 158-style catalogue.
- `src/ui/EasyDesignApp.jsx` contains the shared popup and library UI.
- `public/manifest.json` contains the Manifest V3 extension config.
- `popup.html` and `library.html` are the two extension entry pages.
