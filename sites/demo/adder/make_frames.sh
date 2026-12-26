#!/usr/bin/env bash
# Usage: make_frames.sh clip1.mp4 [clip2.mp4 clip3.mp4]
# Joins the clips in order and writes frames/d (1600px wide), frames/m (900px tall) and frames/manifest.json
set -euo pipefail
cd "$(dirname "$0")"
FPS=${FPS:-24}
tmp=$(mktemp -d)
i=0
for c in "$@"; do
  i=$((i+1))
  ffmpeg -loglevel error -y -i "$c" -an -vf "fps=$FPS,${PRE:-null},scale=1920:-2:flags=lanczos,unsharp=5:5:0.6" -c:v libx264 -crf 16 "$tmp/p$i.mp4"
  echo "file '$tmp/p$i.mp4'" >> "$tmp/list.txt"
done
ffmpeg -loglevel error -y -f concat -safe 0 -i "$tmp/list.txt" -c copy "$tmp/all.mp4"
rm -rf frames && mkdir -p frames/d frames/m
ffmpeg -loglevel error -i "$tmp/all.mp4" -vf "scale=1600:-2" -c:v libwebp -quality 78 frames/d/%04d.webp
ffmpeg -loglevel error -i "$tmp/all.mp4" -vf "scale=-2:900" -c:v libwebp -quality 66 frames/m/%04d.webp
n=$(ls frames/d | wc -l)
echo "{\"count\": $n, \"fps\": $FPS}" > frames/manifest.json
rm -rf "$tmp"
echo "frames: $n  size: $(du -sh frames | cut -f1)"
