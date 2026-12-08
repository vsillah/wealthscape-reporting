# Project Meridian synthetic meeting production ledger

This is a fictional, client-facing prototype excerpt. No meeting was recorded. The
three portraits were already used as synthetic persona assets in this repository;
their original image-generation model is not recorded here. No client, BCG, or
internal source material was supplied to either provider. The final app plays only
the checked-in local MP4; it makes no runtime provider call.

## Locked dialogue and timing

| Cue | Speaker | Final range | Exact line |
| --- | --- | --- | --- |
| c1 | Amara Nwosu | 0–6 s | We have two options. Jordan, please show the downside case before Thursday. |
| c2 | Jordan Lee | 6–12 s | I will check the assumptions and put the open questions in the decision brief. |
| c3 | Sam Okafor | 12–18 s | I can review the evidence and hold the Thursday follow up for the team. |

The lines and cue boundaries match `src/meetingArtifact.js`. Each speech master
plays at 1.0× from the start of its six-second cue; silence fills the remainder.
The matching animated portrait clip runs at 1.0× during speech. Its final frame
holds for the remaining 1.16, 2.04, or 2.44 seconds while the meeting layout
and other portrait crops remain visually active. This is a constructed conference
simulation, not a recording or evidence of a real conversation.

## Source register

| Speaker | Existing fictional portrait | ElevenLabs voice / voice ID | ElevenLabs generation / model | MP3 duration | HeyGen image/audio asset IDs | HeyGen video / page | Rendered clip duration |
| --- | --- | --- | --- | ---: | --- | --- | ---: |
| Amara | `public/assets/personas/amara-nwosu.webp` | Ash - Measured and Calm / `ug7mg45jVbzgYHpQBrw5` | `CAyt2SH6nO8IHIhlsZaP` / `eleven_v4` | 4.96 s | `3f8c5627bcb6448d8a8b00155777af37` / `0d99285aee37490ba07cad71b0409777` | [`b820c6bfed5e3b8d42012de4a2e81925`](https://app.heygen.com/videos/b820c6bfed5e3b8d42012de4a2e81925) | 4.84 s |
| Jordan | `public/assets/personas/jordan-lee.webp` | Adam - Engaging, Friendly and Bright / `s3TPKV1kjDlVtZbl4Ksh` | `oHwJsDitDXIyFpl0LJNj` / `eleven_v4` | 4.08 s | `b372c67d549e45778b1a22ecdf80bbb6` / `88f36b53059346e785974f532228d423` | [`d2ef3725b2f4dc45ecaeea5d5cf3bbca`](https://app.heygen.com/videos/d2ef3725b2f4dc45ecaeea5d5cf3bbca) | 3.96 s |
| Sam | `public/assets/personas/sam-okafor.webp` | Jarnathan - Confident and Versatile / `c6SfcYrb2t09NHXiT80T` | `sbUF2LNVQxYcfK6Lyto9` / `eleven_v4` | 3.68 s | `eab36e47f4254a90879ff6cc5ceb285a` / `9bc95a5bcc9e4e41bcafee7c4cda7111` | [`344586480c2b6a52604f22cc04a05c60`](https://app.heygen.com/videos/344586480c2b6a52604f22cc04a05c60) | 3.56 s |

HeyGen used `heygen-avatar-6-turbo`, 720p square MP4, default motion
expressiveness, and this motion prompt for all three clips: “Natural video
conference delivery, subtle head movement and blinking, steady camera, direct
eye contact. Preserve the fictional portrait identity and clothing.” The
submitted voice track was each corresponding ElevenLabs MP3; no HeyGen voice was
substituted. The original MP3s and HeyGen video clips are retained in
`assets/meeting/sources/`. Signed provider download URLs expire; the stable
video pages and IDs above support provenance.

## Render and verification

Run `bash scripts/build-meeting-artifact.sh` from this package to recreate
`public/assets/meeting/project-meridian-synthetic.mp4` without network access.
The Python/FFmpeg render creates three speaker-focused panels, name bars and
synthetic label. The final AAC track is assembled from the original ElevenLabs
MP3s, not re-extracted from the HeyGen video outputs.

The final deliverable is 18.00 seconds, 960 × 320, 25 fps H.264 (450 frames)
with AAC audio. Its SHA-256 is
`7ae98d4b46de2844b82e19fb3ec248dfb915239e9749d32ba22b32ef6c4ac156`.
Audio and lip motion derive from the same supplied MP3s, but automatic
frame-level lip-sync scoring and human listening were not available in this
production lane. Visual frame inspection confirmed changing mouth and facial
states in each provider clip.

ElevenLabs generation consumed 224 credits and $0.04928 total (Amara: 75 /
$0.0165; Jordan: 78 / $0.01716; Sam: 71 / $0.01562). The HeyGen Pro plan
balance decreased from 1,684 to 1,679 credits across the three renders;
no additional purchase was made. No Higgsfield call was made.

## Separate in-person journey

The Case plan also offers a distinct **Prep → In room → Takeaways** workflow for
the same fictional conversation. Prep uses the local `London 4C` room fixture:
10 seats for three fictional participants, with all listed equipment checks
marked ready in sample data. The smaller U-shaped setup permits empty chairs
between participants. Its content-sharing setup changes only browser-session
state. The room image is representative, not a live view or verified booking.

The London composition starts from `public/assets/meeting/project-meridian-in-room.webp` (SHA-256
`c528e4e7f7afd9e3362e08a0a71deb8c81d80567e16ca74f93203128fed310ad`),
a static synthetic scene created on 2026-12-07 with the built-in image generation
tool. Its source references are the already committed synthetic room
`public/assets/rooms/london-4c.webp` and the fictional persona portraits
`public/assets/personas/amara-nwosu.webp`, `jordan-lee.webp`, and
`sam-okafor.webp`. The generation instruction preserved the room layout and
participant identities and placed all three around the U-shaped table with
visible unoccupied seats between them, natural seated bodies, chairs, and
table occlusion. No real-person likeness or private material was supplied.
The image is an illustration, not a photograph of London 4C.

HeyGen Video 1 animated that scene into a continuous group-room shot with
visible head, hand, and body movement. The submitted input was only the
synthetic London composite (HeyGen asset `3f8d91af8bd04d83bd9220a33ddf1a7d`);
the full generation instruction is in `INPERSON_HEYGEN_PROMPT.txt`. Generation
`d9844f3963604d9ca0a8bcf94cb08f1f` used `heygen-video-1`, 18 seconds,
768p requested, quality prompt enhancement, seed `4175065287`, and returned
a 1344 × 768, 18.625-second H.264/AAC clip. Its stable page is
https://app.heygen.com/videos/d9844f3963604d9ca0a8bcf94cb08f1f . The
checked-in source is `assets/meeting/sources/london-in-room-heygen.mp4` with
SHA-256 `e470ff9526e31dfa04fa7215d61e0b89563fce847bab13d690474791241cd088`.
The Pro balance moved from 1,679 to 1,652 plan credits (27 consumed); no
purchase, Higgsfield call, or new ElevenLabs generation was made.

Run `python3 scripts/build-inperson-meeting.py` from this package to recreate
`public/assets/meeting/project-meridian-in-room-motion.mp4` from the checked-in
HeyGen source and existing AAC track without a provider call. The script trims
the source to the 18-second cue timeline, replaces its audio with the committed
synthetic voice track, and applies a small eased group-preserving pan at 6 and
12 seconds. The final 1280 × 720, 24 fps H.264/AAC MP4 has 432 video frames,
duration 18.00 seconds, and SHA-256
`8ef8cbd78a1cc7ff63a832d1f8b6e3f09e32c8206e065d86e3d52e30a54a1eb5`.
The people visibly move in the HeyGen source and final video; the camera focus
is a local edit. The model was not supplied the exact speech recording, so
frame-accurate lip-sync to the replaced voice track is not claimed. No meeting
was recorded.

Takeaways uses the same exact transcript, source cues, notes, highlighted
phrases, and local downstream action targets as the video-conference artifact.

`public/assets/meeting/project-meridian-synthetic-audio.m4a` is a stream copy
of the AAC track in the checked-in conference MP4 (`ffmpeg -i
public/assets/meeting/project-meridian-synthetic.mp4 -vn -c:a copy
public/assets/meeting/project-meridian-synthetic-audio.m4a`). Its 18-second
timing uses the same cues, notes, and local action targets as the conference
artifact. The original conference MP4 and its provider source clips remain
unchanged. This journey uses no room, calendar, voice, image, or video provider
at runtime. The static image generation exposed no credit or billing receipt.
