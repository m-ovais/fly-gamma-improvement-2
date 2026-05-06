import { getServerEnv } from '@/lib/env';

const AVIATIONSTACK_BASE_URL = 'https://api.aviationstack.com/v1';

export type FlightTrackerQuery = {
  flightNumber: string;
  flightDate?: string;
};

export type LiveBoardFlight = {
  flightNumber: string;
  status: string;
  airlineName: string | null;
  departureAirport: string | null;
  departureIata: string | null;
  departureScheduled: string | null;
  departureTimezone: string | null;
  arrivalAirport: string | null;
  arrivalIata: string | null;
  arrivalScheduled: string | null;
  arrivalTimezone: string | null;
  updatedAt: string | null;
};

type AviationstackFlight = {
  flight_date?: string | null;
  flight_status?: string | null;
  airline?: {
    name?: string | null;
    iata?: string | null;
    icao?: string | null;
  } | null;
  flight?: {
    number?: string | null;
    iata?: string | null;
    icao?: string | null;
  } | null;
  departure?: {
    airport?: string | null;
    timezone?: string | null;
    iata?: string | null;
    icao?: string | null;
    terminal?: string | null;
    gate?: string | null;
    delay?: number | null;
    scheduled?: string | null;
    estimated?: string | null;
    actual?: string | null;
  } | null;
  arrival?: {
    airport?: string | null;
    timezone?: string | null;
    iata?: string | null;
    icao?: string | null;
    terminal?: string | null;
    gate?: string | null;
    baggage?: string | null;
    delay?: number | null;
    scheduled?: string | null;
    estimated?: string | null;
    actual?: string | null;
  } | null;
  aircraft?: {
    registration?: string | null;
    iata?: string | null;
    icao?: string | null;
    icao24?: string | null;
  } | null;
  live?: {
    updated?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    altitude?: number | null;
    direction?: number | null;
    speed_horizontal?: number | null;
    speed_vertical?: number | null;
    is_ground?: boolean | null;
  } | null;
};

type AviationstackResponse = {
  data?: AviationstackFlight[];
  error?: {
    code?: string;
    message?: string;
  };
};

type FlightTrackingResult = {
  kind: 'result';
  result: {
    flightNumber: string;
    flightDate: string | null;
    airline: {
      name: string | null;
      iata: string | null;
      icao: string | null;
    };
    status: string;
    departure: {
      airport: string | null;
      iata: string | null;
      icao: string | null;
      timezone: string | null;
      terminal: string | null;
      gate: string | null;
      delayMinutes: number | null;
      scheduled: string | null;
      estimated: string | null;
      actual: string | null;
    };
    arrival: {
      airport: string | null;
      iata: string | null;
      icao: string | null;
      timezone: string | null;
      terminal: string | null;
      gate: string | null;
      baggage: string | null;
      delayMinutes: number | null;
      scheduled: string | null;
      estimated: string | null;
      actual: string | null;
    };
    aircraft: {
      registration: string | null;
      iata: string | null;
      icao: string | null;
      icao24: string | null;
    };
    live: {
      isLive: boolean;
      updated: string | null;
      latitude: number | null;
      longitude: number | null;
      altitude: number | null;
      direction: number | null;
      speedHorizontal: number | null;
      speedVertical: number | null;
      isGround: boolean | null;
    };
  };
};

type FlightTrackingNotFound = {
  kind: 'not_found';
  message: string;
  flightNumber: string;
  flightDate: string | null;
};

export type SerializedFlightSearchPayload =
  | FlightTrackingResult
  | FlightTrackingNotFound;

export const normalizeFlightNumber = (value: string) =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, '');

const parseFlightNumber = (value: string) => {
  const normalized = normalizeFlightNumber(value);
  const match = normalized.match(/^([A-Z]{2,3})(\d{1,4}[A-Z]?)$/);

  if (!match) {
    return {
      normalized,
      airlineCode: undefined,
      numericFlightNumber: undefined,
    };
  }

  return {
    normalized,
    airlineCode: match[1],
    numericFlightNumber: match[2],
  };
};

export const normalizeFlightDate = (value?: string) => {
  if (!value) {
    return undefined;
  }

  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
};

const buildFallbackFlightIata = (flight: AviationstackFlight) => {
  const airlineCode = flight.airline?.iata?.trim() ?? '';
  const flightNumber = flight.flight?.number?.trim() ?? '';

  return `${airlineCode}${flightNumber}` || null;
};

const chooseBestFlightMatch = ({
  flights,
  normalizedFlightNumber,
  normalizedFlightDate,
}: {
  flights: AviationstackFlight[];
  normalizedFlightNumber: string;
  normalizedFlightDate?: string;
}) => {
  const sameFlight = flights.filter((flight) => {
    const candidate = normalizeFlightNumber(
      flight.flight?.iata ?? buildFallbackFlightIata(flight) ?? '',
    );

    return candidate === normalizedFlightNumber;
  });

  if (!sameFlight.length) {
    return null;
  }

  if (normalizedFlightDate) {
    const datedMatch = sameFlight.find(
      (flight) => flight.flight_date === normalizedFlightDate,
    );

    if (datedMatch) {
      return datedMatch;
    }
  }

  return sameFlight[0];
};

const serializeFlight = (flight: AviationstackFlight): FlightTrackingResult => ({
  kind: 'result',
  result: {
    flightNumber:
      flight.flight?.iata ?? buildFallbackFlightIata(flight) ?? 'Unknown Flight',
    flightDate: flight.flight_date ?? null,
    airline: {
      name: flight.airline?.name ?? null,
      iata: flight.airline?.iata ?? null,
      icao: flight.airline?.icao ?? null,
    },
    status: flight.flight_status ?? 'unknown',
    departure: {
      airport: flight.departure?.airport ?? null,
      iata: flight.departure?.iata ?? null,
      icao: flight.departure?.icao ?? null,
      timezone: flight.departure?.timezone ?? null,
      terminal: flight.departure?.terminal ?? null,
      gate: flight.departure?.gate ?? null,
      delayMinutes: flight.departure?.delay ?? null,
      scheduled: flight.departure?.scheduled ?? null,
      estimated: flight.departure?.estimated ?? null,
      actual: flight.departure?.actual ?? null,
    },
    arrival: {
      airport: flight.arrival?.airport ?? null,
      iata: flight.arrival?.iata ?? null,
      icao: flight.arrival?.icao ?? null,
      timezone: flight.arrival?.timezone ?? null,
      terminal: flight.arrival?.terminal ?? null,
      gate: flight.arrival?.gate ?? null,
      baggage: flight.arrival?.baggage ?? null,
      delayMinutes: flight.arrival?.delay ?? null,
      scheduled: flight.arrival?.scheduled ?? null,
      estimated: flight.arrival?.estimated ?? null,
      actual: flight.arrival?.actual ?? null,
    },
    aircraft: {
      registration: flight.aircraft?.registration ?? null,
      iata: flight.aircraft?.iata ?? null,
      icao: flight.aircraft?.icao ?? null,
      icao24: flight.aircraft?.icao24 ?? null,
    },
    live: {
      isLive: Boolean(flight.live),
      updated: flight.live?.updated ?? null,
      latitude: flight.live?.latitude ?? null,
      longitude: flight.live?.longitude ?? null,
      altitude: flight.live?.altitude ?? null,
      direction: flight.live?.direction ?? null,
      speedHorizontal: flight.live?.speed_horizontal ?? null,
      speedVertical: flight.live?.speed_vertical ?? null,
      isGround: flight.live?.is_ground ?? null,
    },
  },
});

export const serializeFlightSearchPayload = ({
  flightNumber,
  flightDate,
  providerResponse,
}: {
  flightNumber: string;
  flightDate?: string;
  providerResponse: AviationstackResponse;
}): SerializedFlightSearchPayload => {
  const selectedFlight = chooseBestFlightMatch({
    flights: providerResponse.data ?? [],
    normalizedFlightNumber: flightNumber,
    normalizedFlightDate: flightDate,
  });

  if (!selectedFlight) {
    return {
      kind: 'not_found',
      message: 'No matching flight was found for that search.',
      flightNumber,
      flightDate: flightDate ?? null,
    };
  }

  return serializeFlight(selectedFlight);
};

export const getFlightCacheTtlSeconds = (
  payload: SerializedFlightSearchPayload,
) => {
  if (payload.kind === 'not_found') {
    return 300;
  }

  const status = payload.result.status.toLowerCase();

  if (status === 'active' || status === 'scheduled') {
    return 120;
  }

  if (status === 'landed' || status === 'cancelled' || status === 'incident') {
    return 1800;
  }

  return 600;
};

const executeFlightsRequest = async (params: URLSearchParams) => {
  const env = getServerEnv();
  params.set('access_key', env.AVIATIONSTACK_API_KEY);

  const response = await fetch(`${AVIATIONSTACK_BASE_URL}/flights?${params.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    next: { revalidate: 300 },
  });

  const payload = (await response.json()) as AviationstackResponse;

  if (!response.ok) {
    const error = new Error(
      payload.error?.message ?? `aviationstack request failed with status ${response.status}`,
    ) as Error & { status?: number; code?: string };
    error.status = response.status;
    error.code = payload.error?.code;
    throw error;
  }

  if (payload.error?.message) {
    const error = new Error(payload.error.message) as Error & { code?: string };
    error.code = payload.error.code;
    throw error;
  }

  return payload;
};

export async function fetchLiveFlightsBoard(limit = 8) {
  const activeOnly = await executeFlightsRequest(
    new URLSearchParams({
      flight_status: 'active',
      limit: String(limit),
    }),
  );

  if ((activeOnly.data?.length ?? 0) > 0) {
    return activeOnly;
  }

  return executeFlightsRequest(
    new URLSearchParams({
      limit: '20',
    }),
  );
}

export function serializeLiveFlightsBoard(providerResponse: AviationstackResponse) {
  const board = (providerResponse.data ?? [])
    .filter((flight) => {
      const status = (flight.flight_status ?? '').toLowerCase();
      return ['active', 'scheduled', 'landed'].includes(status);
    })
    .filter((flight) =>
      normalizeFlightNumber(flight.flight?.iata ?? buildFallbackFlightIata(flight) ?? ''),
    )
    .slice(0, 8)
    .map<LiveBoardFlight>((flight) => ({
      flightNumber:
        flight.flight?.iata ?? buildFallbackFlightIata(flight) ?? 'Unknown Flight',
      status: flight.flight_status ?? 'unknown',
      airlineName: flight.airline?.name ?? null,
      departureAirport: flight.departure?.airport ?? null,
      departureIata: flight.departure?.iata ?? null,
      departureScheduled: flight.departure?.scheduled ?? null,
      departureTimezone: flight.departure?.timezone ?? null,
      arrivalAirport: flight.arrival?.airport ?? null,
      arrivalIata: flight.arrival?.iata ?? null,
      arrivalScheduled: flight.arrival?.scheduled ?? null,
      arrivalTimezone: flight.arrival?.timezone ?? null,
      updatedAt: flight.live?.updated ?? null,
    }));

  return {
    board,
    generatedAt: new Date().toISOString(),
  };
}

export async function fetchFlightsByNumber(query: FlightTrackerQuery) {
  const env = getServerEnv();
  const parsedFlightNumber = parseFlightNumber(query.flightNumber);
  const normalizedFlightNumber = parsedFlightNumber.normalized;

  const executeRequest = async ({
    flightDate,
    requestType,
  }: {
    flightDate?: string;
    requestType: 'iata' | 'airline-and-number';
  }) => {
    const params = new URLSearchParams({
      access_key: env.AVIATIONSTACK_API_KEY,
      limit: '25',
    });

    if (
      requestType === 'airline-and-number' &&
      parsedFlightNumber.airlineCode &&
      parsedFlightNumber.numericFlightNumber
    ) {
      params.set('airline_iata', parsedFlightNumber.airlineCode);
      params.set('flight_number', parsedFlightNumber.numericFlightNumber);
    } else {
      params.set('flight_iata', normalizedFlightNumber);
    }

    if (flightDate) {
      params.set('flight_date', flightDate);
    }

    const response = await fetch(`${AVIATIONSTACK_BASE_URL}/flights?${params.toString()}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      next: { revalidate: 60 },
    });

    const payload = (await response.json()) as AviationstackResponse;

    if (!response.ok) {
      const error = new Error(
        payload.error?.message ?? `aviationstack request failed with status ${response.status}`,
      ) as Error & { status?: number; code?: string };
      error.status = response.status;
      error.code = payload.error?.code;
      throw error;
    }

    if (payload.error?.message) {
      const error = new Error(payload.error.message) as Error & { code?: string };
      error.code = payload.error.code;
      throw error;
    }

    return payload;
  };

  const mergedResponses = async (flightDate?: string) => {
    const responses: AviationstackResponse[] = [];

    if (parsedFlightNumber.airlineCode && parsedFlightNumber.numericFlightNumber) {
      responses.push(
        await executeRequest({
          flightDate,
          requestType: 'airline-and-number',
        }),
      );
    }

    responses.push(
      await executeRequest({
        flightDate,
        requestType: 'iata',
      }),
    );

    const combinedData = responses.flatMap((response) => response.data ?? []);

    return {
      data: combinedData,
    } satisfies AviationstackResponse;
  };

  try {
    return await mergedResponses(query.flightDate);
  } catch (error) {
    const apiError = error as Error & { status?: number; code?: string };

    if (
      query.flightDate &&
      apiError.status === 403 &&
      apiError.code === 'function_access_restricted'
    ) {
      return mergedResponses();
    }

    throw error;
  }
}
