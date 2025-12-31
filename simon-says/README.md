Build a browser-based Simon Says memory game optimised for touch screens.
Core Gameplay

Display 4 large coloured buttons (red, green, blue, yellow) arranged in a 2x2 grid
The game plays a sequence of button flashes with corresponding sounds
Player must tap the buttons in the same order
Each successful round adds one more step to the sequence
Wrong tap ends the game and shows the final score

Technical Requirements

Single HTML file with embedded CSS and JavaScript
Use Tone.js for audio (CDN import)
Mobile-first, touch-optimised (large tap targets, no hover states required)
Prevent zoom on double-tap
Work in full-screen on iPad/tablet

Visual Design

Buttons should fill most of the screen
Each button needs an obvious "lit up" state when active or tapped
Add satisfying visual feedback: scale animation on tap, glow effect when lit
Display current score prominently
Use a dark background so the colours pop
Rounded corners, modern look

Audio

Each button plays a distinct tone (use pleasant, harmonious notes)
Play a cheerful success sound after each completed round
Play a "game over" sound on wrong tap

Game Flow

Start screen with a big "Play" button
Brief countdown or "Watch!" message before sequence plays
Sequence plays (start with 1 note, configurable)
"Your turn!" indicator, buttons become tappable
On success: brief celebration, then next round
On failure: game over screen with score and "Play Again" button

Kid-Friendly Touches

Speed should start slow (800ms between notes) and gradually increase
Add screen shake or bounce animation on wrong answer (not punishing, just playful)
Big, readable text
Consider adding a simple high score display (localStorage)