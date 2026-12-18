import test from "node:test";
import assert from "node:assert/strict";
import { screenAllSuppliersForBrief } from "../src/domain/procurement.js";

test("agent batch screening returns top five from the full catalogue without a search query", () => {
  const result = screenAllSuppliersForBrief("BRF-001", 5);
  assert.equal(result.ok, true);
  assert.equal(result.totalSuppliersScreened, 100);
  assert.equal(result.results.length, 5);
  assert.equal(result.brief.id, "BRF-001");
  assert.deepEqual(
    result.results.map(item => item.weightedFitScore),
    [...result.results.map(item => item.weightedFitScore)].sort((a, b) => b - a)
  );
  assert.equal(new Set(result.results.map(item => item.supplierId)).size, 5);
  for (const item of result.results) {
    assert.equal(item.evidenceVerificationStatus, "NOT_VERIFIED");
    assert.ok(item.weightedFitScore >= 0 && item.weightedFitScore <= 100);
    assert.ok(Array.isArray(item.evidenceGaps));
  }
});

test("agent batch screening rejects an unknown sourcing brief", () => {
  const result = screenAllSuppliersForBrief("BRF-999", 5);
  assert.equal(result.ok, false);
});
