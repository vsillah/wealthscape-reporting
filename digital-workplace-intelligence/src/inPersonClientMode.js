// Fixture mode is always the default. Auth requires both the existing route
// opt-in and an explicitly permitted environment/build configuration.
export function resolveInPersonClientMode({ requested = false, url = "", development = false, productionOptIn = false } = {}) {
  if (!requested) return "fixture";
  const configured = /^https:\/\/[a-z0-9-]+\.convex\.cloud$/i.test(String(url).trim());
  return configured && (development || productionOptIn) ? "convex-auth" : "unconfigured";
}
