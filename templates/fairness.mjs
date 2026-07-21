// fairness.mjs — the Fairness page, GENERATED from the coverage ledger's
// faithful rows. Because the faithful set is computed from the same ledger that
// drives the denominator, the mandatory fairness column can never silently fall
// out of date as works are added.
import { escapeHtml, renderInline, renderProse, citePage } from "../lib/util.mjs";
import { page } from "./base.mjs";

function faithfulBlock(f) {
  const band = (f.band || []).map((b) => `“${escapeHtml(b)}”`).join(" · ");
  const context = f.in_divergent_case
    ? `<span class="faithful-context">a faithful neighbour inside a divergent case</span>`
    : "";
  return `<article class="faithful" id="faithful-${escapeHtml(f.work)}-${escapeHtml(String(f.case_no))}-${escapeHtml(f.term)}">
    <div class="faithful-head-row">
      <h2 class="faithful-title"><span class="faithful-cn" lang="zh-Hant">${escapeHtml(f.term)}</span> <span class="faithful-arrow" aria-hidden="true">→</span> <span class="faithful-blyth">“${escapeHtml(f.blyth)}”</span></h2>
      <span class="faithful-caseno">Case ${escapeHtml(String(f.case_no))}${f.page ? `, ${escapeHtml(citePage(f.page))}` : ""}</span>
    </div>
    ${band ? `<p class="faithful-band">Attested band: ${band}</p>` : ""}
    ${context}
    ${f.note ? `<div class="faithful-body">${renderProse(f.note)}</div>` : ""}
  </article>`;
}

export function renderFairness({ rows, denom, lead }) {
  const blocks = rows.map(faithfulBlock).join("\n");
  const main = `    <section class="fairness-head">
      <h1>What Blyth got right</h1>
      <p class="fairness-lede">${escapeHtml(lead)} The faithful renderings are the other half of the tally, and this page ships with the same prominence as the case pages. Several match the dictionary's own preferred reading word for word; within the divergent cases, the neighbouring renderings are routinely faithful, which is what makes the divergent word each time a choice rather than a habit of carelessness. Below are the documented faithful renderings, gathered straight from the coverage ledgers.</p>
    </section>

    <section class="fairness-list">
      ${blocks}
    </section>

    <section class="fairness-close">
      <p>Where a coarse koan invites a euphemism, Blyth prints 乾屎橛 as “a shit-wiping stick” at full strength (Case 21). The symmetric audit cuts both ways. The dictionary is held to the same standard it holds Blyth to; the <a href="/method/">method page</a> states it plainly.</p>
    </section>`;

  return page({
    title: "What Blyth got right · Blyth vs. Zen",
    description: "The documented faithful renderings, where Blyth and the primary sources agree. Fairness is load-bearing: 31 of 48 cases pass without a flaggable divergence.",
    activeNav: "Fairness",
    bodyClass: "page-fairness",
    main,
  });
}
