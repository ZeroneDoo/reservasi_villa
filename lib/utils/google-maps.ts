export interface ParsedMapCoordinates {
  latitude: number;
  longitude: number;
}

const SHORT_MAPS_HOSTS = new Set(["maps.app.goo.gl", "goo.gl"]);

function isValidCoordinatePair(lat: number, lng: number): boolean {
  return (
    !Number.isNaN(lat) &&
    !Number.isNaN(lng) &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Mengecek apakah input berupa tautan pendek Google Maps (misal: maps.app.goo.gl)
 * yang perlu di-resolve lewat server untuk mendapatkan URL tujuan.
 */
export function isShortGoogleMapsUrl(rawInput: string): boolean {
  const trimmed = rawInput.trim();
  if (!trimmed) return false;

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(withProtocol);
    const host = parsed.hostname.toLowerCase();

    if (host === "maps.app.goo.gl") return true;
    if (host === "goo.gl" && parsed.pathname.startsWith("/maps")) return true;
    return false;
  } catch {
    return false;
  }
}

/**
 * Mengekstrak koordinat latitude & longitude dari URL Google Maps atau teks koordinat.
 */
export function extractCoordinatesFromGoogleMapsInput(
  rawInput: string
): ParsedMapCoordinates | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    decoded = trimmed;
  }

  // 1. Prioritaskan pin lokasi presisi (!3dLAT!4dLNG) pada URL Google Maps Place
  const exactPinMatch = decoded.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (exactPinMatch) {
    const lat = Number(exactPinMatch[1]);
    const lng = Number(exactPinMatch[2]);
    if (isValidCoordinatePair(lat, lng)) {
      return { latitude: lat, longitude: lng };
    }
  }

  // 2. Format viewport/place standar (@LAT,LNG)
  const atCoordMatch = decoded.match(/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/);
  if (atCoordMatch) {
    const lat = Number(atCoordMatch[1]);
    const lng = Number(atCoordMatch[2]);
    if (isValidCoordinatePair(lat, lng)) {
      return { latitude: lat, longitude: lng };
    }
  }

  // 3. Format query parameter (?q=LAT,LNG, ?query=LAT,LNG, ?ll=LAT,LNG, atau center=LAT,LNG)
  const queryCoordMatch = decoded.match(
    /[?&](?:q|query|ll|center)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/
  );
  if (queryCoordMatch) {
    const lat = Number(queryCoordMatch[1]);
    const lng = Number(queryCoordMatch[2]);
    if (isValidCoordinatePair(lat, lng)) {
      return { latitude: lat, longitude: lng };
    }
  }

  // 4. Fallback jika pemilik menempelkan pasangan koordinat langsung (-6.8168, 107.6191)
  const rawPairMatch = decoded.match(
    /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\$/
  );
  if (rawPairMatch) {
    const lat = Number(rawPairMatch[1]);
    const lng = Number(rawPairMatch[2]);
    if (isValidCoordinatePair(lat, lng)) {
      return { latitude: lat, longitude: lng };
    }
  }

  return null;
}

/**
 * Membentuk URL Google Maps standar dari koordinat tersimpan saat mode Edit Villa.
 */
export function buildGoogleMapsUrlFromCoordinates(
  latitude: number,
  longitude: number
): string {
  return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
}

export function isAllowedGoogleMapsHost(urlString: string): boolean {
  try {
    const parsed = new URL(urlString);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();

    if (SHORT_MAPS_HOSTS.has(host)) {
      return host === "maps.app.goo.gl" || parsed.pathname.startsWith("/maps");
    }

    if (
      host === "maps.google.com" ||
      host === "maps.google.co.id"
    ) {
      return true;
    }

    if (
      (host === "www.google.com" ||
        host === "google.com" ||
        host === "www.google.co.id" ||
        host === "google.co.id") &&
      parsed.pathname.startsWith("/maps")
    ) {
      return true;
    }

    return false;
  } catch {
    return false;
  }
}