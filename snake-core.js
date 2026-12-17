"use strict";
/* Pure snake logic — no DOM, so it can be unit-tested in Node.
   In the browser it attaches to window.SnakeCore. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SnakeCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  var DIRS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };

  function createGame(opts) {
    opts = opts || {};
    var w = opts.width || 20, h = opts.height || 20;
    var rng = opts.rng || Math.random;
    var cx = Math.floor(w / 2), cy = Math.floor(h / 2);
    var state = {
      width: w, height: h,
      snake: [{ x: cx, y: cy }, { x: cx - 1, y: cy }, { x: cx - 2, y: cy }],
      dir: DIRS.right, queue: [], food: null,
      score: 0, alive: true, won: false
    };
    state.food = placeFood(state, rng);
    state._rng = rng;
    return state;
  }

  function placeFood(state, rng) {
    var taken = {};
    state.snake.forEach(function (s) { taken[s.x + "," + s.y] = true; });
    var free = [];
    for (var y = 0; y < state.height; y++)
      for (var x = 0; x < state.width; x++)
        if (!taken[x + "," + y]) free.push({ x: x, y: y });
    if (!free.length) return null;
    return free[Math.floor(rng() * free.length)];
  }

  /* Queue a turn. Reversals and repeats of the last queued direction
     are ignored, so fast key presses can't fold the snake into itself. */
  function turn(state, name) {
    var d = DIRS[name];
    if (!d || !state.alive) return state;
    var last = state.queue.length ? state.queue[state.queue.length - 1] : state.dir;
    if (d.x === -last.x && d.y === -last.y) return state;
    if (d.x === last.x && d.y === last.y) return state;
    if (state.queue.length < 3) state.queue.push(d);
    return state;
  }

  function step(state) {
    if (!state.alive || state.won) return state;
    if (state.queue.length) state.dir = state.queue.shift();
    var head = { x: state.snake[0].x + state.dir.x, y: state.snake[0].y + state.dir.y };
    if (head.x < 0 || head.y < 0 || head.x >= state.width || head.y >= state.height) {
      state.alive = false; return state;
    }
    var eating = state.food && head.x === state.food.x && head.y === state.food.y;
    /* The tail cell frees up this tick unless we eat, so it is not a hit. */
    var body = eating ? state.snake : state.snake.slice(0, -1);
    for (var i = 0; i < body.length; i++)
      if (body[i].x === head.x && body[i].y === head.y) { state.alive = false; return state; }
    state.snake.unshift(head);
    if (eating) {
      state.score += 10;
      state.food = placeFood(state, state._rng || Math.random);
      if (!state.food) state.won = true;
    } else {
      state.snake.pop();
    }
    return state;
  }

  /* Speed ramps gently with score: 160ms down to a 70ms floor. */
  function tickMs(score) { return Math.max(70, 160 - Math.floor(score / 50) * 10); }

  return { createGame: createGame, turn: turn, step: step, placeFood: placeFood, tickMs: tickMs, DIRS: DIRS };
});
