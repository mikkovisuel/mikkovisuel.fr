import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/dal";
import { sendDriveChunk, startDriveUpload } from "@/lib/drive";
import { driveErrorResponse } from "@/lib/drive-response";
import { isDriveId, MAX_UPLOAD_SIZE, parseRange, UPLOAD_CHUNK_SIZE, uploadTarget } from "@/lib/drive-rules";

// Envoi d'un export vers Drive en deux temps : POST ouvre la session, puis
// PUT relaie les morceaux un par un (8 Mo). Un PSD de plusieurs centaines de
// Mo ne tient donc jamais en mémoire, et aucune requête ne dure longtemps.

const startSchema = z.object({
  name: z.string().min(1).max(300),
  size: z.number().int().positive().max(MAX_UPLOAD_SIZE),
  folder: z.string().refine(isDriveId),
  replace: z.string().refine((id) => id !== "root" && isDriveId(id)).optional(),
});

export async function POST(request: Request) {
  if (!(await getAdminSession())) return new NextResponse(null, { status: 403 });
  const input = startSchema.safeParse(await request.json().catch(() => null));
  const target = input.success ? uploadTarget(input.data.name) : null;
  if (!input.success || !target) return NextResponse.json({ error: "Fichier ou dossier invalide." }, { status: 400 });
  try {
    const session = await startDriveUpload({ ...target, size: input.data.size, folder: input.data.folder, replace: input.data.replace });
    return NextResponse.json({ session, chunk: UPLOAD_CHUNK_SIZE });
  } catch (error) {
    return driveErrorResponse(error);
  }
}

export async function PUT(request: Request) {
  if (!(await getAdminSession())) return new NextResponse(null, { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > UPLOAD_CHUNK_SIZE) return new NextResponse(null, { status: 413 });
  const chunk = Buffer.from(await request.arrayBuffer());
  const header = request.headers.get("content-range");
  if (chunk.length > UPLOAD_CHUNK_SIZE || !parseRange(header, chunk.length)) {
    return NextResponse.json({ error: "Morceau de fichier incohérent." }, { status: 400 });
  }
  try {
    const file = await sendDriveChunk(request.headers.get("x-drive-session") ?? "", chunk, header!);
    return NextResponse.json({ done: Boolean(file), file });
  } catch (error) {
    return driveErrorResponse(error);
  }
}
