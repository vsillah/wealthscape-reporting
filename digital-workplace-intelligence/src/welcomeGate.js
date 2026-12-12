export const JOONTA_WELCOME_KEY = 'joonta:welcome:v1'

export function shouldShowWelcome({ storage, search = '', hash = '' }) {
  if (new URLSearchParams(search).get('welcome') === '1') return true
  // A shared deep link should still open the workspace it names.
  if (hash && hash !== '#' && hash !== '#today' && hash !== '#hub') return false
  try { return storage?.getItem(JOONTA_WELCOME_KEY) !== 'done' } catch { return true }
}

export function markWelcomeSeen(storage) {
  try { storage?.setItem(JOONTA_WELCOME_KEY, 'done') } catch { /* private browsing */ }
}

export function validateWalkthroughDraft(draft, groupIds) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()) || draft.email.trim().length > 254) return ['email', 'Enter a valid work email to preview the request.']
  if (!groupIds.includes(draft.context)) return ['context', 'Choose the work pattern closest to your role.']
  if (!draft.useCase.trim() || draft.useCase.trim().length > 240) return ['useCase', 'Describe one use case in 240 characters or fewer.']
  if (!['exploring', 'pilot', 'planning'].includes(draft.readiness)) return ['readiness', 'Choose how ready you are to explore Joonta.']
  if (!draft.consent) return ['consent', 'Consent is needed to preview a future contact request.']
  return null
}
