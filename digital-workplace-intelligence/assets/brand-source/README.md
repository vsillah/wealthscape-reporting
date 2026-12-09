# MeetHub approved wordmark source

- Source: Higgsfield identity study, `higgsfield-meethub-identity-20261209.png` (2688 × 1520 RGB PNG).
- Original URL: https://d8j0ntlcm91z4.cloudfront.net/user_3FDsKr8ZxY0MWuabQ0iaQJcDEb5/hf_20261209_104341_1a3aba9d-8b3c-41d5-84c2-a9ffa8c43592.png
- Source SHA-256: `26327a8b4fccd2be028e2c0439059867eebdfbf04b4ce3eeb456e939f5cc0fe7`.
- Extracted the left `WORDMARK ONLY` treatment at source pixel crop `916:150:198:772`. The transparent light asset retains the source letter pixels; the dark asset uses the same alpha silhouette recolored for contrast. The existing mark SVG is unchanged.
- Derived assets: `public/brand/meethub/wordmark-higgsfield-light.png` and `wordmark-higgsfield-dark.png` (916 × 150 RGBA each).

From the `digital-workplace-intelligence` directory, reproduce the assets with FFmpeg:

```sh
ffmpeg -i assets/brand-source/higgsfield-meethub-identity-20261209.png -vf 'crop=916:150:198:772,format=rgba,colorkey=0xFAF9F6:0.22:0.06' -frames:v 1 public/brand/meethub/wordmark-higgsfield-light.png
ffmpeg -i public/brand/meethub/wordmark-higgsfield-light.png -vf 'format=rgba,lutrgb=r=241:g=245:b=241' -frames:v 1 public/brand/meethub/wordmark-higgsfield-dark.png
```

The earlier title-case SVG wordmarks and SVG lockups remain for legacy reference; `MeetHubBrand` no longer uses them.

## Approved loading animation

- Source: Higgsfield MAGI-2 job `82f72159-55b8-403d-bb6b-6fb825c5d588`, generated December 9, 2026 from the approved MeetHub mark and exact Higgsfield MEETHUB wordmark references.
- Original URL: https://d8j0ntlcm91z4.cloudfront.net/user_3FDsKr8ZxY0MWuabQ0iaQJcDEb5/hf_20261209_122256_82f72159-55b8-403d-bb6b-6fb825c5d588.mp4
- Local asset: `public/brand/meethub/loading-higgsfield-magi2-20261209.mp4`; copied without re-encoding. SHA-256: `6fc3c5e941726ecb731c6a6c937cac2b3be560e14599f8a01837f516f6e1211b`.
- Source format: H.264, 1440 × 1440, 25 fps, 4.24 seconds, silent. Generation cost: 10 Higgsfield credits.
- Used only in the Convex Auth loading status. The approved static `mark-dark.svg` is shown while the video loads, if it fails, or when reduced motion is requested.
