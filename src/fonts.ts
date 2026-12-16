// Which font set the site wears. "study" ships: Suisse Intl + Obviously, self-hosted in public/fonts.
// "free" (Inter Tight + Anybody, both OFL) stays for local preview with ?fonts=free.
export type FontSet = "free" | "study";
export const FONT_SET: FontSet = "study";

export const fontPreloads: Record<FontSet, string[]> = {
  free: ["/fonts/anybody.woff2", "/fonts/inter-tight.woff2"],
  study: ["/fonts/obviously-condensedblack.woff2", "/fonts/suisse-medium.woff2"],
};
