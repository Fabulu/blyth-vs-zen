// families.mjs — the five families of alteration, DATA-DRIVEN. Each family's
// definition comes from families.json; its member roster is gathered from the
// coverage ledgers at build time, so adding an oeuvre finding updates the roster
// with no template edit.
import { escapeHtml, renderInline, renderProse, citePage } from "../lib/util.mjs";
import { page } from "./base.mjs";
import { severityChip } from "./components.mjs";

const WORK_LABEL = {
  mumonkan: "Mumonkan",
  zzc1: "Vol 1",
  zzc2: "Vol 2",
  zzc3: "Vol 3",
  zzc5: "Vol 5",
  "zen-in-english-literature": "Zen in Eng. Lit. (1942)",
  games: "Games",
  poetry: "Poetry & Zen",
};

function memberRow(m) {
  const link = m.case_slug ? `/cases/${m.case_slug}/` : m.appendix_slug ? `/appendix/#${m.appendix_slug}` : null;
  const term = `<span class="fm-cn" lang="zh-Hant">${escapeHtml(m.term)}</span>`;
  const head = link ? `<a href="${escapeHtml(link)}">${term}</a>` : term;
  const band = (m.band || []).map((b) => `“${escapeHtml(b)}”`).join(" · ");
  const where = WORK_LABEL[m.work] || m.work || "";
  return `<tr>
      <td class="fm-term">${head} <span class="fm-caseno">${escapeHtml(where)}, case ${escapeHtml(String(m.case_no))}</span></td>
      <td class="fm-band">${band}</td>
      <td class="fm-blyth"><span class="disputed">${escapeHtml(m.blyth)}</span> <span class="fm-page">${escapeHtml(citePage(m.page))}</span></td>
      <td class="fm-sev">${severityChip(m.severity)}</td>
    </tr>`;
}

function familySection(f) {
  const rows = (f.members || []).map(memberRow).join("");
  return `<section class="family" id="family-${escapeHtml(f.key)}">
    <h2 class="family-title"><span class="family-key">Family ${escapeHtml(f.key)}</span> ${escapeHtml(f.name)}</h2>
    <p class="family-sub">${escapeHtml(f.subtitle || "")}</p>
    <p class="family-def">${renderInline(f.definition)}</p>
    <div class="table-scroll"><table class="family-table">
      <thead><tr><th scope="col">Term</th><th scope="col">Attested band</th><th scope="col">Blyth</th><th scope="col">Severity</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
  </section>`;
}

export function renderFamilies({ roster, denom }) {
  const sections = roster.map(familySection).join("\n");
  const members = roster.flatMap((f) => f.members || []);
  const totalTerms = members.length;
  const majorN = members.filter((m) => m.severity === "major").length;
  const mildN = members.filter((m) => m.severity === "mild").length;
  const main = `    <section class="families-head">
      <h1>Five families of alteration</h1>
      <p class="families-lede">All ${totalTerms} grounded divergent terms across the audited oeuvre sort into five families, and all of them are construal-layer. Each row states the dictionary's attested band verbatim and Blyth's rendering, with the printed page and the work. Severity is marked honestly: ${majorN} major, ${mildN} mild. The largest family is the non-translation family, Family A, now pervasive across the works: where the dictionary attests an English reading, an untranslated sound is printed. The rosters below are gathered from the coverage ledgers, not hand-kept; when a further audit lands, its findings fold in here on their own.</p>
    </section>
    ${sections}`;

  return page({
    title: "Families · Blyth vs. Zen",
    description: "The five families of alteration in Blyth's Mumonkan: non-translation, reification, valence reversal, wrong referent, and dropped elements.",
    activeNav: "Families",
    bodyClass: "page-families",
    main,
  });
}
