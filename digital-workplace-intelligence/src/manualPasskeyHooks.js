import { createUsernamePasskeyHooks } from '@convex-dev/auth/methods/username-passkey/react-custom'
import { startAuthentication, startRegistration } from '@simplewebauthn/browser'

// The default browser hook starts conditional passkey autofill on mount. This
// explicit form only starts a WebAuthn ceremony after its submit action.
export const manualPasskeyCeremonies = {
  isSupported: () => typeof window !== 'undefined' && typeof PublicKeyCredential !== 'undefined' && window.isSecureContext,
  register: async (options) => ({ success: true, response: await startRegistration({ optionsJSON: options }) }),
  authenticate: async (options) => ({ success: true, response: await startAuthentication({ optionsJSON: options }) }),
}

export const { useSignInWithUsernamePasskey } = createUsernamePasskeyHooks(manualPasskeyCeremonies)
