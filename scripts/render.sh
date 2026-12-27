#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
output="$PWD/docs/heritage"
mkdir -p "$output/renders"
work=$(mktemp -d)
node scripts/mesh-export.mjs "$work"
g++ -O3 -std=c++17 -fopenmp scripts/rays.cpp -o "$work/ray"
cd "$work"
export OMP_NUM_THREADS=8
for spec in "01-frente 1 0" "02-verso 2 180" "03-esquerda 3 -90" "04-direita 4 90" "05-obliqua 5 45" "06-topo 6 0" "07-lirio 7 0" "08-tampa 8 0" "09-base 9 0" "10-sem-tampa 10 0" "11-estojo 11 0"; do
 set -- $spec
 if [[ ${RESUME:-0} == 1 && -s "$output/renders/$1.png" ]]; then continue; fi
 if (( $2 < ${START:-1} || $2 > ${END:-11} )); then continue; fi
 file=front; w=816; h=1020
 if (( $2 >= 6 && $2 != 10 )); then w=1080; h=810; fi
 if (( $2 == 10 )); then file=open; fi
 if (( $2 == 11 )); then file=case; fi
 ./ray "$file.bin" $w $h 2 "$2" "$3" > frame.ppm
 ffmpeg -loglevel error -y -i frame.ppm "$output/renders/$1.png"
 echo "$1"
done
 if [[ ${STILLS:-0} == 1 ]];then exit 0;fi
for i in $(seq 0 71);do ./ray front.bin 400 500 1 1 $((i*5)) > "frame-$i.ppm";done
ffmpeg -loglevel error -y -framerate 18 -i 'frame-%d.ppm' -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart "$output/giro.mp4"
