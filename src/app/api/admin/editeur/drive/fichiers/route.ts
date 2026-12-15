import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/dal";
import { createDriveFolder, listDriveFiles } from "@/lib/drive";
import { driveErrorResponse } from "@/lib/drive-response";
import { isDriveId } from "@/lib/drive-rules";

export async function GET(request: NextRequest) {
  if (!(await getAdminSession())) return new NextResponse(null, { status: 403 });
  const query = request.nextUrl.searchParams;
  const folder = query.get("dossier") || "root";
  if (!isDriveId(folder)) return NextResponse.json({ error: "Dossier inconnu." }, { status: 400 });
  const view = query.get("vue");
  try {
    const result = await listDriveFiles(
      {
        folder,
        search: query.get("q")?.trim() || undefined,
        shared: view === "partages",
        recent: view === "recents",
        foldersOnly: query.get("dossiers") === "1",
      },
      query.get("suite") ?? undefined,
    );
    return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return driveErrorResponse(error);
  }
}

const folderSchema = z.object({ name: z.string().trim().min(1).max(120), parent: z.string().refine(isDriveId) });

/** Nouveau dossier, depuis le choix de la destination d'un export. */
export async function POST(request: Request) {
  if (!(await getAdminSession())) return new NextResponse(null, { status: 403 });
  const input = folderSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Nom de dossier invalide." }, { status: 400 });
  try {
    return NextResponse.json(await createDriveFolder(input.data.name, input.data.parent));
  } catch (error) {
    return driveErrorResponse(error);
  }
}
