import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/dal";
import { googleCssUrl, googleFileUrl, rewriteGoogleCss } from "@/lib/editor-fonts";

// Relais Google Fonts pour MIKKO EDITOR : `?famille=Bebas Neue&graisses=400;700`
// rend la feuille de style, `?fichier=/s/…` un fichier de police. Seules ces
// deux formes d'adresses Google sont acceptées (voir editor-fonts.ts).

// Google choisit le format d'après le navigateur : celui-ci obtient du woff2.
const BROWSER = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";

async function fetchGoogle(url: string) {
  try {
    return await fetch(url, { headers: { "User-Agent": BROWSER }, signal: AbortSignal.timeout(10_000), cache: "no-store" });
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  if (!(await getAdminSession())) return new NextResponse(null, { status: 403 });
  const query = request.nextUrl.searchParams;

  const path = query.get("fichier");
  const url = path ? googleFileUrl(path) : googleCssUrl(query.get("famille") ?? "", query.get("graisses") ?? "");
  if (!url) return new NextResponse(null, { status: 400 });

  const response = await fetchGoogle(url);
  if (!response) return new NextResponse(null, { status: 502 });
  if (!response.ok) return new NextResponse(null, { status: response.status === 400 || response.status === 404 ? 404 : 502 });

  if (path) {
    return new NextResponse(await response.arrayBuffer(), {
      headers: { "Content-Type": "font/woff2", "Cache-Control": "private, max-age=31536000, immutable" },
    });
  }
  return new NextResponse(rewriteGoogleCss(await response.text(), request.nextUrl.pathname), {
    headers: { "Content-Type": "text/css; charset=utf-8", "Cache-Control": "private, max-age=86400" },
  });
}
