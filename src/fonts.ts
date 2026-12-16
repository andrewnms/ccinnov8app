// Which font set the site wears. Flip to "study" to go back to the reference's Suisse Intl + Obviously
// (local only: those files are licensed to Mammoth Murals and live in the git-ignored public/ref).
// Any page can also be previewed with the other set by adding ?fonts=study or ?fonts=free to the URL.
export type FontSet = "free" | "study";
export const FONT_SET: FontSet = "study";

export const fontPreloads: Record<FontSet, string[]> = {
  free: ["/fonts/anybody.woff2", "/fonts/inter-tight.woff2"],
  study: ["/ref/6892c3-obviously-condensedblack.woff2", "/ref/6882e6-suisseintl-medium-webm.woff2"],
};
