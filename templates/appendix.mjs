// appendix.mjs — the mild findings (正法眼藏, 本來人, 即心是佛, 離微, 觸背). Real,
// band-grounded, and marked mild, never inflated. One compact block each.
import { escapeHtml, renderInline, renderProse, citePage, cbetaUrl } from "../lib/util.mjs";
import { page } from "./base.mjs";
import { familyChip } from "./components.mjs";

function driftEntry(e, families) {
  const b = e.blyth || {};
  const cite = [b.work, b.edition, b.year, citePage(b.page)].filter(Boolean).join(", ");
  const band = (e.band || []).map((s) => `“${escapeHtml(s)}”`).join(" · ");
  const term = e.disputed_term || {};
  return `<article class="drift" id="${escapeHtml(e.slug)}">
    <h2 class="drift-title"><span class="drift-cn" lang="zh-Hant">${escapeHtml(term.chinese || "")}</span> <span class="drift-arrow" aria-hidden="true">→</span> <span class="drift-reading">“${escapeHtml(term.blyth || "")}”</span></h2>
    <p class="drift-meta"><span class="chip sev sev-mild">mild</span> ${familyChip(e.family, families)} <span class="chip">Case ${escapeHtml(String(e.case_no || ""))}</span></p>
    ${band ? `<p class="drift-attested"><span class="drift-attested-label">Attested band:</span> ${band}</p>` : ""}
    <div class="drift-body">${renderProse(e.body)}</div>
    ${e.knew_better && (e.knew_better.quote || e.knew_better.note) ? `<div class="drift-kb"><span class="drift-kb-label">Knew better:</span> ${e.knew_better.quote ? `<q class="drift-kb-quote">${renderInline(e.knew_better.quote)}</q>${e.knew_better.page ? ` <span class="drift-kb-page">(${escapeHtml(citePage(e.knew_better.page))})</span>` : ""}${e.knew_better.note ? " " : ""}` : ""}${e.knew_better.note ? renderInline(e.knew_better.note) : ""}</div>` : ""}
    <p class="drift-cite">${renderInline(cite)}${e.source && e.source.cbeta_anchor ? ` · <a class="anchor-chip" href="${cbetaUrl(e.source.cbeta_anchor)}" rel="noopener">ReadZen · ${escapeHtml(e.source.cbeta_anchor)}</a>` : ""}</p>
  </article>`;
}

export function renderAppendix({ entries, families, denom }) {
  const blocks = entries.map((e) => driftEntry(e, families)).join("\n");
  const famNames = new Map((families || []).map((f) => [f.key, f.name]));
  const byFam = new Map();
  entries.forEach((e) => byFam.set(e.family, (byFam.get(e.family) || 0) + 1));
  const famPhrase = [...byFam.keys()].sort().map((k) => `Family ${k} (${escapeHtml(famNames.get(k) || "")})`).join(", ");
  const main = `    <section class="appendix-head">
      <h1>Appendix: the mild findings</h1>
      <p class="appendix-lede">These ${entries.length} findings are marked mild across the audited oeuvre: real, band-grounded, and not inflated. They span ${famPhrase}. Each states the attested band verbatim, names its work and canonical source, and says why it stays mild. Several sit inside cases whose flagship term is a major divergence, and two, from Poetry and Zen, carry their printed page as unverified rather than a faked pin.</p>
    </section>
    <section class="appendix-list">
      ${blocks || `<p class="stub-note">No mild findings recorded.</p>`}
    </section>`;

  return page({
    title: "Appendix · Blyth vs. Zen",
    description: "The mild findings: dropped load-bearing graphs, a mild valence reversal, and a mild reification, band-grounded and kept apart from the flagship cases.",
    activeNav: "Appendix",
    bodyClass: "page-appendix",
    main,
  });
}
