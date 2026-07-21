// case.mjs: the seven-part Blyth Case unit (dossier §8.2), plus the
// Blyth-specific knew-better row and prev/next + related.
//
//   1 verdict strip     term, attested reading, Blyth's rendering, one sentence
//   2 confrontation     Blyth's exact words facing the canonical Chinese + gloss
//   3 dictionary band   the attested band verbatim, Explanation/KWIC where needed
//   4 knew-better row    Blyth's own faithful rendering of the same word (signature)
//   5 the literal reading
//   6 the alteration (<= 150 words)
//   7 fairness footer: steelman + check-it-yourself + revisions
import { escapeHtml, renderInline, renderProse, citePage } from "../lib/util.mjs";
import { page } from "./base.mjs";
import { confrontationBlock, bandBlock, knewBetterRow, severityChip, familyChip } from "./components.mjs";

function verdictStrip(c, families) {
  const dictChip = c.links && c.links.dict
    ? `<a class="chip chip-dict" href="${escapeHtml(c.links.dict)}" rel="noopener">Dictionary: ${escapeHtml(c.dict_entry || c.disputed_term.chinese)}</a>`
    : `<span class="chip chip-dict">Dictionary: ${escapeHtml(c.dict_entry || c.disputed_term.chinese)}</span>`;
  return `<section class="verdict-strip">
    <p class="verdict-line">${renderInline(c.verdict)}</p>
    <div class="verdict-chips">
      ${severityChip(c.severity)}
      ${familyChip(c.family, families)}
      ${dictChip}
    </div>
  </section>`;
}

function extraConstruals(c) {
  const blocks = c.blyth_construal || [];
  if (!blocks.length) return "";
  const items = blocks.map((b) => `<blockquote class="construal-quote">${renderInline(b.quote)}${b.page ? ` <span class="construal-page">(${escapeHtml(citePage(b.page))})</span>` : ""}</blockquote>`).join("");
  return `<div class="construals"><p class="construal-label">And where he construes the word, it leaves the band further</p>${items}</div>`;
}

function fairnessFooter(c) {
  const l = c.links || {};
  const checks = [];
  if (l.cbeta) checks.push(`<a href="${escapeHtml(l.cbeta)}" rel="noopener">Open the source in ReadZen</a>`);
  if (l.dict) checks.push(`<a href="${escapeHtml(l.dict)}" rel="noopener">The ReadZen dictionary entry</a>`);
  const checkList = checks.length
    ? `<div class="check-yourself"><h3>Check it yourself</h3><ul>${checks.map((x) => `<li>${x}</li>`).join("")}</ul></div>`
    : "";
  const rev = (c.revision || []).map((r) => `<li><time>${escapeHtml(r.date)}</time>: ${escapeHtml(r.note)}</li>`).join("");
  return `<section class="fairness-footer">
    <div class="steelman">
      <h3>In fairness to Blyth</h3>
      ${renderProse(c.steelman)}
    </div>
    ${checkList}
    <div class="corrections">
      <p>Think a call here is wrong? <a href="/method/#corrections">Tell us</a>. Corrections are published with the same prominence as the claim.</p>
      ${rev ? `<details class="revision"><summary>Revision history</summary><ul>${rev}</ul></details>` : ""}
    </div>
  </section>`;
}

export function renderCasePage(c, { prev, next, related, families } = {}) {
  const navTitle = (o) => renderInline(o.disputed_term.chinese + " → “" + o.disputed_term.blyth + "”");
  const nav = `<nav class="case-nav" aria-label="Case navigation">
      ${prev ? `<a class="case-prev" href="/cases/${escapeHtml(prev.slug)}/"><span class="nav-dir">Previous</span><span class="nav-title">${navTitle(prev)}</span></a>` : "<span></span>"}
      ${next ? `<a class="case-next" href="/cases/${escapeHtml(next.slug)}/"><span class="nav-dir">Next</span><span class="nav-title">${navTitle(next)}</span></a>` : "<span></span>"}
    </nav>`;

  const relatedHtml = related && related.length
    ? `<section class="related">
        <h2>Related cases</h2>
        <ul class="related-list">
          ${related.map((r) => `<li><a href="/cases/${escapeHtml(r.slug)}/">${escapeHtml(r.disputed_term.chinese)} → “${escapeHtml(r.disputed_term.blyth)}” <span class="related-why">${escapeHtml(r.__why || "")}</span></a></li>`).join("")}
        </ul>
      </section>`
    : "";

  const main = `    <article class="case" data-severity="${escapeHtml(c.severity)}">
      ${verdictStrip(c, families)}

      <div class="case-body">
        <h2 class="section-h">The confrontation</h2>
        ${confrontationBlock(c)}
        ${extraConstruals(c)}

        <h2 class="section-h">The dictionary's band</h2>
        ${bandBlock(c)}

        <h2 class="section-h">Blyth knew better</h2>
        ${knewBetterRow(c)}

        <h2 class="section-h">The literal reading</h2>
        <div class="literal-reading">${renderProse(c.literal_reading)}</div>

        <h2 class="section-h">The alteration</h2>
        <div class="alteration">${renderProse(c.alteration)}</div>

        ${fairnessFooter(c)}
      </div>

      ${relatedHtml}
      ${nav}
    </article>`;

  return page({
    title: `${c.disputed_term.chinese} → “${c.disputed_term.blyth}” · Blyth vs. Zen`,
    description: (c.verdict_short || c.verdict).replace(/\{\{|\}\}/g, ""),
    activeNav: "Cases",
    bodyClass: "page-case",
    main,
  });
}
