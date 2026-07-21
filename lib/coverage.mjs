// coverage.mjs — the extensibility engine. Loads every per-work coverage ledger
// (content/coverage/*.json) and COMPUTES the honest denominator, the family
// rosters, and the fairness rows from them. Nothing here is hardcoded: when a
// new audited work drops a sibling coverage file, the totals recompute and the
// per-work base stays separate (never blended into one number that hides it).
//
// A coverage row is one Mumonkan case:
//   { case_no, verdict: "divergence" | "faithful" | "candidate",
//     case_slug?, terms?: [ {term, family, severity, band, blyth, page, ...} ],
//     faithful?: [ {term, blyth, page, band?, note?} ] }

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function loadCoverage(dir) {
  let files = [];
  try { files = readdirSync(dir); } catch { return []; }
  return files
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => {
      const data = JSON.parse(readFileSync(join(dir, f), "utf8").replace(/^﻿/, ""));
      data.__file = f;
      return data;
    });
}

/** Per-work denominator, computed straight from the rows. */
export function workDenominator(work) {
  const rows = work.rows || [];
  const divergentRows = rows.filter((r) => r.verdict === "divergence");
  const faithfulRows = rows.filter((r) => r.verdict === "faithful");
  const candidateRows = rows.filter((r) => r.verdict === "candidate");
  const terms = divergentRows.reduce((n, r) => n + (r.terms ? r.terms.length : 0), 0);
  const major = divergentRows.reduce((n, r) => n + (r.terms || []).filter((t) => t.severity === "major").length, 0);
  const mild = divergentRows.reduce((n, r) => n + (r.terms || []).filter((t) => t.severity === "mild").length, 0);
  return {
    work: work.work,
    title: work.work_title,
    translator: work.translator,
    canonical: work.canonical,
    total: work.total_cases,
    rowCount: rows.length,
    divergentCases: divergentRows.length,
    faithfulCases: faithfulRows.length,
    unresolved: candidateRows.length,
    terms,
    major,
    mild,
  };
}

/**
 * The one denominator sentence for the site, computed, never hardcoded.
 * With one work it reads exactly like the dossier's; with several it lists each
 * work on its own base and never fuses them.
 */
export function denominatorSentence(works) {
  const parts = works.map((w) => {
    const d = workDenominator(w);
    const workName = (d.title || d.work || "the work").replace(/\s*\(.*\)$/, "");
    return `Of the ${d.total} cases of the ${workName}: ${d.divergentCases} contain a grounded divergence (${d.terms} terms), ${d.faithfulCases} are faithful, ${d.unresolved} unresolved.`;
  });
  return parts.join(" ");
}

/**
 * Whole-oeuvre totals, computed. Everywhere a reader needs the per-book bases
 * they stay separate; this is only the honest grand count of passages examined,
 * never a single blended rate presented as if the oeuvre were uniform.
 */
export function oeuvreTotals(works) {
  const per = works.map(workDenominator);
  const sum = (pick) => per.reduce((n, d) => n + pick(d), 0);
  return {
    books: per.length,
    totalCases: sum((d) => d.total),
    faithfulCases: sum((d) => d.faithfulCases),
    divergentCases: sum((d) => d.divergentCases),
    terms: sum((d) => d.terms),
    unresolved: sum((d) => d.unresolved),
    per,
  };
}

const NUM_WORD = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

/**
 * One short, human lead sentence for the recurring spots, computed from the
 * ledgers and never hardcoded. Change a verdict and this line moves with it.
 */
export function oeuvreLead(works) {
  const t = oeuvreTotals(works);
  const books = NUM_WORD[t.books] || String(t.books);
  return `This audit reads Blyth's ${books} Zen books against the dictionary. Of ${t.totalCases} passages weighed, ${t.faithfulCases} come out faithful; ${t.divergentCases} carry a grounded divergence and ${t.unresolved} stay unresolved. The lead finding is not a mistranslation but a non-translation, and across the oeuvre it is the spine.`;
}

/** Every divergent term across every work, in family order, for the families page. */
export function familyRoster(works, families) {
  const byKey = new Map(families.map((f) => [f.key, { ...f, members: [] }]));
  for (const work of works) {
    for (const row of work.rows || []) {
      if (row.verdict !== "divergence") continue;
      for (const t of row.terms || []) {
        const bucket = byKey.get(t.family);
        if (!bucket) continue;
        bucket.members.push({ ...t, case_no: row.case_no, work: work.work });
      }
    }
  }
  // Preserve the families.json order.
  return families.map((f) => byKey.get(f.key));
}

/** Every documented faithful rendering across every work, for the fairness page. */
export function fairnessRows(works) {
  const out = [];
  for (const work of works) {
    for (const row of work.rows || []) {
      for (const f of row.faithful || []) {
        out.push({ ...f, case_no: row.case_no, work: work.work, in_divergent_case: row.verdict === "divergence" });
      }
    }
  }
  return out;
}
