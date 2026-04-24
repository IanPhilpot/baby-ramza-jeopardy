# Baby Shower Quiz Game — Codex Build Brief

Build a lightweight browser-based quiz board app that can run locally on a laptop or be deployed from a GitHub repo (for example via GitHub Pages or Vercel). This is inspired by a Jeopardy-style board layout, but it is **not** Jeopardy in gameplay. Players answer standard questions, and the app should also reveal the answer.

## Primary Goal
Create a polished, presentation-friendly game board interface for a baby shower. It should be easy to operate from a keyboard or by clicking/tapping the screen, with smooth animations and a clean “game show” feel.

## Platform / Technical Preferences
- Build as a simple web app.
- Preferred stack: React + Vite.
- Styling: CSS modules or plain CSS is fine; Tailwind is optional but not required.
- Animations: use CSS transitions or Framer Motion.
- It must run well full-screen in a desktop browser.
- It should also be easy to host from a GitHub repo.
- Avoid unnecessary backend complexity.

## Data Source
The game content will come from a spreadsheet the user provides.

Each game tile should have:
- `category`
- `value` (points, not dollar amounts)
- `question`
- `answer`
- `shortcutKey`
- optional `rowOrder`
- optional `categoryOrder`

Codex should support one of these two approaches:
1. **Preferred:** import from a local JSON file generated from the spreadsheet.
2. **Nice to have:** support CSV import/parsing.

At minimum, implement JSON-first so setup is easy and reliable.

### Suggested JSON structure
```json
{
  "categories": [
    {
      "title": "General Baby Facts",
      "tiles": [
        {
          "id": "general-baby-facts-100",
          "value": 100,
          "question": "How many diapers does the average infant use per day?",
          "answer": "8–10",
          "shortcutKey": "Q"
        }
      ]
    }
  ]
}
```json
{
  "categories": [
    {
      "title": "Category 1",
      "tiles": [
        {
          "id": "cat1-100",
          "value": 100,
          "question": "Question text",
          "answer": "Answer text",
          "shortcutKey": "A"
        }
      ]
    }
  ]
}
```

## Board Layout
Use a fixed 5-column × 5-row board to match the spreadsheet provided.

Default layout:
- 5 category columns
- 5 rows of point values per category
- Category header row on top
- Value tiles below

### Visual expectations
- Overall look should feel like a clean, modern game board.
- Deep blue tile background.
- High-contrast text.
- Large readable type for questions/answers.
- Presentation-safe spacing and sizing for a TV or projector.
- Full-screen friendly.

## Startup Sequence / Intro Flow
When the app first loads:
- Show the full game board.
- Category header boxes should be visible but **blank**.
- Value boxes should be visible as blue boxes but **blank** at first.

### First activation
On the **first click anywhere** on the screen, or on **Spacebar**, do this:
- Animate the score values appearing.
- The appearance should progress visually from **top-left to bottom-right** across all value tiles.
- Category boxes remain blank during this step.

### Second activation
On the **next click anywhere** or **Spacebar**:
- The entire screen zooms in on the **top-left category header box**.
- Then the first category title appears.

### Category reveal sequence
Each subsequent click anywhere or press of Spacebar should:
- Fade out the current category title.
- Fade in the next category title.
- Continue until the last category has been shown.

### Return to board
After the final category has been shown:
- The next click anywhere or Spacebar returns to the full-board view.
- At that point, the board enters normal gameplay mode.

## Gameplay Mode
Once the intro is complete and the full board is visible:
- Each value tile displays its point value.
- In the bottom-right corner of each tile, show a small, subtle shortcut letter.
- The shortcut letter should be visible but inconspicuous.
- Clicking empty space should do nothing once intro is complete.

## Sound Effects
Include sound effects with a simple enable/disable control or config flag.

Required sounds:
- **Category reveal ding:** each time a category title appears during the intro sequence, play a short clean ding.
- **Time-up chirp:** pressing the `0` key at any time during board-ready mode or while a tile is open should play a short three-chirp “time up” sound. It should feel like a gentle cancel/time-expired cue, not a harsh game-show buzzer.

Suggested optional sounds:
- Soft tile open whoosh when a question expands.
- Gentle reveal chime when the answer appears.
- Light reset/collapse sound when a tile returns to the board.

Implementation note:
- Sound playback should be lightweight and browser-safe.
- Keyboard-triggered sounds should work reliably after the first user interaction has unlocked audio.

## Tile Interaction Flow
When a value tile is activated (either by click or keyboard shortcut):

### Step 1: Open question
- The value text disappears.
- The tile expands and animates to fill the game board area.
- The question appears.

### Step 2: Reveal answer
On the next click anywhere or Spacebar:
- The question fades out.
- The answer replaces the question.
- If the answer is blank or missing, show a graceful fallback such as `Answer not provided` or allow a config option to show nothing while still preserving the reveal step.

### Step 3: Close tile
On the next click anywhere or Spacebar:
- The tile becomes blank.
- It scales back down into its original position in the board.
- The original board remains visible.
- The tile remains “used” and blank.

### Step 4: Reset used tile
If that same blank tile is clicked again later:
- It resets.
- The point value reappears.
- The shortcut letter reappears.
- It becomes playable again.

## ESC Key Behavior
If a tile is currently active in any expanded/open state:
- Pressing `Escape` should immediately cancel that flow.
- The tile should return to its original position.
- The point value should reappear.
- This should work whether the tile is showing the question, showing the answer, or mid-transition if practical.

If no tile is active:
- Pressing `Escape` does nothing.

## Keyboard Controls
### Global controls
- `Spacebar` should behave like a click-advance action.
- During intro mode, it advances the intro sequence.
- During gameplay, if a tile is open, it advances question → answer → close.

### Shortcut keys
- Each tile has a unique single-letter keyboard shortcut.
- The spreadsheet already assigns all 25 shortcuts.
- When the full board is visible in gameplay mode and no tile is currently active:
  - pressing that tile’s shortcut key should open it exactly as if clicked.
- Shortcut keys should not trigger while the intro sequence is still running.
- Shortcut keys should not open a second tile if one tile is already active.
- The `0` key is reserved for the manual time-up sound effect and must never be treated as a tile shortcut.

## Interaction Rules / State Logic
Codex should model this with a clear state machine.

### Suggested app states
- `introHidden`
- `introRevealValues`
- `introRevealCategories`
- `boardReady`
- `tileQuestionOpen`
- `tileAnswerOpen`
- `tileClosing`

### Suggested tile states
Per tile:
- `hidden` or `unrevealed` (only during initial load)
- `available`
- `questionOpen`
- `answerOpen`
- `usedBlank`

Note: tiles should normally begin the gameplay phase as `available`.

## Recommended Component Structure
- `App`
- `GameBoard`
- `CategoryHeaderRow`
- `CategoryHeaderFocusOverlay`
- `ValueTile`
- `ExpandedTileView`
- `useGameState` hook
- `useKeyboardControls` hook

## Animation Notes
Please make animations smooth but not slow.

Suggested targets:
- Value reveal stagger: 60–120ms between tiles
- Category zoom/fade transitions: 300–500ms
- Tile expand/collapse: 350–500ms
- Question/answer fade: 200–300ms

## Accessibility / Practical Use
- Large readable fonts for questions and answers.
- Ensure keyboard-only operation is fully supported.
- Avoid browser scrolling while using Spacebar.
- Prevent accidental text selection during presentation mode.
- Make it easy to reload/reset the full game.

## Nice-to-Have Features
If time permits, add:
- Full reset button
- Optional “edit data file” instructions in README
- Configurable board size
- Toggle to hide shortcut letters
- Presenter mode notes in README
- Full-screen button

## README Requirements
Include instructions for:
- installing dependencies
- running locally
- editing the game data
- building for production
- deploying to GitHub Pages or Vercel

## Important Implementation Notes
- The intro sequence should accept either click-anywhere or Spacebar as the advance trigger.
- During expanded tile mode, click-anywhere or Spacebar should advance the current tile state.
- ESC should always act as an immediate cancel/reset only if a tile is open.
- Clicking a used blank tile should restore its point value.
- The UI should feel reliable for live event use, with no confusing double-trigger behavior.

## Questions / Decisions to Confirm Before Final Build
These should be clarified before locking the implementation:
1. The board is fixed at 5 categories × 5 rows to match the spreadsheet.
2. Category reveal should zoom into the actual header box location on the board.
3. Clicking empty space after intro should do nothing unless a tile is open.
4. A used blank tile should be fully blank, with no shortcut letter visible.
5. Clicking a used blank tile resets it and restores both the point value and shortcut letter.
6. Shortcut keys are unique single letters supplied in the spreadsheet.
7. Include sound effects, especially a ding for category reveal and a manual three-chirp time-up sound on `0`.
8. Questions and answers are plain text and should support line breaks.

## Suggested Prompt for Codex
Build a polished browser-based baby shower quiz board app in React + Vite using a JSON data file converted from the provided spreadsheet. The board is fixed at 5 categories × 5 rows. The game should open on a blank blue board with blank category headers and blank value tiles. On first click anywhere or Spacebar, animate the point values appearing from top-left to bottom-right while category headers remain blank. On the next click/Spacebar, zoom to the actual first category header location on the board and reveal its title, playing a short ding when the title appears. Each next click/Spacebar fades to the next category title until all categories have been shown, always using the actual header location and playing the ding on reveal. After the last category reveal, return to the full board. In gameplay mode, each tile shows its point value and a small shortcut key in the bottom-right corner. Clicking empty space should do nothing. Clicking a tile or pressing its shortcut key expands it to fill the board and shows the question. On next click/Spacebar, fade to the answer. On next click/Spacebar, collapse the tile back into place as a blank used tile with no visible shortcut letter. Clicking a used blank tile again resets it so the point value and shortcut letter reappear. If Escape is pressed while any tile is open, immediately return it to its original place and restore the point value and shortcut letter. Ignore Escape when no tile is open. Reserve the `0` key for a manual three-chirp time-up sound effect that feels like a soft cancel/expired cue rather than a buzzer. Support plain text with line breaks in questions and answers, handle blank answers gracefully, ensure keyboard-only control works cleanly, prevent Spacebar from scrolling, and include a README with setup, local run, data editing, sound asset notes, and deployment instructions. Use smooth but presentation-friendly animations and structure the app with clean state management.

