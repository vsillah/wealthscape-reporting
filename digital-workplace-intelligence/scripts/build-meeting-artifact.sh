#!/usr/bin/env bash
set -euo pipefail

# Rebuild the local, synthetic meeting clip from the existing persona portraits.
# macOS `say` supplies sample voices; no recording or external service is used.
root="$(cd "$(dirname "$0")/.." && pwd)"
assets="$root/public/assets"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

say -v Samantha -r 185 -o "$tmp/amara.aiff" "We have two options. Jordan, please show the downside case before Thursday."
say -v Alex -r 185 -o "$tmp/jordan.aiff" "I will check the assumptions and put the open questions in the decision brief."
say -v Daniel -r 185 -o "$tmp/sam.aiff" "I can review the evidence and hold the Thursday follow up for the team."

ffmpeg -hide_banner -loglevel error -y \
  -loop 1 -framerate 25 -t 15 -i "$assets/personas/amara-nwosu.webp" \
  -loop 1 -framerate 25 -t 15 -i "$assets/personas/jordan-lee.webp" \
  -loop 1 -framerate 25 -t 15 -i "$assets/personas/sam-okafor.webp" \
  -i "$tmp/amara.aiff" -i "$tmp/jordan.aiff" -i "$tmp/sam.aiff" \
  -filter_complex "[0:v]scale=320:320,format=yuv420p[a];[1:v]scale=320:320,format=yuv420p[b];[2:v]scale=320:320,format=yuv420p[c];[a][b][c]hstack=inputs=3,drawbox=x=0:y=0:w=320:h=320:color=0x87CFA4:t=9:enable='between(t,0,4.999)',drawbox=x=320:y=0:w=320:h=320:color=0x87CFA4:t=9:enable='between(t,5,9.999)',drawbox=x=640:y=0:w=320:h=320:color=0x87CFA4:t=9:enable='between(t,10,15)'[v];[3:a]apad,atrim=duration=5[a0];[4:a]apad,atrim=duration=5[a1];[5:a]apad,atrim=duration=5[a2];[a0][a1][a2]concat=n=3:v=0:a=1[aout]" \
  -map '[v]' -map '[aout]' -t 15 -c:v libx264 -crf 24 -preset medium \
  -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart \
  "$assets/meeting/project-meridian-synthetic.mp4"
