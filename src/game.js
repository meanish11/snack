export const GRID_SIZE = 20;

export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

const OPPOSITES = {
  up: "down",
  down: "up",
  left: "right",
  right: "left"
};

export function createInitialState({ gridSize = GRID_SIZE, random = Math.random } = {}) {
  const center = Math.floor(gridSize / 2);
  const snake = [
    { x: center, y: center },
    { x: center - 1, y: center },
    { x: center - 2, y: center }
  ];

  return {
    gridSize,
    snake,
    direction: "right",
    pendingDirection: "right",
    food: spawnFood(snake, gridSize, random),
    score: 0,
    status: "idle"
  };
}

export function queueDirection(state, direction) {
  if (!DIRECTIONS[direction]) {
    return state;
  }

  if (state.snake.length > 1 && OPPOSITES[state.direction] === direction) {
    return state;
  }

  return {
    ...state,
    pendingDirection: direction
  };
}

export function stepGame(state, random = Math.random) {
  if (state.status === "game-over") {
    return state;
  }

  const direction = state.pendingDirection;
  const movement = DIRECTIONS[direction];
  const head = state.snake[0];
  const nextHead = {
    x: head.x + movement.x,
    y: head.y + movement.y
  };
  const ateFood = positionsEqual(nextHead, state.food);
  const nextSnake = ateFood
    ? [nextHead, ...state.snake]
    : [nextHead, ...state.snake.slice(0, -1)];

  if (isOutOfBounds(nextHead, state.gridSize) || hasSelfCollision(nextSnake)) {
    return {
      ...state,
      direction,
      pendingDirection: direction,
      status: "game-over"
    };
  }

  const score = ateFood ? state.score + 1 : state.score;

  return {
    ...state,
    snake: nextSnake,
    direction,
    pendingDirection: direction,
    food: ateFood ? spawnFood(nextSnake, state.gridSize, random) : state.food,
    score,
    status: "running"
  };
}

export function spawnFood(snake, gridSize, random = Math.random) {
  const freeCells = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      if (!snake.some((segment) => segment.x === x && segment.y === y)) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    return null;
  }

  return freeCells[Math.floor(random() * freeCells.length)];
}

export function positionsEqual(a, b) {
  return Boolean(a && b) && a.x === b.x && a.y === b.y;
}

export function isOutOfBounds(position, gridSize) {
  return position.x < 0 || position.y < 0 || position.x >= gridSize || position.y >= gridSize;
}

export function hasSelfCollision(snake) {
  const [head, ...body] = snake;
  return body.some((segment) => positionsEqual(segment, head));
}
