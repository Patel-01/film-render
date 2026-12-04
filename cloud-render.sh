#!/bin/sh
# Render a film on GitHub Actions and download the MP4.
#   sh D:/film-render/cloud-render.sh D:/films/skits/22-chappal [--shards 12] [--fps 24] [--size 1080x1920] [--q kf=1]
#                                     [--tag name] [--audio path/to/mix.wav] [--grain 2]
# The MP4 lands in <film>/out/cloud/<tag>.mp4; with --audio it is also muxed (core/render/mux.sh) into <tag>-final.mp4.
# NOTE: the repo is PUBLIC. Whatever you render here is visible to anyone.
set -e
REPO_DIR=$(cd "$(dirname "$0")" && pwd)
FILM="$1"; shift || true
[ -n "$FILM" ] || { sed -n 2,6p "$0"; exit 2; }
SHARDS=12; FPS=24; SIZE=1080x1920; Q=""; TAG=""; AUDIO=""; GRAIN=2
while [ $# -gt 0 ]; do
  case "$1" in
    --shards) SHARDS="$2";; --fps) FPS="$2";; --size) SIZE="$2";; --q) Q="$2";;
    --tag) TAG="$2";; --audio) AUDIO="$2";; --grain) GRAIN="$2";;
    *) echo "unknown option $1"; exit 2;;
  esac; shift 2
done
[ -n "$TAG" ] || TAG="$(basename "$FILM")-$(date +%H%M%S)"

cd "$REPO_DIR"
REL=$(node tools/sync.mjs "$FILM" | tee /dev/stderr | tail -1)
git add -A films
if ! git diff --cached --quiet; then git commit -q -m "sync $REL"; fi
git push -q

before=$(gh run list --workflow render.yml --limit 1 --json databaseId -q '.[0].databaseId' 2>/dev/null || echo none)
gh workflow run render.yml -f film="$REL" -f shards="$SHARDS" -f fps="$FPS" -f size="$SIZE" -f q="$Q" -f tag="$TAG"
echo "waiting for the run to start..."
for i in $(seq 1 30); do
  id=$(gh run list --workflow render.yml --limit 1 --json databaseId -q '.[0].databaseId')
  [ -n "$id" ] && [ "$id" != "$before" ] && break; id=""; sleep 2
done
[ -n "$id" ] || { echo "the run did not show up; check: gh run list"; exit 1; }
echo "run $id: $(gh run view "$id" --json url -q .url)"
gh run watch "$id" --exit-status --interval 15 > /dev/null || { gh run view "$id" --log-failed | tail -40; exit 1; }

DEST="$FILM/out/cloud"; mkdir -p "$DEST"
gh run download "$id" -n "$TAG" -D "$DEST"
echo "video: $DEST/$TAG.mp4"
if [ -n "$AUDIO" ]; then
  sh "$REPO_DIR/core/render/mux.sh" "$DEST/$TAG.mp4" "$AUDIO" "$DEST/$TAG-final.mp4" "$FPS" "$GRAIN"
fi
