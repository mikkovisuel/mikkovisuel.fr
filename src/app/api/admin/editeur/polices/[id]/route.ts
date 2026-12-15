import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/dal";
import { db } from "@/lib/db";
import { getStorageAdapter } from "@/lib/storage";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  if (!(await getAdminSession())) return new NextResponse(null, { status: 403 });
  const font = await db.editorFont.findUnique({ where: { id: (await params).id } });
  if (!font?.storageKey) return new NextResponse(null, { status: 404 });
  const data = await getStorageAdapter().read(font.storageKey);
  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": font.mimeType ?? "application/octet-stream",
      "Content-Length": String(data.length),
      // Jamais réécrite à la même adresse : remplacer une police crée une ligne.
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}

export async function DELETE(_request: Request, { params }: Context) {
  if (!(await getAdminSession())) return new NextResponse(null, { status: 403 });
  const font = await db.editorFont.findUnique({ where: { id: (await params).id } });
  if (!font) return new NextResponse(null, { status: 404 });
  await db.editorFont.delete({ where: { id: font.id } });
  if (font.storageKey) await getStorageAdapter().delete(font.storageKey);
  return NextResponse.json({ ok: true });
}
