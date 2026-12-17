# snake-game

A small snake game in the browser. No dependencies, no build step,
works offline — open `index.html` and play.

- Steer with arrow keys / WASD, swipe on touch screens, or the on-screen pad
- Space starts, space again pauses
- Speed ramps up as your score grows (160 ms per step down to 70 ms)
- Best score is kept in your browser (`localStorage`), nothing is uploaded
- Fast double-turns are queued, so cornering quickly can't fold the
  snake into itself; chasing your own tail is legal, biting your body isn't

## How it's built

The rules live in `snake-core.js` as pure logic with no DOM access, so
they run unchanged in the browser and under Node's test runner.
`app.js` is only rendering and input.

## Tests

```sh
node --test
```

Covers movement, eating/growth, wall and self collisions, the
tail-vacates rule, queued turns, food placement, the win state and
the speed ramp.

## License

MIT — see [LICENSE](LICENSE).
