#!/bin/bash
# Double-click to preview the NZEE website locally on macOS.
cd "$(dirname "$0")"
PORT=8080
echo ""
echo "  NZEE website preview → http://localhost:$PORT"
echo "  (Close this window or press Ctrl+C to stop.)"
echo ""
( sleep 1.5; open "http://localhost:$PORT" ) &
if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server $PORT --directory public
else
  npx --yes serve public -l $PORT
fi
