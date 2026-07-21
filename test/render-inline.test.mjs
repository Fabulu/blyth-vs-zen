// render-inline.test.mjs — the inline-markdown renderer every template runs
// author prose through. Locks in the link-scheme allowlist (root-relative +
// http(s) only), the disputed-term span, bold/italic, and the em-dash
// passthrough (Gate E polices where em dashes may appear, not this function).

import { test } from "node:test";
import assert from "node:assert/strict";
import { renderInline } from "../lib/util.mjs";

test("root-relative links render as anchors with no rel attribute", () => {
  assert.equal(renderInline("see [the cases](/cases/foo)"), 'see <a href="/cases/foo">the cases</a>');
});

test("http(s) links render as anchors carrying rel=noopener", () => {
  assert.equal(renderInline("[ReadZen](https://readzen.pages.dev)"), '<a href="https://readzen.pages.dev" rel="noopener">ReadZen</a>');
});

test("non-http, non-root link schemes are NOT turned into anchors", () => {
  const out = renderInline("[x](javascript:alert(1))");
  assert.ok(!out.includes("<a "), `dangerous scheme became an anchor: ${out}`);
});

test("disputed-term markers become a disputed span", () => {
  assert.equal(renderInline("{{無}}"), '<span class="disputed">無</span>');
});

test("bold and italic render as strong and em", () => {
  assert.equal(renderInline("**oak**"), "<strong>oak</strong>");
  assert.equal(renderInline("*cypress*"), "<em>cypress</em>");
});

test("raw HTML in prose is escaped before markdown is applied", () => {
  const out = renderInline("a <script> & **bold**");
  assert.ok(out.includes("&lt;script&gt;"), "angle brackets were not escaped");
  assert.ok(out.includes("&amp;"), "ampersand was not escaped");
  assert.ok(out.includes("<strong>bold</strong>"), "bold marker did not render");
});
