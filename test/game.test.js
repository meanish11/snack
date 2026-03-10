import assert from "node:assert/strict";

import {
  createInitialState,
  hasSelfCollision,
  isOutOfBounds,
  queueDirection,
  spawnFood,
  stepGame
} from "../src/game.js";

const tests = [];

function test(name, callback) {
  tests.push({ name, callback });
}

test("moves snake one cell in the queued direction", () => {
  const initial = {
    ...createInitialState(),
    status: "running"
  };

  const next = stepGame(initial, () => 0);

  assert.deepEqual(next.snake[0], { x: 11, y: 10 });
  assert.equal(next.score, 0);
});

test("prevents reversing into the opposite direction", () => {
  const initial = createInitialState();
  const queued = queueDirection(initial, "left");

  assert.equal(queued.pendingDirection, "right");
});

test("grows and increments score when food is eaten", () => {
  const initial = {
    ...createInitialState(),
    status: "running",
    food: { x: 11, y: 10 }
  };

  const next = stepGame(initial, () => 0);

  assert.equal(next.score, 1);
  assert.equal(next.snake.length, 4);
  assert.notDeepEqual(next.food, { x: 11, y: 10 });
});

test("marks the game over on wall collision", () => {
  const initial = {
    ...createInitialState({ gridSize: 4, random: () => 0 }),
    status: "running",
    snake: [
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 }
    ],
    direction: "right",
    pendingDirection: "right",
    food: { x: 0, y: 0 }
  };

  const next = stepGame(initial, () => 0);

  assert.equal(next.status, "game-over");
});

test("detects self collision after moving into the body", () => {
  const initial = {
    gridSize: 6,
    status: "running",
    snake: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 }
    ],
    direction: "left",
    pendingDirection: "down",
    food: { x: 5, y: 5 },
    score: 0
  };

  const next = stepGame(initial, () => 0);

  assert.equal(next.status, "game-over");
});

test("spawns food only in free cells", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 }
  ];

  const food = spawnFood(snake, 2, () => 0);

  assert.deepEqual(food, { x: 1, y: 1 });
});

test("returns null when the board is full", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: 1, y: 1 }
  ];

  assert.equal(spawnFood(snake, 2, () => 0), null);
});

test("exposes basic collision helpers", () => {
  assert.equal(isOutOfBounds({ x: -1, y: 0 }, 5), true);
  assert.equal(
    hasSelfCollision([
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 }
    ]),
    true
  );
});

let failed = 0;

for (const { name, callback } of tests) {
  try {
    callback();
    console.log(`PASS ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${name}`);
    console.error(error);
  }
}

if (failed > 0) {
  process.exitCode = 1;
} else {
  console.log(`Passed ${tests.length} tests.`);
}
