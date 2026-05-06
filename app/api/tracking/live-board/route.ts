import { NextResponse } from 'next/server';
import {
  fetchLiveFlightsBoard,
  serializeLiveFlightsBoard,
} from '@/lib/integrations/aviationstack';
import {
  getCachedProviderPayload,
  setCachedProviderPayload,
} from '@/lib/server/flight-search-cache';

const LIVE_BOARD_CACHE_KEY = 'board:live:active:v2';
const LIVE_BOARD_TTL_SECONDS = 300;

export async function GET() {
  const cached = await getCachedProviderPayload(LIVE_BOARD_CACHE_KEY);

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
    const providerResponse = await fetchLiveFlightsBoard();
    const payload = serializeLiveFlightsBoard(providerResponse);
    const cacheMetadata = await setCachedProviderPayload({
      cacheKey: LIVE_BOARD_CACHE_KEY,
      payload,
      ttlSeconds: LIVE_BOARD_TTL_SECONDS,
      flightNumber: '__live_board__',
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
        : 'Unable to fetch live flights right now. Please try again shortly.';

    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
