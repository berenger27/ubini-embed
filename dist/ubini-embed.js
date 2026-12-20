/*! ubini-embed v0.1.0 — MIT — https://ubini.click */
(function (global) {
"use strict";
// ubini-embed — embed UBINI vote / ticket buttons on any website.
// Zero dependencies. Works as an ES module or as a standalone script
// (dist/ubini-embed.js, global `UbiniEmbed`, auto-init from data attributes).
//
// UBINI is a contest-voting and ticketing platform for Africa:
// https://ubini.click — voting and payment always happen on UBINI itself,
// this widget only renders the button that takes visitors there.

const DEFAULT_BASE_URL = "https://ubini.click";
const DEFAULT_COLOR = "#7a1220"; // UBINI wine red

const LABELS = {
  fr: {
    vote: "Voter sur UBINI",
    ticket: "Acheter un billet",
    poweredBy: "Propulsé par UBINI",
    leaderboard: "Classement",
    votes: "votes",
    loading: "Chargement du classement…",
    empty: "Aucun classement pour le moment.",
    error: "Classement indisponible pour le moment.",
  },
  en: {
    vote: "Vote on UBINI",
    ticket: "Buy a ticket",
    poweredBy: "Powered by UBINI",
    leaderboard: "Leaderboard",
    votes: "votes",
    loading: "Loading leaderboard…",
    empty: "No rankings yet.",
    error: "Leaderboard unavailable right now.",
  },
};

class UbiniEmbedError extends Error {
  constructor(message, { code } = {}) {
    super(message);
    this.name = "UbiniEmbedError";
    this.code = code || "UBINI_EMBED_ERROR";
  }
}

function normalizeLang(lang) {
  if (lang === undefined || lang === null || lang === "") return "fr";
  const value = String(lang).toLowerCase().slice(0, 2);
  if (value !== "fr" && value !== "en") {
    throw new UbiniEmbedError(
      `Unsupported lang "${lang}". Use "fr" or "en".`,
      { code: "INVALID_LANG" },
    );
  }
  return value;
}

function validateSlug(slug) {
  if (typeof slug !== "string" || slug.trim() === "") {
    throw new UbiniEmbedError("A contest/event slug is required.", {
      code: "INVALID_SLUG",
    });
  }
  const value = slug.trim();
  // Slugs are URL path segments: letters, digits, dashes, underscores.
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(value)) {
    throw new UbiniEmbedError(
      `Invalid slug "${slug}". Use letters, digits, dashes and underscores only.`,
      { code: "INVALID_SLUG" },
    );
  }
  return value;
}

function validateColor(color) {
  if (color === undefined || color === null || color === "") {
    return DEFAULT_COLOR;
  }
  const value = String(color).trim();
  const isHex = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value);
  const isRgb = /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/.test(value);
  if (!isHex && !isRgb) {
    throw new UbiniEmbedError(
      `Invalid color "${color}". Use a hex color like "#7a1220" or rgb()/rgba().`,
      { code: "INVALID_COLOR" },
    );
  }
  return value;
}

function normalizeBaseUrl(baseUrl) {
  if (baseUrl === undefined || baseUrl === null || baseUrl === "") {
    return DEFAULT_BASE_URL;
  }
  const value = String(baseUrl).trim().replace(/\/+$/, "");
  if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(value)) {
    throw new UbiniEmbedError(
      `Invalid baseUrl "${baseUrl}". Use a full URL like "https://ubini.click".`,
      { code: "INVALID_BASE_URL" },
    );
  }
  return value;
}

/**
 * Build the UBINI URL a button points to.
 * type "vote"   -> {base}/concours/<slug>
 * type "ticket" -> {base}/event/<slug>
 * Pure helper, safe to call anywhere (Node included).
 */
function ubiniUrl({ type, slug, baseUrl } = {}) {
  if (type !== "vote" && type !== "ticket") {
    throw new UbiniEmbedError(
      `Invalid type "${type}". Use "vote" or "ticket".`,
      { code: "INVALID_TYPE" },
    );
  }
  const base = normalizeBaseUrl(baseUrl);
  const cleanSlug = validateSlug(slug);
  const path = type === "vote" ? "concours" : "event";
  return `${base}/${path}/${encodeURIComponent(cleanSlug)}`;
}

function labelFor(type, lang, label) {
  if (label !== undefined && label !== null && String(label).trim() !== "") {
    return String(label).trim();
  }
  return LABELS[normalizeLang(lang)][type];
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// --- DOM rendering (browser only) -------------------------------------------

const STYLE_ID = "ubini-embed-styles";
const CSS = `
.ubini-embed{display:inline-flex;flex-direction:column;align-items:flex-start;gap:4px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.3}
.ubini-embed-btn{display:inline-flex;align-items:center;gap:8px;max-width:100%;padding:12px 20px;border:0;border-radius:999px;background:var(--ubini-embed-color,#7a1220);color:#fff;font-size:16px;font-weight:700;text-decoration:none;cursor:pointer;box-sizing:border-box}
.ubini-embed-btn:hover{filter:brightness(1.08)}
.ubini-embed-btn:focus-visible{outline:3px solid var(--ubini-embed-color,#7a1220);outline-offset:2px}
.ubini-embed-dot{width:9px;height:9px;border-radius:50%;background:#fff;flex:none}
.ubini-embed-powered{font-size:11px;color:#6b7280;text-decoration:none}
.ubini-embed-powered:hover{text-decoration:underline}
.ubini-embed-board{width:100%;max-width:420px;border:1px solid #e5e7eb;border-radius:14px;padding:14px 16px;background:#fff;color:#111827;box-sizing:border-box}
.ubini-embed-board h3{margin:0 0 10px;font-size:16px}
.ubini-embed-board ol{margin:0;padding:0;list-style:none}
.ubini-embed-board li{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid #f3f4f6;font-size:14px}
.ubini-embed-board li:first-child{border-top:0}
.ubini-embed-rank{font-weight:800;color:var(--ubini-embed-color,#7a1220);min-width:28px}
.ubini-embed-name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ubini-embed-votes{color:#6b7280;white-space:nowrap}
.ubini-embed-msg{font-size:14px;color:#6b7280;margin:0}
@media (max-width:480px){.ubini-embed-btn{width:100%;justify-content:center;padding:14px 18px}}
`;

function requireDocument() {
  if (typeof document === "undefined") {
    throw new UbiniEmbedError(
      "ubini-embed rendering needs a browser DOM. ubiniUrl() works anywhere.",
      { code: "NO_DOM" },
    );
  }
  return document;
}

function ensureStyles(doc) {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  (doc.head || doc.documentElement).appendChild(style);
}

function resolveTarget(doc, target) {
  if (!target) return null;
  if (typeof target === "string") {
    const el = doc.querySelector(target);
    if (!el) {
      throw new UbiniEmbedError(`Target selector "${target}" not found.`, {
        code: "TARGET_NOT_FOUND",
      });
    }
    return el;
  }
  return target;
}

/**
 * Create a UBINI vote/ticket button.
 * Returns the wrapper element; appends it to `target` when given
 * (element or CSS selector).
 */
function createUbiniButton(options = {}) {
  const doc = requireDocument();
  const { type, slug, lang, color, label, baseUrl, target } = options;
  const href = ubiniUrl({ type, slug, baseUrl });
  const cleanLang = normalizeLang(lang);
  const text = labelFor(type, cleanLang, label);

  ensureStyles(doc);
  const wrapper = doc.createElement("span");
  wrapper.className = "ubini-embed";
  wrapper.style.setProperty("--ubini-embed-color", validateColor(color));

  const link = doc.createElement("a");
  link.className = "ubini-embed-btn";
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", text);
  const dot = doc.createElement("span");
  dot.className = "ubini-embed-dot";
  dot.setAttribute("aria-hidden", "true");
  link.appendChild(dot);
  link.appendChild(doc.createTextNode(text));

  const powered = doc.createElement("a");
  powered.className = "ubini-embed-powered";
  powered.href = normalizeBaseUrl(baseUrl);
  powered.target = "_blank";
  powered.rel = "noopener noreferrer";
  powered.textContent = LABELS[cleanLang].poweredBy;

  wrapper.appendChild(link);
  wrapper.appendChild(powered);

  const host = resolveTarget(doc, target);
  if (host) host.appendChild(wrapper);
  return wrapper;
}

/**
 * Live leaderboard.
 *
 * Honest limit: UBINI has no public rankings API yet, so this widget does
 * not fetch anything by itself. The integrator supplies `fetchRankings`,
 * an async function returning [{ name, votes }, ...] from their own
 * backend or data source. Names are HTML-escaped before rendering.
 */
function createUbiniLeaderboard(options = {}) {
  const doc = requireDocument();
  const {
    contest,
    fetchRankings,
    lang,
    limit = 10,
    color,
    baseUrl,
    target,
  } = options;
  validateSlug(contest);
  if (typeof fetchRankings !== "function") {
    throw new UbiniEmbedError(
      "createUbiniLeaderboard needs fetchRankings: an async function returning [{ name, votes }]. UBINI has no public rankings API yet.",
      { code: "MISSING_FETCH_RANKINGS" },
    );
  }
  const cleanLang = normalizeLang(lang);
  const texts = LABELS[cleanLang];
  const max = Number.isFinite(limit) && limit > 0 ? Math.floor(limit) : 10;

  ensureStyles(doc);
  const wrapper = doc.createElement("div");
  wrapper.className = "ubini-embed";
  wrapper.style.setProperty("--ubini-embed-color", validateColor(color));

  const board = doc.createElement("div");
  board.className = "ubini-embed-board";
  const title = doc.createElement("h3");
  title.textContent = texts.leaderboard;
  const body = doc.createElement("div");
  board.appendChild(title);
  board.appendChild(body);

  const powered = doc.createElement("a");
  powered.className = "ubini-embed-powered";
  powered.href = ubiniUrl({ type: "vote", slug: contest, baseUrl });
  powered.target = "_blank";
  powered.rel = "noopener noreferrer";
  powered.textContent = texts.poweredBy;

  wrapper.appendChild(board);
  wrapper.appendChild(powered);

  const host = resolveTarget(doc, target);
  if (host) host.appendChild(wrapper);

  let destroyed = false;

  function renderMessage(message) {
    body.innerHTML = "";
    const p = doc.createElement("p");
    p.className = "ubini-embed-msg";
    p.textContent = message;
    body.appendChild(p);
  }

  async function refresh() {
    if (destroyed) return;
    renderMessage(texts.loading);
    try {
      const rows = await fetchRankings();
      if (destroyed) return;
      const list = Array.isArray(rows) ? rows.slice(0, max) : [];
      if (list.length === 0) {
        renderMessage(texts.empty);
        return;
      }
      const items = list
        .map((row, index) => {
          const name = escapeHtml(row && row.name != null ? row.name : "");
          const votes = escapeHtml(row && row.votes != null ? row.votes : "");
          return `<li><span class="ubini-embed-rank">${index + 1}</span><span class="ubini-embed-name">${name}</span><span class="ubini-embed-votes">${votes} ${texts.votes}</span></li>`;
        })
        .join("");
      body.innerHTML = `<ol>${items}</ol>`;
    } catch {
      if (!destroyed) renderMessage(texts.error);
    }
  }

  refresh();

  return {
    element: wrapper,
    refresh,
    destroy() {
      destroyed = true;
      wrapper.remove();
    },
  };
}

function optionsFromElement(el) {
  const contest = el.getAttribute("data-ubini-contest");
  const event = el.getAttribute("data-ubini-event");
  return {
    type: contest ? "vote" : "ticket",
    slug: contest || event,
    lang: el.getAttribute("data-ubini-lang") || undefined,
    color: el.getAttribute("data-ubini-color") || undefined,
    label: el.getAttribute("data-ubini-label") || undefined,
    baseUrl: el.getAttribute("data-ubini-base") || undefined,
    targetSelector: el.getAttribute("data-ubini-target") || undefined,
  };
}

/**
 * Scan `root` (default: document) for [data-ubini-contest] and
 * [data-ubini-event] elements and render a button for each.
 * On a <script> tag the button is inserted right after the script;
 * on any other element it is appended inside it, unless
 * data-ubini-target points to another element.
 * Returns the created wrapper elements. Safe to call twice.
 */
function initUbiniEmbed(root) {
  const doc = requireDocument();
  const scope = root || doc;
  const elements = scope.querySelectorAll(
    "[data-ubini-contest], [data-ubini-event]",
  );
  const created = [];
  elements.forEach((el) => {
    if (el.getAttribute("data-ubini-embed-done") === "1") return;
    const opts = optionsFromElement(el);
    const button = createUbiniButton(opts);
    const host = opts.targetSelector
      ? resolveTarget(doc, opts.targetSelector)
      : null;
    if (host) {
      host.appendChild(button);
    } else if (el.tagName === "SCRIPT") {
      el.parentNode.insertBefore(button, el.nextSibling);
    } else {
      el.appendChild(button);
    }
    el.setAttribute("data-ubini-embed-done", "1");
    created.push(button);
  });
  return created;
}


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
