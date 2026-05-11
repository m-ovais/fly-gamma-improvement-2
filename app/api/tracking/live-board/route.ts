import { NextResponse } from 'next/server';
import {
  fetchLiveFlightsBoard,
  serializeLiveFlightsBoard,
} from '@/lib/integrations/aerodatabox';
import {
  getCachedProviderPayload,
  setCachedProviderPayload,
} from '@/lib/server/flight-search-cache';

const LIVE_BOARD_CACHE_KEY = 'board:live:active:v3';
const LIVE_BOARD_TTL_SECONDS = 300;
const FALLBACK_FEATURED_BOARD = [
  {
    flightNumber: 'EK 193',
    status: 'active',
    airlineName: 'Emirates',
    departureAirport: 'Dubai International',
    departureIata: 'DXB',
    departureScheduled: '2026-05-11 13:50+04:00',
    departureTimezone: 'Asia/Dubai',
    arrivalAirport: 'Lisbon',
    arrivalIata: 'LIS',
    arrivalScheduled: null,
    arrivalTimezone: 'Europe/Lisbon',
    updatedAt: null,
  },
  {
    flightNumber: 'EK 75',
    status: 'active',
    airlineName: 'Emirates',
    departureAirport: 'Dubai International',
    departureIata: 'DXB',
    departureScheduled: '2026-05-11 13:30+04:00',
    departureTimezone: 'Asia/Dubai',
    arrivalAirport: 'Paris',
    arrivalIata: 'CDG',
    arrivalScheduled: null,
    arrivalTimezone: 'Europe/Paris',
    updatedAt: null,
  },
  {
    flightNumber: 'EK 9',
    status: 'active',
    airlineName: 'Emirates',
    departureAirport: 'Dubai International',
    departureIata: 'DXB',
    departureScheduled: '2026-05-11 14:05+04:00',
    departureTimezone: 'Asia/Dubai',
    arrivalAirport: 'London',
    arrivalIata: 'LGW',
    arrivalScheduled: null,
    arrivalTimezone: 'Europe/London',
    updatedAt: null,
  },
  {
    flightNumber: 'EK 47',
    status: 'active',
    airlineName: 'Emirates',
    departureAirport: 'Dubai International',
    departureIata: 'DXB',
    departureScheduled: '2026-05-11 14:00+04:00',
    departureTimezone: 'Asia/Dubai',
    arrivalAirport: 'Frankfurt-am-Main',
    arrivalIata: 'FRA',
    arrivalScheduled: null,
    arrivalTimezone: 'Europe/Berlin',
    updatedAt: null,
  },
  {
    flightNumber: 'EK 85',
    status: 'active',
    airlineName: 'Emirates',
    departureAirport: 'Dubai International',
    departureIata: 'DXB',
    departureScheduled: '2026-05-11 14:05+04:00',
    departureTimezone: 'Asia/Dubai',
    arrivalAirport: 'Zurich',
    arrivalIata: 'ZRH',
    arrivalScheduled: null,
    arrivalTimezone: 'Europe/Zurich',
    updatedAt: null,
  },
  {
    flightNumber: 'FZ 523',
    status: 'scheduled',
    airlineName: 'flydubai',
    departureAirport: 'Dubai International',
    departureIata: 'DXB',
    departureScheduled: '2026-05-11 13:55+04:00',
    departureTimezone: 'Asia/Dubai',
    arrivalAirport: 'Dhaka',
    arrivalIata: 'DAC',
    arrivalScheduled: null,
    arrivalTimezone: 'Asia/Dhaka',
    updatedAt: null,
  },
];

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

    if (/rate limit/i.test(message)) {
      const payload = serializeLiveFlightsBoard(FALLBACK_FEATURED_BOARD);
      return NextResponse.json({
        ok: true,
        source: 'memory',
        cached: true,
        cachedAt: new Date().toISOString(),
        cachedUntil: new Date(Date.now() + LIVE_BOARD_TTL_SECONDS * 1000).toISOString(),
        ...payload,
      });
    }

    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
