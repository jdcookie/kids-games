# Simon Says Game - Implementation Plan

## Overview
Browser-based Simon Says memory game optimized for touch screens, built as a single HTML file with embedded CSS/JS using Tone.js for audio.

---

## Phase 1: HTML Structure

### Elements Required
```
├── Start Screen
│   └── Play Button (large, centered)
├── Game Screen
│   ├── Score Display
│   ├── Status Message ("Watch!", "Your turn!")
│   ├── 2x2 Button Grid
│   │   ├── Red Button (top-left)
│   │   ├── Green Button (top-right)
│   │   ├── Blue Button (bottom-left)
│   │   └── Yellow Button (bottom-right)
├── Game Over Screen
│   ├── Final Score
│   ├── High Score
│   └── Play Again Button
```

### Meta Tags
- Viewport: `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no`
- Touch-action: `manipulation` (prevents double-tap zoom)

---

## Phase 2: CSS Styling

### Layout
| Element | Style |
|---------|-------|
| Body | Dark background (#1a1a2e), flex center |
| Grid | 2x2 CSS Grid, 90vmin square, gap 8px |
| Buttons | Full cell, rounded corners (16px) |

### Button Colors
| Button | Default | Lit State |
|--------|---------|-----------|
| Red | #e63946 | #ff6b6b + glow |
| Green | #2a9d8f | #52d4c6 + glow |
| Blue | #457b9d | #6bb3d9 + glow |
| Yellow | #f4a261 | #ffd166 + glow |

### Animations
- **Tap**: `transform: scale(0.95)` → 100ms
- **Lit**: `box-shadow: 0 0 30px <color>` + brightness filter
- **Wrong**: `@keyframes shake` - horizontal shake 300ms
- **Success**: `@keyframes bounce` - scale pulse

### Responsive
- Font size: `clamp(1.5rem, 5vw, 3rem)`
- Button min-height: 25vh
- Touch targets: minimum 48px

---

## Phase 3: JavaScript - Game State

```javascript
const state = {
  sequence: [],        // Array of button indices (0-3)
  playerIndex: 0,      // Current position in sequence
  score: 0,
  highScore: 0,        // From localStorage
  isPlaying: false,    // Sequence playing (input disabled)
  speed: 800,          // ms between notes (decreases)
  gamePhase: 'start'   // start | watching | playing | gameover
};
```

---

## Phase 4: JavaScript - Audio (Tone.js)

### Setup
```javascript
const synth = new Tone.Synth().toDestination();
```

### Button Notes (harmonious)
| Button | Note |
|--------|------|
| Red | C4 |
| Green | E4 |
| Blue | G4 |
| Yellow | B4 |

### Sound Effects
- **Success**: Quick ascending arpeggio (C5→E5→G5)
- **Game Over**: Descending tone (G3→C3) with longer release

---

## Phase 5: JavaScript - Core Functions

### `startGame()`
1. Reset state (sequence=[], score=0, speed=800)
2. Hide start screen, show game screen
3. Call `nextRound()`

### `nextRound()`
1. Add random button (0-3) to sequence
2. Set phase to 'watching', show "Watch!"
3. Call `playSequence()`

### `playSequence()`
1. Disable input
2. For each step in sequence (with delay):
   - Light up button
   - Play corresponding tone
   - After 300ms, turn off light
3. After complete: set phase to 'playing', show "Your turn!"

### `handleButtonPress(buttonIndex)`
1. If phase !== 'playing', return
2. Light button, play tone
3. Check if correct:
   - **Correct**: increment playerIndex
     - If playerIndex === sequence.length → success, call `nextRound()`
   - **Wrong**: call `gameOver()`

### `gameOver()`
1. Play game over sound
2. Shake animation
3. Update high score if needed (localStorage)
4. Show game over screen with scores

---

## Phase 6: Speed Progression

| Score | Speed (ms) |
|-------|------------|
| 0-4 | 800 |
| 5-9 | 650 |
| 10-14 | 500 |
| 15-19 | 400 |
| 20+ | 300 |

---

## Phase 7: Polish & UX

### Visual Feedback
- [ ] Disable pointer-events during sequence playback
- [ ] Add pulse animation to "Your turn!" text
- [ ] Countdown before first sequence (3-2-1 or just "Watch!")

### Audio
- [ ] Require user gesture before Tone.js starts (button click)
- [ ] Add `Tone.start()` on first interaction

### Accessibility
- [ ] ARIA labels on buttons
- [ ] Focus management for keyboard users
- [ ] Reduced motion media query option

### Storage
- [ ] Save/load high score from localStorage
- [ ] Handle storage unavailable gracefully

---

## File Structure

```
simon-says-game/
├── README.md           # Requirements
├── IMPLEMENTATION.md   # This file
└── index.html          # Complete game (single file)
```

---

## Implementation Order

1. **HTML skeleton** with all screens/elements
2. **CSS layout** - grid, colors, dark theme
3. **CSS animations** - lit state, tap, shake
4. **JS state** - basic state object
5. **JS UI** - screen transitions, button handlers
6. **JS audio** - Tone.js setup, button tones
7. **JS game logic** - sequence, validation, scoring
8. **Polish** - speed curve, high scores, sound effects
9. **Testing** - mobile devices, edge cases

---

## Estimated Complexity

| Component | Effort |
|-----------|--------|
| HTML | Low |
| CSS | Medium |
| JS Logic | Medium |
| Audio | Low |
| Polish | Medium |

**Total**: ~200-300 lines of code in single HTML file
