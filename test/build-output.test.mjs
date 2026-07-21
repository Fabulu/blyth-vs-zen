// build-output.test.mjs — end-to-end checks on the generated dist/. Runs the
// real build (canonical + build.mjs), then asserts the page set, the computed
// denominator appearing consistently, the live #/dict/ links, the em-dash ban
// holding in the emitted HTML of our own voice, and the Japanization side-view.

import { test, before } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");

const CASE_SLUGS = [
  "mu-or-the-word-no",
  "oak-or-cypress",
  "reprieve-or-beating",
  "original-face-or-original-self",
  "master-of-the-house-or-true-self",
  "wondrous-mind-or-secret-essence",
  "listen-carefully-or-hear-the-truth",
  "great-vehicle-or-makaen",
];
const TOP_PAGES = ["cases", "families", "fairness", "appendix", "japanization", "findings", "method", "sources"];

const distFile = (rel) => join(DIST, rel, "index.html");
const read = (rel) => readFileSync(distFile(rel), "utf8");

before(() => {
  execFileSync(process.execPath, [join(ROOT, "tools", "build-canonical.mjs")], { cwd: ROOT, stdio: "pipe" });
  execFileSync(process.execPath, [join(ROOT, "build.mjs")], { cwd: ROOT, stdio: "pipe" });
});

test("landing page is emitted", () => {
  assert.ok(existsSync(join(DIST, "index.html")), "dist/index.html missing");
});

test("all 8 flagship case pages are emitted", () => {
  for (const slug of CASE_SLUGS) {
    assert.ok(existsSync(distFile(join("cases", slug))), `missing case page: /cases/${slug}/`);
  }
});

test("all top-level pages are emitted", () => {
  for (const p of TOP_PAGES) {
    assert.ok(existsSync(distFile(p)), `missing page: /${p}/`);
  }
});

test("404 page is emitted (Cloudflare Pages convention)", () => {
  assert.ok(existsSync(join(DIST, "404.html")), "dist/404.html missing");
});

// ---- Computed lead + tally consistency -------------------------------------
test("the computed oeuvre lead appears on landing, cases, and fairness", () => {
  const needle = "171 passages weighed";
  for (const p of ["index", "cases", "fairness"]) {
    const html = p === "index" ? readFileSync(join(DIST, "index.html"), "utf8") : read(p);
    assert.ok(html.includes(needle), `oeuvre lead missing on ${p}`);
  }
});

test("the method page carries the computed book-by-book tally", () => {
  const method = read("method");
  assert.ok(method.includes("The tally, book by book"), "method lost the tally heading");
  assert.ok(method.includes("All 8 books"), "method tally lost its computed footer");
});

test("no page hardcodes a stale denominator (the numbers come from the ledgers)", () => {
  // The oeuvre yields 41 divergent / 171 passages; the cases scoreline must show them.
  const cases = read("cases");
  assert.ok(cases.includes(">41<"), "cases page lost its computed 41 divergent");
  assert.ok(cases.includes(">171<"), "cases page lost its computed 171 total");
});

// ---- Dictionary links ------------------------------------------------------
test("every flagship case renders a live #/dict/ permalink", () => {
  for (const slug of CASE_SLUGS) {
    assert.ok(read(join("cases", slug)).includes("#/dict/"), `case ${slug} missing a #/dict/ link`);
  }
});

// ---- Japanization side-view -------------------------------------------------
test("the Japanization page renders the mapping table", () => {
  const html = read("japanization");
  assert.ok(html.includes("Mumonkan"), "japanization page missing Mumonkan");
  assert.ok(html.includes("jz-table"), "japanization table missing");
  assert.ok(!html.includes("view-switch"), "the removed view switch is back");
  assert.ok(html.includes("Joshu"), "japanization mapping row (Joshu) missing");
});

// ---- Em-dash ban in the emitted HTML of our own voice ----------------------
test("case pages carry no em dash outside a quotation (spot check the alteration)", () => {
  // The Alteration section is entirely our voice; it must contain no U+2014.
  for (const slug of CASE_SLUGS) {
    const html = read(join("cases", slug));
    const m = html.match(/<div class="alteration">([\s\S]*?)<\/div>/);
    assert.ok(m, `case ${slug} has no alteration block`);
    assert.ok(!m[1].includes("—"), `case ${slug} alteration contains an em dash`);
  }
});
