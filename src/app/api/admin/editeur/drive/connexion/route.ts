import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminSession, verifyAdminSession } from "@/lib/dal";
import { disconnectDriveAccount, DRIVE_OAUTH_STATE_COOKIE, DRIVE_STATE_PREFIX, getDriveAuthUrl, isDriveConfigured } from "@/lib/drive";

// Départ vers le consentement Google. Le retour passe par
// /api/auth/gmail/callback, seule adresse autorisée dans la console Google.
export async function GET(request: Request) {
  await verifyAdminSession();
  if (!isDriveConfigured()) {
    return NextResponse.redirect(new URL("/admin/editeur?drive=configuration", request.url));
  }
  const state = `${DRIVE_STATE_PREFIX}${randomBytes(24).toString("hex")}`;
  (await cookies()).set(DRIVE_OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth/gmail",
    maxAge: 600,
  });
  return NextResponse.redirect(getDriveAuthUrl(state));
}

export async function DELETE() {
  if (!(await getAdminSession())) return new NextResponse(null, { status: 403 });
  await disconnectDriveAccount();
  return NextResponse.json({ ok: true });
}
