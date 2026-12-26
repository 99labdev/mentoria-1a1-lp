#!/bin/bash
# blender/encode.sh QUADROS_PNG FECHAMENTO_PNG [versao]  -> public/story/<versao>/{lg,sm,closing.webp}
set -euo pipefail
frames=$1 out="$(dirname "$0")/../public/story/${3:-v1}"
mkdir -p "$out"/{lg,sm}
export out
enc() { b=$(basename "$1" .png); cwebp -quiet -q 74 -alpha_q 85 -m 6 -sharp_yuv "$1" -o "$out/lg/$b.webp"; cwebp -quiet -q 72 -alpha_q 85 -m 6 -resize 720 720 "$1" -o "$out/sm/$b.webp"; }
export -f enc
find "$frames" -name '*.png' -print0 | xargs -0 -P 8 -I{} bash -c 'enc "$1"' _ {}
cwebp -quiet -q 80 -m 6 "$2" -o "$out/closing.webp"
du -sh "$out"/*
