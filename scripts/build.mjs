// Zero-dependency build: turn src/index.js (ESM) into dist/ubini-embed.js,
// a standalone IIFE script exposing the `UbiniEmbed` global and auto-init
// from data attributes. Served by CDNs via the package "unpkg"/"jsdelivr"
// fields after npm publication.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = await readFile(join(root, "src/index.js"), "utf8");

// The source keeps a single export block at the end; strip it for the IIFE.
const stripped = source.replace(/\nexport \{[\s\S]*?\};\s*$/, "\n");
if (stripped === source) {
  throw new Error("Export block not found in src/index.js — build aborted.");
}

const banner = `/*! ubini-embed v0.1.0 — MIT — https://ubini.click */\n`;
const bundle = `${banner}(function (global) {
"use strict";
${stripped}
global.UbiniEmbed = {
  createUbiniButton,
  createUbiniLeaderboard,
  initUbiniEmbed,
  ubiniUrl,
  escapeHtml,
  normalizeLang,
  validateSlug,
  validateColor,
  UbiniEmbedError,
  DEFAULT_BASE_URL,
  DEFAULT_COLOR,
  LABELS,
};
if (typeof document !== "undefined") {
  var boot = function () { initUbiniEmbed(); };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
}
})(typeof window !== "undefined" ? window : globalThis);
`;

await mkdir(join(root, "dist"), { recursive: true });
await writeFile(join(root, "dist/ubini-embed.js"), bundle);
console.log(`dist/ubini-embed.js written (${bundle.length} bytes)`);
