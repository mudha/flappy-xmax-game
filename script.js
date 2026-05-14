"use strict";

// ===== STATE (in-memory only, no localStorage) =====
const state = {
  screen: "start", // "start" | "game" | "over"
  score: 0,
  muted: false,
  bestScore: 0,
};

// ===== AUDIO CONTEXT =====
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playTone(freq, duration, type = "sine") {
  if (state.muted) return;
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (_) {
    // silent fail
  }
}

function playJump() { playTone(520, 0.1, "square"); }
function playScore() { playTone(880, 0.12, "sine"); }
function playDie() { playTone(220, 0.3, "sawtooth"); }

// ===== DOM REFS =====
const $ = (sel) => document.querySelector(sel);
const screenStart = $("#screen-start");
const screenGame = $("#screen-game");
const screenOver = $("#screen-over");
const canvas = $("#game-canvas");
const scoreDisplay = $("#score-display");
const finalScoreEl = $("#final-score");
const bestScoreEl = $("#best-score-label");
const btnStart = $("#btn-start");
const btnRestart = $("#btn-restart");
const btnMute = $("#btn-mute");
const iconSoundOn = $("#icon-sound-on");
const iconSoundOff = $("#icon-sound-off");

// ===== GAME CONSTANTS =====
const GRAVITY = 0.45;
const JUMP_FORCE = -7.5;
const PIPE_WIDTH = 60;
const PIPE_GAP = 155;
const PIPE_SPEED = 2.8;
const PIPE_SPAWN_INTERVAL = 95;
const BIRD_SIZE = 34;
const BIRD_X = 80;

// ===== GAME VARS =====
let ctx;
let animFrame = null;
let gameLoop = null;
let birdY, birdVel;
let pipes = [];
let frameCount = 0;
let gameRunning = false;

// ===== SCREEN MANAGEMENT =====
function showScreen(name) {
  screenStart.classList.remove("active");
  screenGame.classList.remove("active");
  screenOver.classList.remove("active");
  state.screen = name;
  if (name === "start") screenStart.classList.add("active");
  else if (name === "game") screenGame.classList.add("active");
  else if (name === "over") screenOver.classList.add("active");
}

// ===== CANVAS SETUP =====
function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// ===== DRAWING =====
function drawBird(y) {
  const rect = canvas.getBoundingClientRect();
  const x = BIRD_X;
  const s = BIRD_SIZE;

  // body
  ctx.fillStyle = "#F4D03F";
  ctx.beginPath();
  ctx.ellipse(x + s / 2, y + s / 2, s / 2, s / 2.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // wing
  ctx.fillStyle = "#E67E22";
  ctx.beginPath();
  const wingY = y + s / 2 + Math.sin(frameCount * 0.3) * 3;
  ctx.ellipse(x + s * 0.35, wingY, s * 0.28, s * 0.18, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // eye
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(x + s * 0.68, y + s * 0.32, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2c3e50";
  ctx.beginPath();
  ctx.arc(x + s * 0.72, y + s * 0.32, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // beak
  ctx.fillStyle = "#E74C3C";
  ctx.beginPath();
  ctx.moveTo(x + s, y + s * 0.45);
  ctx.lineTo(x + s + 10, y + s * 0.5);
  ctx.lineTo(x + s, y + s * 0.58);
  ctx.closePath();
  ctx.fill();
}

function drawPipe(pipe) {
  const rect = canvas.getBoundingClientRect();
  const h = rect.height;
  const gap = PIPE_GAP;

  // top pipe
  const gradTop = ctx.createLinearGradient(pipe.x, 0, pipe.x + PIPE_WIDTH, 0);
  gradTop.addColorStop(0, "#27AE60");
  gradTop.addColorStop(0.5, "#2ECC71");
  gradTop.addColorStop(1, "#1E8449");
  ctx.fillStyle = gradTop;
  ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);

  // top cap
  ctx.fillStyle = "#1E8449";
  ctx.fillRect(pipe.x - 4, pipe.topHeight - 24, PIPE_WIDTH + 8, 24);

  // bottom pipe
  const bottomY = pipe.topHeight + gap;
  const gradBot = ctx.createLinearGradient(pipe.x, 0, pipe.x + PIPE_WIDTH, 0);
  gradBot.addColorStop(0, "#27AE60");
  gradBot.addColorStop(0.5, "#2ECC71");
  gradBot.addColorStop(1, "#1E8449");
  ctx.fillStyle = gradBot;
  ctx.fillRect(pipe.x, bottomY, PIPE_WIDTH, h - bottomY);

  // bottom cap
  ctx.fillStyle = "#1E8449";
  ctx.fillRect(pipe.x - 4, bottomY, PIPE_WIDTH + 8, 24);
}

function drawGround() {
  const rect = canvas.getBoundingClientRect();
  const h = rect.height;
  const groundH = 50;

  ctx.fillStyle = "#8B4513";
  ctx.fillRect(0, h - groundH, rect.width, groundH);

  ctx.fillStyle = "#228B22";
  ctx.fillRect(0, h - groundH, rect.width, 12);

  // grass blades
  ctx.fillStyle = "#2ECC71";
  for (let i = 0; i < rect.width; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, h - groundH);
    ctx.lineTo(i + 4, h - groundH - 8);
    ctx.lineTo(i + 8, h - groundH);
    ctx.fill();
  }
}

function drawBackground() {
  const rect = canvas.getBoundingClientRect();
  const h = rect.height;

  // sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#87CEEB");
  grad.addColorStop(0.7, "#B0E0E6");
  grad.addColorStop(1, "#E0F7FA");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, rect.width, h);

  // clouds
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  const cloudOffset = (frameCount * 0.3) % (rect.width + 200);
  drawCloud(120 - cloudOffset % 400, 60, 40);
  drawCloud(350 - cloudOffset % 500, 100, 30);
  drawCloud(580 - cloudOffset % 600, 45, 35);
}

function drawCloud(x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.arc(x + r * 0.8, y - r * 0.3, r * 0.7, 0, Math.PI * 2);
  ctx.arc(x + r * 1.5, y, r * 0.8, 0, Math.PI * 2);
  ctx.fill();
}

// ===== GAME LOGIC =====
function resetGame() {
  const rect = canvas.getBoundingClientRect();
  birdY = rect.height / 2 - BIRD_SIZE / 2;
  birdVel = 0;
  pipes = [];
  frameCount = 0;
  state.score = 0;
  scoreDisplay.textContent = "0";
}

function spawnPipe() {
  const rect = canvas.getBoundingClientRect();
  const h = rect.height;
  const groundH = 50;
  const minTop = 60;
  const maxTop = h - PIPE_GAP - groundH - 60;
  const topHeight = Math.random() * (maxTop - minTop) + minTop;
  pipes.push({ x: rect.width, topHeight, scored: false });
}

function checkCollision(pipe) {
  const rect = canvas.getBoundingClientRect();
  const h = rect.height;
  const groundH = 50;

  const birdLeft = BIRD_X;
  const birdRight = BIRD_X + BIRD_SIZE;
  const birdTop = birdY;
  const birdBottom = birdY + BIRD_SIZE;

  // ground / ceiling
  if (birdBottom >= h - groundH || birdTop <= 0) return true;

  // pipe collision
  if (birdRight > pipe.x && birdLeft < pipe.x + PIPE_WIDTH) {
    if (birdTop < pipe.topHeight || birdBottom > pipe.topHeight + PIPE_GAP) {
      return true;
    }
  }
  return false;
}

function update() {
  if (!gameRunning) return;

  frameCount++;
  birdVel += GRAVITY;
  birdY += birdVel;

  // spawn pipes
  if (frameCount % PIPE_SPAWN_INTERVAL === 0) {
    spawnPipe();
  }

  // move pipes
  for (let i = pipes.length - 1; i >= 0; i--) {
    pipes[i].x -= PIPE_SPEED;

    // score
    if (!pipes[i].scored && pipes[i].x + PIPE_WIDTH < BIRD_X) {
      pipes[i].scored = true;
      state.score++;
      scoreDisplay.textContent = state.score;
      playScore();
    }

    // collision
    if (checkCollision(pipes[i])) {
      endGame();
      return;
    }

    // off-screen
    if (pipes[i].x + PIPE_WIDTH < -10) {
      pipes.splice(i, 1);
    }
  }
}

function render() {
  const rect = canvas.getBoundingClientRect();
  ctx.clearRect(0, 0, rect.width, rect.height);

  drawBackground();

  for (const pipe of pipes) {
    drawPipe(pipe);
  }

  drawGround();
  drawBird(birdY);
}

function loop() {
  if (!gameRunning) return;
  update();
  render();
  animFrame = requestAnimationFrame(loop);
}

function jump() {
  if (!gameRunning) return;
  birdVel = JUMP_FORCE;
  playJump();
}

function startGame() {
  if (gameRunning) return;
  // Penting: tampilkan screen game dulu agar ukuran canvas sudah benar.
  showScreen("game");
  resizeCanvas();
  resetGame();
  gameRunning = true;
  loop();
}

function endGame() {
  gameRunning = false;
  cancelAnimationFrame(animFrame);
  playDie();

  if (state.score > state.bestScore) {
    state.bestScore = state.score;
  }

  finalScoreEl.textContent = state.score;
  bestScoreEl.textContent = `TERBAIK: ${state.bestScore}`;
  showScreen("over");
}

// ===== MUTE TOGGLE =====
function updateMuteIcon() {
  iconSoundOn.style.display = state.muted ? "none" : "block";
  iconSoundOff.style.display = state.muted ? "block" : "none";
  btnMute.setAttribute("aria-label", state.muted ? "Nyalakan suara" : "Matikan suara");
}

function toggleMute() {
  state.muted = !state.muted;
  updateMuteIcon();
}

// ===== EVENT LISTENERS =====
btnStart.addEventListener("click", startGame);
btnRestart.addEventListener("click", startGame);
btnMute.addEventListener("click", toggleMute);

// keyboard
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp" || e.code === "Enter") {
    e.preventDefault();
    if (state.screen === "start") startGame();
    else if (state.screen === "game") jump();
    else if (state.screen === "over") startGame();
  }
  if (e.code === "KeyM") toggleMute();
});

// touch / click on canvas
canvas.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  if (state.screen === "game") jump();
});

// resize
window.addEventListener("resize", () => {
  if (state.screen === "game") resizeCanvas();
});

// visibility — pause when tab hidden
document.addEventListener("visibilitychange", () => {
  if (document.hidden && gameRunning) {
    // just stop the loop; on resume user restarts
    gameRunning = false;
    cancelAnimationFrame(animFrame);
  }
});

// ===== INIT =====
resizeCanvas();
updateMuteIcon();
