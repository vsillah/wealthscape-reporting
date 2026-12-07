"""Build the 18-second fictional conference from local provider source clips.

FFmpeg and Pillow are required. Source files are retained in assets/meeting/sources;
this render makes no network request.
"""

import json
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / "assets/meeting/sources"
PORTRAITS = ROOT / "public/assets/personas"
OUTPUT = ROOT / "public/assets/meeting/project-meridian-synthetic.mp4"
KEYS = ("amara", "jordan", "sam")
NAMES = ("Amara Nwosu", "Jordan Lee", "Sam Okafor")
PORTRAIT_NAMES = ("amara-nwosu", "jordan-lee", "sam-okafor")
SCENE_SECONDS = 6
FPS = 25


def run(*args):
    subprocess.run(args, check=True, capture_output=True, text=True)


def duration(path):
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "json", str(path)],
        check=True, capture_output=True, text=True,
    )
    return float(json.loads(result.stdout)["format"]["duration"])


def make_overlay(path, widths, active):
    image = Image.new("RGBA", (960, 320), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 17)
    small = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 12)
    x = 0
    for index, width in enumerate(widths):
        draw.rectangle((x, 283, x + width - 1, 319), fill=(11, 25, 22, 215))
        draw.text((x + 15, 291), NAMES[index], font=font, fill="white")
        if index == active:
            draw.rectangle((x + 3, 3, x + width - 4, 280), outline=(135, 207, 164), width=5)
            draw.ellipse((x + width - 28, 294, x + width - 16, 306), fill=(135, 207, 164))
        x += width
    draw.rounded_rectangle((10, 10, 195, 32), radius=5, fill=(11, 25, 22, 224))
    draw.text((20, 15), "SYNTHETIC PROTOTYPE", font=small, fill=(229, 245, 235))
    image.save(path)


def render_scene(index, work):
    widths = [240, 240, 240]
    widths[index] = 480
    clip = SOURCES / f"{KEYS[index]}-heygen.mp4"
    if not 3 <= duration(clip) < SCENE_SECONDS:
        raise ValueError(f"Unexpected HeyGen duration: {clip}")
    overlay = work / f"overlay-{index}.png"
    make_overlay(overlay, widths, index)
    args = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y"]
    for panel in range(3):
        if panel == index:
            args += ["-i", str(clip)]
        else:
            args += ["-loop", "1", "-framerate", str(FPS), "-t", str(SCENE_SECONDS),
                     "-i", str(PORTRAITS / f"{PORTRAIT_NAMES[panel]}.webp")]
    args += ["-loop", "1", "-framerate", str(FPS), "-t", str(SCENE_SECONDS), "-i", str(overlay)]
    filters = []
    for panel, width in enumerate(widths):
        if panel == index:
            filters.append(
                f"[{panel}:v]fps={FPS},tpad=stop_mode=clone:stop_duration=3,"
                f"trim=duration=6,scale=480:480,crop=480:320:0:80,setsar=1[p{panel}]"
            )
        else:
            filters.append(
                f"[{panel}:v]scale=360:360,crop=240:320:"
                f"x='60+20*sin(n/40+{panel})':y='20+14*sin(n/35+{panel})',"
                f"setsar=1[p{panel}]"
            )
    filters += ["[p0][p1][p2]hstack=inputs=3[grid]",
                "[grid][3:v]overlay=shortest=1,trim=duration=6[v]"]
    destination = work / f"scene-{index}.mp4"
    run(*args, "-filter_complex", ";".join(filters), "-map", "[v]", "-an",
        "-r", str(FPS), "-frames:v", str(SCENE_SECONDS * FPS), "-c:v", "libx264",
        "-crf", "20", "-pix_fmt", "yuv420p", str(destination))
    return destination


def main():
    for key in KEYS:
        audio = SOURCES / f"{key}.mp3"
        if not 3 <= duration(audio) < SCENE_SECONDS:
            raise ValueError(f"Unexpected ElevenLabs duration: {audio}")
    with TemporaryDirectory() as directory:
        work = Path(directory)
        scenes = [render_scene(i, work) for i in range(3)]
        list_file = work / "scenes.txt"
        list_file.write_text("".join(f"file '{scene}'\n" for scene in scenes))
        audio = [SOURCES / f"{key}.mp3" for key in KEYS]
        run("ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
            "-f", "concat", "-safe", "0", "-i", str(list_file),
            *[item for path in audio for item in ("-i", str(path))],
            "-filter_complex",
            "[1:a]apad,atrim=duration=6[a0];[2:a]apad,atrim=duration=6[a1];"
            "[3:a]apad,atrim=duration=6[a2];[a0][a1][a2]concat=n=3:v=0:a=1[a]",
            "-map", "0:v:0", "-map", "[a]", "-t", "18", "-r", str(FPS),
            "-c:v", "libx264", "-crf", "20", "-preset", "medium",
            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
            "-movflags", "+faststart", str(OUTPUT))
    print(f"Rendered {OUTPUT} ({duration(OUTPUT):.2f}s)")


if __name__ == "__main__":
    main()
