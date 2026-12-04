# film-render

Renders code-made films (pages with `window.render(t)` and `window.DUR`) on GitHub Actions:
the film is split into shards, each rendered on its own runner in headless Chromium, then joined losslessly with ffmpeg.

```sh
sh cloud-render.sh D:/films/skits/22-chappal --shards 12 --audio D:/films/skits/22-chappal/out/mix.wav
```

Or from the Actions tab: **render → Run workflow**, with `film` = a folder under `films/`.

- `tools/sync.mjs` copies a film (and sibling folders it imports via `../`) into `films/`
- `tools/shard.mjs` renders one slice of frames
- `core/` is from [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) (MIT, see `LICENSES/MIT-lemo-opuscar.txt`); fonts are OFL (`core/fonts/OFL.md`)
