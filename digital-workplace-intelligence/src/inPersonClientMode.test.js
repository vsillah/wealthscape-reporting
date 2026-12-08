import assert from "node:assert/strict";
import test from "node:test";
import { resolveInPersonClientMode } from "./inPersonClientMode.js";

test("fixture mode remains default even when a Convex URL exists", () => {
  assert.equal(resolveInPersonClientMode(), "fixture");
  assert.equal(resolveInPersonClientMode({ url: "https://calculating-bulldog-178.convex.cloud" }), "fixture");
  assert.equal(resolveInPersonClientMode({ url: "https://insightful-poodle-330.convex.cloud", productionOptIn: true }), "fixture");
});

test("explicit Convex Auth opt-in fails closed without a valid deployment URL or opt-in", () => {
  assert.equal(resolveInPersonClientMode({ requested: true }), "unconfigured");
  assert.equal(resolveInPersonClientMode({ requested: true, development: true, url: "http://localhost:5173" }), "unconfigured");
  assert.equal(resolveInPersonClientMode({ requested: true, development: true, url: "https://example.com" }), "unconfigured");
  assert.equal(resolveInPersonClientMode({ requested: true, url: "https://insightful-poodle-330.convex.cloud" }), "unconfigured");
  assert.equal(resolveInPersonClientMode({ requested: true, url: "https://calculating-bulldog-178.convex.cloud" }), "unconfigured");
  assert.equal(resolveInPersonClientMode({ requested: true, development: true, url: "https://calculating-bulldog-178.convex.cloud" }), "convex-auth");
});

test("explicit production opt-in accepts the named Convex deployment", () => {
  assert.equal(resolveInPersonClientMode({
    requested: true,
    productionOptIn: true,
    url: "https://insightful-poodle-330.convex.cloud",
  }), "convex-auth");
  assert.equal(resolveInPersonClientMode({
    requested: true,
    productionOptIn: true,
    url: "https://insightful-poodle-330.convex.cloud/",
  }), "unconfigured");
});
