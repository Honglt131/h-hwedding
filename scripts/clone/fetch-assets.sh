#!/bin/bash
# usage: mirror.sh <outdir>  (reads src/index.html)
BASE=https://wpocean.com/html/tf/habibi
OUT=$1
get(){ # relative path
  local p="${1%%\?*}"; p="${p%%#*}"
  [ -z "$p" ] && return
  [ -f "$OUT/$p" ] && return
  mkdir -p "$OUT/$(dirname "$p")"
  code=$(curl -sL -A "Mozilla/5.0" -o "$OUT/$p" -w "%{http_code}" "$BASE/$p")
  if [ "$code" != "200" ]; then echo "FAIL $code $p"; rm -f "$OUT/$p"; fi
}
export -f get; export BASE OUT
grep -oE '(href|src)="assets/[^"]+"' src/index.html | sed -E 's/^[a-z]+="//; s/"$//' | sort -u > list1.txt
grep -oE 'url\([^)]+\)' src/index.html | sed -E "s/url\(['\"]?//; s/['\"]?\)//" | sort -u >> list1.txt
while read p; do get "$p"; done < list1.txt
# css urls
for css in $(find "$OUT/assets" -name '*.css'); do
  dir=$(dirname "${css#$OUT/}")
  grep -oE 'url\([^)]+\)' "$css" | sed -E "s/url\(['\"]?//; s/['\"]?\)//" | grep -vE '^(data:|http|//)' | sort -u | while read u; do
    rel=$(python3 -I -c "import os,sys;print(os.path.normpath(os.path.join(sys.argv[1],sys.argv[2].split('?')[0].split('#')[0])))" "$dir" "$u")
    get "$rel"
  done
done
