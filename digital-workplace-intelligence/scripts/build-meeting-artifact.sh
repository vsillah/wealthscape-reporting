#!/usr/bin/env bash
set -euo pipefail

# Offline conference simulation from the existing synthetic portraits and
# installed macOS voices. Three six-second camera layouts crossfade as the
# speaker changes; moving crop windows and a live progress marker make the MP4
# visibly animated without implying that a real meeting was recorded.
root="$(cd "$(dirname "$0")/.." && pwd)"
assets="$root/public/assets"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

say -v 'Flo (English (US))' -r 170 -o "$tmp/amara.aiff" "We have two options. Jordan, please show the downside case before Thursday."
say -v 'Eddy (English (US))' -r 170 -o "$tmp/jordan.aiff" "I will check the assumptions and put the open questions in the decision brief."
say -v 'Reed (English (US))' -r 170 -o "$tmp/sam.aiff" "I can review the evidence and hold the Thursday follow up for the team."

portraits=(
  "$assets/personas/amara-nwosu.webp"
  "$assets/personas/jordan-lee.webp"
  "$assets/personas/sam-okafor.webp"
)

for speaker in 0 1 2; do
  case "$speaker" in
    0) widths=(480 240 240); border_x=0 ;;
    1) widths=(240 480 240); border_x=240 ;;
    2) widths=(240 240 480); border_x=480 ;;
  esac
  filters=""
  for panel in 0 1 2; do
    if [[ "${widths[$panel]}" == 480 ]]; then
      filters+="[$panel:v]scale=520:520,crop=480:320:x='20+18*sin(n/30+$panel)':y='95+14*sin(n/37+$panel)',setsar=1[p$panel];"
    else
      filters+="[$panel:v]scale=360:360,crop=240:320:x='60+20*sin(n/40+$panel)':y='20+14*sin(n/35+$panel)',setsar=1[p$panel];"
    fi
  done
  filters+="[p0][p1][p2]hstack=inputs=3,drawbox=x=$border_x:y=0:w=480:h=320:color=0x87CFA4:t=9[v]"
  ffmpeg -hide_banner -loglevel error -y \
    -loop 1 -framerate 25 -t 6 -i "${portraits[0]}" \
    -loop 1 -framerate 25 -t 6 -i "${portraits[1]}" \
    -loop 1 -framerate 25 -t 6 -i "${portraits[2]}" \
    -filter_complex "$filters" -map '[v]' -an -c:v libx264 -crf 24 \
    -preset medium -pix_fmt yuv420p "$tmp/scene-$speaker.mp4"
done

ffmpeg -hide_banner -loglevel error -y \
  -i "$tmp/scene-0.mp4" -i "$tmp/scene-1.mp4" -i "$tmp/scene-2.mp4" \
  -i "$tmp/amara.aiff" -i "$tmp/jordan.aiff" -i "$tmp/sam.aiff" \
  -f lavfi -i "color=c=0x87CFA4:s=44x6:r=25:d=18" \
  -filter_complex "[0:v][1:v]xfade=transition=fade:duration=0.25:offset=5.75[v01];[v01][2:v]xfade=transition=fade:duration=0.25:offset=11.5,tpad=stop_mode=clone:stop_duration=0.5[scenes];[3:a]apad,atrim=duration=6[a0];[4:a]apad,atrim=duration=6[a1];[5:a]apad,atrim=duration=6[a2];[a0][a1][a2]concat=n=3:v=0:a=1[audio];[scenes]drawbox=x=0:y=284:w=960:h=36:color=0x10241c@0.7:t=fill[base];[base][6:v]overlay=x='(W-w)*t/18':y=302:shortest=1[v]" \
  -map '[v]' -map '[audio]' -t 18 -c:v libx264 -crf 23 -preset medium \
  -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart \
  "$assets/meeting/project-meridian-synthetic.mp4"
