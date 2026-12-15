// Assemble MIKKO EDITOR en une seule page : `npm run build:editeur`.
// Les sources vivent dans mikko-editor/src ; la page produite
// (mikko-editor/dist/editeur.html) est versionnée, et servie par
// src/app/admin/editeur/route.ts après vérification de la session admin.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const read = (name) => readFile(join(root, "src", name), "utf8");

const [shell, engine, psd, smart, fonts, drive, ...app] = await Promise.all(
  ["shell.html", "engine.js", "psd.js", "smart.js", "fonts.js", "drive.js", "app-etat.js", "app-outils.js", "app-panneaux.js"].map(read),
);

// Remplacement par fonction : le code contient des « $& » que
// String.replace interpréterait dans une chaîne.
const page = shell
  .replace("/*ENGINE*/", () => engine)
  .replace("/*PSD*/", () => psd)
  .replace("/*SMART*/", () => `${smart}\n${fonts}`)
  .replace("/*DRIVE*/", () => drive)
  .replace("/*APP*/", () => app.join("\n"))
  // Accès de test, jamais livré.
  .replace(/window\.__pelure=\{.*?\}\}\)\(\);/s, () => "})();")
  // Polices servies par le site : `font-src 'self'` exclut les adresses data:.
  .replace(/(font-weight:400 600;src:)url\(data:font\/woff2;base64,[^)]+\)/, '$1url(/mikko-editor/clash-display-regular.woff2) format("woff2")')
  .replace(/(font-weight:700;src:)url\(data:font\/woff2;base64,[^)]+\)/, '$1url(/mikko-editor/clash-display-bold.woff2) format("woff2")')
  .replace(
    "<!--FONTS-->",
    () =>
      '<style>@font-face{font-family:Manrope;font-weight:200 800;font-display:swap;src:url(/mikko-editor/manrope.woff2) format("woff2")}</style>\n<!--CONFIG-->',
  );

if (page.includes("__pelure")) throw new Error("L'accès de test est resté dans la page.");
if (page.includes("data:font/")) throw new Error("Une police est restée intégrée à la page.");
if (!page.includes("<!--CONFIG-->")) throw new Error("Emplacement de configuration introuvable.");

await mkdir(join(root, "dist"), { recursive: true });
await writeFile(join(root, "dist", "editeur.html"), page);
console.log(`mikko-editor/dist/editeur.html : ${Math.round(page.length / 1024)} Ko`);
