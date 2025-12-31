// Game state
let currentWord = '';
let guessedLetters = [];
let wrongGuesses = 0;
let gameOver = false;
let wins = 0;
let losses = 0;
let hintsRemaining = 3;
let currentDifficulty = 'baby';
let usedWords = { baby: [], pro: [], hacker: [] };

// Timer state
let timeRemaining = 150; // 2.5 minutes in seconds
let timerInterval = null;

// Audio context for sound effects
let audioContext = null;

function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playSound(type) {
    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    const now = audioContext.currentTime;

    switch (type) {
        case 'click':
            // Short click sound
            oscillator.frequency.setValueAtTime(600, now);
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.exponentialDecayTo(0.01, now + 0.1);
            oscillator.start(now);
            oscillator.stop(now + 0.1);
            break;

        case 'correct':
            // Happy ascending chime
            oscillator.frequency.setValueAtTime(523, now); // C5
            oscillator.frequency.setValueAtTime(659, now + 0.1); // E5
            oscillator.frequency.setValueAtTime(784, now + 0.2); // G5
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.2, now);
            gainNode.exponentialDecayTo(0.01, now + 0.4);
            oscillator.start(now);
            oscillator.stop(now + 0.4);
            break;

        case 'wrong':
            // Chainsaw cutting sound!
            oscillator.frequency.setValueAtTime(150, now);
            oscillator.frequency.setValueAtTime(180, now + 0.1);
            oscillator.frequency.setValueAtTime(120, now + 0.2);
            oscillator.frequency.setValueAtTime(160, now + 0.3);
            oscillator.type = 'sawtooth';
            gainNode.gain.setValueAtTime(0.2, now);
            gainNode.gain.setValueAtTime(0.25, now + 0.15);
            gainNode.exponentialDecayTo(0.01, now + 0.4);
            oscillator.start(now);
            oscillator.stop(now + 0.4);
            break;

        case 'win':
            // Victory fanfare
            oscillator.frequency.setValueAtTime(523, now);      // C5
            oscillator.frequency.setValueAtTime(659, now + 0.15); // E5
            oscillator.frequency.setValueAtTime(784, now + 0.3);  // G5
            oscillator.frequency.setValueAtTime(1047, now + 0.45); // C6
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.2, now);
            gainNode.gain.setValueAtTime(0.25, now + 0.45);
            gainNode.exponentialDecayTo(0.01, now + 0.8);
            oscillator.start(now);
            oscillator.stop(now + 0.8);
            break;

        case 'lose':
            // Sad descending tones
            oscillator.frequency.setValueAtTime(400, now);
            oscillator.frequency.setValueAtTime(350, now + 0.2);
            oscillator.frequency.setValueAtTime(300, now + 0.4);
            oscillator.frequency.setValueAtTime(200, now + 0.6);
            oscillator.type = 'sine';
            gainNode.gain.setValueAtTime(0.2, now);
            gainNode.exponentialDecayTo(0.01, now + 0.9);
            oscillator.start(now);
            oscillator.stop(now + 0.9);
            break;
    }
}

// Polyfill for exponentialDecayTo
GainNode.prototype.exponentialDecayTo = function(value, endTime) {
    this.gain.exponentialRampToValueAtTime(Math.max(value, 0.0001), endTime);
};

// DOM elements
const wordDisplay = document.getElementById('wordDisplay');
const keyboard = document.getElementById('keyboard');
const message = document.getElementById('message');
const newGameBtn = document.getElementById('newGameBtn');
const winsDisplay = document.getElementById('wins');
const lossesDisplay = document.getElementById('losses');
const timerDisplay = document.getElementById('timer');
const hangmanSvg = document.querySelector('.hangman');
const hintBtn = document.getElementById('hintBtn');
const hintsLeftDisplay = document.getElementById('hintsLeft');
const difficultyBtns = document.querySelectorAll('.difficulty-btn');
const chainsawImg = document.getElementById('chainsawImg');
const chainsawSound = document.getElementById('chainsawSound');
const screamSound = document.getElementById('screamSound');
const winScene = document.getElementById('winScene');
const resultMessage = document.getElementById('resultMessage');
const confettiContainer = document.getElementById('confettiContainer');
const doomHead = document.getElementById('doomHead');

// Doom head images for different states
const DOOM_HEADS = {
    initial: 'doom_look.gif',
    grimace: 'doomgrimace.png',
    mad: 'doom_mad.gif',
    lose: 'doomcryblood.png',
    win: 'doomgrin.png'
};

// Update doom head based on game state
function updateDoomHead(state) {
    if (DOOM_HEADS[state]) {
        doomHead.setAttribute('href', DOOM_HEADS[state]);

        // GIF versions need to move 3px to the right
        if (state === 'initial' || state === 'mad') {
            doomHead.setAttribute('x', '79');
        } else {
            doomHead.setAttribute('x', '75');
        }
    }
}

// Support ropes in order (5 ropes = 5 mistakes allowed)
const ropes = ['rope-head', 'rope-left-arm', 'rope-right-arm', 'rope-left-leg', 'rope-right-leg'];
const maxWrong = ropes.length;

// Rope Y positions for chainsaw animation (relative to hangman container)
const ropePositions = {
    'rope-head': { top: '30px' },
    'rope-left-arm': { top: '70px' },
    'rope-right-arm': { top: '70px' },
    'rope-left-leg': { top: '120px' },
    'rope-right-leg': { top: '120px' }
};

// Animate chainsaw cutting a rope
function animateChainsaw(ropeName) {
    const position = ropePositions[ropeName];

    // Position chainsaw at the rope
    chainsawImg.style.top = position.top;

    // Play chainsaw sound
    chainsawSound.currentTime = 0;
    chainsawSound.play().catch(() => {}); // Ignore autoplay errors

    // Add cutting animation class
    chainsawImg.classList.add('cutting');

    // Remove class after animation completes (3 seconds)
    setTimeout(() => {
        chainsawImg.classList.remove('cutting');
        chainsawSound.pause();
        chainsawSound.currentTime = 0;
    }, 3000);
}

// Play scream sound when falling
function playScream() {
    screamSound.currentTime = 0;
    screamSound.play().catch(() => {}); // Ignore autoplay errors
}

// Launch confetti celebration
function launchConfetti() {
    const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6', '#e91e63', '#00bcd4', '#ff9800'];
    const shapes = ['square', 'circle'];
    const confettiCount = 100;

    for (let i = 0; i < confettiCount; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';

            // Random properties
            const color = colors[Math.floor(Math.random() * colors.length)];
            const shape = shapes[Math.floor(Math.random() * shapes.length)];
            const left = Math.random() * 100;
            const delay = Math.random() * 0.5;
            const duration = 2 + Math.random() * 2;
            const size = 5 + Math.random() * 10;

            confetti.style.left = `${left}%`;
            confetti.style.backgroundColor = color;
            confetti.style.width = `${size}px`;
            confetti.style.height = `${size}px`;
            confetti.style.borderRadius = shape === 'circle' ? '50%' : '0';
            confetti.style.animationDelay = `${delay}s`;
            confetti.style.animationDuration = `${duration}s`;

            confettiContainer.appendChild(confetti);

            // Trigger animation
            requestAnimationFrame(() => {
                confetti.classList.add('active');
            });

            // Remove after animation
            setTimeout(() => {
                confetti.remove();
            }, (duration + delay) * 1000 + 100);
        }, i * 30);
    }
}

// Get a random word that hasn't been used recently
function getRandomWord(difficulty) {
    const wordList = WORDS[difficulty];

    // Reset used words if we've used most of them
    if (usedWords[difficulty].length >= wordList.length - 5) {
        usedWords[difficulty] = [];
    }

    // Filter out recently used words
    const availableWords = wordList.filter(word => !usedWords[difficulty].includes(word));

    // Pick a random word from available words
    const randomIndex = Math.floor(Math.random() * availableWords.length);
    const word = availableWords[randomIndex];

    // Track this word as used
    usedWords[difficulty].push(word);

    return word.toUpperCase();
}

// Initialize game
function initGame() {
    currentWord = getRandomWord(currentDifficulty);
    guessedLetters = [];
    wrongGuesses = 0;
    gameOver = false;

    // Reset hints
    hintsRemaining = 3;
    hintsLeftDisplay.textContent = hintsRemaining;
    hintBtn.disabled = false;

    // Reset ropes (remove cut class)
    ropes.forEach(rope => {
        document.querySelector(`.${rope}`).classList.remove('cut');
    });

    // Reset hangman state and fear levels
    hangmanSvg.classList.remove('falling', 'winning', 'fear-1', 'fear-2', 'fear-3', 'fear-4');

    // Reset chainsaw
    chainsawImg.classList.remove('cutting');

    // Reset win scene and result message
    winScene.classList.remove('show');
    resultMessage.innerHTML = '';
    resultMessage.className = 'result-message';

    // Reset doom head to initial
    updateDoomHead('initial');

    // Reset message
    message.textContent = '';
    message.className = 'message';

    // Reset and start timer
    resetTimer();
    startTimer();

    // Create keyboard
    createKeyboard();

    // Update display
    updateWordDisplay();
}

// Set difficulty
function setDifficulty(difficulty) {
    currentDifficulty = difficulty;

    // Update button states
    difficultyBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.difficulty === difficulty) {
            btn.classList.add('active');
        }
    });

    // Start new game with new difficulty
    initGame();
}

// Timer functions
function resetTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    timeRemaining = 150; // 2.5 minutes
    updateTimerDisplay();
}

function startTimer() {
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();

        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            handleTimeOut();
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    // Update timer styling based on time remaining
    timerDisplay.className = 'timer';
    if (timeRemaining <= 30) {
        timerDisplay.classList.add('danger');
    } else if (timeRemaining <= 60) {
        timerDisplay.classList.add('warning');
    }
}

function handleTimeOut() {
    gameOver = true;
    losses++;
    lossesDisplay.textContent = losses;

    // Cut all remaining ropes
    ropes.forEach(rope => {
        document.querySelector(`.${rope}`).classList.add('cut');
    });

    // Fall into lava with scream
    hangmanSvg.classList.add('falling');
    playScream();
    playSound('lose');

    // Crying doom head
    updateDoomHead('lose');

    // Show result message after man falls
    setTimeout(() => {
        resultMessage.innerHTML = `<span class="big-emoji">😭</span><strong>YOU LOSE!</strong><span class="result-word">Time's up! The word was: ${currentWord}</span>`;
        resultMessage.className = 'result-message lose';
    }, 1000);
    disableAllKeys();
    hintBtn.disabled = true;
}

// Hint function
function useHint() {
    if (gameOver || hintsRemaining <= 0) return;

    // Find unrevealed letters
    const unrevealedLetters = currentWord
        .split('')
        .filter(letter => !guessedLetters.includes(letter));

    if (unrevealedLetters.length === 0) return;

    // Pick a random unrevealed letter
    const randomLetter = unrevealedLetters[Math.floor(Math.random() * unrevealedLetters.length)];

    // Use the hint
    hintsRemaining--;
    hintsLeftDisplay.textContent = hintsRemaining;

    if (hintsRemaining <= 0) {
        hintBtn.disabled = true;
    }

    // Reveal the letter (as a correct guess)
    handleGuess(randomLetter);
}

// Create letter buttons using safe DOM methods
function createKeyboard() {
    // Clear existing buttons safely
    while (keyboard.firstChild) {
        keyboard.removeChild(keyboard.firstChild);
    }

    // Create A-Z buttons
    for (let i = 65; i <= 90; i++) {
        const letter = String.fromCharCode(i);
        const btn = document.createElement('button');
        btn.className = 'key';
        btn.textContent = letter;
        btn.addEventListener('click', () => handleGuess(letter));
        keyboard.appendChild(btn);
    }
}

// Update word display
function updateWordDisplay() {
    wordDisplay.textContent = currentWord
        .split('')
        .map(letter => guessedLetters.includes(letter) ? letter : '_')
        .join(' ');

    // Scale font size to fit on one line
    scaleWordToFit();
}

// Scale word display to fit container width
function scaleWordToFit() {
    const container = wordDisplay.parentElement;
    const maxWidth = container.clientWidth - 40; // Account for padding

    // Reset to base size first
    let fontSize = 2.5;
    wordDisplay.style.fontSize = fontSize + 'rem';

    // Reduce font size until it fits
    while (wordDisplay.scrollWidth > maxWidth && fontSize > 1) {
        fontSize -= 0.1;
        wordDisplay.style.fontSize = fontSize + 'rem';
    }
}

// Handle letter guess
function handleGuess(letter) {
    if (gameOver || guessedLetters.includes(letter)) return;

    // Initialize audio on first interaction
    initAudio();

    guessedLetters.push(letter);
    const btn = [...keyboard.children].find(b => b.textContent === letter);

    // Play click sound
    playSound('click');

    if (currentWord.includes(letter)) {
        // Correct guess
        btn.classList.add('correct');
        playSound('correct');
        updateWordDisplay();
        checkWin();
    } else {
        // Wrong guess - cut a rope!
        btn.classList.add('wrong');
        playSound('wrong');

        // Get the rope being cut
        const ropeName = ropes[wrongGuesses];
        const rope = document.querySelector(`.${ropeName}`);

        // Animate chainsaw at the rope position
        animateChainsaw(ropeName);

        // Cut the rope after chainsaw reaches it (about 1 second into animation)
        setTimeout(() => {
            rope.classList.add('cut');
        }, 1000);

        wrongGuesses++;

        // Update fear level based on ropes cut (1-4)
        updateFearLevel(wrongGuesses);

        checkLose();
    }

    btn.disabled = true;
}

// Update fear level based on wrong guesses
function updateFearLevel(level) {
    // Remove all fear levels first
    hangmanSvg.classList.remove('fear-1', 'fear-2', 'fear-3', 'fear-4');

    // Add appropriate fear level (1-4 only, 5 means falling)
    if (level >= 1 && level <= 4) {
        hangmanSvg.classList.add(`fear-${level}`);
    }

    // Update doom head based on wrong guesses
    if (level <= 2) {
        updateDoomHead('grimace');
    } else if (level >= 3) {
        updateDoomHead('mad');
    }
}

// Check for win
function checkWin() {
    const won = currentWord.split('').every(letter => guessedLetters.includes(letter));
    if (won) {
        gameOver = true;
        stopTimer();
        wins++;
        winsDisplay.textContent = wins;

        // Cut all ropes and show win scene
        ropes.forEach(rope => {
            document.querySelector(`.${rope}`).classList.add('cut');
        });

        // Show win scene with grass and volcano
        winScene.classList.add('show');

        // Man lands safely on grass
        hangmanSvg.classList.add('winning');

        // Launch confetti!
        launchConfetti();

        // Show result message below the word
        resultMessage.innerHTML = `<span class="big-emoji">👏</span><strong>YOU WIN!</strong>`;
        resultMessage.className = 'result-message win';

        // Happy doom head
        updateDoomHead('win');

        playSound('win');
        disableAllKeys();
        hintBtn.disabled = true;
    }
}

// Check for lose
function checkLose() {
    if (wrongGuesses >= maxWrong) {
        gameOver = true;
        stopTimer();
        losses++;
        lossesDisplay.textContent = losses;

        // All ropes cut - fall into lava after chainsaw finishes
        setTimeout(() => {
            hangmanSvg.classList.add('falling');
            playScream();
            playSound('lose');

            // Crying doom head
            updateDoomHead('lose');

            // Show result message after man falls
            setTimeout(() => {
                resultMessage.innerHTML = `<span class="big-emoji">😭</span><strong>YOU LOSE!</strong><span class="result-word">The word was: ${currentWord}</span>`;
                resultMessage.className = 'result-message lose';
            }, 1000);
        }, 1500);
        disableAllKeys();
        hintBtn.disabled = true;
    }
}

// Disable all keyboard buttons
function disableAllKeys() {
    [...keyboard.children].forEach(btn => btn.disabled = true);
}

// Keyboard support
document.addEventListener('keydown', (e) => {
    const key = e.key.toUpperCase();
    if (key >= 'A' && key <= 'Z') {
        handleGuess(key);
    }
});

// Event listeners
newGameBtn.addEventListener('click', initGame);
hintBtn.addEventListener('click', useHint);

// Difficulty button listeners
difficultyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        setDifficulty(btn.dataset.difficulty);
    });
});

// Start game
initGame();
