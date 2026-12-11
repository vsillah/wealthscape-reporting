# Brand source and Joonta transition

The served light and dark marks use the approved Higgsfield Joonta J geometry from `higgsfield-joonta-j-20261211.svg` (job `909e8d89-f24d-40f1-ae87-5704a45a3f6e`). The light mark keeps the source colors; the dark mark changes fills for contrast. Both crop the white source canvas without changing any J paths. Original source: https://d8j0ntlcm91z4.cloudfront.net/user_3FDsKr8ZxY0MWuabQ0iaQJcDEb5/hf_20261211_051324_909e8d89-f24d-40f1-ae87-5704a45a3f6e.svg

The old Higgsfield image `higgsfield-meethub-identity-20261209.png` remains here for provenance (SHA-256 `26327a8b4fccd2be028e2c0439059867eebdfbf04b4ce3eeb456e939f5cc0fe7`). It supplied the former MEETHUB wordmark and H-like symbol, which are no longer used for the shell mark. Original source: https://d8j0ntlcm91z4.cloudfront.net/user_3FDsKr8ZxY0MWuabQ0iaQJcDEb5/hf_20261209_104341_1a3aba9d-8b3c-41d5-84c2-a9ffa8c43592.png

The current `public/brand/meethub/wordmark-{light,dark}.svg` is derived from the approved standalone JOONTA light/dark pair in `joonta-wordmark-source/` (Avenir Next/Inter/system fallback, weight 650, -4 tracking, 720 × 160 view box). Only the SVG description was normalized to remove the former product name from the served accessibility metadata. The shell pairs the J and wordmark at the existing spacing. The `/brand/meethub/` path, `meethubIntro` replay query, and `meethub:first-load-intro:v1` browser key remain compatibility identifiers.

The accepted `loading-joonta-reveal-20261211.mp4` is the unchanged 4.24-second Higgsfield MP4 (job `1065573b-332c-413d-ae01-e4396366f628`, SHA-256 `c89c7c4b6b1138018dac314ca2e32ff6ecd74ab1f773c30a40bb3c4d60827f5c`). It contains the full Joonta J and JOONTA wordmark reveal at 1920 × 1080, 25 fps. The app displays the complete frame without an added wordmark. Reduced motion and video failure use the static lockup. Raw source: https://d8j0ntlcm91z4.cloudfront.net/user_3FDsKr8ZxY0MWuabQ0iaQJcDEb5/hf_20261211_130223_1065573b-332c-413d-ae01-e4396366f628.mp4 ; validation preview: https://d2ol7oe51mr4n9.cloudfront.net/user_3FDsKr8ZxY0MWuabQ0iaQJcDEb5/947704df-9657-4da4-8a92-acd3efcb912e.mp4

The previous `loading-joonta-symbol-20261210.mp4` was a temporary derivative of the first 24 frames of the original Higgsfield MAGI-2 loading video (job `82f72159-55b8-403d-bb6b-6fb825c5d588`, December 9, 2026; SHA-256 `6fc3c5e941726ecb731c6a6c937cac2b3be560e14599f8a01837f516f6e1211b`). That original visibly spelled MEETHUB and remains retrievable from Git history. Original source: https://d8j0ntlcm91z4.cloudfront.net/user_3FDsKr8ZxY0MWuabQ0iaQJcDEb5/hf_20261209_122256_82f72159-55b8-403d-bb6b-6fb825c5d588.mp4

To inspect the previous derivative recipe from the repository root:

```sh
git show 9fd49c1:digital-workplace-intelligence/public/brand/meethub/loading-higgsfield-magi2-20261209.mp4 > /tmp/meethub-original-intro.mp4
ffmpeg -y -i /tmp/meethub-original-intro.mp4 -vf 'trim=end_frame=24,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=3.28,trim=end_frame=106' -an -c:v libx264 -pix_fmt yuv420p -r 25 -crf 18 -movflags +faststart digital-workplace-intelligence/public/brand/meethub/loading-joonta-symbol-20261210.mp4
```
