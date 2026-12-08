// The existing prototype always starts in fixture mode. A query-string opt-in
// may mount Auth, but it cannot activate meeting persistence or provider writes.
export function resolveInPersonClientMode({ requested = false, url = "", development = false } = {}) {
  if (!requested) return "fixture";
  return development && /^https:\/\/[^/]+\.convex\.cloud$/.test(url) ? "convex-auth" : "unconfigured";
}
