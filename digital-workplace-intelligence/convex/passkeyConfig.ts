type PasskeyEnvironment = {
  rpId?: string;
  origin?: string;
};

function required(name: string, value: string | undefined) {
  const normalized = value?.trim();
  if (!normalized) throw new Error(`Missing required Convex environment variable: ${name}`);
  return normalized;
}

export function requirePasskeyConfig({ rpId, origin }: PasskeyEnvironment = {}) {
  const origins = required("PASSKEY_ORIGIN", origin)
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  if (!origins.length) throw new Error("Missing required Convex environment variable: PASSKEY_ORIGIN");
  return { rpId: required("PASSKEY_RP_ID", rpId), origin: origins };
}
