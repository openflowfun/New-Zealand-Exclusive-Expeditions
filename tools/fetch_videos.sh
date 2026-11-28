#!/bin/bash
# Self-host the 4K hero films (recommended before launch, and required for visitors in mainland China).
# Run from the website folder:   bash tools/fetch_videos.sh
# Then build with:               NZEE_VIDEOS=local python3 src/build.py
# Note: 4K files are large (60-250 MB each). Consider Cloudflare R2 or Stream for hosting if Pages' 25 MB file limit applies.
set -e
cd "$(dirname "$0")/.."
OUT=public/assets/video/films; mkdir -p "$OUT"
python3 - <<'PY' > /tmp/nzee_films.txt
import json
for k,v in json.load(open('src/videos.json')).items():
    for t,f in v['files'].items():
        print(f"{k}-{t}.mp4 https://videos.pexels.com/video-files/{v['id']}/{f}")
PY
while read -r name url; do
  [ -f "$OUT/$name" ] && { echo "skip $name"; continue; }
  echo "↓ $name"; curl -fL --retry 3 -o "$OUT/$name" "$url"
done < /tmp/nzee_films.txt
echo "Done. Files in $OUT"
