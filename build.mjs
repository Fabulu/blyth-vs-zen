// build.mjs — the static generator for the Blyth audit. Loads content, runs the
// validators (the build FAILS on any violation), computes the denominator and
// rosters from the coverage ledger, renders every page, and writes site/dist/.
//
//   node build.mjs
//
// Zero external dependencies; offline; no network requests of any kind.

import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { mkdirSync, writeFileSync, rmSync, cpSync, readFileSync, existsSync } from "node:fs";

import { loadDir, loadJson, parseContentFile } from "./lib/content.mjs";
import { loadCoverage, workDenominator, oeuvreTotals, oeuvreLead, familyRoster, fairnessRows } from "./lib/coverage.mjs";
import { validate, readDossier, readCanonical } from "./validate.mjs";
import { severityRank } from "./templates/components.mjs";

import { renderLanding } from "./templates/landing.mjs";
import { renderCasePage } from "./templates/case.mjs";
import { renderCasesIndex } from "./templates/casesIndex.mjs";
import { renderFamilies } from "./templates/families.mjs";
import { renderFairness } from "./templates/fairness.mjs";
import { renderAppendix } from "./templates/appendix.mjs";
import { renderJapanization } from "./templates/japanization.mjs";
import { renderMethod } from "./templates/method.mjs";
import { renderSources } from "./templates/sources.mjs";
import { renderFindings } from "./templates/findings.mjs";
import { page } from "./templates/base.mjs";

function render404() {
  return page({
    title: "Not found · Blyth vs. Zen",
    description: "Page not found.",
    activeNav: null,
    bodyClass: "page-404",
    main: `    <section class="notfound">
      <h1>Not here.</h1>
      <p>That line has drifted off the page. Try <a href="/cases/">the cases</a> or the <a href="/">landing</a>.</p>
    </section>`,
  });
}

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, "dist");

// The Japanization side-data lives OUTSIDE the site, in the exhaustive run; the
// build reads it directly, per the plan.
const JAPANIZATION = join(ROOT, "..", "exhaustive", "japanization.json");

function writePage(relDir, html) {
  const dir = join(DIST, relDir);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html, "utf8");
}

function main() {
  console.log("Blyth vs. Zen — building…\n");

  // ---- Load content ------------------------------------------------------
  const cases = loadDir(join(ROOT, "content", "cases"));
  const appendixRaw = loadDir(join(ROOT, "content", "appendix"));
  const method = parseContentFile(join(ROOT, "content", "pages", "method.md"));
  const sources = parseContentFile(join(ROOT, "content", "pages", "sources.md"));
  const findings = parseContentFile(join(ROOT, "content", "pages", "findings.md"));
  const allowlist = loadJson(join(ROOT, "content", "refutation-allowlist.json"));
  const families = loadJson(join(ROOT, "content", "families.json")).families;
  const works = loadCoverage(join(ROOT, "content", "coverage"));
  const japanization = existsSync(JAPANIZATION) ? JSON.parse(readFileSync(JAPANIZATION, "utf8")) : [];

  console.log(`Loaded ${cases.length} cases, ${appendixRaw.length} appendix items, ${works.length} coverage ledger(s), ${japanization.length} japanization mappings.`);

  // ---- Validate (gate the build) ----------------------------------------
  const errors = validate({ cases, appendix: appendixRaw, method, sources, findings, families, works, allowlist,
    dossierText: readDossier(ROOT), canonicalText: readCanonical(ROOT) });
  if (errors.length) {
    console.error(`\n✗ Validation FAILED — ${errors.length} violation(s):\n`);
    errors.forEach((e) => console.error("  " + e));
    process.exit(1);
  }
  console.log("✓ All Blyth gates passed.\n");

  // ---- Compute the denominator + rosters (never hardcoded) --------------
  const primary = works.find((w) => w.work === "mumonkan") || works[0];
  const denom = workDenominator(primary);
  const totals = oeuvreTotals(works);
  const lead = oeuvreLead(works);
  const roster = familyRoster(works, families);
  const fairness = fairnessRows(works);

  // ---- Sort cases: severity, then rank ----------------------------------
  cases.sort((a, b) => {
    const d = severityRank(a.severity) - severityRank(b.severity);
    if (d !== 0) return d;
    return (a.rank || 99) - (b.rank || 99);
  });
  const flagship = cases.find((c) => c.slug === "mu-or-the-word-no") || cases[0];

  // ---- Reset dist --------------------------------------------------------
  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });

  // ---- Landing -----------------------------------------------------------
  writeFileSync(join(DIST, "index.html"),
    renderLanding({ flagship, flagships: cases, denom, totals, lead, families }), "utf8");

  // ---- Case pages (prev/next + related) ---------------------------------
  cases.forEach((c, i) => {
    const prev = cases[i - 1];
    const next = cases[i + 1];
    const related = cases
      .filter((o) => o.slug !== c.slug)
      .map((o) => {
        let why = "";
        if (o.family === c.family) why = `same family`;
        else if (o.case_no === c.case_no) why = `same case`;
        else if (o.severity === c.severity) why = `same severity`;
        return why ? { ...o, __why: why } : null;
      })
      .filter(Boolean)
      .slice(0, 3);
    writePage(join("cases", c.slug), renderCasePage(c, { prev, next, related, families }));
  });

  // ---- Cases index -------------------------------------------------------
  writePage("cases", renderCasesIndex({ cases, families, denom, totals, lead, rosterCounts: roster }));

  // ---- Families ----------------------------------------------------------
  writePage("families", renderFamilies({ roster, denom }));

  // ---- Fairness ----------------------------------------------------------
  writePage("fairness", renderFairness({ rows: fairness, denom, lead }));

  // ---- Appendix (the milds) ----------------------------------------------
  writePage("appendix", renderAppendix({ entries: appendixRaw, families, denom }));

  // ---- Japanization side-view --------------------------------------------
  writePage("japanization", renderJapanization({ mappings: japanization }));

  // ---- Method + Sources + Findings ---------------------------------------
  writePage("method", renderMethod(method, { totals }));
  writePage("sources", renderSources(sources));
  writePage("findings", renderFindings(findings, { lead }));

  // ---- Copy static assets ------------------------------------------------
  cpSync(join(ROOT, "assets"), join(DIST, "assets"), { recursive: true });

  // ---- 404 (Cloudflare Pages convention) --------------------------------
  writeFileSync(join(DIST, "404.html"), render404(), "utf8");

  const pages = [
    "/",
    ...cases.map((c) => `/cases/${c.slug}/`),
    "/cases/", "/families/", "/fairness/", "/appendix/", "/japanization/", "/findings/", "/method/", "/sources/",
  ];
  console.log(`✓ Built ${pages.length} pages → ${DIST}`);
  console.log(`  Lead (computed): ${lead}\n`);
  pages.forEach((p) => console.log("   " + p));
}

main();
