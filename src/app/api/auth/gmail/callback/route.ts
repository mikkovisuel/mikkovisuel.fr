import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/dal";
import { connectGmailAccount, GMAIL_OAUTH_STATE_COOKIE } from "@/lib/gmail";
import { connectDriveAccount, DRIVE_OAUTH_STATE_COOKIE, DRIVE_STATE_PREFIX } from "@/lib/drive";

// Point de retour du consentement OAuth Google (voir startGmailConnection
// dans src/lib/actions/gmail-auth.ts). Redirige toujours vers
// /admin/reglages, avec ?gmail=connected ou ?gmail=error pour afficher un
// message — pas de page dédiée, juste un aller-retour.
//
// Reçoit aussi les retours de Google Drive (MIKKO EDITOR, 2026-12-15),
// reconnus au préfixe de `state` : une seule adresse de retour à déclarer
// dans la console Google.
export async function GET(request: Request) {
  await verifyAdminSession();

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();

  if (state?.startsWith(DRIVE_STATE_PREFIX)) {
    const expected = cookieStore.get(DRIVE_OAUTH_STATE_COOKIE)?.value;
    cookieStore.delete({ name: DRIVE_OAUTH_STATE_COOKIE, path: "/api/auth/gmail" });
    const back = (result: string) => NextResponse.redirect(new URL(`/admin/editeur?drive=${result}`, url.origin));
    if (error || !code || state !== expected) return back("refus");
    try {
      await connectDriveAccount(code);
      return back("connecte");
    } catch {
      return back("refus");
    }
  }

  const expectedState = cookieStore.get(GMAIL_OAUTH_STATE_COOKIE)?.value;
  cookieStore.delete({ name: GMAIL_OAUTH_STATE_COOKIE, path: "/api/auth/gmail" });

  // Retour qui ne vient pas d'une connexion lancée depuis ce navigateur.
  if (error || !code || !state || state !== expectedState) {
    return NextResponse.redirect(new URL("/admin/reglages?gmail=error", url.origin));
  }

  try {
    await connectGmailAccount(code);
    return NextResponse.redirect(new URL("/admin/reglages?gmail=connected", url.origin));
  } catch {
    return NextResponse.redirect(new URL("/admin/reglages?gmail=error", url.origin));
  }
}
