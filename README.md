# Baby Shower Quiz Board

A full-screen React + Vite quiz board for a baby shower game. It uses a fixed 5 category by 5 row board and reads game content from `src/data/gameData.json`.

## Setup

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Open the local URL Vite prints in the terminal. For presentation, put the browser in full-screen mode.

## Build

```bash
npm run build
```

The production files are written to `dist/`.

## Preview The Build

```bash
npm run preview
```

## Deploy

This project can be deployed to any static host.

For GitHub Pages:

1. Commit the project to GitHub.
2. Run `npm run build`.
3. Publish the `dist/` folder with your preferred Pages workflow.

For Vercel or Netlify:

1. Import the repository.
2. Use `npm run build` as the build command.
3. Use `dist` as the output directory.

## Editing Game Data

The app reads `src/data/gameData.json`.

To regenerate it from the spreadsheet:

```bash
npm run convert:data
```

The converter expects the workbook layout used by `Baby Shower Jeopardy.xlsx`:

- Row 1, columns B-F: category titles
- Each question row group uses four rows: value, question, answer, shortcut
- Five row groups total
- Shortcut keys must be unique single letters
- The `0` key is reserved for the time-up sound

Questions and answers may contain line breaks. Blank answers are allowed; the app shows a graceful fallback during the answer reveal step.

## Controls

- First click or Spacebar: reveal point values.
- Next clicks or Spacebar: reveal category titles, then return to the full board.
- Click a tile or press its shortcut letter to open a question.
- Click or Spacebar while a tile is open: show answer, then close the tile.
- Escape restores an open tile to the board.
- `0` plays the soft time-up chirp.
- The `SFX` toggle disables or enables sound effects.
