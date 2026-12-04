// The exports of src/lib/site-langs.ts in the `laudro init` template (laudro/site-base) that the
// skill examples use. Keep the names, paths and signatures the same as the template.

/** The `[lang]` segment, or a 404 when the site does not serve it. */
export declare function langOf(params: Promise<{ lang: string }>): Promise<string>;
