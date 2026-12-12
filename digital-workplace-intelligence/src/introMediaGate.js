export function introMediaBuffered(video) {
  if (!Number.isFinite(video.duration) || video.duration <= 0 || !video.buffered.length) return false
  return video.buffered.end(video.buffered.length - 1) >= video.duration - 0.15
}
