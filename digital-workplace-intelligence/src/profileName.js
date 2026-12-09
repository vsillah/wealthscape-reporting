export const MAX_PROFILE_NAME_LENGTH = 48;

export function normalizeProfileName(value) {
  return value.trim().replace(/\s+/g, " ");
}

export function profileNameError(value) {
  const name = normalizeProfileName(value);
  if (!name) return "Enter a profile name.";
  if (Array.from(name).length > MAX_PROFILE_NAME_LENGTH) return `Use ${MAX_PROFILE_NAME_LENGTH} characters or fewer.`;
  return null;
}

export function profileGreeting(name, hour) {
  const salutation = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return `${salutation}, ${normalizeProfileName(name).split(" ")[0]}`;
}
