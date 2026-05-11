import { NextRequest, NextResponse } from 'next/server';
import {
  fetchAirportDelays,
  normalizeAirportCode,
  serializeAirportDelays,
} from '@/lib/integrations/aerodatabox';
import {
  getCachedProviderPayload,
  setCachedProviderPayload,
} from '@/lib/server/flight-search-cache';

const buildCacheKey = (airportCode: string) => `airport-delays:${airportCode}`;

export async function GET(request: NextRequest) {
  const airportCodeInput = request.nextUrl.searchParams.get('airportCode')?.trim() ?? '';

  if (!airportCodeInput) {
    return NextResponse.json(
      { ok: false, error: 'Airport code is required.' },
      { status: 400 },
    );
  }

  const airportCode = normalizeAirportCode(airportCodeInput);
  const cacheKey = buildCacheKey(airportCode);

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
    const providerResponse = await fetchAirportDelays(airportCode);
    const payload = serializeAirportDelays({
      airportCode,
      providerResponse,
    });

    const cacheMetadata = await setCachedProviderPayload({
      cacheKey,
      flightNumber: `DELAY:${airportCode}`,
      payload,
      ttlSeconds: 300,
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
        : 'Unable to load airport delay intelligence right now. Please try again shortly.';

    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
