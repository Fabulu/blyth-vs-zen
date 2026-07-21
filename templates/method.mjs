// method.mjs — the credibility load-bearing wall: the protocol, the tool, the
// three dispositions, the symmetric-audit note, and the stature paragraph.
import { escapeHtml, renderInline, renderProse } from "../lib/util.mjs";
import { page } from "./base.mjs";
import { WORK_LABEL } from "./components.mjs";

function section(s) {
  const id = s.id ? ` id="${escapeHtml(s.id)}"` : "";
  return `<section class="method-section"${id}>
    <h2>${renderInline(s.heading)}</h2>
    ${renderProse(s.body)}
  </section>`;
}

export function renderMethod(content, { totals } = {}) {
  const before = (content.sections_before || []).map(section).join("\n");
  const after = (content.sections_after || []).map(section).join("\n");
  const auditNote = content.audit_note
    ? `<section class="method-section" id="symmetric-audit">
        <h2>${renderInline(content.audit_note.heading)}</h2>
        ${renderProse(content.audit_note.body)}
      </section>`
    : "";
  const computed = totals
    ? `<section class="method-section" id="tally"><h2>The tally, book by book</h2>
        <div class="table-scroll"><table class="tally-table">
          <thead><tr><th scope="col">Book</th><th scope="col">Passages</th><th scope="col">Faithful</th><th scope="col">Divergent (terms)</th><th scope="col">Unresolved</th></tr></thead>
          <tbody>${totals.per.map((d) => `<tr><td>${escapeHtml(WORK_LABEL[d.work] || d.title || d.work)}</td><td>${d.total}</td><td>${d.faithfulCases}</td><td>${d.divergentCases} (${d.terms})</td><td>${d.unresolved}</td></tr>`).join("")}</tbody>
          <tfoot><tr><th scope="row">All ${totals.books} books</th><td>${totals.totalCases}</td><td>${totals.faithfulCases}</td><td>${totals.divergentCases} (${totals.terms})</td><td>${totals.unresolved}</td></tr></tfoot>
        </table></div>
        <p>These totals are not typed into the page. They are computed at build time from the per-book coverage ledgers (<code>content/coverage/*.json</code>), each book kept on its own base and never blended into a single rate. Change a verdict in a ledger and every total here moves with it.</p></section>`
    : "";

  const main = `    <section class="method-head">
      <h1>Method</h1>
      <p class="method-lede">${renderInline(content.lede)}</p>
    </section>
    ${before}
    ${computed}
    ${auditNote}
    ${after}`;

  return page({
    title: "Method · Blyth vs. Zen",
    description: "The protocol, the dictionary tool, the three dispositions, the symmetric audit, and the stature Blyth is given.",
    activeNav: "Method",
    bodyClass: "page-method",
    main,
  });
}
