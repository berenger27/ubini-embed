import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ubiniUrl,
  escapeHtml,
  normalizeLang,
  validateSlug,
  validateColor,
  LABELS,
  DEFAULT_BASE_URL,
  DEFAULT_COLOR,
} from "../src/index.js";

test("ubiniUrl builds vote and ticket URLs on the default base", () => {
  assert.equal(
    ubiniUrl({ type: "vote", slug: "miss-ete-2027" }),
    "https://ubini.click/concours/miss-ete-2027",
  );
  assert.equal(
    ubiniUrl({ type: "ticket", slug: "nuit-aziza" }),
    "https://ubini.click/event/nuit-aziza",
  );
});

test("ubiniUrl honors a custom baseUrl and trims trailing slashes", () => {
  assert.equal(
    ubiniUrl({ type: "vote", slug: "abc", baseUrl: "https://example.com/" }),
    "https://example.com/concours/abc",
  );
});

test("ubiniUrl rejects unknown types and bad base URLs", () => {
  assert.throws(() => ubiniUrl({ type: "donate", slug: "abc" }), /Invalid type/);
  assert.throws(
    () => ubiniUrl({ type: "vote", slug: "abc", baseUrl: "ubini.click" }),
    /Invalid baseUrl/,
  );
});

test("validateSlug accepts real slugs, rejects junk", () => {
  assert.equal(validateSlug("miss-ete_2027"), "miss-ete_2027");
  assert.equal(validateSlug("  nuit-aziza  "), "nuit-aziza");
  assert.throws(() => validateSlug(""), /required/);
  assert.throws(() => validateSlug("a/b"), /Invalid slug/);
  assert.throws(() => validateSlug("a b"), /Invalid slug/);
  assert.throws(() => validateSlug("<script>"), /Invalid slug/);
});

test("validateColor accepts hex/rgb, defaults to UBINI wine red", () => {
  assert.equal(validateColor(), DEFAULT_COLOR);
  assert.equal(validateColor("#7a1220"), "#7a1220");
  assert.equal(validateColor("#abc"), "#abc");
  assert.equal(validateColor("rgb(122, 18, 32)"), "rgb(122, 18, 32)");
  assert.throws(() => validateColor("red; background:url(x)"), /Invalid color/);
  assert.throws(() => validateColor("javascript:alert(1)"), /Invalid color/);
});

test("normalizeLang defaults to fr, accepts fr/en, rejects others", () => {
  assert.equal(normalizeLang(), "fr");
  assert.equal(normalizeLang("en"), "en");
  assert.equal(normalizeLang("EN-us"), "en");
  assert.throws(() => normalizeLang("es"), /Unsupported lang/);
});

test("labels exist in French and English", () => {
  assert.equal(LABELS.fr.vote, "Voter sur UBINI");
  assert.equal(LABELS.fr.ticket, "Acheter un billet");
  assert.equal(LABELS.en.vote, "Vote on UBINI");
  assert.equal(LABELS.en.ticket, "Buy a ticket");
  assert.match(LABELS.fr.poweredBy, /UBINI/);
  assert.match(LABELS.en.poweredBy, /UBINI/);
});

test("escapeHtml neutralizes markup in ranking names", () => {
  assert.equal(
    escapeHtml('<img src=x onerror="alert(1)">'),
    "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;",
  );
  assert.equal(escapeHtml("Awa & Co"), "Awa &amp; Co");
});

test("defaults point at ubini.click", () => {
  assert.equal(DEFAULT_BASE_URL, "https://ubini.click");
  assert.equal(DEFAULT_COLOR, "#7a1220");
});
