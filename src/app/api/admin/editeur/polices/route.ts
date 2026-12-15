import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import type { EditorFont } from "@/generated/prisma/client";
import { getAdminSession } from "@/lib/dal";
import { db } from "@/lib/db";
import { detectFontType, fontMetaSchema, MAX_FONT_SIZE } from "@/lib/editor-fonts";
import { getStorageAdapter } from "@/lib/storage";

// Bibliothèque de polices de MIKKO EDITOR — admin uniquement.

function toJson(font: EditorFont) {
  return {
    id: font.id,
    family: font.family,
    weight: font.weight,
    style: font.style,
    ps: font.postscriptName ?? "",
    file: font.fileName ?? "",
    google: font.google,
    size: font.sizeBytes,
    url: font.storageKey ? `/api/admin/editeur/polices/${font.id}` : null,
  };
}

const refuse = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function GET() {
  if (!(await getAdminSession())) return new NextResponse(null, { status: 403 });
  const fonts = await db.editorFont.findMany({ orderBy: [{ family: "asc" }, { weight: "asc" }] });
  return NextResponse.json({ fonts: fonts.map(toJson) }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  if (!(await getAdminSession())) return new NextResponse(null, { status: 403 });
  // Refus avant lecture du corps : le conteneur n'a que 512 Mo.
  if (Number(request.headers.get("content-length") ?? 0) > MAX_FONT_SIZE + 64 * 1024) {
    return refuse("Cette police dépasse 15 Mo.", 413);
  }

  const form = await request.formData().catch(() => null);
  let raw: unknown = null;
  try {
    raw = JSON.parse(String(form?.get("meta") ?? ""));
  } catch {
    return refuse("Demande illisible.");
  }
  const meta = fontMetaSchema.safeParse(raw);
  if (!form || !meta.success) return refuse("Nom, graisse ou style de police invalide.");

  if (meta.data.google) {
    const existing = await db.editorFont.findFirst({ where: { google: true, family: meta.data.family } });
    const font = existing
      ? await db.editorFont.update({ where: { id: existing.id }, data: { weight: meta.data.weight } })
      : await db.editorFont.create({ data: { family: meta.data.family, weight: meta.data.weight, style: "normal", google: true } });
    return NextResponse.json({ font: toJson(font) });
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return refuse("Fichier de police manquant.");
  if (file.size > MAX_FONT_SIZE) return refuse("Cette police dépasse 15 Mo.", 413);
  const data = Buffer.from(await file.arrayBuffer());
  // Le contenu réel fait foi, pas l'extension ni le type annoncé.
  const type = detectFontType(data);
  if (!type) return refuse("Ce fichier n'est pas une police (TTF, OTF, WOFF ou WOFF2).", 415);

  const storage = getStorageAdapter();
  const storageKey = `editeur/polices/${randomUUID()}.${type.extension}`;
  await storage.save(storageKey, data);
  try {
    const font = await db.editorFont.create({
      data: {
        family: meta.data.family,
        weight: meta.data.weight,
        style: meta.data.style,
        postscriptName: meta.data.ps || null,
        fileName: file.name.slice(0, 200),
        storageKey,
        storageBackend: storage.backend,
        mimeType: type.mimeType,
        sizeBytes: data.length,
      },
    });
    return NextResponse.json({ font: toJson(font) });
  } catch (error) {
    // Pas de fichier orphelin dans le stockage si la base refuse la ligne.
    await storage.delete(storageKey).catch(() => {});
    throw error;
  }
}
