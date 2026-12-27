#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
out="$PWD/docs/heritage/preview"
mkdir -p "$out"
work=$(mktemp -d)
node scripts/mesh-export.mjs "$work"
g++ -O3 -std=c++17 -fopenmp scripts/rays.cpp -o "$work/ray"
cd "$work"
for part in body cap pump;do
 ./ray "$part.bin" 700 1100 1 12 0 > layer.ppm
 ffmpeg -loglevel error -y -i layer.ppm -f rawvideo -pixel_format gray -video_size 700x1100 -i alpha.raw -filter_complex alphamerge -frames:v 1 -quality 95 "$out/frasco-$part.webp"
done
