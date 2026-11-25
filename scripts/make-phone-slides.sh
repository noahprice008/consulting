#!/usr/bin/env bash
# Turns a phone-screen video into the still slides the 3D phone shows (WebP, full size).
# Usage: scripts/make-phone-slides.sh <video> <output-prefix> <second> [<second> ...]
# Example (apps site): scripts/make-phone-slides.sh public/phone/apps-screen.mp4 public/phone/apps-slide 2.4 7.3 12.2 17.1 19.6
set -euo pipefail
video="$1"; prefix="$2"; shift 2
n=1
for t in "$@"; do
  ffmpeg -v error -y -ss "$t" -i "$video" -frames:v 1 -c:v libwebp -quality 82 "${prefix}-${n}.webp"
  n=$((n+1))
done
