const gameArea = document.getElementById("gameArea");
const startBtn = document.getElementById("startBtn");
const statusEl = document.getElementById("status");

const scoreEl = document.getElementById("score");
const hitsEl = document.getElementById("hits");
const missesEl = document.getElementById("misses");
const accuracyEl = document.getElementById("accuracy");
const comboEl = document.getElementById("combo");
const bestEl = document.getElementById("best");

let playing = false;
let score = 0;
let hits = 0;
let misses = 0;
let combo = 1;
let timeout;
let difficulty = "easy";

const settings = {
  easy: { size: 44, delay: 1200 },
  medium: { size: 34, delay: 850 },
  hard: { size: 26, delay: 600 }
};

// Difficulty buttons
document.querySelectorAll(".difficulty").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".difficulty").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    difficulty = btn.dataset.level;
    loadBest();
  };
});

startBtn.onclick = () => {
  resetGame();
  playing = true;
  statusEl.textContent = "Click the targets!";
  spawnTarget();
};

function resetGame() {
  clearTimeout(timeout);
  gameArea.innerHTML = "";
  score = hits = misses = 0;
  combo = 1;
  updateUI();
}

function spawnTarget() {
  if (!playing) return;

  const { size, delay } = settings[difficulty];
  const target = document.createElement("div");
  target.className = "target";
  target.style.width = size + "px";
  target.style.height = size + "px";

  const x = Math.random() * (gameArea.clientWidth - size);
  const y = Math.random() * (gameArea.clientHeight - size);
  target.style.left = x + "px";
  target.style.top = y + "px";

  target.onclick = e => {
    e.stopPropagation();
    hits++;
    score += Math.floor(10 * combo);
    combo = Math.min(combo + 0.5, 5);
    gameArea.removeChild(target);
    clearTimeout(timeout);
    updateUI();
    spawnTarget();
  };

  gameArea.appendChild(target);

  timeout = setTimeout(() => {
    if (gameArea.contains(target)) {
      gameArea.removeChild(target);
      misses++;
      combo = 1;
      updateUI();
      if (misses >= 10) endGame();
      else spawnTarget();
    }
  }, delay);
}

gameArea.onclick = () => {
  if (!playing) return;
  misses++;
  combo = 1;
  updateUI();
  if (misses >= 10) endGame();
};

function endGame() {
  playing = false;
  clearTimeout(timeout);
  gameArea.innerHTML = "";
  statusEl.textContent = "❌ Game Over (10 misses)";
  saveBest();
}

function updateUI() {
  scoreEl.textContent = score;
  hitsEl.textContent = hits;
  missesEl.textContent = misses;
  comboEl.textContent = "x" + combo.toFixed(1);
  accuracyEl.textContent =
    hits === 0 ? "0%" : Math.round((hits / (hits + misses)) * 100) + "%";
}

function saveBest() {
  const key = "aim-best-" + difficulty;
  const best = Math.max(score, localStorage.getItem(key) || 0);
  localStorage.setItem(key, best);
  loadBest();
}

function loadBest() {
  const key = "aim-best-" + difficulty;
  bestEl.textContent = localStorage.getItem(key) || 0;
}

loadBest();
