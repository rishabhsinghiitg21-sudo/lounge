#!/bin/sh
# Re-trace the Lines wallpaper (nkhDigiDesk-01.png, 2565x1440) into sandbox/lines-art.js.
# Needs ffmpeg + potrace (brew install potrace). The logo block is erased and the author text filled solid
# before tracing; potrace's turd size (-t) drops the remaining small text and arrows.
set -e
SRC="${1:-$HOME/Pictures/Wallpaper/nkhDigiDesk-01.png}"
T=$(mktemp -d)
DARK="if(lt(max(max(r(X,Y),g(X,Y)),b(X,Y)),110),0,255)"
RED="if(gt(r(X,Y)-g(X,Y),80),0,255)"
ffmpeg -loglevel error -y -i "$SRC" -vf "format=rgb24,drawbox=x=1737:y=917:w=300:h=315:color=white:t=fill,drawbox=x=1332:y=303:w=164:h=48:color=black:t=fill,geq=r='$DARK':g='$DARK':b='$DARK',format=monob" "$T/dark.pbm"
ffmpeg -loglevel error -y -i "$SRC" -vf "format=rgb24,geq=r='$RED':g='$RED':b='$RED',format=monob" "$T/red.pbm"
potrace -b svg -t 400 -a 1.0 -O 0.3 -u 1 --flat -o "$T/dark.svg" "$T/dark.pbm"
potrace -b svg -t 60 -a 1.0 -O 0.3 -u 1 --flat -o "$T/red.svg" "$T/red.pbm"
python3 - "$T" "$(dirname "$0")/../sandbox/lines-art.js" <<'PY'
import re, json, sys
t, out = sys.argv[1], sys.argv[2]
d = lambda p: ' '.join(re.findall(r'<path d="([^"]+)"', open(p).read(), re.S)).replace('\n', ' ')
art = {"w": 2565, "h": 1440, "dark": d(t + "/dark.svg"), "red": d(t + "/red.svg")}
open(out, "w").write("/* The Lines wallpaper as vectors, traced from nkhDigiDesk-01.png (2565x1440) with potrace.\n"
  "   The logo and small text are left out. Paths are in potrace's flipped space: wrap them in\n"
  "   translate(0,1440) scale(1,-1). Third-party art: for his own TV only, never published. */\n"
  "window.LINES_ART = " + json.dumps(art) + ";\n")
PY
rm -rf "$T"
echo "wrote sandbox/lines-art.js"
