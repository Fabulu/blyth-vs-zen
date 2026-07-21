// components.mjs: reusable render fragments shared across page templates.
import { escapeHtml, renderInline, renderProse, cbetaUrl, citePage } from "../lib/util.mjs";

/** Short, human book labels for the source works, by coverage id. */
export const WORK_LABEL = {
  mumonkan: "Mumonkan",
  zzc1: "History of Zen I",
  zzc2: "History of Zen II",
  zzc3: "History of Zen III",
  zzc5: "Zen Essays V",
  "zen-in-english-literature": "Zen in English Lit (1942)",
  games: "Games Zen Masters Play",
  poetry: "Poetry and Zen",
};

/** severity → sort rank (major before mild). */
export function severityRank(s) {
  return s === "major" ? 0 : s === "mild" ? 1 : 2;
}

/** Build a { key: family } lookup from the families array. */
export function familyMap(families) {
  const m = new Map();
  (families || []).forEach((f) => m.set(f.key, f));
  return m;
}

/** A small metadata chip. */
export function chip(label, cls = "") {
  const c = `chip ${cls}`.trim();
  return `<span class="${c}">${escapeHtml(label)}</span>`;
}

/** Severity chip: major (cinnabar) or mild (muted). */
export function severityChip(sev) {
  const s = sev === "mild" ? "mild" : "major";
  const label = s === "mild" ? "mild" : "major";
  return `<span class="chip sev sev-${s}">${label}</span>`;
}

/** Family chip, linking to the family's section on the families page. */
export function familyChip(key, families) {
  const f = familyMap(families).get(key);
  if (!f) return "";
  return `<a class="chip chip-family family-${escapeHtml(key)}" href="/families/#family-${escapeHtml(key)}">Family ${escapeHtml(key)}: ${escapeHtml(f.name)}</a>`;
}

/** The two-term micro-confrontation: Blyth's word ↔ the Chinese character. */
export function microConfrontation(c) {
  const dt = c.disputed_term || {};
  return `<span class="micro">
      <span class="micro-cn" lang="zh-Hant">${escapeHtml(dt.chinese || "")}</span>
      <span class="micro-arrow" aria-hidden="true">→</span>
      <span class="micro-en disputed">${escapeHtml(dt.blyth || "")}</span>
    </span>`;
}

/** A compact case card for the index + landing rows. */
export function caseCard(c, families) {
  return `<a class="case-card" href="/cases/${escapeHtml(c.slug)}/">
      <span class="card-verdict">${renderInline(c.verdict_short || c.verdict)}</span>
      <span class="card-micro">${microConfrontation(c)}</span>
      <span class="card-meta">
        <span class="card-work">${escapeHtml(WORK_LABEL[c.work] || c.work || "")}</span>
        ${severityChip(c.severity)}
        <span class="card-family">Family ${escapeHtml(c.family || "")}</span>
      </span>
    </a>`;
}

/** Character-by-character literal gloss tiles. */
export function glossTiles(gloss) {
  if (!gloss || !gloss.length) return "";
  const tiles = gloss.map((g) => `<span class="gloss-tile">
        <span class="gloss-char" lang="zh-Hant">${escapeHtml(g.char)}</span>
        <span class="gloss-en">${escapeHtml(g.gloss)}</span>
      </span>`).join("");
  return `<div class="gloss" aria-label="Character-by-character gloss">${tiles}</div>`;
}

/**
 * The signature Confrontation Block: Blyth (left) vs. the canonical source
 * (right), 1px cinnabar seam. Blyth's disputed word in cinnabar; the Chinese
 * source span with the disputed term highlighted.
 */
export function confrontationBlock(c, { accent = "cinnabar" } = {}) {
  const b = c.blyth || {};
  const src = c.source || {};
  const cite = [b.work, b.edition, b.year, citePage(b.page)].filter(Boolean).join(", ");
  const hlKey = src.key || (c.disputed_term || {}).chinese;
  return `<section class="confront confront-${accent}" aria-label="Confrontation">
    <div class="confront-side confront-blyth">
      <p class="confront-label">R. H. Blyth</p>
      <blockquote class="blyth-quote">${renderInline(b.quote)}</blockquote>
      <p class="confront-cite">${renderInline(cite)}</p>
    </div>
    <div class="confront-seam" aria-hidden="true"></div>
    <div class="confront-side confront-source">
      <p class="confront-label">The canonical source</p>
      <blockquote class="source-quote" lang="zh-Hant">${highlight(src.chinese, hlKey)}</blockquote>
      ${src.english ? `<p class="source-en">${renderInline(src.english)}</p>` : ""}
      <p class="confront-cite">${escapeHtml(src.locus || "")}${src.locus ? " · " : ""}<a class="anchor-chip" href="${cbetaUrl(src.cbeta_anchor)}" rel="noopener">ReadZen · ${escapeHtml(src.cbeta_anchor)}</a></p>
      ${glossTiles(c.gloss)}
    </div>
  </section>`;
}

/** Escape text and wrap the first occurrence of `key` in a cinnabar span. */
function highlight(text, key) {
  const s = String(text ?? "");
  if (!key) return escapeHtml(s);
  const i = s.indexOf(key);
  if (i === -1) return escapeHtml(s);
  return escapeHtml(s.slice(0, i)) + `<span class="disputed">` + escapeHtml(key) + "</span>" + escapeHtml(s.slice(i + key.length));
}

/** The dictionary's attested band, verbatim, plus Explanation/KWIC where the charge rests on them. */
export function bandBlock(c) {
  const bandItems = (c.band || []).map((s) => `<li class="band-item">${escapeHtml(s)}</li>`).join("");
  const band = bandItems
    ? `<div class="band"><p class="band-label">Attested band <span class="band-src">verbatim from the dictionary entry ${escapeHtml(c.dict_entry || "")}</span></p><ul class="band-list">${bandItems}</ul></div>`
    : "";
  const expl = c.explanation
    ? `<div class="dict-explanation"><p class="dict-sub">Entry Explanation (verbatim)</p><blockquote>${renderInline(c.explanation)}</blockquote></div>`
    : "";
  const kwic = c.kwic && c.kwic.cn
    ? `<div class="dict-kwic"><p class="dict-sub">${escapeHtml(c.kwic.note || "Occurrence (KWIC)")}</p><blockquote class="kwic-cn" lang="zh-Hant">${escapeHtml(c.kwic.cn)}</blockquote></div>`
    : "";
  return `${band}${expl}${kwic}`;
}

/**
 * The knew-better row: the signature Blyth-specific element. Either Blyth's own
 * faithful rendering of the very same term or injunction (with page), or, where
 * no such rendering exists, a corroboration (the sibling entry, or the uniform
 * band). This replaces Suzuki's translator-consensus row.
 */
export function knewBetterRow(c) {
  if (c.knew_better && c.knew_better.quote) {
    const k = c.knew_better;
    return `<section class="knew-better" aria-label="Blyth knew better">
      <p class="kb-flag">Blyth knew better</p>
      <blockquote class="kb-quote">${renderInline(k.quote)}</blockquote>
      <p class="kb-cite">${escapeHtml(c.blyth && c.blyth.work || "")}${k.page ? `, ${escapeHtml(citePage(k.page))}` : ""}</p>
      ${k.note ? `<div class="kb-note">${renderProse(k.note)}</div>` : ""}
    </section>`;
  }
  if (c.corroboration && c.corroboration.note) {
    const co = c.corroboration;
    return `<section class="knew-better knew-better-corr" aria-label="Corroboration">
      <p class="kb-flag">${escapeHtml(co.label || "Corroboration")}</p>
      <div class="kb-note">${renderProse(co.note)}</div>
    </section>`;
  }
  return "";
}
