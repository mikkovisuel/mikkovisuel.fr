import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { detectFontType, fontMetaSchema, googleCssUrl, googleFileUrl, rewriteGoogleCss } from "@/lib/editor-fonts";

const root = join(__dirname, "..");

describe("polices de MIKKO EDITOR", () => {
  it("reconnaît les vrais fichiers de police", () => {
    const font = (name: string) => readFileSync(join(root, "src/app/fonts", name));
    expect(detectFontType(font("ClashDisplay-Bold.ttf"))?.extension).toBe("ttf");
    expect(detectFontType(font("ClashDisplay-Bold.woff2"))?.extension).toBe("woff2");
  });

  it("refuse un fichier déguisé en police", () => {
    expect(detectFontType(Buffer.from("<html><script>alert(1)</script>"))).toBeNull();
    expect(detectFontType(Buffer.alloc(0))).toBeNull();
  });

  it("contrôle nom, graisse et style", () => {
    const base = { google: false, family: "Clash Display", weight: "700", style: "normal" };
    expect(fontMetaSchema.safeParse(base).success).toBe(true);
    expect(fontMetaSchema.safeParse({ ...base, weight: "100 900" }).success).toBe(true);
    expect(fontMetaSchema.safeParse({ ...base, family: 'x"; } body {' }).success).toBe(false);
    expect(fontMetaSchema.safeParse({ ...base, weight: "gras" }).success).toBe(false);
    expect(fontMetaSchema.safeParse({ ...base, style: "oblique" }).success).toBe(false);
  });

  it("ne relaie que Google Fonts", () => {
    expect(googleCssUrl("Bebas Neue", "400;700")).toBe("https://fonts.googleapis.com/css2?family=Bebas+Neue:wght@400;700&display=swap");
    expect(googleCssUrl("../evil", "")).toBeNull();
    expect(googleCssUrl("Anton", "400&family=X")).toBeNull();
    expect(googleFileUrl("/s/anton/v27/1Ptgg87LROyAm3Kz-C8.woff2")).toBe("https://fonts.gstatic.com/s/anton/v27/1Ptgg87LROyAm3Kz-C8.woff2");
    expect(googleFileUrl("//exemple.com/x.woff2")).toBeNull();
    expect(googleFileUrl("/s/anton/v27/../../x.woff2")).toBeNull();
  });

  it("réécrit les adresses de fichiers vers le site", () => {
    const css = "src: url(https://fonts.gstatic.com/s/anton/v27/abc.woff2) format('woff2');";
    expect(rewriteGoogleCss(css, "/api/admin/editeur/google")).toBe(
      "src: url(/api/admin/editeur/google?fichier=%2Fs%2Fanton%2Fv27%2Fabc.woff2) format('woff2');",
    );
  });
});

describe("accès à MIKKO EDITOR", () => {
  const routes = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? routes(path) : name === "route.ts" ? [path] : [];
    });

  it("chaque méthode de chaque route vérifie la session admin", () => {
    const files = [...routes(join(root, "src/app/api/admin/editeur")), ...routes(join(root, "src/app/admin/editeur"))];
    expect(files).toHaveLength(8);
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      const methods = source.match(/export async function (GET|POST|PUT|PATCH|DELETE)/g) ?? [];
      const guards = source.match(/await (getAdminSession|verifyAdminSession)\(\)/g) ?? [];
      expect(methods.length, file).toBeGreaterThan(0);
      expect(guards.length, file).toBe(methods.length);
    }
  });

  it("la page livrée est assemblée, sans accès de test", () => {
    const page = readFileSync(join(root, "mikko-editor/dist/editeur.html"), "utf8");
    expect(page).toContain("<!--CONFIG-->");
    expect(page).not.toContain("__pelure");
    expect(page).not.toMatch(/\/\*(ENGINE|PSD|SMART|DRIVE|APP)\*\//);
  });
});
