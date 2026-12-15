import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/dal";

// MIKKO EDITOR, l'éditeur d'images du back-office (2026-12-15). C'est une
// application d'une seule page, hors de la coquille « Workspace » : elle a
// besoin de tout l'écran. D'où une route plutôt qu'une page sous (protege) —
// la session est donc vérifiée ici. Sources et assemblage : mikko-editor/.
const PAGE = join(process.cwd(), "mikko-editor", "dist", "editeur.html");

let cached: string | undefined;

async function loadPage() {
  if (cached && process.env.NODE_ENV === "production") return cached;
  cached = await readFile(PAGE, "utf8");
  return cached;
}

const CONFIG = { api: "/api/admin/editeur", back: "/admin", lib: "/mikko-editor/lib/" };

export async function GET() {
  await verifyAdminSession();
  const page = await loadPage();
  // Même thème que le reste du back-office (cookie posé par `ThemeToggle`).
  const theme = (await cookies()).get("theme")?.value;
  const html = page
    .replace("<!--CONFIG-->", () => `<script>window.MIKKO_EDITOR=${JSON.stringify(CONFIG)}</script>`)
    .replace('<html lang="fr">', theme === "light" || theme === "dark" ? `<html lang="fr" data-theme="${theme}">` : '<html lang="fr">');
  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-cache" },
  });
}
