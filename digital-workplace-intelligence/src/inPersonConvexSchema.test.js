import assert from "node:assert/strict";
import test from "node:test";
import schema from "../convex/schema.ts";

test("Convex schema has only Auth users and the narrow in-person record tables", () => {
  assert.deepEqual(Object.keys(schema.tables), ["users", "workspaces", "cases", "meetingArtifacts", "stagedActions", "auditEvents"]);
  assert.deepEqual(schema.tables.users.validator.json.value, {});
  for (const name of ["meetingArtifacts", "stagedActions", "auditEvents"]) {
    const table = schema.tables[name];
    assert.deepEqual(table.indexes[0].fields, ["workspaceId", "caseId"]);
    assert.equal(table.validator.json.value.workspaceId.fieldType.tableName, "workspaces");
    assert.equal(table.validator.json.value.caseId.fieldType.tableName, "cases");
  }
  assert.equal(schema.tables.cases.validator.json.value.ownerId.fieldType.tableName, "users");
  assert.equal(schema.tables.meetingArtifacts.validator.json.value.providerGenerationId.optional, true);
  assert.equal(schema.tables.auditEvents.validator.json.value.actorId.optional, true);
});
