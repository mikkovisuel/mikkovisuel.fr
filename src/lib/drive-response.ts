import "server-only";
import { NextResponse } from "next/server";
import { DriveError } from "@/lib/drive";

/** Réponse JSON d'une erreur Drive ; toute autre erreur remonte normalement. */
export function driveErrorResponse(error: unknown) {
  if (error instanceof DriveError) {
    return NextResponse.json({ code: error.code, error: error.message }, { status: error.status });
  }
  throw error;
}
