// findings.mjs — the synthesis page, led by the non-translation thesis and the
// Japanization. Prose only: it synthesizes and links; the case pages carry the
// evidence apparatus.
import { escapeHtml, renderInline, renderProse } from "../lib/util.mjs";
import { page } from "./base.mjs";

function section(s) {
  const id = s.id ? ` id="${escapeHtml(s.id)}"` : "";
  return `<section class="method-section findings-section"${id}>
    <h2>${renderInline(s.heading)}</h2>
    ${renderProse(s.body)}
  </section>`;
}

export function renderFindings(content, { lead } = {}) {
  const sections = (content.sections || []).map(section).join("\n");
  const lede = lead ? `${lead} ${content.lede || ""}`.trim() : (content.lede || "");

  const main = `    <section class="method-head findings-head">
      <h1>${renderInline(content.title || "What we found")}</h1>
      <p class="method-lede">${renderInline(lede)}</p>
    </section>
    ${sections}`;

  return page({
    title: "What we found · Blyth vs. Zen",
    description: "The synthesis: the non-translation thesis, the five families, the knew-better controls, and the Japanization side-view.",
    activeNav: "Findings",
    bodyClass: "page-findings",
    main,
  });
}
