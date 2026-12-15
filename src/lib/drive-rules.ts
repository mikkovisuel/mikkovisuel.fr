// Règles pures de la connexion Google Drive (MIKKO EDITOR), testables sans
// réseau ni base (tests/drive-rules.test.ts).

export const FOLDER_MIME = "application/vnd.google-apps.folder";

/** Morceaux d'envoi : multiple de 256 Kio imposé par Google, petit pour les 512 Mo du conteneur. */
export const UPLOAD_CHUNK_SIZE = 8 * 1024 * 1024;
export const MAX_UPLOAD_SIZE = 1024 * 1024 * 1024;

const OPENABLE = /\.(psd|psb|ai|pdf|png|jpe?g|webp|gif|bmp|svg|avif|heic|ttf|otf|woff2?|zip|cube)$/i;
export const UPLOAD_TYPES: Record<string, string> = {
  psd: "image/vnd.adobe.photoshop",
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  zip: "application/zip",
};

export const isDriveId = (value: string) => value === "root" || /^[\w-]{8,128}$/.test(value);

export const isOpenable = (name: string) => OPENABLE.test(name);

/** Valeur insérée dans une requête `q` de Drive : apostrophes et barres échappées. */
export const driveQuote = (value: string) => `'${value.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;

export type DriveView = { folder?: string; search?: string; shared?: boolean; recent?: boolean; foldersOnly?: boolean };

export function driveQuery({ folder, search, shared, recent, foldersOnly }: DriveView) {
  const parts = ["trashed = false"];
  if (search) parts.push(`name contains ${driveQuote(search.slice(0, 100))}`);
  else if (shared) parts.push("sharedWithMe = true");
  else if (!recent) parts.push(`${driveQuote(folder || "root")} in parents`);
  if (foldersOnly) parts.push(`mimeType = '${FOLDER_MIME}'`);
  else if (recent) parts.push(`mimeType != '${FOLDER_MIME}'`);
  return parts.join(" and ");
}

/** Nom de fichier sûr, dont l'extension décide du type envoyé. */
export function uploadTarget(name: string) {
  // Caractères de contrôle et barres : jamais dans un nom de fichier.
  const clean = Array.from(name)
    .filter((char) => char.charCodeAt(0) > 31 && char !== "/" && char !== "\\")
    .join("")
    .trim()
    .slice(0, 180);
  const extension = /\.([a-z0-9]+)$/i.exec(clean)?.[1]?.toLowerCase() ?? "";
  const mimeType = UPLOAD_TYPES[extension];
  return mimeType ? { name: clean, mimeType } : null;
}

/** Une session d'envoi Google, et rien d'autre : le serveur ne relaie pas vers une autre adresse. */
export const isUploadSession = (url: string) => /^https:\/\/www\.googleapis\.com\/upload\/drive\/v3\/files[/?]/.test(url);

/** `bytes 0-8388607/20000000`, vérifié contre la taille réellement reçue. */
export function parseRange(header: string | null, received: number) {
  const match = /^bytes (\d+)-(\d+)\/(\d+)$/.exec(header ?? "");
  if (!match) return null;
  const [start, end, total] = match.slice(1).map(Number);
  if (end - start + 1 !== received || end >= total || total > MAX_UPLOAD_SIZE) return null;
  return { start, end, total, last: end === total - 1 };
}
