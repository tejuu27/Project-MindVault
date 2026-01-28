const cardGrid = document.getElementById("card-grid");
const movesSpan = document.getElementById("moves");
const matchesSpan = document.getElementById("matches");
const timerSpan = document.getElementById("timer");
const bestTimeSpan = document.getElementById("best-time");
const restartBtn = document.getElementById("restart-btn");
const startBtn = document.getElementById("start-btn");
const difficultySelect = document.getElementById("difficulty-select");
const messageDiv = document.getElementById("message");
const startScreen = document.getElementById("start-screen");
const bestScoreText = document.getElementById("best-score");

let moves = 0;
let matches = 0;
let flippedCards = [];
let totalPairs = 0;
let timer = 0;
let timerInterval = null;
let difficulty = 4;
let gameActive = false;

let bestTime = localStorage.getItem("bestTime");
bestTime = bestTime !== null ? Number(bestTime) : null;

const symbols = [
  "🍎","🍌","🍇","🍓","🍒","🍑","🥝","🍍",
  "🥥","🍉","🍋","🍊","🥭","🥑","🍐","🍏"
];


// -------- NORMAL FUNCTIONS --------

function shuffle(arr) {
  return arr.sort(function () {
    return Math.random() - 0.5;
  });
}

function showMessage(msg) {
  messageDiv.textContent = msg;
  messageDiv.classList.add("show");
  setTimeout(function () {
    messageDiv.classList.remove("show");
  }, 1500);
}

function showBestScore() {
  const txt = bestTime !== null ? `Best: ${bestTime}s` : "Best: --";
  bestScoreText.textContent = txt;
  bestTimeSpan.textContent = txt;
}

function initGame() {
  clearInterval(timerInterval);

  timer = 0;
  moves = 0;
  matches = 0;
  flippedCards = [];
  gameActive = false;

  movesSpan.textContent = "Moves: 0";
  matchesSpan.textContent = "Matches: 0";
  timerSpan.textContent = "Time: 0s";

  difficulty = Number(difficultySelect.value);
  const gridSize = difficulty;
  totalPairs = (gridSize * gridSize) / 2;

  cardGrid.innerHTML = "";
  cardGrid.style.gridTemplateColumns = `repeat(${gridSize}, 70px)`;

  const selectedSymbols = symbols.slice(0, totalPairs);
  const gameSymbols = shuffle(selectedSymbols.concat(selectedSymbols));

  gameSymbols.forEach(function (symbol) {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="card-inner">
        <div class="front"></div>
        <div class="back">${symbol}</div>
      </div>
    `;
    card.addEventListener("click", function () {
      flipCard(card);
    });
    cardGrid.appendChild(card);
  });
}

function startTimer() {
  timerInterval = setInterval(function () {
    timer++;
    timerSpan.textContent = `Time: ${timer}s`;
  }, 1000);
}

function flipCard(card) {
  if (!gameActive) return;
  if (flippedCards.length === 2) return;
  if (card.classList.contains("flipped") || card.classList.contains("matched")) return;

  card.classList.add("flipped");
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    moves++;
    movesSpan.textContent = `Moves: ${moves}`;
    checkMatch();
  }
}

function checkMatch() {
  const c1 = flippedCards[0];
  const c2 = flippedCards[1];
  const s1 = c1.querySelector(".back").textContent;
  const s2 = c2.querySelector(".back").textContent;

  if (s1 === s2) {
    c1.classList.add("matched");
    c2.classList.add("matched");
    matches++;
    matchesSpan.textContent = `Matches: ${matches}`;
    showMessage("🎯 Match!");

    flippedCards = [];

    if (matches === totalPairs) {
      clearInterval(timerInterval);
      gameActive = false;
      showMessage(`🏆 You Won! ${moves} moves, ${timer}s`);

      if (bestTime === null || timer < bestTime) {
        bestTime = timer;
        localStorage.setItem("bestTime", bestTime);
      }
      showBestScore();
    }
  } else {
    setTimeout(function () {
      c1.classList.remove("flipped");
      c2.classList.remove("flipped");
      flippedCards = [];
      showMessage("❌ Try Again!");
    }, 800);
  }
}

function toggleTheme() {
  document.body.classList.toggle("dark");
  document.body.classList.toggle("light");
}


// -------- EVENT LISTENERS --------

startBtn.addEventListener("click", function () {
  startScreen.style.display = "none";
  initGame();
  gameActive = true;
  startTimer();
});

restartBtn.addEventListener("click", function () {
  clearInterval(timerInterval);
  gameActive = false;
  cardGrid.innerHTML = "";

  showBestScore();
  startScreen.style.display = "flex";

  timerSpan.textContent = "Time: 0s";
  movesSpan.textContent = "Moves: 0";
  matchesSpan.textContent = "Matches: 0";
});

document.getElementById("theme-btn")
  .addEventListener("click", function () {
    toggleTheme();
  });

document.getElementById("theme-btn2")
  .addEventListener("click", function () {
    toggleTheme();
  });

showBestScore();
startScreen.style.display = "flex";
