// coverage.test.mjs — the denominator is COMPUTED, never hardcoded. This locks
// in that the coverage ledger yields the dossier's numbers (17 divergent / 31
// faithful / 21 terms / 0 unresolved, 16 major / 5 mild) and that the family
// rosters and fairness rows are gathered from the same ledger.

import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readFileSync } from "node:fs";
import { loadCoverage, workDenominator, oeuvreTotals, oeuvreLead, familyRoster, fairnessRows } from "../lib/coverage.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const works = loadCoverage(join(ROOT, "content", "coverage"));
const families = JSON.parse(readFileSync(join(ROOT, "content", "families.json"), "utf8")).families;
const mumonkan = works.find((w) => w.work === "mumonkan");

test("the coverage ledger loads with 48 rows", () => {
  assert.ok(mumonkan, "mumonkan coverage ledger not found");
  assert.equal((mumonkan.rows || []).length, 48);
});

test("the computed denominator matches the dossier (17 / 31 / 21 / 0)", () => {
  const d = workDenominator(mumonkan);
  assert.equal(d.total, 48);
  assert.equal(d.divergentCases, 17);
  assert.equal(d.faithfulCases, 31);
  assert.equal(d.terms, 21);
  assert.equal(d.unresolved, 0);
  assert.equal(d.major, 16);
  assert.equal(d.mild, 5);
  // the ledger must be internally sound: rows == declared total
  assert.equal(d.rowCount, d.total);
});

test("the oeuvre totals are computed from the ledgers", () => {
  const t = oeuvreTotals(works);
  assert.equal(t.books, 8);
  assert.equal(t.totalCases, 171);
  assert.equal(t.faithfulCases, 123);
  assert.equal(t.divergentCases, 41);
  assert.equal(t.terms, 45);
  assert.equal(t.unresolved, 7);
  // the grand total must reconcile: divergent + faithful + unresolved == all passages
  assert.equal(t.divergentCases + t.faithfulCases + t.unresolved, t.totalCases);
});

test("the lead sentence is computed, not hardcoded", () => {
  const s = oeuvreLead(works);
  assert.match(s, /eight Zen books/);
  assert.match(s, /171 passages weighed/);
  assert.match(s, /non-translation/);
});

test("the family roster gathers every oeuvre term across five families", () => {
  const roster = familyRoster(works, families);
  const counts = Object.fromEntries(roster.map((f) => [f.key, f.members.length]));
  // Whole-oeuvre roster (Mumonkan + seven further works). The Mumonkan alone
  // contributes A:4 B:8 C:4 D:2 E:3 (21); the oeuvre extension adds the rest.
  assert.deepEqual(counts, { A: 14, B: 10, C: 5, D: 12, E: 4 });
  const total = roster.reduce((n, f) => n + f.members.length, 0);
  assert.equal(total, 45);
});

test("the fairness rows are gathered from the ledger and are non-empty", () => {
  const rows = fairnessRows(works);
  assert.ok(rows.length >= 14, `expected the documented faithful set, got ${rows.length}`);
});
