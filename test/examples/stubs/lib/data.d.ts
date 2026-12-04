// The exports of src/lib/data.ts in the `laudro init` template (laudro/site-base) that the skill
// examples use. Keep the names, paths and signatures the same as the template.
import type { LaudroClient, LunchWeekResponse } from "@laudrohq/sdk/next";
import type { SiteLang } from "@laudrohq/site-kit";

export declare const getSite: (lang?: SiteLang) => ReturnType<LaudroClient["site"]>;
export declare const getToday: () => Promise<string>;
export declare const getLunchWeek: (lang: SiteLang, week: string) => Promise<LunchWeekResponse>;
