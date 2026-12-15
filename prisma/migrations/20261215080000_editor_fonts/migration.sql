-- CreateTable
CREATE TABLE "EditorFont" (
    "id" TEXT NOT NULL,
    "family" TEXT NOT NULL,
    "weight" TEXT NOT NULL,
    "style" TEXT NOT NULL DEFAULT 'normal',
    "postscriptName" TEXT,
    "google" BOOLEAN NOT NULL DEFAULT false,
    "fileName" TEXT,
    "storageKey" TEXT,
    "storageBackend" TEXT,
    "mimeType" TEXT,
    "sizeBytes" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EditorFont_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EditorFont_family_idx" ON "EditorFont"("family");
