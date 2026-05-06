import { NextRequest, NextResponse } from 'next/server';
import {
  fetchFlightsByNumber,
  getFlightCacheTtlSeconds,
  normalizeFlightDate,
  normalizeFlightNumber,
  serializeFlightSearchPayload,
} from '@/lib/integrations/aviationstack';
import {
  getCachedFlightSearch,
  setCachedFlightSearch,
} from '@/lib/server/flight-search-cache';

const buildCacheKey = (flightNumber: string, flightDate?: string) =>
  `flight:${flightNumber}:${flightDate ?? 'latest'}`;

export async function GET(request: NextRequest) {
  const flightNumberInput = request.nextUrl.searchParams.get('flightNumber')?.trim() ?? '';
  const flightDateInput = request.nextUrl.searchParams.get('flightDate')?.trim() ?? '';

  if (!flightNumberInput) {
    return NextResponse.json(
      { ok: false, error: 'Flight number is required.' },
      { status: 400 },
    );
  }

  const normalizedFlightNumber = normalizeFlightNumber(flightNumberInput);
  const normalizedFlightDate = normalizeFlightDate(flightDateInput);
  const cacheKey = buildCacheKey(normalizedFlightNumber, normalizedFlightDate);

  const cached = await getCachedFlightSearch(cacheKey);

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
    const providerResponse = await fetchFlightsByNumber({
      flightNumber: normalizedFlightNumber,
      flightDate: normalizedFlightDate,
    });

    const payload = serializeFlightSearchPayload({
      flightNumber: normalizedFlightNumber,
      flightDate: normalizedFlightDate,
      providerResponse,
    });

    const ttlSeconds = getFlightCacheTtlSeconds(payload);
    const cacheMetadata = await setCachedFlightSearch({
      cacheKey,
      flightNumber: normalizedFlightNumber,
      flightDate: normalizedFlightDate,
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
        : 'Unable to fetch flight data right now. Please try again shortly.';

    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
