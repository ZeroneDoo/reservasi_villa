import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { AppError } from "@/lib/errors/app-error";
import { handleApiError } from "@/lib/errors/handle-api-error";
import {
  extractCoordinatesFromGoogleMapsInput,
  isAllowedGoogleMapsHost,
} from "@/lib/utils/google-maps";

export async function POST(req: NextRequest) {
  try {
    await requireAuth(["OWNER"]);

    const body = await req.json();
    const rawUrl = typeof body?.url === "string" ? body.url.trim() : "";

    if (!rawUrl) {
      throw new AppError("Tautan Google Maps wajib diisi.", 400);
    }

    const normalizedUrl = /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : `https://${rawUrl}`;

    if (!isAllowedGoogleMapsHost(normalizedUrl)) {
      throw new AppError(
        "Gunakan tautan resmi dari Google Maps (maps.google.com atau maps.app.goo.gl).",
        400
      );
    }

    // Cek langsung jika URL sudah memuat koordinat
    const directCoords = extractCoordinatesFromGoogleMapsInput(normalizedUrl);
    if (directCoords) {
      return NextResponse.json({
        data: {
          ...directCoords,
          resolvedUrl: normalizedUrl,
        },
      });
    }

    // Ikuti redirect tautan pendek (maps.app.goo.gl / goo.gl/maps)
    const response = await fetch(normalizedUrl, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(5000),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; VillaStayBot/1.0)",
      },
    });

    const finalUrl = response.url || normalizedUrl;
    const fromFinalUrl = extractCoordinatesFromGoogleMapsInput(finalUrl);
    if (fromFinalUrl) {
      return NextResponse.json({
        data: {
          ...fromFinalUrl,
          resolvedUrl: finalUrl,
        },
      });
    }

    // Cadangan: periksa metadata/body HTML jika koordinat disematkan di halaman tujuan
    const htmlSnippet = (await response.text()).slice(0, 60000);
    const fromBody = extractCoordinatesFromGoogleMapsInput(htmlSnippet);
    if (fromBody) {
      return NextResponse.json({
        data: {
          ...fromBody,
          resolvedUrl: finalUrl,
        },
      });
    }

    throw new AppError(
      "Koordinat lokasi tidak ditemukan pada tautan tersebut. Pastikan Anda menyalin link titik lokasi dari Google Maps.",
      422
    );
  } catch (error) {
    return handleApiError(error);
  }
}