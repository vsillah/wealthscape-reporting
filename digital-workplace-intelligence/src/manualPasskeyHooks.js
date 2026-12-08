import { createUsernamePasskeyHooks } from '@convex-dev/auth/methods/username-passkey/react-custom'
import { startAuthentication, startRegistration } from '@simplewebauthn/browser'

// The default browser hook starts conditional passkey autofill on mount. This
// explicit form only starts a WebAuthn ceremony after its submit action.
function errorName(error) {
  return error?.name ?? error?.cause?.name
}

export function foldManualPasskeyError(cause) {
  const name = errorName(cause)
  if (name === 'NotAllowedError' || name === 'AbortError' || cause?.code === 'ERROR_CEREMONY_ABORTED') {
    return { error: 'CEREMONY_ABORTED' }
  }
  if (name === 'InvalidStateError' || cause?.code === 'ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED') {
    return { error: 'PASSKEY_ALREADY_REGISTERED' }
  }
  return { error: 'OTHER_ERROR', cause }
}

export const manualPasskeyCeremonies = {
  isSupported: () => typeof window !== 'undefined' && typeof PublicKeyCredential !== 'undefined' && window.isSecureContext,
  register: async (options) => {
    try {
      return { success: true, response: await startRegistration({ optionsJSON: options }) }
    } catch (cause) {
      return { success: false, userError: foldManualPasskeyError(cause) }
    }
  },
  authenticate: async (options) => {
    try {
      return { success: true, response: await startAuthentication({ optionsJSON: options }) }
    } catch (cause) {
      return { success: false, userError: foldManualPasskeyError(cause) }
    }
  },
}

export const { useSignInWithUsernamePasskey } = createUsernamePasskeyHooks(manualPasskeyCeremonies)
