// casesIndex.mjs — the case index / scoreboard, with the COMPUTED denominator.
import { page } from "./base.mjs";
import { caseCard, familyChip } from "./components.mjs";
import { escapeHtml, renderInline } from "../lib/util.mjs";

export function renderCasesIndex({ cases, families, denom, totals, lead, rosterCounts }) {
  const cards = cases.map((c) => caseCard(c, families)).join("\n");

  const main = `    <section class="index-head">
      <h1>The cases</h1>
      <p class="index-intro">${escapeHtml(lead)} Each card below is one built case, tagged with the book it comes from: the term, its attested reading, and Blyth's rendering. The books are kept on separate bases; the full book-by-book breakdown is on the <a href="/method/#tally">method page</a>, and the documented faithful controls are on the <a href="/fairness/">fairness page</a>.</p>
      <div class="scoreline"><span class="scoreline-num">${totals.divergentCases}</span><span class="scoreline-slash">/</span><span class="scoreline-num">${totals.totalCases}</span><span class="scoreline-label">passages with a grounded divergence · ${totals.terms} terms · ${totals.faithfulCases} faithful · ${totals.unresolved} unresolved · across ${totals.books} books</span></div>
    </section>

    <section class="index-grid">
      <div class="card-grid" id="case-grid">
        ${cards}
      </div>
    </section>

    <section class="index-note">
      <p>${cases.length} flagship case pages are built here. The five families of alteration, with every divergent term of the ledger, are on the <a href="/families/">families page</a>; the mild findings are in the <a href="/appendix/">appendix</a>. Adding a new case is adding one content file: the count, the family rosters, and the fairness page recompute on their own.</p>
    </section>`;

  return page({
    title: "The cases · Blyth vs. Zen",
    description: "Every built Blyth divergence from the Mumonkan, each with the canonical source, the attested band, and Blyth's own faithful rendering of the same word.",
    activeNav: "Cases",
    bodyClass: "page-index",
    main,
  });
}
