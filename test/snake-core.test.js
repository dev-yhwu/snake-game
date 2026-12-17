"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { createGame, turn, step, tickMs } = require("../snake-core.js");

const fixed = () => 0; // food always lands on first free cell

test("starts centred, length 3, moving right", () => {
  const g = createGame({ rng: fixed });
  assert.strictEqual(g.snake.length, 3);
  assert.deepStrictEqual(g.snake[0], { x: 10, y: 10 });
  step(g);
  assert.deepStrictEqual(g.snake[0], { x: 11, y: 10 });
  assert.strictEqual(g.snake.length, 3);
});

test("food never spawns on the snake", () => {
  for (let i = 0; i < 200; i++) {
    const g = createGame({});
    assert.ok(!g.snake.some(s => s.x === g.food.x && s.y === g.food.y));
  }
});

test("eating grows by one and scores 10", () => {
  const g = createGame({ rng: fixed });
  g.food = { x: 11, y: 10 };
  step(g);
  assert.strictEqual(g.snake.length, 4);
  assert.strictEqual(g.score, 10);
  assert.ok(g.food && !(g.food.x === 11 && g.food.y === 10));
});

test("wall hit ends the game", () => {
  const g = createGame({ width: 5, height: 5, rng: fixed });
  g.snake = [{ x: 4, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 2 }];
  g.food = { x: 0, y: 0 };
  step(g);
  assert.strictEqual(g.alive, false);
});

test("reversal is ignored, queued double-turn works", () => {
  const g = createGame({ rng: fixed });
  g.food = { x: 0, y: 0 };
  turn(g, "left");            // reversal of right — ignored
  step(g);
  assert.deepStrictEqual(g.snake[0], { x: 11, y: 10 });
  turn(g, "up"); turn(g, "left"); // fast corner, both queued
  step(g); assert.deepStrictEqual(g.snake[0], { x: 11, y: 9 });
  step(g); assert.deepStrictEqual(g.snake[0], { x: 10, y: 9 });
  assert.strictEqual(g.alive, true);
});

test("biting own body ends the game, chasing tail does not", () => {
  const g = createGame({ rng: fixed });
  g.snake = [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }, { x: 7, y: 5 }];
  g.dir = { x: 1, y: 0 }; g.food = { x: 0, y: 0 };
  step(g); // head into (6,5), a body cell that stays
  assert.strictEqual(g.alive, false);

  const h = createGame({ rng: fixed });
  h.snake = [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }];
  h.dir = { x: 1, y: 0 }; h.food = { x: 0, y: 0 };
  step(h); // head into tail cell (6,5) as it vacates — legal
  assert.strictEqual(h.alive, true);
});

test("filling the board wins", () => {
  const g = createGame({ width: 3, height: 2, rng: fixed });
  g.snake = [{ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }];
  g.dir = { x: 1, y: 0 }; g.food = { x: 2, y: 0 };
  step(g);
  assert.strictEqual(g.won, true);
  assert.strictEqual(g.food, null);
});

test("speed ramps with score, floored at 70ms", () => {
  assert.strictEqual(tickMs(0), 160);
  assert.strictEqual(tickMs(50), 150);
  assert.strictEqual(tickMs(10000), 70);
});
