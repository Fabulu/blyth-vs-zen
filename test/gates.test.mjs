// gates.test.mjs — unit tests for the Blyth validation gates: Gate E (em-dash
// ban outside quotations), Gate 8 (import-word lint), Gate F2 (Chinese
// verbatim-in-corpus fidelity), Gate BND (bands pasted verbatim), and Gate 3
// (the knew-better requirement). Each test isolates one field and filters the
// returned errors down to the gate under test.

import { test } from "node:test";
import assert from "node:assert/strict";
import { validate } from "../validate.mjs";

function run(over = {}) {
  return validate({
    cases: [], appendix: [], method: {}, sources: {}, findings: {},
    families: [], works: [], allowlist: {}, dossierText: "", canonicalText: "", ...over,
  });
}
const gate = (errors, tag) => errors.filter((e) => e.includes(`[Gate ${tag}]`));

function baseCase(over = {}) {
  return { slug: "fixture", case_no: 99, disposition: "divergence", family: "A",
    verdict: "plain verdict", steelman: "a sufficiently long and non-trivial steelman here",
    blyth: { work: "w", year: 1966, page: "1", copyright: "in-copyright" },
    source: { chinese: "無", english: "no", cbeta_anchor: "T48n2005 0292c23" },
    disputed_term: { chinese: "無", blyth: "Mu" }, band: ["the word 'no'"],
    knew_better: { quote: "not nothingness" }, links: { dict: "https://x/#/dict/無" },
    dict_entry: "無字", ...over };
}

// ---- Gate E ----------------------------------------------------------------
test("Gate E trips on an em dash in our own voice (verdict)", () => {
  const errs = gate(run({ cases: [baseCase({ verdict: "a reprieve — not a beating" })] }), "E");
  assert.ok(errs.length >= 1, `expected a Gate E error, got: ${JSON.stringify(errs)}`);
});

test("Gate E does NOT trip on an em dash inside a Blyth quote", () => {
  const c = baseCase({ blyth: { quote: "The Buddha,—that is Your Mind!", work: "w", year: 1966, page: "1", copyright: "in-copyright" } });
  assert.equal(gate(run({ cases: [c] }), "E").length, 0);
});

test("Gate E does NOT trip on an em dash inside a knew_better quote", () => {
  const c = baseCase({ knew_better: { quote: "a whistle — not a laugh" } });
  assert.equal(gate(run({ cases: [c] }), "E").length, 0);
});

// ---- Gate 8 ----------------------------------------------------------------
test("Gate 8 trips on an import word in our prose without an allowlist entry", () => {
  const errs = gate(run({ cases: [baseCase({ slug: "x", alteration: "this reading imports the soul" })] }), "8");
  assert.ok(errs.some((e) => /soul/i.test(e)), `expected a soul Gate 8 error, got: ${JSON.stringify(errs)}`);
});

test("Gate 8 does NOT trip on an import word inside a Blyth quote", () => {
  const c = baseCase({ slug: "x", blyth: { quote: "a condition of the soul", work: "w", year: 1966, page: "1", copyright: "in-copyright" } });
  assert.equal(gate(run({ cases: [c] }), "8").length, 0);
});

test("Gate 8 does NOT trip when the case+word is on the allowlist", () => {
  const c = baseCase({ slug: "mu", alteration: "Blyth reads it as a condition of the soul" });
  assert.equal(gate(run({ cases: [c], allowlist: { mu: ["soul"] } }), "8").length, 0);
});

// ---- Gate F2 ---------------------------------------------------------------
test("Gate F2 trips on a hand-authored Chinese run absent from the corpus", () => {
  const corpus = "無 庭前柏樹子 放汝三頓棒";
  const c = baseCase({ slug: "z", literal_reading: "here is 龍樹菩薩 retyped" });
  const errs = gate(run({ cases: [c], dossierText: corpus }), "F2");
  assert.ok(errs.some((e) => /龍樹菩薩/.test(e)), `expected a F2 error, got: ${JSON.stringify(errs)}`);
});

test("Gate F2 does NOT trip when every authored Chinese run is present", () => {
  const corpus = "無字 州云無 庭前柏樹子";
  const c = baseCase({ slug: "z", literal_reading: "the tree 庭前柏樹子" });
  assert.equal(gate(run({ cases: [c], dossierText: corpus }), "F2").length, 0);
});

// ---- Gate BND --------------------------------------------------------------
test("Gate BND trips when a band string is not verbatim in the dossier", () => {
  const c = baseCase({ slug: "z", band: ["a paraphrased reading not in the dossier"] });
  const errs = gate(run({ cases: [c], dossierText: "the word 'no'" }), "BND");
  assert.ok(errs.length >= 1, `expected a BND error, got: ${JSON.stringify(errs)}`);
});

test("Gate BND passes when the band is pasted verbatim from the dossier", () => {
  const c = baseCase({ slug: "z", band: ["the word 'no'"] });
  assert.equal(gate(run({ cases: [c], dossierText: "band: ['the word 'no'']" }), "BND").length, 0);
});

// ---- Gate 3 (knew-better) --------------------------------------------------
test("Gate 3 trips when a divergence has neither knew_better nor corroboration", () => {
  const c = baseCase({ slug: "z", knew_better: undefined });
  const errs = gate(run({ cases: [c] }), "3");
  assert.ok(errs.length >= 1, `expected a Gate 3 error, got: ${JSON.stringify(errs)}`);
});

test("Gate 3 is satisfied by a corroboration note", () => {
  const c = baseCase({ slug: "z", knew_better: undefined, corroboration: { note: "the band is uniform" } });
  assert.equal(gate(run({ cases: [c] }), "3").length, 0);
});
