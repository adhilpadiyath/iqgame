const body = document.body;
const startButton = document.getElementById('startButton');
const gamesSection = document.getElementById('gamesSection');
const finalSection = document.getElementById('finalSection');
const scanStatus = document.getElementById('scanStatus');
const progressFill = document.getElementById('progressFill');
const typingLine = document.getElementById('typingLine');
const quoteText = document.getElementById('quoteText');
const themeToggle = document.getElementById('themeToggle');
const soundToggle = document.getElementById('soundToggle');
const musicToggle = document.getElementById('musicToggle');
const fullScreen = document.getElementById('fullScreen');
const heroTitle = document.getElementById('heroTitle');
const secretToast = document.getElementById('secretToast');
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

let audioContext = null;
let ambientOscillator = null;
let ambientGain = null;
let isSoundOn = true;
let isMusicOn = false;
let clickCount = 0;
let activeCard = null;

const quotes = [
  'Logic reveals what the eyes cannot see.',
  'Mind tricks are math dressed in mystery.',
  'The illusion is in the path, not the end.',
  'Machines can mimic pattern, but you supply the magic.',
  'A brain scan of imagination begins now.'
];

const games = {
  1: {
    steps: [
      'Pick a number between 1 and 10.',
      'Double it.',
      'Add 10.',
      'Divide the result by 2.',
      'Subtract your original number.',
      'Reveal: Your answer is 5.'
    ],
    reveal: '🔮 Your final answer is 5. The math always cancels back to the constant 5.'
  },
  2: {
    steps: [
      'Think of your age.',
      'Add 5 to your age.',
      'Multiply the total by 2.',
      'Subtract 10.',
      'Reveal: Your result is double your age.'
    ],
    reveal: '✨ The equation becomes (age + 5)×2 - 10 = 2×age. The result is twice your age.'
  },
  3: {
    steps: [
      'Choose a number and follow the symbol map.',
      'Find the matching symbol in the grid.',
      'Keep that symbol in your mind.',
      'The mind reader is locking onto the same symbol.',
      'Reveal: Your symbol is ⚡.'
    ],
    reveal: '⚡ The hidden pattern points to the electric symbol every time. Your mind chose the same charge.'
  },
  4: {
    steps: [
      'Think of a favorite color.',
      'Then think of a useful tool.',
      'Most people think of bold and vivid combinations.',
      'The machine is predicting the most common answer.',
      'Reveal: Red Hammer.'
    ],
    reveal: '🔧 Most minds drift toward the classic combination: Red Hammer. The illusion is in shared associations.'
  },
  5: {
    steps: [
      'Mentally select one card from a deck.',
      'Focus on the suit and number.',
      'Imagine the card shuffling in the air.',
      'Feel the prediction forming.',
      'Reveal: Was your card the Queen of Hearts?'
    ],
    reveal: '❤️ The choice often falls to the Queen of Hearts. It is vivid, familiar, and easy to visualize.'
  }
};

const scanMessages = [
  'Analyzing neural pathways...',
  'Loading mental matrix...',
  'Predicting with logic...',
  'Stabilizing thought patterns...'
];

const symbols = ['★', '☯', '✦', '✧', '❖', '➤', '☾', '⚡', '✪', '◉', '✶', '❂'];

const canvasState = {
  width: window.innerWidth,
  height: window.innerHeight,
  stars: [],
  pointer: { x: null, y: null }
};

function randomFrom(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function unlockAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
}

function playTone(frequency, duration = 0.12) {
  if (!isSoundOn) return;
  unlockAudio();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, audioContext.currentTime);
  gain.gain.linearRampToValueAtTime(0.16, audioContext.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration + 0.02);
}

function toggleAmbient(on) {
  if (!audioContext) unlockAudio();
  if (on) {
    ambientOscillator = audioContext.createOscillator();
    ambientGain = audioContext.createGain();
    ambientOscillator.type = 'triangle';
    ambientOscillator.frequency.value = 72;
    ambientGain.gain.value = 0.01;
    ambientOscillator.connect(ambientGain);
    ambientGain.connect(audioContext.destination);
    ambientOscillator.start();
  } else if (ambientOscillator) {
    ambientOscillator.stop();
    ambientOscillator.disconnect();
    ambientGain.disconnect();
    ambientOscillator = null;
    ambientGain = null;
  }
}

function setQuote() {
  quoteText.textContent = randomFrom(quotes);
}

function showSection(section) {
  section.classList.remove('hidden');
  requestAnimationFrame(() => section.classList.remove('hidden'));
}

function typeMessage(element, message, delay = 40) {
  element.textContent = '';
  let index = 0;
  const interval = setInterval(() => {
    element.textContent += message[index] || '';
    index += 1;
    if (index >= message.length) {
      clearInterval(interval);
    }
  }, delay);
}



function animateParticles() {
  canvas.width = canvasState.width;
  canvas.height = canvasState.height;
  ctx.clearRect(0, 0, canvasState.width, canvasState.height);

  if (canvasState.stars.length < 120) {
    canvasState.stars.push({
      x: Math.random() * canvasState.width,
      y: Math.random() * canvasState.height,
      size: Math.random() * 2.2 + 0.8,
      speed: Math.random() * 0.7 + 0.15,
      alpha: Math.random() * 0.45 + 0.18
    });
  }

  canvasState.stars.forEach((star, index) => {
    star.x += star.speed;
    star.y += star.speed * 0.2;
    if (canvasState.pointer.x !== null) {
      const dx = star.x - canvasState.pointer.x;
      const dy = star.y - canvasState.pointer.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < 120) {
        star.x += dx * 0.001;
        star.y += dy * 0.001;
      }
    }
    if (star.x > canvasState.width + 30 || star.y > canvasState.height + 30) {
      canvasState.stars.splice(index, 1);
      return;
    }
    ctx.globalAlpha = star.alpha;
    ctx.fillStyle = '#86f0ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  });

  requestAnimationFrame(animateParticles);
}

function updateCanvasSize() {
  canvasState.width = window.innerWidth;
  canvasState.height = window.innerHeight;
  canvas.width = canvasState.width;
  canvas.height = canvasState.height;
}

window.addEventListener('resize', updateCanvasSize);
window.addEventListener('mousemove', (event) => {
  canvasState.pointer.x = event.clientX;
  canvasState.pointer.y = event.clientY;
});
window.addEventListener('mouseleave', () => {
  canvasState.pointer.x = null;
  canvasState.pointer.y = null;
});

function bindGameCards() {
  const cards = document.querySelectorAll('.card');
  cards.forEach((card) => {
    const gameId = card.dataset.game;
    let stepIndex = 0;
    const stage = card.querySelector('.card-stage');
    const reveal = card.querySelector('.card-reveal');
    const button = card.querySelector('.next-step');

    stage.textContent = stage.dataset.stepMessage;

    card.addEventListener('click', (event) => {
      if (event.target.closest('button')) return;
      if (activeCard && activeCard !== card) {
        activeCard.classList.remove('active');
      }
      card.classList.toggle('active');
      activeCard = card.classList.contains('active') ? card : null;
      playTone(280, 0.1);
    });

    button.addEventListener('click', (event) => {
      event.stopPropagation();
      const gameData = games[gameId];
      if (!gameData) return;
      const stepText = gameData.steps[stepIndex];
      if (!stepText) {
        return;
      }
      stage.textContent = stepText;
      playTone(220 + stepIndex * 40, 0.12);
      if (stepIndex === gameData.steps.length - 1) {
        setTimeout(() => {
          reveal.textContent = gameData.reveal;
          reveal.classList.remove('hidden');
          const pulse = reveal.animate(
            [
              { transform: 'scale(0.98)', opacity: 0.7 },
              { transform: 'scale(1.02)', opacity: 1 }
            ],
            { duration: 600, easing: 'ease-in-out', iterations: 2 }
          );
          playTone(520, 0.2);
        }, 240);
        stepIndex = 0;
        return;
      }
      reveal.classList.add('hidden');
      stepIndex += 1;
    });
  });
}

function bindAccordions() {
  const toggles = document.querySelectorAll('.accordion-toggle');
  toggles.forEach((toggle) => {
    toggle.addEventListener('click', () => {
      const item = toggle.closest('.accordion-item');
      item.classList.toggle('open');
      playTone(item.classList.contains('open') ? 420 : 240, 0.1);
    });
  });
}

function bindControls() {
  startButton.addEventListener('click', () => {
    gamesSection.classList.remove('hidden');
    finalSection.classList.remove('hidden');

    gamesSection.scrollIntoView({
      behavior: 'smooth'
    });

    playTone(400, 0.15);
  });
  themeToggle.addEventListener('click', () => {
    body.classList.toggle('light-mode');
    themeToggle.textContent = body.classList.contains('light-mode') ? '🌙' : '☀';
    playTone(320, 0.1);
  });

  soundToggle.addEventListener('click', () => {
    isSoundOn = !isSoundOn;
    soundToggle.textContent = isSoundOn ? '🔊' : '🔇';
    playTone(260, 0.1);
  });

  musicToggle.addEventListener('click', () => {
    isMusicOn = !isMusicOn;
    musicToggle.textContent = isMusicOn ? '🎧' : '🎵';
    toggleAmbient(isMusicOn);
  });

  fullScreen.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      fullScreen.textContent = '🡽';
    } else {
      document.exitFullscreen();
      fullScreen.textContent = '⛶';
    }
  });

  heroTitle.addEventListener('click', () => {
    clickCount += 1;
    if (clickCount >= 7) {
      clickCount = 0;
      secretToast.classList.remove('hidden');
      setTimeout(() => secretToast.classList.add('hidden'), 3200);
      playTone(640, 0.18);
    }
  });
}

function init() {
  updateCanvasSize();
  animateParticles();
  setQuote();
  bindGameCards();
  bindAccordions();
  bindControls();
  setInterval(setQuote, 12000);
}

init();
