import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/dal";
import { openDriveFile, openDrivePreview } from "@/lib/drive";
import { driveErrorResponse } from "@/lib/drive-response";
import { isDriveId } from "@/lib/drive-rules";

export const maxDuration = 300;

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getAdminSession())) return new NextResponse(null, { status: 403 });
  const { id } = await params;
  if (!isDriveId(id)) return new NextResponse(null, { status: 400 });
  try {
    if (request.nextUrl.searchParams.has("apercu")) {
      const preview = await openDrivePreview(id);
      const type = preview?.headers.get("content-type") ?? "";
      if (!preview || !/^image\/(png|jpeg|webp|gif)$/.test(type)) return new NextResponse(null, { status: 404 });
      return new NextResponse(preview.body, { headers: { "Content-Type": type, "Cache-Control": "private, max-age=3600" } });
    }
    const file = await openDriveFile(id);
    const size = file.headers.get("content-length");
    return new NextResponse(file.body, {
      headers: {
        // Toujours un téléchargement brut : un fichier du Drive ne doit jamais
        // s'afficher comme une page du site.
        "Content-Type": "application/octet-stream",
        "Content-Disposition": "attachment",
        "Cache-Control": "private, no-store",
        ...(size ? { "Content-Length": size } : {}),
      },
    });
  } catch (error) {
    return driveErrorResponse(error);
  }
}
