import test from "node:test";
import assert from "node:assert/strict";
import { normalizeProfileName, profileGreeting, profileNameError } from "./profileName.js";

test("profile name requires a nonempty bounded value", () => {
  assert.equal(profileNameError("  "), "Enter a profile name.");
  assert.equal(profileNameError("A".repeat(49)), "Use 48 characters or fewer.");
  assert.equal(profileNameError("  Amara   Nwosu  "), null);
  assert.equal(normalizeProfileName("  Amara   Nwosu  "), "Amara Nwosu");
});

test("greeting follows local hour and edited full name", () => {
  assert.equal(profileGreeting("Amara Nwosu", 9), "Good morning, Amara Nwosu");
  assert.equal(profileGreeting("  Kofi   Mensah ", 12), "Good afternoon, Kofi Mensah");
  assert.equal(profileGreeting("Kofi Mensah", 17), "Good evening, Kofi Mensah");
});
