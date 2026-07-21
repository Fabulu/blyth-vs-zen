// build-canonical.mjs — derive a verbatim plain-text corpus from the canonical
// Chinese of the Mumonkan (CBETA T48n2005), so the build's corpus-fidelity gate
// (F2) can check every hand-authored Chinese run against the real source, not
// just against the dossier prose.
//
// The site's thesis is textual fidelity. Chinese is therefore never invented:
// any ideograph run that appears in a content file must occur verbatim EITHER in
// the dossier (CONSOLIDATED_FINDINGS.md) OR here, in the canonical text stripped
// of its TEI markup. This tool produces content/generated/canonical.txt from the
// CBETA XML by removing every tag and all whitespace, leaving the characters in
// their source order. If the source is missing the build still runs (the dossier
// alone then governs F2); if it is present, it only ADDS permitted strings.
//
//   node tools/build-canonical.mjs
//
// Zero dependencies; offline; reads one local file, writes one local file.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const SITE = join(HERE, "..");
const OUT = join(SITE, "content", "generated", "canonical.txt");

// Candidate locations for the canonical Mumonkan TEI (T48n2005). The first that
// exists wins; order is: an env override, the CbetaZenTexts checkout, the
// ReadZen xml-p5 build.
const CANDIDATES = [
  process.env.MUMONKAN_XML,
  "C:/programmieren/CbetaZenTexts/xml-p5/T/T48/T48n2005.xml",
  "C:/programmieren/CBETA-Translator/xml-p5/T/T48/T48n2005.xml",
  join(SITE, "..", "sources", "T48n2005.xml"),
].filter(Boolean);

function stripTei(xml) {
  // Drop the TEI header wholesale (it carries editorial Chinese we do not want
  // to bless), then remove every tag and all whitespace. What remains is the
  // running text plus Chinese punctuation, in source order.
  const bodyStart = xml.indexOf("<body");
  const body = bodyStart === -1 ? xml : xml.slice(bodyStart);
  return body
    .replace(/<[^>]*>/g, "")          // remove all tags
    .replace(/&[a-zA-Z0-9#]+;/g, "")  // drop entity refs (gaiji placeholders)
    .replace(/\s+/g, "");             // collapse ALL whitespace
}

const src = CANDIDATES.find((p) => existsSync(p));
if (!src) {
  // Not fatal: write an empty file so the build has something deterministic to
  // read, and let the dossier alone govern F2.
  writeFileSync(OUT, "", "utf8");
  console.log("· canonical source not found; wrote empty canonical.txt (dossier governs F2).");
  process.exit(0);
}

const text = stripTei(readFileSync(src, "utf8"));
writeFileSync(OUT, text, "utf8");
console.log(`✓ canonical.txt written from ${src} (${text.length} chars) → ${OUT}`);
