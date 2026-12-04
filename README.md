# film-render

Renders code-made films (pages with `window.render(t)` and `window.DUR`) on GitHub Actions:
frames are dealt round-robin to up to 20 runners (headless Chromium each), then encoded once into an MP4.

```sh
sh cloud-render.sh D:/films/skits/22-chappal --shards 20 --audio D:/films/skits/22-chappal/out/mix.wav
```

Or from the Actions tab: **render → Run workflow**, with `film` = a folder under `films/`.

- `tools/sync.mjs` copies a film (and sibling folders it imports via `../`) into `films/`
- `tools/shard.mjs` renders one runner's share of frames
- `core/` is from [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) (MIT, see `LICENSES/MIT-lemo-opuscar.txt`); fonts are OFL (`core/fonts/OFL.md`)
