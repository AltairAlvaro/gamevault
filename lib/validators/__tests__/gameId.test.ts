// Uses Node.js built-in test runner (Node 18+)
import { test } from "node:test";
import assert from "node:assert/strict";
import type { ValidationResult } from "../gameId";

async function runTests() {
  const { validateGameId } = await import("../gameId.js");

  await test("returns valid=false when gameId is empty", async () => {
    const result: ValidationResult = await validateGameId("", null, "free-fire");
    assert.equal(result.valid, false);
    assert.ok(result.error?.length, "should have error message");
  });

  await test("returns valid=false when gameId is too short (< 5 chars)", async () => {
    const result = await validateGameId("123", null, "free-fire");
    assert.equal(result.valid, false);
    assert.match(result.error ?? "", /minimal/i);
  });

  await test("returns valid=false when gameId contains non-numeric characters", async () => {
    const result = await validateGameId("abc!@#", null, "free-fire");
    assert.equal(result.valid, false);
  });

  await test("returns valid=true with username for a well-formed numeric ID", async () => {
    const result = await validateGameId("123456789", null, "free-fire");
    assert.equal(result.valid, true);
    assert.ok(result.username, "should return a username");
  });

  await test("requiresServerId=true: returns valid=false when serverId is missing", async () => {
    const result = await validateGameId("123456789", null, "mobile-legends");
    assert.equal(result.valid, false);
    assert.match(result.error ?? "", /server/i);
  });

  await test("requiresServerId=true: returns valid=true when both IDs provided", async () => {
    const result = await validateGameId("123456789", "1234", "mobile-legends");
    assert.equal(result.valid, true);
    assert.ok(result.username);
  });

  console.log("✓ All validator tests passed");
}

runTests().catch((err) => {
  console.error("Test failed:", err.message);
  process.exit(1);
});
