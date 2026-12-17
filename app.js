"use strict";
(function () {
  var Core = window.SnakeCore;
  var canvas = document.getElementById("board");
  var ctx = canvas.getContext("2d");
  var scoreEl = document.getElementById("score");
  var bestEl = document.getElementById("best");
  var stateEl = document.getElementById("state");
  var startBtn = document.getElementById("start");
  var pauseBtn = document.getElementById("pause");
  var CELL = canvas.width / 20;

  var game = Core.createGame({});
  var timer = null, running = false, paused = false;
  var best = Number(localStorage.getItem("snake-best") || 0);
  bestEl.textContent = best;

  function draw() {
    ctx.fillStyle = "#161233";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(255,255,255,0.04)";
    for (var x = 0; x < 20; x++) for (var y = 0; y < 20; y++)
      if ((x + y) % 2 === 0) ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
    if (game.food) {
      ctx.fillStyle = "#ff5c7a";
      ctx.beginPath();
      ctx.arc(game.food.x * CELL + CELL / 2, game.food.y * CELL + CELL / 2, CELL * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
    game.snake.forEach(function (s, i) {
      var t = game.snake.length > 1 ? i / (game.snake.length - 1) : 0;
      ctx.fillStyle = i === 0 ? "#14d8c4" : "hsl(" + (190 + t * 80) + " 85% " + (58 - t * 14) + "%)";
      var pad = i === 0 ? 1 : 2;
      ctx.beginPath();
      ctx.roundRect(s.x * CELL + pad, s.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, 5);
      ctx.fill();
    });
    scoreEl.textContent = game.score;
  }

  function stop(msg) {
    running = false; paused = false;
    clearTimeout(timer);
    pauseBtn.disabled = true;
    startBtn.textContent = "Play again";
    stateEl.textContent = msg;
    if (game.score > best) {
      best = game.score;
      localStorage.setItem("snake-best", String(best));
      bestEl.textContent = best;
    }
  }

  function loop() {
    if (!running || paused) return;
    Core.step(game);
    draw();
    if (!game.alive) return stop("Game over — score " + game.score);
    if (game.won) return stop("Board full. You win — score " + game.score);
    timer = setTimeout(loop, Core.tickMs(game.score));
  }

  function start() {
    game = Core.createGame({});
    running = true; paused = false;
    startBtn.textContent = "Restart";
    pauseBtn.disabled = false;
    pauseBtn.textContent = "Pause";
    stateEl.textContent = "Steer with arrows / WASD";
    draw();
    clearTimeout(timer);
    timer = setTimeout(loop, Core.tickMs(0));
    canvas.focus();
  }

  function togglePause() {
    if (!running) return;
    paused = !paused;
    pauseBtn.textContent = paused ? "Resume" : "Pause";
    stateEl.textContent = paused ? "Paused" : "Steer with arrows / WASD";
    if (!paused) timer = setTimeout(loop, Core.tickMs(game.score));
  }

  var KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
               w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
  document.addEventListener("keydown", function (e) {
    if (e.key === " " || e.key === "Enter") {
      if (!running) { e.preventDefault(); start(); }
      else if (e.key === " ") { e.preventDefault(); togglePause(); }
      return;
    }
    var dir = KEYS[e.key];
    if (dir) { e.preventDefault(); if (running && !paused) Core.turn(game, dir); }
  });

  document.querySelectorAll(".pad button").forEach(function (b) {
    b.addEventListener("click", function () {
      if (running && !paused) Core.turn(game, b.dataset.dir);
    });
  });

  var touch = null;
  canvas.addEventListener("touchstart", function (e) {
    touch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });
  canvas.addEventListener("touchmove", function (e) {
    if (!touch || !running || paused) return;
    var dx = e.touches[0].clientX - touch.x, dy = e.touches[0].clientY - touch.y;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
    Core.turn(game, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
    touch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });

  startBtn.addEventListener("click", start);
  pauseBtn.addEventListener("click", togglePause);
  draw();
})();
