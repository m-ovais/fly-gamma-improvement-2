import { NextRequest, NextResponse } from 'next/server';
import {
  fetchAirportBoard,
  normalizeAirportCode,
  serializeAirportBoard,
  type AirportBoardDirection,
} from '@/lib/integrations/aerodatabox';
import {
  getCachedProviderPayload,
  setCachedProviderPayload,
} from '@/lib/server/flight-search-cache';

const buildCacheKey = (airportCode: string, direction: AirportBoardDirection) =>
  `airport-board:${airportCode}:${direction}`;

const isDirection = (value: string): value is AirportBoardDirection =>
  value === 'departures' || value === 'arrivals' || value === 'both';

export async function GET(request: NextRequest) {
  const airportCodeInput = request.nextUrl.searchParams.get('airportCode')?.trim() ?? '';
  const directionInput = request.nextUrl.searchParams.get('direction')?.trim().toLowerCase() ?? 'departures';

  if (!airportCodeInput) {
    return NextResponse.json(
      { ok: false, error: 'Airport code is required.' },
      { status: 400 },
    );
  }

  const airportCode = normalizeAirportCode(airportCodeInput);
  const direction: AirportBoardDirection = isDirection(directionInput) ? directionInput : 'departures';
  const cacheKey = buildCacheKey(airportCode, direction);

  const cached = await getCachedProviderPayload(cacheKey);
  if (cached) {
    return NextResponse.json({
      ok: true,
      source: cached.source,
      cached: true,
      cachedAt: cached.cachedAt,
      cachedUntil: cached.cachedUntil,
      ...((cached.payload as object) ?? {}),
    });
  }

  try {
    const providerResponse = await fetchAirportBoard({ airportCode, direction });
    const payload = serializeAirportBoard({
      airportCode,
      direction,
      flights: providerResponse,
    });

    const ttlSeconds = payload.board.length ? 180 : 300;
    const cacheMetadata = await setCachedProviderPayload({
      cacheKey,
      flightNumber: `AIRPORT:${airportCode}`,
      flightDate: direction,
      payload,
      ttlSeconds,
    });

    return NextResponse.json({
      ok: true,
      source: 'live',
      cached: false,
      cachedAt: cacheMetadata.cachedAt,
      cachedUntil: cacheMetadata.cachedUntil,
      ...payload,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Unable to load the airport board right now. Please try again shortly.';

    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
