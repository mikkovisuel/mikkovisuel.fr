import "server-only";
import { google } from "googleapis";
import { getAdminSession } from "@/lib/dal";
import { db } from "@/lib/db";
import { decryptSecret, encryptSecret } from "@/lib/crypto-secrets";
import { driveQuery, FOLDER_MIME, isOpenable, isUploadSession, type DriveView } from "@/lib/drive-rules";

// Google Drive pour MIKKO EDITOR (2026-12-15) : ouvrir un fichier, y déposer
// les exports. Même application Google que Gmail (voir gmail.ts et
// GUIDE_GMAIL.md) et même adresse de retour, mais un jeton à part : connecter
// ou couper Drive ne touche pas à la boîte mail.
//
// `drive` plutôt que `drive.file` : il faut lire des fichiers que le site n'a
// pas créés et écrire dans des dossiers existants. Le code ne supprime jamais
// rien ; un remplacement, demandé explicitement, garde l'ancienne version dans
// l'historique de Drive.
const DRIVE_SCOPES = ["https://www.googleapis.com/auth/drive", "https://www.googleapis.com/auth/userinfo.email"];

const API = "https://www.googleapis.com/drive/v3";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";

export const DRIVE_OAUTH_STATE_COOKIE = "drive_oauth_state";
/** Distingue les retours Drive des retours Gmail, reçus à la même adresse. */
export const DRIVE_STATE_PREFIX = "drive.";

export const isDriveConfigured = () =>
  Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REDIRECT_URI && process.env.ENCRYPTION_KEY);

export class DriveError extends Error {
  constructor(
    public readonly code: "not_configured" | "not_connected" | "permission" | "not_found" | "quota" | "unavailable",
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "DriveError";
  }
}

const notConnected = () => new DriveError("not_connected", "Google Drive n'est pas connecté.", 409);

function getOAuth2Client() {
  if (!isDriveConfigured()) {
    throw new DriveError("not_configured", "La connexion Google n'est pas configurée sur le site.", 503);
  }
  return new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, process.env.GOOGLE_REDIRECT_URI);
}

export function getDriveAuthUrl(state: string) {
  return getOAuth2Client().generateAuthUrl({ access_type: "offline", prompt: "consent", scope: DRIVE_SCOPES, state });
}

export async function connectDriveAccount(code: string) {
  const admin = await getAdminSession();
  if (!admin) throw new Error("Session admin introuvable.");
  const tokens = await requestToken({ grant_type: "authorization_code", code, redirect_uri: process.env.GOOGLE_REDIRECT_URI ?? "" });
  if (!tokens.access_token || !tokens.refresh_token) throw new Error("Google n'a pas renvoyé de jeton durable.");
  // L'écran de Google permet de décocher un droit : mieux vaut le dire tout
  // de suite que d'échouer au premier fichier.
  if (!tokens.scope?.split(" ").includes(DRIVE_SCOPES[0])) throw new Error("L'accès à Drive n'a pas été accordé.");
  const profile = await call("https://www.googleapis.com/oauth2/v2/userinfo", tokens.access_token);
  const data = (await profile.json().catch(() => ({}))) as { email?: string };
  await db.admin.update({
    where: { id: admin.id },
    data: {
      driveEmail: data.email ?? "Compte Google",
      driveRefreshTokenEnc: encryptSecret(tokens.refresh_token),
      driveConnectedAt: new Date(),
    },
  });
}

export async function disconnectDriveAccount() {
  const admin = await getAdminSession();
  if (!admin) throw new Error("Session admin introuvable.");
  await db.admin.update({
    where: { id: admin.id },
    data: { driveEmail: null, driveRefreshTokenEnc: null, driveConnectedAt: null },
  });
}

async function accessToken() {
  const admin = await getAdminSession();
  if (!isDriveConfigured()) throw new DriveError("not_configured", "La connexion Google n'est pas configurée sur le site.", 503);
  if (!admin?.driveRefreshTokenEnc) throw notConnected();
  const tokens = await requestToken({ grant_type: "refresh_token", refresh_token: decryptSecret(admin.driveRefreshTokenEnc) });
  // Jeton révoqué ou expiré : même état que « jamais connecté ».
  if (tokens.error === "invalid_grant") throw notConnected();
  if (!tokens.access_token) throw new DriveError("unavailable", "Google ne répond pas. Réessayez dans un instant.", 502);
  return { token: tokens.access_token, email: admin.driveEmail ?? "" };
}

type TokenResponse = { access_token?: string; refresh_token?: string; scope?: string; error?: string };

async function requestToken(fields: Record<string, string>): Promise<TokenResponse> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      ...fields,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);
  return ((await response?.json().catch(() => null)) as TokenResponse | null) ?? {};
}

async function toDriveError(response: Response) {
  const data = (await response.json().catch(() => null)) as { error?: { errors?: { reason?: string }[]; status?: string } } | null;
  const reason = data?.error?.errors?.[0]?.reason ?? "";
  if (response.status === 401) return notConnected();
  if (response.status === 404) return new DriveError("not_found", "Fichier ou dossier introuvable sur Drive.", 404);
  if (reason === "storageQuotaExceeded") return new DriveError("quota", "Votre Google Drive est plein.", 507);
  if (reason === "accessNotConfigured" || reason === "SERVICE_DISABLED") {
    return new DriveError("not_configured", "L'API Google Drive n'est pas activée dans la console Google (voir GUIDE_DRIVE.md).", 503);
  }
  if (response.status === 403) return new DriveError("permission", "Google refuse l'accès à ce fichier ou à ce dossier.", 403);
  return new DriveError("unavailable", "Google Drive ne répond pas. Réessayez dans un instant.", 502);
}

async function call(url: string, token: string, init: RequestInit = {}) {
  const response = await fetch(url, {
    ...init,
    headers: { ...init.headers, Authorization: `Bearer ${token}` },
    cache: "no-store",
  }).catch(() => null);
  if (!response) throw new DriveError("unavailable", "Google Drive ne répond pas. Réessayez dans un instant.", 502);
  return response;
}

export interface DriveItem {
  id: string;
  name: string;
  folder: boolean;
  size: number;
  modifiedAt: string | null;
  preview: boolean;
}

type ApiFile = { id: string; name: string; mimeType: string; size?: string; modifiedTime?: string; thumbnailLink?: string; webViewLink?: string };

export async function listDriveFiles(view: DriveView, pageToken?: string) {
  const { token, email } = await accessToken();
  const params = new URLSearchParams({
    q: driveQuery(view),
    pageSize: "200",
    orderBy: view.recent ? "viewedByMeTime desc" : "folder,name_natural",
    fields: "nextPageToken,files(id,name,mimeType,size,modifiedTime,thumbnailLink)",
    supportsAllDrives: "true",
    includeItemsFromAllDrives: "true",
  });
  if (pageToken) params.set("pageToken", pageToken);
  const response = await call(`${API}/files?${params}`, token);
  if (!response.ok) throw await toDriveError(response);
  const data = (await response.json()) as { files?: ApiFile[]; nextPageToken?: string };
  const items: DriveItem[] = (data.files ?? [])
    .filter((file) => file.mimeType === FOLDER_MIME || isOpenable(file.name))
    .map((file) => ({
      id: file.id,
      name: file.name,
      folder: file.mimeType === FOLDER_MIME,
      size: Number(file.size ?? 0),
      modifiedAt: file.modifiedTime ?? null,
      preview: Boolean(file.thumbnailLink),
    }));
  return { email, items, next: data.nextPageToken ?? null };
}

/** Contenu d'un fichier, en flux : un PSD de 300 Mo ne passe jamais en mémoire. */
export async function openDriveFile(id: string) {
  const { token } = await accessToken();
  const response = await call(`${API}/files/${id}?alt=media&supportsAllDrives=true`, token);
  if (!response.ok) throw await toDriveError(response);
  return response;
}

export async function openDrivePreview(id: string) {
  const { token } = await accessToken();
  const info = await call(`${API}/files/${id}?fields=thumbnailLink&supportsAllDrives=true`, token);
  if (!info.ok) throw await toDriveError(info);
  const { thumbnailLink } = (await info.json()) as { thumbnailLink?: string };
  if (!thumbnailLink || !/^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//.test(thumbnailLink)) return null;
  const response = await call(thumbnailLink, token);
  return response.ok ? response : null;
}

export async function createDriveFolder(name: string, parent: string) {
  const { token } = await accessToken();
  const response = await call(`${API}/files?fields=id,name&supportsAllDrives=true`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, mimeType: FOLDER_MIME, parents: [parent] }),
  });
  if (!response.ok) throw await toDriveError(response);
  return (await response.json()) as { id: string; name: string };
}

/** Ouvre une session d'envoi. L'adresse rendue donne un droit d'écriture : elle part chiffrée vers le navigateur. */
export async function startDriveUpload(input: { name: string; mimeType: string; size: number; folder: string; replace?: string }) {
  const { token } = await accessToken();
  const query = "uploadType=resumable&fields=id,name,webViewLink&supportsAllDrives=true";
  const response = await call(input.replace ? `${UPLOAD}/${input.replace}?${query}` : `${UPLOAD}?${query}`, token, {
    method: input.replace ? "PATCH" : "POST",
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": input.mimeType,
      "X-Upload-Content-Length": String(input.size),
    },
    body: JSON.stringify(input.replace ? { name: input.name } : { name: input.name, parents: [input.folder] }),
  });
  if (!response.ok) throw await toDriveError(response);
  const location = response.headers.get("location") ?? "";
  if (!isUploadSession(location)) throw new DriveError("unavailable", "Google n'a pas ouvert l'envoi.", 502);
  return encryptSecret(location);
}

export async function sendDriveChunk(session: string, chunk: Buffer, range: string) {
  let url = "";
  try {
    url = decryptSecret(session);
  } catch {
    // Session illisible : traitée comme invalide juste après.
  }
  if (!isUploadSession(url)) throw new DriveError("not_found", "Envoi inconnu. Recommencez.", 400);
  const response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Range": range },
    body: new Uint8Array(chunk),
    redirect: "manual",
    cache: "no-store",
  }).catch(() => null);
  if (!response) throw new DriveError("unavailable", "Google Drive ne répond pas. Réessayez dans un instant.", 502);
  // 308 : morceau reçu, la suite est attendue.
  if (response.status === 308) return null;
  if (!response.ok) throw await toDriveError(response);
  const file = (await response.json()) as ApiFile;
  return { id: file.id, name: file.name, link: file.webViewLink ?? null };
}
