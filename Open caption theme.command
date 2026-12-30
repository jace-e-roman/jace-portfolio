#!/bin/zsh
# Double-click to open the saved caption theme in the browser. Nothing here is online. Close this window to stop.
cd "$(dirname "$0")" && node src/build.mjs
(sleep 1; open "http://127.0.0.1:4849/") &
exec python3 -m http.server 4849 --bind 127.0.0.1
