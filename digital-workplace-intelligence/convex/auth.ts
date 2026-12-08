import { components, internal } from "./_generated/api";
import { env } from "./_generated/server";
import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupUsernamePasskey } from "@convex-dev/auth/methods/username-passkey/server";
import { requirePasskeyConfig } from "./passkeyConfig";

const auth = setupConvexAuth({ component: components.auth });
export const { signOut, refreshSession, isAuthenticated } = auth;
const passkey = requirePasskeyConfig({ rpId: env.PASSKEY_RP_ID, origin: env.PASSKEY_ORIGIN });

export const {
  startSignInWithUsernamePasskey,
  startAutofillSignInWithUsernamePasskey,
  finishSignUpWithUsernamePasskey,
  finishSignInWithUsernamePasskey,
} = setupUsernamePasskey(auth, {
  component: components.authPasskey,
  usernameComponent: components.authUsername,
  rpId: passkey.rpId,
  origin: passkey.origin,
}).attachUserCallbacks({ createUser: internal.users.createUser });
