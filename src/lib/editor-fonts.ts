import { z } from "zod";

// Bibliothèque de polices de MIKKO EDITOR (/admin/editeur) : règles pures,
// sans accès base ni réseau, pour rester testables (tests/editor-fonts.test.ts).

/** Plafond par fichier : large pour une police variable, sûr pour les 512 Mo du conteneur. */
export const MAX_FONT_SIZE = 15 * 1024 * 1024;

const weight = z.string().regex(/^\d{1,4}( \d{1,4})?$/);
const googleWeights = z.string().regex(/^(\d{3}(;\d{3}){0,8})?$/);
const family = z.string().trim().min(1).max(120).refine((value) => !/["\\<>{};]/.test(value));

export const fontMetaSchema = z.discriminatedUnion("google", [
  z.object({
    google: z.literal(false),
    family,
    weight,
    style: z.enum(["normal", "italic"]),
    ps: z.string().max(160).default(""),
  }),
  z.object({
    google: z.literal(true),
    family: family.refine(isGoogleFamily),
    weight: googleWeights,
    style: z.literal("normal"),
    ps: z.string().max(160).default(""),
  }),
]);

export type FontFileType = { extension: "ttf" | "otf" | "woff" | "woff2"; mimeType: string };

/** Type réel d'un fichier de police d'après ses premiers octets, sinon `null`. */
export function detectFontType(data: Uint8Array): FontFileType | null {
  if (data.length < 12) return null;
  const signature = String.fromCharCode(data[0], data[1], data[2], data[3]);
  if (signature === "\x00\x01\x00\x00" || signature === "true") return { extension: "ttf", mimeType: "font/ttf" };
  if (signature === "OTTO") return { extension: "otf", mimeType: "font/otf" };
  if (signature === "wOFF") return { extension: "woff", mimeType: "font/woff" };
  if (signature === "wOF2") return { extension: "woff2", mimeType: "font/woff2" };
  return null;
}

/* ── Google Fonts, relayées par le site ──
   La politique de sécurité n'autorise que les polices du site lui-même
   (`font-src 'self'`, voir next.config.ts) : le serveur va chercher la feuille
   de style chez Google et réécrit les adresses des fichiers. */

export function isGoogleFamily(value: string) {
  return /^[A-Za-z0-9][A-Za-z0-9 ]{0,59}$/.test(value);
}

export function googleCssUrl(familyName: string, weights: string) {
  if (!isGoogleFamily(familyName) || !googleWeights.safeParse(weights).success) return null;
  return `https://fonts.googleapis.com/css2?family=${familyName.trim().replace(/ +/g, "+")}${weights ? `:wght@${weights}` : ""}&display=swap`;
}

const GOOGLE_FILE = /^\/s\/[a-z0-9]+\/v\d+\/[\w-]+\.woff2$/;

/** Adresse d'un fichier de police Google, ou `null` si le chemin n'en est pas un. */
export function googleFileUrl(path: string) {
  return GOOGLE_FILE.test(path) ? `https://fonts.gstatic.com${path}` : null;
}

export function rewriteGoogleCss(css: string, endpoint: string) {
  return css.replace(/url\(https:\/\/fonts\.gstatic\.com(\/s\/[^)]+)\)/g, (_match, path: string) => `url(${endpoint}?fichier=${encodeURIComponent(path)})`);
}
