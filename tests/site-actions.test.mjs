import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { registerActions } from "../site-actions.js";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function collectActions() {
  const registered = [];
  registerActions({ register: (def) => registered.push(def) });
  return Object.fromEntries(registered.map((def) => [def.name, def]));
}

test("all eight registered site actions remain read-only with strict schemas matching agent-manifest.json", () => {
  const manifest = JSON.parse(readFileSync(resolve(repoRoot, "agent-manifest.json"), "utf8"));
  const actions = collectActions();
  const names = Object.keys(actions);
  assert.equal(names.length, 8);
  assert.deepEqual(names, manifest.actions.agentTools);
  for (const name of names) {
    assert.equal(actions[name].effect, "read", name);
    assert.equal(actions[name].inputSchema.additionalProperties, false, name);
  }
});

test("search_suppliers action enforces bounded limit [1, 15] and default 10", () => {
  const actions = collectActions();
  const search = actions.search_suppliers;
  assert.equal(search.inputSchema.properties.limit.minimum, 1);
  assert.equal(search.inputSchema.properties.limit.maximum, 15);
  assert.equal(search.execute({ query: "packaging" }).length, 10);
  assert.equal(search.execute({ query: "packaging", limit: -5 }).length, 1);
  assert.equal(search.execute({ query: "packaging", limit: 1 }).length, 1);
  assert.equal(search.execute({ query: "packaging", limit: 5 }).length, 5);
  assert.equal(search.execute({ query: "packaging", limit: 15 }).length, 15);
  assert.equal(search.execute({ query: "packaging", limit: 16 }).length, 15);
  assert.equal(search.execute({ query: "packaging", limit: 100 }).length, 15);
  assert.equal(search.execute({ query: "packaging", limit: Number.NaN }).length, 10);
});

test("screen_suppliers_for_brief caps limit at 5", () => {
  const actions = collectActions();
  assert.equal(actions.screen_suppliers_for_brief.inputSchema.properties.limit.maximum, 5);
  const res = actions.screen_suppliers_for_brief.execute({ briefId: "BRF-001", limit: 5 });
  assert.equal(res.results.length, 5);
  assert.ok(res.results.every((r) => r.evidenceVerificationStatus === "NOT_VERIFIED"));
});

test("PR A polish: Apache-2.0 LICENSE, evidence anchor, demo tour, and copy summary controls exist", () => {
  assert.ok(existsSync(resolve(repoRoot, "LICENSE")));
  const license = readFileSync(resolve(repoRoot, "LICENSE"), "utf8");
  assert.match(license, /Apache License\s+Version 2\.0/);
  const html = readFileSync(resolve(repoRoot, "index.html"), "utf8");
  assert.match(html, /id="evidence"/);
  assert.match(html, /href="#evidence"/);
  assert.match(html, /class="demo-tour"/);
  assert.match(html, /data-copy-summary="screening"/);
  assert.match(html, /data-copy-summary="rfq"/);
  assert.match(html, /data-copy-summary="governance"/);
  assert.match(html, /SYNTHETIC DATA DEMO/);
});
