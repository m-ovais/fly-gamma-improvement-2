import { getServerEnv } from '@/lib/env';

const AERODATABOX_BASE_URL = 'https://aerodatabox.p.rapidapi.com';
const DEFAULT_BOARD_AIRPORTS = ['DXB', 'LHR', 'JFK', 'SIN', 'DOH', 'IST'] as const;
const DEFAULT_BOARD_AIRPORT_INFO: Record<
  (typeof DEFAULT_BOARD_AIRPORTS)[number],
  { name: string; timezone: string }
> = {
  DXB: { name: 'Dubai International', timezone: 'Asia/Dubai' },
  LHR: { name: 'Heathrow Airport', timezone: 'Europe/London' },
  JFK: { name: 'John F. Kennedy International', timezone: 'America/New_York' },
  SIN: { name: 'Singapore Changi', timezone: 'Asia/Singapore' },
  DOH: { name: 'Hamad International', timezone: 'Asia/Qatar' },
  IST: { name: 'Istanbul Airport', timezone: 'Europe/Istanbul' },
};

const PREFERRED_BOARD_AIRLINES = [
  'emirates',
  'qatar',
  'turkish',
  'british airways',
  'lufthansa',
  'singapore airlines',
  'flydubai',
  'pia',
  'pakistan international',
  'etihad',
  'air india',
  'virgin atlantic',
] as const;

const PREFERRED_BOARD_AIRPORT_CODES = new Set([
  'DXB',
  'LHR',
  'JFK',
  'SIN',
  'DOH',
  'IST',
  'KHI',
  'LHE',
  'ISB',
  'ORD',
  'FRA',
  'CDG',
]);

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

export type AirportBoardDirection = 'departures' | 'arrivals' | 'both';

export type AirportBoardFlight = {
  flightNumber: string;
  status: string;
  airlineName: string | null;
  departureAirport: string | null;
  departureIata: string | null;
  departureScheduled: string | null;
  departureTerminal: string | null;
  departureGate: string | null;
  arrivalAirport: string | null;
  arrivalIata: string | null;
  arrivalScheduled: string | null;
  arrivalTerminal: string | null;
  arrivalBaggage: string | null;
};

export type AirportDelaySnapshot = {
  totalFlights: number;
  qualifiedFlights: number;
  cancelledFlights: number;
  medianDelay: string | null;
  delayIndex: number | null;
};

type AeroDateTime = {
  utc?: string | null;
  local?: string | null;
};

type AeroAirport = {
  icao?: string | null;
  iata?: string | null;
  name?: string | null;
  shortName?: string | null;
  municipalityName?: string | null;
  countryCode?: string | null;
  timeZone?: string | null;
};

type AeroMovement = {
  airport?: AeroAirport | null;
  scheduledTime?: AeroDateTime | null;
  revisedTime?: AeroDateTime | null;
  predictedTime?: AeroDateTime | null;
  runwayTime?: AeroDateTime | null;
  terminal?: string | null;
  checkInDesk?: string | null;
  gate?: string | null;
  baggageBelt?: string | null;
  runway?: string | null;
};

type AeroAirline = {
  name?: string | null;
  iata?: string | null;
  icao?: string | null;
};

type AeroAircraft = {
  reg?: string | null;
  modeS?: string | null;
  model?: string | null;
};

type AeroLocation = {
  pressureAltitude?: number | null;
  altitude?: number | null;
  pressure?: number | null;
  groundSpeed?: number | null;
  trueTrack?: number | null;
  vsiFpm?: number | null;
  reportedAtUtc?: string | null;
  lat?: number | null;
  lon?: number | null;
};

type AeroFlight = {
  number?: string | null;
  callSign?: string | null;
  status?: string | null;
  aircraft?: AeroAircraft | null;
  airline?: AeroAirline | null;
  location?: AeroLocation | null;
  departure?: AeroMovement | null;
  arrival?: AeroMovement | null;
};

type AeroAirportFlight = AeroFlight & {
  movement?: AeroMovement | null;
};

type AeroAirportFids = {
  departures?: AeroAirportFlight[] | null;
  arrivals?: AeroAirportFlight[] | null;
};

type AeroFlightBatchDelay = {
  numTotal?: number | null;
  numQualifiedTotal?: number | null;
  numCancelled?: number | null;
  medianDelay?: string | null;
  delayIndex?: number | null;
};

type AeroAirportDelay = {
  airportIcao?: string | null;
  from?: AeroDateTime | null;
  to?: AeroDateTime | null;
  departuresDelayInformation?: AeroFlightBatchDelay | null;
  arrivalsDelayInformation?: AeroFlightBatchDelay | null;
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

export const normalizeFlightDate = (value?: string) => {
  if (!value) {
    return undefined;
  }

  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
};

export const normalizeAirportCode = (value: string) =>
  value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

const normalizeProviderStatus = (status?: string | null) => {
  const normalized = (status ?? '').toLowerCase();

  if (['enroute', 'approaching', 'departed'].includes(normalized)) {
    return 'active';
  }

  if (normalized === 'arrived') {
    return 'landed';
  }

  if (['delayed', 'diverted'].includes(normalized)) {
    return 'delayed';
  }

  if (['canceled', 'canceleduncertain'].includes(normalized)) {
    return 'cancelled';
  }

  if (['checkin', 'boarding', 'gateclosed', 'expected'].includes(normalized)) {
    return 'scheduled';
  }

  return normalized || 'unknown';
};

const getIsoFromDateTime = (value?: AeroDateTime | null) =>
  value?.local ?? value?.utc ?? null;

const getMovementDelayMinutes = (movement?: AeroMovement | null) => {
  const scheduled = getIsoFromDateTime(movement?.scheduledTime);
  const revised =
    getIsoFromDateTime(movement?.revisedTime) ??
    getIsoFromDateTime(movement?.predictedTime);

  if (!scheduled || !revised) {
    return null;
  }

  const diffMinutes = Math.round(
    (new Date(revised).getTime() - new Date(scheduled).getTime()) / 60000,
  );

  return diffMinutes > 0 ? diffMinutes : null;
};

const buildFlightDate = (flight: AeroFlight) => {
  const departureDateTime =
    getIsoFromDateTime(flight.departure?.scheduledTime) ??
    getIsoFromDateTime(flight.departure?.revisedTime) ??
    getIsoFromDateTime(flight.arrival?.scheduledTime) ??
    getIsoFromDateTime(flight.arrival?.revisedTime);

  if (!departureDateTime) {
    return null;
  }

  return departureDateTime.slice(0, 10);
};

const serializeFlight = (flight: AeroFlight): FlightTrackingResult => ({
  kind: 'result',
  result: {
    flightNumber: flight.number ?? 'Unknown Flight',
    flightDate: buildFlightDate(flight),
    airline: {
      name: flight.airline?.name ?? null,
      iata: flight.airline?.iata ?? null,
      icao: flight.airline?.icao ?? null,
    },
    status: normalizeProviderStatus(flight.status),
    departure: {
      airport: flight.departure?.airport?.name ?? null,
      iata: flight.departure?.airport?.iata ?? null,
      icao: flight.departure?.airport?.icao ?? null,
      timezone: flight.departure?.airport?.timeZone ?? null,
      terminal: flight.departure?.terminal ?? null,
      gate: flight.departure?.gate ?? null,
      delayMinutes: getMovementDelayMinutes(flight.departure),
      scheduled: getIsoFromDateTime(flight.departure?.scheduledTime),
      estimated:
        getIsoFromDateTime(flight.departure?.revisedTime) ??
        getIsoFromDateTime(flight.departure?.predictedTime),
      actual: getIsoFromDateTime(flight.departure?.runwayTime),
    },
    arrival: {
      airport: flight.arrival?.airport?.name ?? null,
      iata: flight.arrival?.airport?.iata ?? null,
      icao: flight.arrival?.airport?.icao ?? null,
      timezone: flight.arrival?.airport?.timeZone ?? null,
      terminal: flight.arrival?.terminal ?? null,
      gate: flight.arrival?.gate ?? null,
      baggage: flight.arrival?.baggageBelt ?? null,
      delayMinutes: getMovementDelayMinutes(flight.arrival),
      scheduled: getIsoFromDateTime(flight.arrival?.scheduledTime),
      estimated:
        getIsoFromDateTime(flight.arrival?.revisedTime) ??
        getIsoFromDateTime(flight.arrival?.predictedTime),
      actual: getIsoFromDateTime(flight.arrival?.runwayTime),
    },
    aircraft: {
      registration: flight.aircraft?.reg ?? null,
      iata: flight.aircraft?.model ?? null,
      icao: flight.aircraft?.model ?? null,
      icao24: flight.aircraft?.modeS ?? null,
    },
    live: {
      isLive: Boolean(flight.location),
      updated: flight.location?.reportedAtUtc ?? null,
      latitude: flight.location?.lat ?? null,
      longitude: flight.location?.lon ?? null,
      altitude: flight.location?.altitude ?? null,
      direction: flight.location?.trueTrack ?? null,
      speedHorizontal: flight.location?.groundSpeed ?? null,
      speedVertical: flight.location?.vsiFpm ?? null,
      isGround: null,
    },
  },
});

const chooseBestFlightMatch = ({
  flights,
  normalizedFlightNumber,
  normalizedFlightDate,
}: {
  flights: AeroFlight[];
  normalizedFlightNumber: string;
  normalizedFlightDate?: string;
}) => {
  const sameFlight = flights.filter((flight) => {
    const candidate = normalizeFlightNumber(flight.number ?? '');
    return candidate === normalizedFlightNumber;
  });

  if (!sameFlight.length) {
    return null;
  }

  if (normalizedFlightDate) {
    const exactDate = sameFlight.find((flight) => buildFlightDate(flight) === normalizedFlightDate);
    if (exactDate) {
      return exactDate;
    }
  }

  const ranked = sameFlight.slice().sort((left, right) => {
    const leftLive = left.location ? 1 : 0;
    const rightLive = right.location ? 1 : 0;
    if (leftLive !== rightLive) {
      return rightLive - leftLive;
    }

    const leftTime =
      Date.parse(
        getIsoFromDateTime(left.departure?.revisedTime) ??
          getIsoFromDateTime(left.departure?.scheduledTime) ??
          '',
      ) || 0;
    const rightTime =
      Date.parse(
        getIsoFromDateTime(right.departure?.revisedTime) ??
          getIsoFromDateTime(right.departure?.scheduledTime) ??
          '',
      ) || 0;

    return rightTime - leftTime;
  });

  return ranked[0] ?? null;
};

export const serializeFlightSearchPayload = ({
  flightNumber,
  flightDate,
  providerResponse,
}: {
  flightNumber: string;
  flightDate?: string;
  providerResponse: AeroFlight[];
}): SerializedFlightSearchPayload => {
  const selectedFlight = chooseBestFlightMatch({
    flights: providerResponse,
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

  if (status === 'active' || status === 'scheduled' || status === 'delayed') {
    return 120;
  }

  if (status === 'landed' || status === 'cancelled') {
    return 1800;
  }

  return 600;
};

const buildRequestHeaders = () => {
  const env = getServerEnv();

  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-RapidAPI-Key': env.AERODATABOX_API_KEY,
    'X-RapidAPI-Host': env.AERODATABOX_API_HOST,
  };
};

const resolveBaseUrl = () => {
  const env = getServerEnv();
  const host = env.AERODATABOX_API_HOST || 'aerodatabox.p.rapidapi.com';
  return host === 'aerodatabox.p.rapidapi.com'
    ? AERODATABOX_BASE_URL
    : `https://${host}`;
};

const requestJson = async <T>(path: string, revalidateSeconds: number) => {
  const response = await fetch(`${resolveBaseUrl()}${path}`, {
    method: 'GET',
    headers: buildRequestHeaders(),
    next: { revalidate: revalidateSeconds },
  });

  if (response.status === 204) {
    return null;
  }

  let payload: T | { message?: string; title?: string } | null = null;

  try {
    payload = (await response.json()) as T | { message?: string; title?: string };
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errorMessage =
      (payload as { message?: string; title?: string } | null)?.message ??
      (payload as { message?: string; title?: string } | null)?.title ??
      `AeroDataBox request failed with status ${response.status}`;
    throw new Error(errorMessage);
  }

  return payload as T | null;
};

export async function fetchFlightsByNumber(query: FlightTrackerQuery) {
  const normalizedFlightNumber = normalizeFlightNumber(query.flightNumber);
  const normalizedFlightDate = normalizeFlightDate(query.flightDate);
  const dateRole = 'Departure';

  if (normalizedFlightDate) {
    const payload =
      (await requestJson<AeroFlight[]>(
        `/flights/Number/${encodeURIComponent(normalizedFlightNumber)}/${normalizedFlightDate}?dateLocalRole=${dateRole}&withLocation=true`,
        60,
      )) ?? [];

    return payload;
  }

  return (
    (await requestJson<AeroFlight[]>(
      `/flights/Number/${encodeURIComponent(normalizedFlightNumber)}?dateLocalRole=${dateRole}&withLocation=true`,
      60,
    )) ?? []
  );
}

const mapBoardFlight = (
  flight: AeroAirportFlight,
  requestedAirportIata: string,
): LiveBoardFlight | null => {
  const departureMovement = flight.departure ?? flight.movement ?? null;
  const arrivalMovement = flight.arrival ?? null;
  const requestedAirportInfo =
    DEFAULT_BOARD_AIRPORT_INFO[
      requestedAirportIata as keyof typeof DEFAULT_BOARD_AIRPORT_INFO
    ];
  const arrivalAirportRef = arrivalMovement?.airport;

  const departureAirport = requestedAirportInfo?.name ?? requestedAirportIata;
  const departureIata = requestedAirportIata;
  const arrivalAirport = arrivalAirportRef?.name ?? null;
  const arrivalIata = arrivalAirportRef?.iata ?? null;

  if (!flight.number || !departureIata || !arrivalIata) {
    return null;
  }

  return {
    flightNumber: flight.number,
    status: normalizeProviderStatus(flight.status),
    airlineName: flight.airline?.name ?? null,
    departureAirport,
    departureIata,
    departureScheduled:
      getIsoFromDateTime(departureMovement?.scheduledTime) ??
      getIsoFromDateTime(departureMovement?.revisedTime),
    departureTimezone: requestedAirportInfo?.timezone ?? null,
    arrivalAirport,
    arrivalIata,
    arrivalScheduled:
      getIsoFromDateTime(arrivalMovement?.scheduledTime) ??
      getIsoFromDateTime(arrivalMovement?.revisedTime),
    arrivalTimezone: arrivalAirportRef?.timeZone ?? null,
    updatedAt: flight.location?.reportedAtUtc ?? null,
  };
};

const mapAirportBoardFlight = ({
  flight,
  requestedAirportCode,
  movementDirection,
}: {
  flight: AeroAirportFlight;
  requestedAirportCode: string;
  movementDirection: 'departures' | 'arrivals';
}): AirportBoardFlight | null => {
  const movement = flight.movement ?? null;
  const departureMovement =
    movementDirection === 'departures'
      ? movement ?? flight.departure ?? null
      : flight.departure ?? null;
  const arrivalMovement =
    movementDirection === 'arrivals'
      ? movement ?? flight.arrival ?? null
      : flight.arrival ?? null;

  if (!flight.number) {
    return null;
  }

  return {
    flightNumber: flight.number,
    status: normalizeProviderStatus(flight.status),
    airlineName: flight.airline?.name ?? null,
    departureAirport:
      movementDirection === 'departures'
        ? departureMovement?.airport?.name ?? requestedAirportCode
        : departureMovement?.airport?.name ?? null,
    departureIata:
      movementDirection === 'departures'
        ? departureMovement?.airport?.iata ?? requestedAirportCode
        : departureMovement?.airport?.iata ?? null,
    departureScheduled:
      getIsoFromDateTime(departureMovement?.scheduledTime) ??
      getIsoFromDateTime(departureMovement?.revisedTime),
    departureTerminal: departureMovement?.terminal ?? null,
    departureGate: departureMovement?.gate ?? null,
    arrivalAirport:
      movementDirection === 'arrivals'
        ? arrivalMovement?.airport?.name ?? requestedAirportCode
        : arrivalMovement?.airport?.name ?? null,
    arrivalIata:
      movementDirection === 'arrivals'
        ? arrivalMovement?.airport?.iata ?? requestedAirportCode
        : arrivalMovement?.airport?.iata ?? null,
    arrivalScheduled:
      getIsoFromDateTime(arrivalMovement?.scheduledTime) ??
      getIsoFromDateTime(arrivalMovement?.revisedTime),
    arrivalTerminal: arrivalMovement?.terminal ?? null,
    arrivalBaggage: arrivalMovement?.baggageBelt ?? null,
  };
};

const mapAirportDelaySnapshot = (
  batch?: AeroFlightBatchDelay | null,
): AirportDelaySnapshot => ({
  totalFlights: batch?.numTotal ?? 0,
  qualifiedFlights: batch?.numQualifiedTotal ?? 0,
  cancelledFlights: batch?.numCancelled ?? 0,
  medianDelay: batch?.medianDelay ?? null,
  delayIndex: typeof batch?.delayIndex === 'number' ? batch.delayIndex : null,
});

export async function fetchLiveFlightsBoard(limit = 8) {
  const flights: LiveBoardFlight[] = [];
  const seenFlightKeys = new Set<string>();

  for (const airport of DEFAULT_BOARD_AIRPORTS) {
    if (flights.length >= limit) {
      break;
    }

    const payload =
      (await requestJson<AeroAirportFids>(
        `/flights/airports/Iata/${airport}?direction=Departure&withCancelled=false&withCodeshared=false&withPrivate=false&offsetMinutes=-30&durationMinutes=240`,
        300,
      )) ?? { departures: [] };

    for (const item of payload.departures ?? []) {
      const mapped = mapBoardFlight(item, airport);
      if (mapped) {
        const dedupeKey = `${mapped.flightNumber}:${mapped.departureScheduled ?? mapped.arrivalScheduled ?? airport}`;
        if (seenFlightKeys.has(dedupeKey)) {
          continue;
        }
        seenFlightKeys.add(dedupeKey);
        flights.push(mapped);
      }
    }
  }

  const scored = flights
    .map((flight) => {
      let score = 0;
      const airline = (flight.airlineName ?? '').toLowerCase();

      if (flight.status === 'active') score += 40;
      if (flight.status === 'delayed') score += 26;
      if (flight.status === 'scheduled') score += 14;
      if (flight.status === 'landed') score += 6;

      if (PREFERRED_BOARD_AIRLINES.some((keyword) => airline.includes(keyword))) {
        score += 28;
      }

      if (
        flight.departureIata &&
        PREFERRED_BOARD_AIRPORT_CODES.has(flight.departureIata.toUpperCase())
      ) {
        score += 10;
      }

      if (
        flight.arrivalIata &&
        PREFERRED_BOARD_AIRPORT_CODES.has(flight.arrivalIata.toUpperCase())
      ) {
        score += 10;
      }

      if (
        flight.departureIata &&
        flight.arrivalIata &&
        ['DXB', 'DOH', 'IST', 'LHR', 'JFK', 'SIN'].includes(flight.departureIata.toUpperCase()) &&
        ['DXB', 'DOH', 'IST', 'LHR', 'JFK', 'SIN', 'KHI', 'LHE', 'ISB'].includes(
          flight.arrivalIata.toUpperCase(),
        )
      ) {
        score += 18;
      }

      return { flight, score };
    })
    .sort((left, right) => right.score - left.score)
    .slice(0, limit)
    .map((entry) => entry.flight);

  return scored;
}

export function serializeLiveFlightsBoard(providerResponse: LiveBoardFlight[]) {
  return {
    board: providerResponse.slice(0, 8),
    generatedAt: new Date().toISOString(),
  };
}

export async function fetchAirportBoard({
  airportCode,
  direction,
}: {
  airportCode: string;
  direction: AirportBoardDirection;
}) {
  const normalizedAirportCode = normalizeAirportCode(airportCode);
  const requestBoard = async (providerDirection: 'Departure' | 'Arrival') =>
    (await requestJson<AeroAirportFids>(
      `/flights/airports/Iata/${encodeURIComponent(normalizedAirportCode)}?direction=${providerDirection}&withCancelled=false&withCodeshared=false&withPrivate=false&offsetMinutes=-60&durationMinutes=480`,
      180,
    )) ?? {};

  if (direction === 'both') {
    const [departuresPayload, arrivalsPayload] = await Promise.all([
      requestBoard('Departure'),
      requestBoard('Arrival'),
    ]);

    return [
      ...((departuresPayload.departures ?? [])
        .map((flight) =>
          mapAirportBoardFlight({
            flight,
            requestedAirportCode: normalizedAirportCode,
            movementDirection: 'departures',
          }),
        )
        .filter(Boolean) as AirportBoardFlight[]),
      ...((arrivalsPayload.arrivals ?? [])
        .map((flight) =>
          mapAirportBoardFlight({
            flight,
            requestedAirportCode: normalizedAirportCode,
            movementDirection: 'arrivals',
          }),
        )
        .filter(Boolean) as AirportBoardFlight[]),
    ];
  }

  const payload = await requestBoard(direction === 'arrivals' ? 'Arrival' : 'Departure');

  if (direction === 'arrivals') {
    return (payload.arrivals ?? [])
      .map((flight) =>
        mapAirportBoardFlight({
          flight,
          requestedAirportCode: normalizedAirportCode,
          movementDirection: 'arrivals',
        }),
      )
      .filter(Boolean) as AirportBoardFlight[];
  }

  if (direction === 'departures') {
    return (payload.departures ?? [])
      .map((flight) =>
        mapAirportBoardFlight({
          flight,
          requestedAirportCode: normalizedAirportCode,
          movementDirection: 'departures',
        }),
      )
      .filter(Boolean) as AirportBoardFlight[];
  }

  return [];
}

export function serializeAirportBoard({
  airportCode,
  direction,
  flights,
}: {
  airportCode: string;
  direction: AirportBoardDirection;
  flights: AirportBoardFlight[];
}) {
  return {
    kind: 'airport_board' as const,
    airportCode,
    direction,
    generatedAt: new Date().toISOString(),
    board: flights.slice(0, 8),
  };
}

export async function fetchAirportDelays(airportCode: string) {
  const normalizedAirportCode = normalizeAirportCode(airportCode);

  return await requestJson<AeroAirportDelay>(
    `/airports/Iata/${encodeURIComponent(normalizedAirportCode)}/delays`,
    300,
  );
}

export function serializeAirportDelays({
  airportCode,
  providerResponse,
}: {
  airportCode: string;
  providerResponse: AeroAirportDelay | null;
}) {
  return {
    kind: 'airport_delays' as const,
    airportCode,
    airportIcao: providerResponse?.airportIcao ?? null,
    generatedAt: new Date().toISOString(),
    from: getIsoFromDateTime(providerResponse?.from) ?? null,
    to: getIsoFromDateTime(providerResponse?.to) ?? null,
    departures: mapAirportDelaySnapshot(providerResponse?.departuresDelayInformation),
    arrivals: mapAirportDelaySnapshot(providerResponse?.arrivalsDelayInformation),
  };
}
