// The names a code example in a skill may use without declaring them. Keep this list short: an
// example should declare or import what it uses, so a reader can copy it.
import type { LaudroClient } from "@laudrohq/sdk/next";
import type { SiteLang } from "@laudrohq/site-kit";

declare global {
  /** The site's server client, as `createClient` returns it. */
  const laudro: LaudroClient;
  /** The language of the page. */
  const lang: SiteLang;
  /** A day, `YYYY-MM-DD`. */
  const date: string;
  /** A language segment from the URL, not checked yet. */
  const param: string;
}

export {};
