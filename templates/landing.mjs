// landing.mjs: the landing page. The one signature motion is the flagship Mu
// resolve: Blyth's untranslated "Mu" resolving to the attested reading, "no,"
// while 無 stands unmoving.
import { escapeHtml, renderInline, citePage } from "../lib/util.mjs";
import { page } from "./base.mjs";
import { caseCard } from "./components.mjs";

function hero(flagship) {
  const b = flagship.blyth || {};
  const cite = [b.work, b.edition, b.year, citePage(b.page)].filter(Boolean).join(", ");
  return `<section class="hero" aria-label="The flagship case">
    <div class="hero-resolve" data-resolve>
      <p class="hero-line">
        <span class="hero-en">Joshu answered
          <span class="resolve-word">
            <span class="resolve-from disputed">“Mu”</span><span class="resolve-to">“no”</span>
          </span>
        </span>
      </p>
      <p class="hero-cn" lang="zh-Hant"><span class="hero-char">無</span><span class="hero-char-gloss">the word “no”</span></p>
      <button class="hero-replay" type="button" hidden>Replay</button>
    </div>
    <div class="hero-caption">
      <p class="hero-say">The dictionary attests an English reading: <strong>the word “no”</strong>. Blyth prints the bare Japanese sound <span class="disputed">“Mu”</span>, discards the parenthetical “(No)”, and then construes it as the very nothingness he himself translated the koan as forbidding.</p>
      <p class="hero-cite">R. H. Blyth, ${renderInline(cite)}</p>
      <p class="hero-cta"><a class="btn" href="/cases/${escapeHtml(flagship.slug)}/">Read the flagship case →</a></p>
    </div>
  </section>`;
}

export function renderLanding({ flagship, flagships, denom, totals, lead, families }) {
  const cards = flagships.map((c) => caseCard(c, families)).join("\n");

  const main = `    <section class="landing-head">
      <h1 class="landing-title"><span>Blyth</span> <span class="vs">vs.</span> <span>Zen</span></h1>
      <p class="framing">R. H. Blyth's English of the <em>Mumonkan</em> and his wider Zen oeuvre, set line by line against the canonical Chinese and the dictionary's attested band, with every claim checkable.</p>
    </section>

    ${hero(flagship)}

    <section class="scoreboard-strip" aria-label="Scoreboard">
      <div class="strip-inner">
        <p class="strip-figure"><span class="strip-num">${totals.totalCases}</span><span class="strip-label">passages across Blyth's ${totals.books} Zen books, weighed under the protocol</span></p>
        <p class="strip-figure"><span class="strip-num">${totals.divergentCases}</span><span class="strip-label">carrying a grounded divergence (${totals.terms} terms)</span></p>
        <p class="strip-figure"><span class="strip-num">${totals.faithfulCases}</span><span class="strip-label">faithful, several word for word against the dictionary</span></p>
      </div>
    </section>

    <section class="landing-cases">
      <h2>The flagship cases</h2>
      <div class="card-grid">
        ${cards}
      </div>
      <p class="see-all"><a href="/cases/">See all cases and the computed scoreboard →</a></p>
    </section>

    <section class="what-this-is">
      <h2>What this site is</h2>
      <p>This is a comparison against the attested record, not an indictment. Blyth's <em>Mumonkan</em> is a serious, learned, frequently beautiful book by a man who read the Chinese, weighed alternatives on the page, and rendered most of the collection faithfully. Where a coarse koan invites a euphemism, Blyth prints 乾屎橛 as “shit-wiping stick” at full strength.</p>
      <p>For each disputed rendering the page shows a fixed order: Blyth's exact English, the canonical Chinese it renders, the dictionary's attested band, and then Blyth's own faithful rendering of the same word elsewhere. The evidence sits above the interpretation; the divergences matter precisely because the translator was good enough to know better, and in the strongest cases demonstrably did.</p>
      <p>The authority is an evidence-first Zen dictionary built from named-master citations in the CBETA corpus. Every band on this site is that dictionary's verbatim output; every Chinese line is line-anchored, so you can open it in ReadZen and read it yourself.</p>
    </section>

    <section class="fairness-band">
      <p>${lead} The faithful renderings are the other half of the tally and ship with the same prominence as the divergences. Read <a href="/fairness/">what Blyth got right</a> beside what he did not. That pairing is the honest way to read the whole site.</p>
    </section>

    <section class="landing-findings">
      <p class="see-all"><a href="/findings/">Read the synthesis: the non-translation thesis, on one page →</a></p>
    </section>`;

  return page({
    title: "Blyth vs. Zen: the Mumonkan, checked",
    description: "R. H. Blyth's English renderings of the Mumonkan, compared line by line against the canonical Chinese and an evidence-first Zen dictionary.",
    activeNav: null,
    bodyClass: "page-landing",
    main,
  });
}
