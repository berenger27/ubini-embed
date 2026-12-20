export type UbiniLang = "fr" | "en";
export type UbiniButtonType = "vote" | "ticket";

export interface UbiniUrlOptions {
  type: UbiniButtonType;
  slug: string;
  /** Default "https://ubini.click". */
  baseUrl?: string;
}

export interface UbiniButtonOptions extends UbiniUrlOptions {
  /** Default "fr". */
  lang?: UbiniLang;
  /** Hex or rgb()/rgba(). Default "#7a1220" (UBINI wine red). */
  color?: string;
  /** Custom button text. Defaults to the localized UBINI label. */
  label?: string;
  /** Element or CSS selector to append the button to. */
  target?: Element | string;
}

export interface UbiniRanking {
  name: string;
  votes: number | string;
}

export interface UbiniLeaderboardOptions {
  contest: string;
  /**
   * UBINI has no public rankings API yet: supply your own async data
   * source returning [{ name, votes }, ...].
   */
  fetchRankings: () => Promise<UbiniRanking[]>;
  lang?: UbiniLang;
  /** Default 10. */
  limit?: number;
  color?: string;
  baseUrl?: string;
  target?: Element | string;
}

export interface UbiniLeaderboard {
  element: HTMLElement;
  refresh: () => Promise<void>;
  destroy: () => void;
}

export declare class UbiniEmbedError extends Error {
  code: string;
  constructor(message: string, options?: { code?: string });
}

export declare const DEFAULT_BASE_URL: string;
export declare const DEFAULT_COLOR: string;
export declare const LABELS: Record<
  UbiniLang,
  {
    vote: string;
    ticket: string;
    poweredBy: string;
    leaderboard: string;
    votes: string;
    loading: string;
    empty: string;
    error: string;
  }
>;

/** Pure helper: vote -> {base}/concours/<slug>, ticket -> {base}/event/<slug>. */
export declare function ubiniUrl(options: UbiniUrlOptions): string;

export declare function createUbiniButton(
  options: UbiniButtonOptions,
): HTMLElement;

export declare function createUbiniLeaderboard(
  options: UbiniLeaderboardOptions,
): UbiniLeaderboard;

/**
 * Scan root (default document) for [data-ubini-contest] /
 * [data-ubini-event] elements and render buttons. Safe to call twice.
 */
export declare function initUbiniEmbed(
  root?: Document | Element,
): HTMLElement[];

export declare function escapeHtml(value: unknown): string;
export declare function normalizeLang(lang?: string | null): UbiniLang;
export declare function validateSlug(slug: string): string;
export declare function validateColor(color?: string | null): string;
