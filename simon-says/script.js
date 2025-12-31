// Game State
const state = {
  sequence: [],
  playerIndex: 0,
  score: 0,
  highScore: parseInt(localStorage.getItem('simonHighScore')) || 0,
  isPlaying: false,
  speed: 600,
  difficulty: 'normal', // easy | normal | hard
  strikes: 0, // wrong attempts this round (0 or 1)
  gamePhase: 'start', // start | watching | playing | gameover
  currentNotes: [] // Generated based on grid size
};

// Difficulty configurations
const difficultyConfig = {
  easy: {
    speeds: [800, 650, 550, 475, 400],
    thresholds: [5, 10, 15, 20],
    gridSize: 2  // 2x2 = 4 buttons
  },
  normal: {
    speeds: [600, 450, 350, 275, 200],
    thresholds: [5, 10, 15, 20],
    gridSize: 4  // 4x4 = 16 buttons
  },
  hard: {
    speeds: [250, 180, 120, 80, 50],
    thresholds: [3, 6, 9, 12],
    gridSize: 8  // 8x8 = 64 buttons
  }
};

// DOM Elements
const screens = {
  start: document.getElementById('start-screen'),
  game: document.getElementById('game-screen'),
  gameover: document.getElementById('gameover-screen')
};
const scoreDisplay = document.getElementById('score');
const statusMessage = document.getElementById('status');
const finalScore = document.getElementById('final-score');
const highScoreDisplay = document.getElementById('high-score-display');
const buttonGrid = document.getElementById('button-grid');
let gameButtons = []; // Will be populated dynamically

// Generate colors using HSL for any grid size
function generateColors(count) {
  const colors = [];
  for (let i = 0; i < count; i++) {
    const hue = (i * 360 / count) % 360;
    colors.push({
      base: `hsl(${hue}, 70%, 45%)`,
      lit: `hsl(${hue}, 80%, 60%)`,
      glow: `hsl(${hue}, 80%, 60%)`
    });
  }
  return colors;
}

// Generate notes for any grid size
function generateNotes(count) {
  const baseNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const notes = [];
  let octave = 3;
  let noteIndex = 0;

  for (let i = 0; i < count; i++) {
    notes.push(baseNotes[noteIndex] + octave);
    noteIndex++;
    if (noteIndex >= baseNotes.length) {
      noteIndex = 0;
      octave++;
    }
  }
  return notes;
}

// Build the button grid dynamically
function buildGrid(gridSize) {
  const totalButtons = gridSize * gridSize;
  const colors = generateColors(totalButtons);

  // Clear existing buttons
  buttonGrid.textContent = '';
  gameButtons = [];

  // Update CSS grid
  buttonGrid.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;

  // Create buttons
  for (let i = 0; i < totalButtons; i++) {
    const btn = document.createElement('button');
    btn.className = 'game-btn disabled';
    btn.dataset.index = i;
    btn.setAttribute('aria-label', `Button ${i + 1}`);

    // Set colors via CSS custom properties
    btn.style.setProperty('--btn-base', colors[i].base);
    btn.style.setProperty('--btn-lit', colors[i].lit);
    btn.style.setProperty('--btn-glow', colors[i].glow);

    // Add event listeners
    btn.addEventListener('click', () => handleButtonPress(i));
    btn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (state.gamePhase === 'playing') {
        btn.classList.add('lit');
      }
    }, { passive: false });
    btn.addEventListener('touchend', (e) => {
      e.preventDefault();
      btn.classList.remove('lit');
      handleButtonPress(i);
    }, { passive: false });

    buttonGrid.appendChild(btn);
    gameButtons.push(btn);
  }

  // Store current notes for this grid
  state.currentNotes = generateNotes(totalButtons);
}

// Audio Setup
let synth, successSynth, failSynth, poopSynth;
let audioInitialized = false;

async function initAudio() {
  if (audioInitialized) return;
  await Tone.start();

  synth = new Tone.Synth({
    oscillator: { type: 'sine' },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0.2, release: 0.3 }
  }).toDestination();

  successSynth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 0.2 }
  }).toDestination();

  failSynth = new Tone.Synth({
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.01, decay: 0.5, sustain: 0, release: 0.5 }
  }).toDestination();

  // Fart sound for the poop emoji - noise + low rumble
  const fartFilter = new Tone.Filter(150, 'lowpass').toDestination();
  poopSynth = new Tone.Noise('brown').connect(fartFilter);
  poopSynth.volume.value = -10;

  audioInitialized = true;
}

function playNote(index) {
  if (!audioInitialized || !state.currentNotes) return;
  const note = state.currentNotes[index] || 'C4';
  synth.triggerAttackRelease(note, '8n');
}

function playSuccessSound() {
  if (!audioInitialized) return;
  const now = Tone.now();
  successSynth.triggerAttackRelease('C5', '16n', now);
  successSynth.triggerAttackRelease('E5', '16n', now + 0.1);
  successSynth.triggerAttackRelease('G5', '16n', now + 0.2);
}

function playFailSound() {
  if (!audioInitialized) return;
  const now = Tone.now();
  failSynth.triggerAttackRelease('G3', '8n', now);
  failSynth.triggerAttackRelease('C3', '4n', now + 0.15);
}

function playPoopSound() {
  if (!audioInitialized) return;
  // Brown noise burst = fart sound
  poopSynth.start();
  setTimeout(() => poopSynth.stop(), 400);
}

// Screen Management
function showScreen(screenName) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[screenName].classList.add('active');
}

// Button Effects
function lightButton(index, duration = 300) {
  const btn = gameButtons[index];
  btn.classList.add('lit');
  playNote(index);
  setTimeout(() => btn.classList.remove('lit'), duration);
}

function setButtonsDisabled(disabled) {
  gameButtons.forEach(btn => {
    btn.classList.toggle('disabled', disabled);
  });
}

// Speed Calculation
function calculateSpeed() {
  const config = difficultyConfig[state.difficulty];
  const { speeds, thresholds } = config;

  for (let i = 0; i < thresholds.length; i++) {
    if (state.score < thresholds[i]) return speeds[i];
  }
  return speeds[speeds.length - 1];
}

// Game Logic
async function startGame() {
  await initAudio();

  const config = difficultyConfig[state.difficulty];

  state.sequence = [];
  state.playerIndex = 0;
  state.score = 0;
  state.strikes = 0;
  state.speed = config.speeds[0];
  state.gamePhase = 'start';

  // Build grid for current difficulty
  buildGrid(config.gridSize);

  scoreDisplay.textContent = '0';
  showScreen('game');

  setTimeout(() => nextRound(), 500);
}

function nextRound() {
  state.playerIndex = 0;
  state.speed = calculateSpeed();

  // Add new random button to sequence (based on current grid size)
  const totalButtons = gameButtons.length;
  state.sequence.push(Math.floor(Math.random() * totalButtons));

  state.gamePhase = 'watching';
  statusMessage.textContent = 'Watch!';
  statusMessage.classList.remove('pulse');
  setButtonsDisabled(true);

  setTimeout(() => playSequence(), 600);
}

async function playSequence() {
  const lightDuration = Math.min(300, state.speed * 0.4);

  for (let i = 0; i < state.sequence.length; i++) {
    await new Promise(resolve => {
      setTimeout(() => {
        lightButton(state.sequence[i], lightDuration);
        resolve();
      }, i === 0 ? 0 : state.speed);
    });
  }

  // Enable player input after sequence
  setTimeout(() => {
    state.gamePhase = 'playing';
    statusMessage.textContent = 'Your turn!';
    statusMessage.classList.add('pulse');
    setButtonsDisabled(false);
  }, lightDuration + 200);
}

function handleButtonPress(index) {
  if (state.gamePhase !== 'playing') return;

  lightButton(index, 200);

  if (index === state.sequence[state.playerIndex]) {
    // Correct!
    state.playerIndex++;

    if (state.playerIndex === state.sequence.length) {
      // Completed the sequence
      state.score++;
      state.strikes = 0; // Reset strikes for next round
      scoreDisplay.textContent = state.score;
      state.gamePhase = 'watching';
      setButtonsDisabled(true);
      statusMessage.textContent = 'Great!';
      statusMessage.classList.remove('pulse');

      playSuccessSound();
      buttonGrid.classList.add('bounce');
      setTimeout(() => buttonGrid.classList.remove('bounce'), 300);

      setTimeout(() => nextRound(), 1000);
    }
  } else {
    // Wrong!
    if (state.strikes === 0) {
      // First strike - give them another chance
      state.strikes = 1;
      state.playerIndex = 0;
      state.gamePhase = 'strike';
      setButtonsDisabled(true);

      playPoopSound();
      buttonGrid.classList.add('shake');
      setTimeout(() => buttonGrid.classList.remove('shake'), 400);

      showStrikeMessage();
    } else {
      // Second strike - game over
      gameOver();
    }
  }
}

function showStrikeMessage() {
  const strikeOverlay = document.createElement('div');
  strikeOverlay.className = 'strike-overlay';

  const strikeContent = document.createElement('div');
  strikeContent.className = 'strike-content';

  const emoji = document.createElement('div');
  emoji.className = 'strike-emoji';
  emoji.textContent = '💩';

  const text = document.createElement('div');
  text.className = 'strike-text';
  text.textContent = 'WRONG';

  const subtext = document.createElement('div');
  subtext.className = 'strike-subtext';
  subtext.textContent = 'try again chump';

  strikeContent.appendChild(emoji);
  strikeContent.appendChild(text);
  strikeContent.appendChild(subtext);
  strikeOverlay.appendChild(strikeContent);
  document.body.appendChild(strikeOverlay);

  // Animate in
  requestAnimationFrame(() => strikeOverlay.classList.add('visible'));

  // Remove after delay and replay sequence
  setTimeout(() => {
    strikeOverlay.classList.remove('visible');
    setTimeout(() => {
      strikeOverlay.remove();
      // Replay the sequence for them
      state.gamePhase = 'watching';
      statusMessage.textContent = 'Watch again!';
      statusMessage.classList.remove('pulse');
      setTimeout(() => playSequence(), 600);
    }, 300);
  }, 1500);
}

function gameOver() {
  state.gamePhase = 'gameover';
  state.strikes = 0;
  setButtonsDisabled(true);

  playFailSound();
  buttonGrid.classList.add('shake');
  setTimeout(() => buttonGrid.classList.remove('shake'), 400);

  // Update high score
  const isNewHighScore = state.score > state.highScore;
  if (isNewHighScore) {
    state.highScore = state.score;
    localStorage.setItem('simonHighScore', state.highScore);
  }

  setTimeout(() => {
    finalScore.textContent = state.score;
    highScoreDisplay.textContent = `Best: ${state.highScore}`;
    highScoreDisplay.classList.toggle('new-high-score', isNewHighScore);
    if (isNewHighScore) {
      highScoreDisplay.textContent = `New Best: ${state.highScore}!`;
    }
    showScreen('gameover');
  }, 600);
}

// Event Listeners
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', startGame);
document.getElementById('back-btn').addEventListener('click', () => {
  state.gamePhase = 'start';
  showScreen('start');
});

// Difficulty selector
const difficultyBtns = document.querySelectorAll('.difficulty-btn');
difficultyBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    difficultyBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.difficulty = btn.dataset.difficulty;
  });
});

// Prevent default touch behaviors
document.addEventListener('touchmove', (e) => {
  if (e.target.closest('.game-btn')) {
    e.preventDefault();
  }
}, { passive: false });

// Initialize high score display
highScoreDisplay.textContent = `Best: ${state.highScore}`;
