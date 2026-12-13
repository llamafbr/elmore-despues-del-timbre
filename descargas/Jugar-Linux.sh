#!/bin/sh
set -eu

root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
data_dir=${XDG_DATA_HOME:-"$HOME/.local/share"}/rubens-team-games/elmore
if [ "${1:-}" = "--extract-to" ] && [ "$#" -eq 2 ]; then
    data_dir=$2
    extract_only=1
else
    extract_only=0
fi

mkdir -p -- "$data_dir"
game=$data_dir/index.html
if ! cmp -s -- "$root/index.html" "$game"; then
    temporary=$(mktemp "$data_dir/.index.XXXXXX")
    trap 'rm -f -- "$temporary"' EXIT HUP INT TERM
    cat -- "$root/index.html" > "$temporary"
    mv -f -- "$temporary" "$game"
    trap - EXIT HUP INT TERM
fi
[ "$extract_only" -eq 0 ] || exit 0

for browser in google-chrome-stable google-chrome chromium chromium-browser microsoft-edge-stable; do
    if command -v "$browser" >/dev/null 2>&1; then
        exec "$browser" "--app=file://$game"
    fi
done
if command -v xdg-open >/dev/null 2>&1; then
    exec xdg-open "$game"
fi
if command -v firefox >/dev/null 2>&1; then
    exec firefox "$game"
fi
printf '%s\n' "Para jugar a Elmore necesitas un navegador web instalado." >&2
exit 1
