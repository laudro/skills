// The exports of src/lib/lang.ts in the `laudro init` template (laudro/site-base) that the skill
// examples may use. Keep the names, paths and signatures the same as the template.
import type { SiteLang } from "@laudrohq/site-kit";

export type LangParams = { params: Promise<{ lang: string }> };
export declare function weekLabel(week: string, days: { date: string }[], lang: SiteLang): string;
