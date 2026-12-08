#!/usr/bin/env python3
"""Compose the local synthetic in-person meeting from checked-in media only."""

from pathlib import Path
import subprocess


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets/meeting/sources/london-in-room-heygen.mp4"
AUDIO = ROOT / "public/assets/meeting/project-meridian-synthetic-audio.m4a"
OUTPUT = ROOT / "public/assets/meeting/project-meridian-in-room-motion.mp4"

# 24 fps: the 6s and 12s cue starts are output frames 144 and 288. The 18-frame
# ease preserves all three seated participants and the London room context.
ease_jordan = "(1-cos(PI*min(max((on-144)/18,0),1)))/2"
ease_sam = "(1-cos(PI*min(max((on-288)/18,0),1)))/2"
ease_open = "(1-cos(PI*min(on/24,1)))/2"
zoom = f"1.02+0.06*{ease_open}"
pan = f"(iw-iw/zoom)*(0.5*{ease_jordan}+0.5*{ease_sam})"
filter_graph = (
    "[0:v]trim=duration=18,setpts=PTS-STARTPTS,fps=24,"
    "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,"
    f"zoompan=z='{zoom}':x='{pan}':y='(ih-ih/zoom)/2':"
    "d=1:s=1280x720:fps=24,format=yuv420p[v]"
)

subprocess.run(
    [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-i", str(SOURCE), "-i", str(AUDIO),
        "-filter_complex", filter_graph,
        "-map", "[v]", "-map", "1:a:0", "-frames:v", "432", "-t", "18",
        "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
        "-c:a", "copy", "-movflags", "+faststart",
        "-metadata", "comment=Synthetic illustrative meeting; HeyGen motion and committed fictional audio; no real meeting recorded",
        str(OUTPUT),
    ],
    check=True,
)
