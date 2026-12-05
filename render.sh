#!/bin/sh
# Render layout/map.html to entry.png (1024x1024) with headless Chrome, then check the size cap.
set -e
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1024,1024 --virtual-time-budget=3000 \
  --screenshot="$PWD/entry.png" "file://$PWD/layout/map.html" >/dev/null 2>&1
sips -g pixelWidth -g pixelHeight entry.png | tail -2
BYTES=$(wc -c < entry.png | tr -d ' ')
echo "entry.png: $BYTES bytes"
if [ "$BYTES" -gt 1048576 ]; then echo "over 1 MiB: convert to JPEG" >&2; exit 1; fi
sips -Z 300 entry.png --out /private/tmp/news04-300.png >/dev/null
echo "300 px preview: /private/tmp/news04-300.png"
