import { describe, expect, it } from "vitest";
import { driveQuery, isDriveId, isOpenable, isUploadSession, MAX_UPLOAD_SIZE, parseRange, UPLOAD_CHUNK_SIZE, uploadTarget } from "@/lib/drive-rules";

describe("Google Drive dans MIKKO EDITOR", () => {
  it("compose les requêtes de liste", () => {
    expect(driveQuery({ folder: "root" })).toBe("trashed = false and 'root' in parents");
    expect(driveQuery({ shared: true })).toContain("sharedWithMe = true");
    expect(driveQuery({ search: "euphoria" })).toBe("trashed = false and name contains 'euphoria'");
  });

  it("échappe une recherche avec apostrophe", () => {
    expect(driveQuery({ search: "l'opéra' or 1=1" })).toBe("trashed = false and name contains 'l\\'opéra\\' or 1=1'");
    expect(driveQuery({ search: "a\\'b" })).toContain("'a\\\\\\'b'");
  });

  it("n'accepte que des identifiants Drive", () => {
    expect(isDriveId("root")).toBe(true);
    expect(isDriveId("1AbC_def-234567")).toBe(true);
    expect(isDriveId("../about")).toBe(false);
    expect(isDriveId("abc?alt=media")).toBe(false);
  });

  it("ne propose que des fichiers que l'éditeur sait ouvrir", () => {
    expect(isOpenable("20261219BASEVENT.psd")).toBe(true);
    expect(isOpenable("Polices.ZIP")).toBe(true);
    expect(isOpenable("facture.xlsx")).toBe(false);
  });

  it("déduit le type envoyé du nom, et refuse le reste", () => {
    expect(uploadTarget("Flyer été.jpg")).toEqual({ name: "Flyer été.jpg", mimeType: "image/jpeg" });
    expect(uploadTarget("dossier/../x.psd")?.name).toBe("dossier..x.psd");
    expect(uploadTarget("page.html")).toBeNull();
    expect(uploadTarget("sans-extension")).toBeNull();
  });

  it("ne relaie un envoi que vers Google Drive", () => {
    expect(isUploadSession("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&upload_id=x")).toBe(true);
    expect(isUploadSession("https://www.googleapis.com.exemple.com/upload/drive/v3/files?x")).toBe(false);
    expect(isUploadSession("http://127.0.0.1/upload/drive/v3/files?x")).toBe(false);
  });

  it("contrôle les morceaux reçus", () => {
    expect(UPLOAD_CHUNK_SIZE % (256 * 1024)).toBe(0);
    expect(parseRange("bytes 0-9/20", 10)).toEqual({ start: 0, end: 9, total: 20, last: false });
    expect(parseRange("bytes 10-19/20", 10)?.last).toBe(true);
    expect(parseRange("bytes 0-9/20", 9)).toBeNull();
    expect(parseRange("bytes 10-20/20", 11)).toBeNull();
    expect(parseRange(null, 10)).toBeNull();
    expect(parseRange(`bytes 0-9/${MAX_UPLOAD_SIZE + 1}`, 10)).toBeNull();
  });
});
