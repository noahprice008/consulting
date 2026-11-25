#!/usr/bin/env bash
# Turns a phone-screen video into the still slides the 3D phone shows (WebP, full size).
# Usage: scripts/make-phone-slides.sh <video> <output-prefix> <second> [<second> ...]
# Example: scripts/make-phone-slides.sh public/phone/some-screen.mp4 public/phone/some-slide 2.4 7.3 12.2
set -euo pipefail
video="$1"; prefix="$2"; shift 2
n=1
for t in "$@"; do
  ffmpeg -v error -y -ss "$t" -i "$video" -frames:v 1 -c:v libwebp -quality 82 "${prefix}-${n}.webp"
  n=$((n+1))
done
