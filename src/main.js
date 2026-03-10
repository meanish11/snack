import { GRID_SIZE, createInitialState, queueDirection, stepGame } from "./game.js";

const STORAGE_KEY = "snake-best-score";
const SPEED_OPTIONS = {
  1: { label: "Slow", ms: 220 },
  2: { label: "Easy", ms: 180 },
  3: { label: "Normal", ms: 140 },
  4: { label: "Fast", ms: 105 },
  5: { label: "Very fast", ms: 75 }
};

const board = document.querySelector("#board");
const scoreValue = document.querySelector("#score");
const bestScoreValue = document.querySelector("#best-score");
const speedInput = document.querySelector("#speed-input");
const speedLabel = document.querySelector("#speed-label");
const speedMs = document.querySelector("#speed-ms");
const pauseButton = document.querySelector("#pause-button");
const restartButton = document.querySelector("#restart-button");
const overlay = document.querySelector("#overlay");
const statusTitle = document.querySelector("#status-title");
const statusCopy = document.querySelector("#status-copy");
const controlButtons = Array.from(document.querySelectorAll("[data-direction]"));

let state = createInitialState();
let tickHandle = null;
let isPaused = false;
let bestScore = readBestScore();
let speedLevel = Number(speedInput.value);

buildBoard();
render();

document.addEventListener("keydown", (event) => {
  const direction = keyToDirection(event.key);

  if (event.key.toLowerCase() === " ") {
    event.preventDefault();
    togglePause();
    return;
  }

  if (event.key.toLowerCase() === "r") {
    restart();
    return;
  }

  if (!direction) {
    return;
  }

  event.preventDefault();

  if (state.status === "idle" || state.status === "game-over") {
    restart();
  }

  state = queueDirection(state, direction);
  isPaused = false;
  ensureTicking();
  render();
});

pauseButton.addEventListener("click", () => {
  togglePause();
});

restartButton.addEventListener("click", () => {
  restart();
});

speedInput.addEventListener("input", () => {
  speedLevel = Number(speedInput.value);
  restartTicking();
  render();
});

for (const button of controlButtons) {
  button.addEventListener("click", () => {
    const direction = button.dataset.direction;

    if (!direction) {
      return;
    }

    if (state.status === "idle" || state.status === "game-over") {
      restart();
    }

    state = queueDirection(state, direction);
    isPaused = false;
    ensureTicking();
    render();
  });
}

function buildBoard() {
  for (let index = 0; index < GRID_SIZE * GRID_SIZE; index += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.setAttribute("role", "gridcell");
    board.append(cell);
  }
}

function render() {
  const cells = Array.from(board.children);

  for (const cell of cells) {
    cell.className = "cell";
  }

  for (const [index, segment] of state.snake.entries()) {
    const cell = cells[toIndex(segment.x, segment.y)];
    if (!cell) {
      continue;
    }
    cell.classList.add("snake");
    if (index === 0) {
      cell.classList.add("head");
    }
  }

  if (state.food) {
    const foodCell = cells[toIndex(state.food.x, state.food.y)];
    foodCell?.classList.add("food");
  }

  scoreValue.textContent = String(state.score);
  bestScoreValue.textContent = String(bestScore);
  speedLabel.textContent = getSpeedSetting().label;
  speedMs.textContent = `${getSpeedSetting().ms} ms`;
  pauseButton.textContent = isPaused ? "Resume" : "Pause";

  if (state.status === "idle") {
    showOverlay("Press any arrow key or WASD to start", "Eat food, avoid walls, don't hit yourself.");
    return;
  }

  if (state.status === "game-over") {
    showOverlay("Game over", "Press Restart, R, or any direction key to play again.");
    return;
  }

  if (isPaused) {
    showOverlay("Paused", "Press Space or Resume to continue.");
    return;
  }

  overlay.classList.add("hidden");
}

function tick() {
  if (isPaused || state.status === "game-over" || state.status === "idle") {
    return;
  }

  state = stepGame(state);

  if (state.score > bestScore) {
    bestScore = state.score;
    localStorage.setItem(STORAGE_KEY, String(bestScore));
  }

  render();
}

function ensureTicking() {
  if (tickHandle === null) {
    tickHandle = window.setInterval(tick, getSpeedSetting().ms);
  }
}

function restartTicking() {
  if (tickHandle !== null) {
    window.clearInterval(tickHandle);
    tickHandle = null;
  }

  if (state.status === "running" && !isPaused) {
    ensureTicking();
  }
}

function restart() {
  state = {
    ...createInitialState(),
    status: "running"
  };
  isPaused = false;
  ensureTicking();
  render();
}

function togglePause() {
  if (state.status === "idle") {
    return;
  }

  if (state.status === "game-over") {
    restart();
    return;
  }

  isPaused = !isPaused;
  ensureTicking();
  render();
}

function showOverlay(title, copy) {
  statusTitle.textContent = title;
  statusCopy.textContent = copy;
  overlay.classList.remove("hidden");
}

function keyToDirection(key) {
  switch (key.toLowerCase()) {
    case "arrowup":
    case "w":
      return "up";
    case "arrowdown":
    case "s":
      return "down";
    case "arrowleft":
    case "a":
      return "left";
    case "arrowright":
    case "d":
      return "right";
    default:
      return null;
  }
}

function toIndex(x, y) {
  return y * GRID_SIZE + x;
}

function readBestScore() {
  const value = Number(localStorage.getItem(STORAGE_KEY));
  return Number.isFinite(value) ? value : 0;
}

function getSpeedSetting() {
  return SPEED_OPTIONS[speedLevel] ?? SPEED_OPTIONS[3];
}
