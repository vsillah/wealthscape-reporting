export const MEETHUB_INTRO_KEY = 'meethub:first-load-intro:v1'

export function shouldShowMeetHubIntro({ storage, search }) {
  if (new URLSearchParams(search).get('meethubIntro') === 'replay') return true
  try {
    return storage.getItem(MEETHUB_INTRO_KEY) !== 'seen'
  } catch {
    return true
  }
}

export function markMeetHubIntroSeen(storage) {
  try { storage.setItem(MEETHUB_INTRO_KEY, 'seen') } catch { /* Storage can be unavailable; the intro must still close. */ }
}
