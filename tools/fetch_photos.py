#!/usr/bin/env python3
"""
Download every website photo from Unsplash into public/assets/photos/ so the
site can self-host its imagery (faster, independent of Unsplash, better for
visitors in mainland China). Run on your own computer, then rebuild:

    python3 tools/fetch_photos.py
    NZEE_PHOTOS=local python3 src/build.py
"""
import json, urllib.request, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
photos = json.loads((ROOT / "src" / "photos.json").read_text(encoding="utf-8"))
out = ROOT / "public" / "assets" / "photos"
out.mkdir(parents=True, exist_ok=True)
for key, p in photos.items():
    for w in (1200, 2400):
        dest = out / f"{key}-{w}.jpg"
        if dest.exists():
            continue
        url = f"https://images.unsplash.com/{p['cdn']}?fm=jpg&q=80&w={w}"
        try:
            urllib.request.urlretrieve(url, dest)
            print("ok ", dest.name)
        except Exception as e:
            print("ERR", key, e, file=sys.stderr)
print("Done. Now run:  NZEE_PHOTOS=local python3 src/build.py")
