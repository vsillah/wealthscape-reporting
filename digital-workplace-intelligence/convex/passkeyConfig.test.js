import assert from "node:assert/strict";
import test from "node:test";
import { requirePasskeyConfig } from "./passkeyConfig.ts";

test("passkey configuration fails closed when RP ID or origin is missing", () => {
  assert.throws(() => requirePasskeyConfig(), /PASSKEY_ORIGIN/);
  assert.throws(() => requirePasskeyConfig({ origin: "https://wealthscape.example" }), /PASSKEY_RP_ID/);
  assert.throws(() => requirePasskeyConfig({ rpId: "wealthscape.example" }), /PASSKEY_ORIGIN/);
  assert.throws(() => requirePasskeyConfig({ rpId: "wealthscape.example", origin: " , " }), /PASSKEY_ORIGIN/);
});

test("passkey configuration preserves environment-provided RP ID and origins", () => {
  assert.deepEqual(requirePasskeyConfig({
    rpId: "wealthscape.example",
    origin: "https://wealthscape.example, https://preview.wealthscape.example",
  }), {
    rpId: "wealthscape.example",
    origin: ["https://wealthscape.example", "https://preview.wealthscape.example"],
  });
});
