# Brand source and Joonta transition

The inherited symbol remains the Joonta mark. Its light and dark SVG path geometry and colors are unchanged. The old Higgsfield source image `higgsfield-meethub-identity-20261209.png` remains here for provenance (SHA-256 `26327a8b4fccd2be028e2c0439059867eebdfbf04b4ce3eeb456e939f5cc0fe7`). It supplied the former MEETHUB wordmark, which is no longer served. Original source: https://d8j0ntlcm91z4.cloudfront.net/user_3FDsKr8ZxY0MWuabQ0iaQJcDEb5/hf_20261209_104341_1a3aba9d-8b3c-41d5-84c2-a9ffa8c43592.png

The current `public/brand/meethub/wordmark-{light,dark}.svg` is derived from the approved standalone JOONTA light/dark pair in `joonta-wordmark-source/` (Avenir Next/Inter/system fallback, weight 650, -4 tracking, 720 × 160 view box). Only the SVG description was normalized to remove the former product name from the served accessibility metadata. The paired lockups keep the inherited mark and spacing. The `/brand/meethub/` path, `meethubIntro` replay query, and `meethub:first-load-intro:v1` browser key remain compatibility identifiers.

The original Higgsfield MAGI-2 loading video (job `82f72159-55b8-403d-bb6b-6fb825c5d588`, December 9, 2026; SHA-256 `6fc3c5e941726ecb731c6a6c937cac2b3be560e14599f8a01837f516f6e1211b`) visibly spelled MEETHUB, so it was removed from public assets. `loading-joonta-symbol-20261210.mp4` derives only its first 24 frames (0–0.92 seconds), before any old letters appear, then holds the final symbol frame through 4.24 seconds. The Joonta wordmark is overlaid in the app; reduced motion and video failure use the static lockup. This preserves the original video lifecycle and duration. The original video remains retrievable from Git history. Original source: https://d8j0ntlcm91z4.cloudfront.net/user_3FDsKr8ZxY0MWuabQ0iaQJcDEb5/hf_20261209_122256_82f72159-55b8-403d-bb6b-6fb825c5d588.mp4

Rebuild the served clip from the original video in Git history from the repository root:

```sh
git show origin/main:digital-workplace-intelligence/public/brand/meethub/loading-higgsfield-magi2-20261209.mp4 > /tmp/meethub-original-intro.mp4
ffmpeg -y -i /tmp/meethub-original-intro.mp4 -vf 'trim=end_frame=24,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=3.28,trim=end_frame=106' -an -c:v libx264 -pix_fmt yuv420p -r 25 -crf 18 -movflags +faststart digital-workplace-intelligence/public/brand/meethub/loading-joonta-symbol-20261210.mp4
```
