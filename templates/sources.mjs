// sources.mjs — bibliography + credits: Blyth's edition, the canonical corpus,
// the CBETA license, and the evidence-first dictionary.
import { escapeHtml, renderInline, renderProse } from "../lib/util.mjs";
import { page } from "./base.mjs";

function bibList(items) {
  return `<ul class="bib">${(items || []).map((b) => `<li class="bib-item">
      <span class="bib-title">${renderInline(b.title)}</span>${b.detail ? ` <span class="bib-detail">${renderInline(b.detail)}</span>` : ""}${b.status ? ` <span class="chip bib-status">${escapeHtml(b.status)}</span>` : ""}
    </li>`).join("")}</ul>`;
}

export function renderSources(content) {
  const main = `    <section class="sources-head">
      <h1>Sources</h1>
      <p class="sources-lede">${renderInline(content.lede)}</p>
    </section>

    <section class="sources-block">
      <h2>Blyth's Mumonkan, as cited</h2>
      <p class="block-note">Editions matter: pagination differs across printings, so every case pins the printed page, fixed from running heads against the paginated scan. The in-copyright work is quoted only in minimal fair-use spans (see <a href="/method/#fair-use">Method</a>).</p>
      ${bibList(content.blyth)}
    </section>

    <section class="sources-block">
      <h2>The canonical text &amp; the dictionary</h2>
      ${renderProse(content.corpus)}
      ${bibList(content.corpus_items)}
    </section>

    <section class="sources-block" id="cbeta-license">
      <h2>CBETA license &amp; credit</h2>
      ${renderProse(content.cbeta_license)}
    </section>`;

  return page({
    title: "Sources · Blyth vs. Zen",
    description: "Bibliography and credits: Blyth's Mumonkan edition, the canonical CBETA text T48n2005, and the evidence-first Zen dictionary.",
    activeNav: "Sources",
    bodyClass: "page-sources",
    main,
  });
}
