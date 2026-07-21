// japanization.mjs — the recorded SIDE-view (dossier §7), generated directly
// from blyth/exhaustive/japanization.json. This is
// the apparatus layer: Blyth reads a Chinese corpus through Japanese sounds
// (Wumenguan → Mumonkan, Zhaozhou → Joshu, Chan → Zen). It is recorded here,
// complete, and never counted in the audit's totals. Record, do not
// belabor: one sortable table, per-work counts, hanzi/pinyin restoration.
import { escapeHtml } from "../lib/util.mjs";
import { page } from "./base.mjs";

const MUMONKAN = "blyth-zzc4-mumonkan";

function row(m) {
  const mk = (m.works && m.works[MUMONKAN]) || 0;
  return `<tr data-jp="${escapeHtml(m.japanese)}">
      <td class="jz-jp">${escapeHtml(m.japanese)}</td>
      <td class="jz-py">${escapeHtml(m.pinyin)}</td>
      <td class="jz-cn" lang="zh-Hant">${escapeHtml(m.hanzi)}</td>
      <td class="jz-kind">${escapeHtml(m.kind)}</td>
      <td class="jz-num" data-sort="${mk}">${mk.toLocaleString("en-US")}</td>
      <td class="jz-num" data-sort="${m.count || 0}">${(m.count || 0).toLocaleString("en-US")}</td>
    </tr>`;
}

export function renderJapanization({ mappings }) {
  const total = mappings.reduce((n, m) => n + (m.count || 0), 0);
  const mkTotal = mappings.reduce((n, m) => n + ((m.works && m.works[MUMONKAN]) || 0), 0);
  const sorted = [...mappings].sort((a, b) => ((b.works && b.works[MUMONKAN]) || 0) - ((a.works && a.works[MUMONKAN]) || 0) || (b.count || 0) - (a.count || 0));
  const rows = sorted.map(row).join("\n");

  const main = `    <section class="jz-head">
      <h1>Japanization: the recorded side-view</h1>
      <p class="jz-lede">Blyth renders a Chinese corpus through Japanese readings throughout: 無門關 Wumenguan becomes “Mumonkan,” 趙州 Zhaozhou becomes “Joshu,” 慧能 Huineng becomes “Eno,” 禪 Chan becomes “Zen.” This is the apparatus layer: recorded, complete, and not counted in the audit's totals. It is grounded because the dictionary and CBETA are Chinese. Where the Japanese sound is itself the rendering of a dictionary-attested term (Mu, Makaen, shippe, zazen), that finding lives in the cases, Family A; everything else in the file is side-view only.</p>
      <p class="jz-stat"><strong>${mappings.length}</strong> mappings · <strong>${total.toLocaleString("en-US")}</strong> occurrences across Blyth's eight works · <strong>${mkTotal.toLocaleString("en-US")}</strong> within the Mumonkan (Zen and Zen Classics vol. 4). Computed from <code>exhaustive/japanization.json</code>.</p>
    </section>

    <section class="jz-table-wrap">
      <div class="table-scroll"><table class="jz-table" id="jz-table">
        <thead><tr>
          <th scope="col" data-sortable>Japanese</th>
          <th scope="col" data-sortable>Pinyin</th>
          <th scope="col">Hanzi</th>
          <th scope="col" data-sortable>Kind</th>
          <th scope="col" data-sortable data-sort-default>In Mumonkan</th>
          <th scope="col" data-sortable>All works</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
    </section>`;

  return page({
    title: "Japanization · Blyth vs. Zen",
    description: "The recorded apparatus layer: Blyth's Japanese readings of a Chinese corpus, from japanization.json. Recorded, never counted in the audit's totals.",
    activeNav: "Japanization",
    bodyClass: "page-japanization",
    main,
  });
}
