'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertCircle,
  ArrowRight,
  BellRing,
  Building2,
  CheckCircle2,
  Globe,
  Hotel,
  History,
  Hourglass,
  Loader2,
  Lock,
  Navigation,
  Plane,
  Radar,
  Search,
  Tag,
  TrendingUp,
  X,
  XCircle,
  Zap,
} from 'lucide-react';

type HeroTab = {
  id: 'tracker' | 'hotels' | 'flights' | 'packages';
  label: string;
  icon: LucideIcon;
};

type ServiceCardItem = {
  title: string;
  status: string;
  desc: string;
  icon: LucideIcon;
};

type DealCardItem = {
  location: string;
  type: 'Flight' | 'Hotel';
};

type FlightPath = {
  id: number;
  direction: 'right' | 'left';
  duration: number;
  delay: number;
  top: string;
  size: number;
  opacity: number;
  rotation: number;
};

type TrackerModeId = 'status' | 'history' | 'airport' | 'delays' | 'alerts';

type TrackerSuccessPayload = {
  ok: true;
  cached: boolean;
  source: 'live' | 'memory' | 'database';
  cachedAt: string;
  cachedUntil: string;
  kind: 'result' | 'not_found';
  result?: {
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
  message?: string;
  flightNumber?: string;
  flightDate?: string | null;
};

type AirportBoardSuccessPayload = {
  ok: true;
  cached: boolean;
  source: 'live' | 'memory' | 'database';
  cachedAt: string;
  cachedUntil: string;
  kind: 'airport_board';
  airportCode: string;
  direction: 'departures' | 'arrivals' | 'both';
  generatedAt: string;
  board: Array<{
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
  }>;
};

type AirportDelaysSuccessPayload = {
  ok: true;
  cached: boolean;
  source: 'live' | 'memory' | 'database';
  cachedAt: string;
  cachedUntil: string;
  kind: 'airport_delays';
  airportCode: string;
  airportIcao: string | null;
  generatedAt: string;
  from: string | null;
  to: string | null;
  departures: {
    totalFlights: number;
    qualifiedFlights: number;
    cancelledFlights: number;
    medianDelay: string | null;
    delayIndex: number | null;
  };
  arrivals: {
    totalFlights: number;
    qualifiedFlights: number;
    cancelledFlights: number;
    medianDelay: string | null;
    delayIndex: number | null;
  };
};

type TrackerErrorPayload = {
  ok: false;
  error: string;
};

type TrackerSuccessResponse =
  | TrackerSuccessPayload
  | AirportBoardSuccessPayload
  | AirportDelaysSuccessPayload;

type LiveBoardSuccessPayload = {
  ok: true;
  cached: boolean;
  source: 'live' | 'memory' | 'database';
  cachedAt: string;
  cachedUntil: string;
  generatedAt: string;
  board: Array<{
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
  }>;
};

type LiveBoardErrorPayload = {
  ok: false;
  error: string;
};

const HERO_TABS: HeroTab[] = [
  { id: 'tracker', label: 'Tracker', icon: Navigation },
  { id: 'hotels', label: 'Hotels', icon: Hotel },
  { id: 'flights', label: 'Flights', icon: Plane },
  { id: 'packages', label: 'Packages', icon: Globe },
];

const SERVICE_CARDS: ServiceCardItem[] = [
  {
    title: 'All-in-One Booking',
    status: 'Platform',
    desc: 'Flights, hotels, and packages - no switching platforms.',
    icon: Globe,
  },
  {
    title: 'Smart Flight Tracking',
    status: 'Real-Time',
    desc: 'Stay updated with real-time flight changes and insights.',
    icon: Navigation,
  },
  {
    title: 'Curated Travel Deals',
    status: 'Handpicked',
    desc: "Handpicked deals so you don't waste time searching.",
    icon: Tag,
  },
  {
    title: 'Fast & Simple Planning',
    status: 'Efficient',
    desc: 'Book your entire trip in minutes, not hours.',
    icon: Zap,
  },
];

const LIVE_DEALS: DealCardItem[] = [
  { location: 'London to NYC', type: 'Flight' },
  { location: 'Bali Luxury Resort', type: 'Hotel' },
  { location: 'Paris to Rome', type: 'Flight' },
];

const PLATFORM_LINKS = ['Flight Tracker', 'Hotel Search'];
const COMING_SOON_LINKS = ['Price Alerts', 'Mobile App', 'Airport Maps', 'Loyalty Hub'];
const ANNOUNCEMENT_ITEMS = [
  'Next-Gen Travel Intelligence',
  'Real-Time Flight Tracking',
  'Smarter Global Travel Signals',
];

const TRACKER_MODE_TABS: Array<{
  id: TrackerModeId;
  label: string;
  icon: LucideIcon;
}> = [
  { id: 'status', label: 'Status', icon: Radar },
  { id: 'history', label: 'History', icon: History },
  { id: 'airport', label: 'Airport', icon: Building2 },
  { id: 'delays', label: 'Delays', icon: Hourglass },
  { id: 'alerts', label: 'Alert', icon: BellRing },
];

const TRACKER_MODE_CONFIG: Record<
  TrackerModeId,
  {
    hint: string;
    isLive: boolean;
    fields: Array<
      | {
          key: 'flightNumber' | 'date' | 'airportCode' | 'email';
          label: string;
          placeholder?: string;
          type?: 'text' | 'date' | 'email';
        }
      | {
          key: 'direction';
          label: string;
          options: Array<{ value: string; label: string }>;
        }
    >;
  }
> = {
  status: {
    hint: 'Enter a flight number - e.g. PK301, EK202, QR548',
    isLive: true,
    fields: [
      {
        key: 'flightNumber',
        label: 'Flight number',
        placeholder: 'e.g. PK301',
        type: 'text',
      },
    ],
  },
  history: {
    hint: 'Look up past records for this flight on a specific date',
    isLive: true,
    fields: [
      {
        key: 'flightNumber',
        label: 'Flight number',
        placeholder: 'e.g. PK301',
        type: 'text',
      },
      {
        key: 'date',
        label: 'Date',
        type: 'date',
      },
    ],
  },
  airport: {
    hint: 'Track live arrivals, departures, or both using an airport IATA code',
    isLive: true,
    fields: [
      {
        key: 'airportCode',
        label: 'Airport code',
        placeholder: 'e.g. KHI',
        type: 'text',
      },
      {
        key: 'direction',
        label: 'Direction',
        options: [
          { value: 'departures', label: 'Departures' },
          { value: 'arrivals', label: 'Arrivals' },
          { value: 'both', label: 'Both' },
        ],
      },
    ],
  },
  delays: {
    hint: 'View live airport delay pressure and cancellation intensity',
    isLive: true,
    fields: [
      {
        key: 'airportCode',
        label: 'Airport code',
        placeholder: 'e.g. KHI',
        type: 'text',
      },
    ],
  },
  alerts: {
    hint: 'Flight alerts will be unlocked in the next FlyGamma release',
    isLive: false,
    fields: [
      {
        key: 'flightNumber',
        label: 'Flight number',
        placeholder: 'e.g. PK301',
        type: 'text',
      },
      {
        key: 'email',
        label: 'Email',
        placeholder: 'you@example.com',
        type: 'email',
      },
    ],
  },
};

const createFlightPaths = (): FlightPath[] =>
  Array.from({ length: 45 }, (_, index) => {
    const direction = Math.random() > 0.5 ? 'right' : 'left';
    const depth = Math.random();

    return {
      id: index,
      direction,
      duration: 40 + (1 - depth) * 80,
      delay: Math.random() * -120,
      top: `${Math.random() * 100}%`,
      size: 12 + depth * 14,
      opacity: 0.1 + depth * 0.3,
      rotation: direction === 'right' ? 45 : -135,
    };
  });

const formatIsoDateTime = (value: string | null) => {
  if (!value) {
    return 'Unavailable';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
};

const formatClock = (value: Date, timeZone?: string) =>
  new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    timeZone,
    hour12: true,
  }).format(value);

const formatAirportLabel = (airport: string | null, iata: string | null) => {
  if (!airport && !iata) {
    return 'Unavailable';
  }

  if (airport && iata) {
    return `${airport} (${iata})`;
  }

  return airport ?? iata ?? 'Unavailable';
};

const formatDelayDuration = (value: string | null) => {
  if (!value) {
    return 'Unavailable';
  }

  const match = value.match(/^(-)?(\d{2}):(\d{2}):(\d{2})$/);
  if (!match) {
    return value;
  }

  const [, negative, hours, minutes] = match;
  const prefix = negative ? '-' : '';
  const normalizedHours = Number(hours);
  const normalizedMinutes = Number(minutes);

  if (!normalizedHours && !normalizedMinutes) {
    return 'On Time';
  }

  if (!normalizedHours) {
    return `${prefix}${normalizedMinutes}m`;
  }

  return `${prefix}${normalizedHours}h ${String(normalizedMinutes).padStart(2, '0')}m`;
};

const formatDirectionLabel = (value: 'departures' | 'arrivals' | 'both') =>
  value === 'departures' ? 'Departures' : value === 'arrivals' ? 'Arrivals' : 'Arrivals + Departures';

const getDelayIndexTone = (value: number | null) => {
  if (value === null) {
    return 'bg-[#EEF9F8] text-[#2B7A78] border-[#DEF2F1]';
  }

  if (value >= 3.5) {
    return 'bg-[#FDECEC] text-[#A33A3A] border-[#F2B8B8]';
  }

  if (value >= 2) {
    return 'bg-[#FFF6E5] text-[#8A6217] border-[#E9D29C]';
  }

  return 'bg-[#DEF2F1] text-[#2B7A78] border-[#3AAFA9]/25';
};

const formatLiveBoardStatusLabel = (status: string) => {
  const normalized = status.toLowerCase();
  if (normalized === 'active') return 'Active';
  if (normalized === 'landed') return 'Landed';
  if (normalized === 'delayed') return 'Delayed';
  return 'Scheduled';
};

const getLiveBoardBadgeClass = (status: string) => {
  const normalized = status.toLowerCase();
  if (normalized === 'active') return 'bg-[#3AAFA9] text-[#FFFFFF]';
  if (normalized === 'landed') return 'bg-[#DEF2F1] text-[#2B7A78]';
  if (normalized === 'delayed') return 'bg-[#FFF3E0] text-[#E65100]';
  return 'bg-[#F3F4F6] text-[#6B7280]';
};

const getAirportDisplayName = (value: string | null, fallbackCode: string | null) => {
  if (!value) {
    return fallbackCode ?? 'Unknown';
  }

  const cleaned = value
    .replace(/\b(International|Airport|John F\. Kennedy|Hamad|Heathrow|Changi)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return cleaned || fallbackCode || value;
};

const calculateLiveBoardProgress = ({
  status,
  departureScheduled,
  arrivalScheduled,
}: {
  status: string;
  departureScheduled: string | null;
  arrivalScheduled: string | null;
}) => {
  const normalized = status.toLowerCase();
  if (normalized === 'landed') return 100;
  if (normalized === 'scheduled') return 0;
  if (normalized === 'delayed') return 18;

  if (!departureScheduled || !arrivalScheduled) {
    return normalized === 'active' ? 55 : 0;
  }

  const now = Date.now();
  const dep = new Date(departureScheduled.replace(' ', 'T')).getTime();
  const arr = new Date(arrivalScheduled.replace(' ', 'T')).getTime();

  if (!Number.isFinite(dep) || !Number.isFinite(arr) || arr <= dep) {
    return normalized === 'active' ? 55 : 0;
  }

  const progress = ((now - dep) / (arr - dep)) * 100;
  return Math.max(4, Math.min(100, Math.round(progress)));
};

const getLiveBoardMeta = (status: string, progress: number) => {
  const normalized = status.toLowerCase();
  if (normalized === 'active') return { label: `${progress}%`, className: 'text-[#3AAFA9]' };
  if (normalized === 'landed') return { label: 'On ground', className: 'text-[#2B7A78]' };
  if (normalized === 'delayed') return { label: 'Delayed', className: 'text-[#E65100]' };
  return { label: 'Not departed', className: 'text-[#8ABFBD]' };
};

function AirportBoardPanel({
  response,
}: {
  response: AirportBoardSuccessPayload;
}) {
  return (
    <div className="mt-5 rounded-[2rem] border border-[#DEF2F1] bg-[linear-gradient(180deg,#fbfffe_0%,#f4fffd_100%)] p-5 shadow-[0_20px_50px_-24px_rgba(43,122,120,0.24)]">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#3AAFA9]">
            Airport Board
          </p>
          <h3 className="mt-2 text-2xl font-black tracking-tight text-[#17252A]">
            {response.airportCode} Live {formatDirectionLabel(response.direction)}
          </h3>
          <p className="mt-1 text-sm font-medium text-[#17252A]/60">
            Real movement feed shaped into FlyGamma’s tracker rail.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#DEF2F1] bg-[#FFFFFF] px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-[#2B7A78]">
          <span className="h-2 w-2 rounded-full bg-[#3AAFA9]" />
          {response.source === 'live' ? 'Fresh board' : 'Board from cache'}
        </div>
      </div>

      {response.board.length ? (
        <div className="mt-5 grid gap-3">
          {response.board.slice(0, 6).map((item) => {
            const boardTime = item.departureScheduled ?? item.arrivalScheduled;
            const primaryTime = formatTrackerLocalParts(boardTime).time;
            const primaryDate = formatTrackerLocalParts(boardTime).date;
            const oppositeCode =
              response.direction === 'arrivals'
                ? item.departureIata
                : item.arrivalIata ?? item.departureIata;
            const routeTitle =
              response.direction === 'arrivals'
                ? `${oppositeCode ?? '--'} - ${response.airportCode}`
                : `${response.airportCode} - ${oppositeCode ?? '--'}`;
            const counterpartLabel =
              response.direction === 'arrivals'
                ? formatAirportLabel(item.departureAirport, item.departureIata)
                : formatAirportLabel(item.arrivalAirport, item.arrivalIata);

            return (
              <article
                key={`${item.flightNumber}-${boardTime ?? 'slot'}`}
                className="rounded-[1.5rem] border border-[#DEF2F1] bg-[#FFFFFF]/95 px-4 py-4 shadow-[0_12px_28px_-20px_rgba(23,37,42,0.22)]"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-lg font-black tracking-tight text-[#17252A]">
                        {routeTitle}
                      </strong>
                      <span className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] ${getStatusTone(item.status)}`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-[#17252A]/65">
                      {counterpartLabel}
                    </p>
                  </div>

                  <div className="grid gap-3 text-right md:grid-cols-[auto_auto] md:items-center">
                    <div>
                      <p className="text-base font-black text-[#17252A]">{primaryTime}</p>
                      <p className="text-xs font-medium text-[#17252A]/55">{primaryDate}</p>
                    </div>
                    <div className="inline-flex items-center justify-center rounded-full border border-[#DEF2F1] bg-[#EEF9F8] px-3 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#2B7A78]">
                      {item.airlineName ?? item.flightNumber}
                    </div>
                  </div>
                </div>

                <div className="mt-3 grid gap-2 md:grid-cols-4">
                  <div className="rounded-2xl bg-[#F7FFFE] px-3 py-3">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#17252A]/42">Flight</p>
                    <p className="mt-1 text-sm font-black text-[#17252A]">{item.flightNumber}</p>
                  </div>
                  <div className="rounded-2xl bg-[#F7FFFE] px-3 py-3">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#17252A]/42">Terminal</p>
                    <p className="mt-1 text-sm font-black text-[#17252A]">
                      {item.departureTerminal ?? item.arrivalTerminal ?? 'TBA'}
                      {item.departureGate ? ` - Gate ${item.departureGate}` : ''}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F7FFFE] px-3 py-3">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#17252A]/42">Direction</p>
                    <p className="mt-1 text-sm font-black text-[#17252A]">{formatDirectionLabel(response.direction)}</p>
                  </div>
                  <div className="rounded-2xl bg-[#F7FFFE] px-3 py-3">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#17252A]/42">Baggage</p>
                    <p className="mt-1 text-sm font-black text-[#17252A]">
                      {item.arrivalBaggage ?? 'Pending'}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 rounded-[1.5rem] border border-[#E9D29C] bg-[#FFF6E5] px-4 py-5 text-sm font-medium text-[#7B5C1C]">
          No flights were returned for this airport board window. Try another airport code or switch direction.
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#17252A]/45 md:flex-row md:items-center md:justify-between">
        <span>{formatDirectionLabel(response.direction)}</span>
        <span>Cache until {formatIsoDateTime(response.cachedUntil)}</span>
      </div>
    </div>
  );
}

function DelaySummaryPanel({
  response,
}: {
  response: AirportDelaysSuccessPayload;
}) {
  const panels = [
    { label: 'Departures', data: response.departures },
    { label: 'Arrivals', data: response.arrivals },
  ];

  return (
    <div className="mt-5 rounded-[2rem] border border-[#DEF2F1] bg-[linear-gradient(180deg,#fbfffe_0%,#f6fffd_100%)] p-5 shadow-[0_20px_50px_-24px_rgba(43,122,120,0.24)]">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#3AAFA9]">
            Delay Intelligence
          </p>
          <h3 className="mt-2 text-2xl font-black tracking-tight text-[#17252A]">
            {response.airportCode} Delay Pulse
          </h3>
          <p className="mt-1 text-sm font-medium text-[#17252A]/60">
            {response.airportIcao ? `${response.airportIcao} ICAO` : 'Airport-wide'} operational pressure across the latest AeroDataBox window.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#DEF2F1] bg-[#FFFFFF] px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-[#2B7A78]">
          <span className="h-2 w-2 rounded-full bg-[#3AAFA9]" />
          {response.source === 'live' ? 'Fresh delays' : 'Delays from cache'}
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {panels.map((panel) => (
          <article
            key={panel.label}
            className="rounded-[1.75rem] border border-[#DEF2F1] bg-[#FFFFFF]/95 p-5 shadow-[0_12px_28px_-20px_rgba(23,37,42,0.22)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#17252A]/42">
                  {panel.label}
                </p>
                <strong className="mt-2 block text-3xl font-black tracking-tight text-[#17252A]">
                  {formatDelayDuration(panel.data.medianDelay)}
                </strong>
                <p className="mt-1 text-sm font-medium text-[#17252A]/60">Median delay</p>
              </div>
              <span className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] ${getDelayIndexTone(panel.data.delayIndex)}`}>
                Delay index {panel.data.delayIndex?.toFixed(1) ?? '--'}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-[#F7FFFE] px-3 py-3">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#17252A]/42">Flights</p>
                <p className="mt-1 text-lg font-black text-[#17252A]">{panel.data.totalFlights}</p>
              </div>
              <div className="rounded-2xl bg-[#F7FFFE] px-3 py-3">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#17252A]/42">Qualified</p>
                <p className="mt-1 text-lg font-black text-[#17252A]">{panel.data.qualifiedFlights}</p>
              </div>
              <div className="rounded-2xl bg-[#F7FFFE] px-3 py-3">
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#17252A]/42">Cancelled</p>
                <p className="mt-1 text-lg font-black text-[#17252A]">{panel.data.cancelledFlights}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#17252A]/45 md:flex-row md:items-center md:justify-between">
        <span>
          Window {response.from ? formatIsoDateTime(response.from) : 'recent'} to {response.to ? formatIsoDateTime(response.to) : 'now'}
        </span>
        <span>Cache until {formatIsoDateTime(response.cachedUntil)}</span>
      </div>
    </div>
  );
}

const getStatusTone = (status: string) => {
  const normalizedStatus = status.toLowerCase();

  if (normalizedStatus === 'active') {
    return 'bg-[#3AAFA9]/15 text-[#2B7A78] border-[#3AAFA9]/30';
  }

  if (normalizedStatus === 'landed') {
    return 'bg-[#17252A]/10 text-[#17252A] border-[#17252A]/20';
  }

  if (normalizedStatus === 'cancelled' || normalizedStatus === 'incident') {
    return 'bg-[#FDECEC] text-[#A33A3A] border-[#F2B8B8]';
  }

  return 'bg-[#FFF6E5] text-[#8A6217] border-[#E9D29C]';
};

const TRACKER_AIRPORT_PROFILES = {
  KHI: {
    city: 'Karachi',
    weatherTemp: '92 F',
    weatherSummary: 'Bright day, warm air, and calm departure light',
    weatherVariant: 'sun',
    weatherTone: 'sunny-day',
  },
  LHR: {
    city: 'London',
    weatherTemp: '54 F',
    weatherSummary: 'Rainy evening with cool clouds over arrival',
    weatherVariant: 'rain',
    weatherTone: 'rainy-night',
  },
  DXB: {
    city: 'Dubai',
    weatherTemp: '84 F',
    weatherSummary: 'Warm sunrise haze over early departures',
    weatherVariant: 'sun',
    weatherTone: 'sunrise-warm',
  },
  JFK: {
    city: 'New York',
    weatherTemp: '61 F',
    weatherSummary: 'Cool evening with layered cloud cover',
    weatherVariant: 'rain',
    weatherTone: 'cloudy-evening',
  },
  SIN: {
    city: 'Singapore',
    weatherTemp: '88 F',
    weatherSummary: 'Humid daylight with soft tropical cloud',
    weatherVariant: 'sun',
    weatherTone: 'humid-day',
  },
} satisfies Record<
  string,
  {
    city: string;
    weatherTemp: string;
    weatherSummary: string;
    weatherVariant: 'sun' | 'rain';
    weatherTone: 'sunny-day' | 'rainy-night' | 'sunrise-warm' | 'cloudy-evening' | 'humid-day';
  }
>;

const TRACKER_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const TRACKER_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type TrackerWeatherMood = {
  city: string;
  weatherTemp: string;
  weatherSummary: string;
  weatherVariant: 'sun' | 'rain';
  weatherTone: 'sunny-day' | 'rainy-night' | 'sunrise-warm' | 'cloudy-evening' | 'humid-day';
};

const formatTrackerLocalParts = (value: string | null) => {
  if (!value) {
    return { time: '--:--', date: 'Date TBD' };
  }

  const normalizedValue = value.replace(' ', 'T');
  const match = normalizedValue.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) {
    return { time: '--:--', date: 'Date TBD' };
  }

  const [, year, month, day, hour, minute] = match;
  const localDate = new Date(Number(year), Number(month) - 1, Number(day));

  return {
    time: `${hour}:${minute}`,
    date: `${TRACKER_WEEKDAYS[localDate.getDay()]}, ${TRACKER_MONTHS[Number(month) - 1]} ${Number(day)}`,
  };
};

const inferTrackerWeatherMood = (
  airportCode: string | null,
  isoTime: string | null,
): TrackerWeatherMood => {
  const fallback = airportCode
    ? TRACKER_AIRPORT_PROFILES[airportCode as keyof typeof TRACKER_AIRPORT_PROFILES]
    : undefined;
  const matchedHour = isoTime?.replace(' ', 'T').match(/T(\d{2}):/);
  const hour = matchedHour ? Number(matchedHour[1]) : null;

  if (!fallback) {
    return {
      city: airportCode ?? 'Airport',
      weatherTemp: '-- F',
      weatherSummary: 'Conditions unavailable',
      weatherVariant: 'sun' as const,
      weatherTone: 'sunny-day' as const,
    };
  }

  if (hour === null) {
    return fallback;
  }

  if (hour >= 5 && hour < 8) {
    return {
      ...fallback,
      weatherSummary: 'Early light with a calmer airport ramp mood',
      weatherVariant: 'sun' as const,
      weatherTone: 'sunrise-warm' as const,
    };
  }

  if (hour >= 8 && hour < 17) {
    return {
      ...fallback,
      weatherSummary: 'Clear daytime visibility across the flight window',
      weatherVariant: 'sun' as const,
      weatherTone: fallback.weatherTone === 'humid-day' ? 'humid-day' : 'sunny-day',
    };
  }

  if (hour >= 17 && hour < 21) {
    return {
      ...fallback,
      weatherSummary: 'Cooler evening tones settling in around the airport',
      weatherVariant: 'rain' as const,
      weatherTone: 'cloudy-evening' as const,
    };
  }

  return {
    ...fallback,
    weatherSummary: 'Night operations under deeper cloud and runway glow',
    weatherVariant: 'rain' as const,
    weatherTone: 'rainy-night' as const,
  };
};

function TrackerWeatherPanel({
  city,
  temp,
  summary,
  variant,
  tone,
}: {
  city: string;
  temp: string;
  summary: string;
  variant: 'sun' | 'rain';
  tone: 'sunny-day' | 'rainy-night' | 'sunrise-warm' | 'cloudy-evening' | 'humid-day';
}) {
  return (
    <section className={`fg-weather-panel fg-weather-panel-${variant} fg-weather-tone-${tone}`}>
      <div className="fg-weather-mist" aria-hidden="true" />
      <div className="fg-weather-copy">
        <span className="fg-eyebrow">{city}</span>
        <strong>{temp}</strong>
        <p>{summary}</p>
      </div>

      {variant === 'sun' ? (
        <div className="fg-sun-scene" aria-hidden="true">
          <div className="fg-sun-rays" />
          <div className="fg-sun-orbit" />
          <div className="fg-sun-core" />
          <div className="fg-sun-halo" />
          <div className="fg-sun-reflection" />
          <div className="fg-heat-line fg-heat-line-a" />
          <div className="fg-heat-line fg-heat-line-b" />
        </div>
      ) : (
        <div className="fg-storm-scene" aria-hidden="true">
          <div className="fg-moon-glow" />
          <div className="fg-moon" />
          <div className="fg-star fg-star-a" />
          <div className="fg-star fg-star-b" />
          <div className="fg-star fg-star-c" />
          <div className="fg-cloud fg-cloud-back" />
          <div className="fg-cloud fg-cloud-front" />
          <div className="fg-rain-columns">
            {Array.from({ length: 14 }).map((_, index) => (
              <span
                key={index}
                className="fg-rain-drop"
                style={
                  {
                    ['--delay' as string]: `${index * 0.18}s`,
                    ['--offset' as string]: `${(index % 7) * 12}px`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function SearchResultCardStyles() {
  return (
    <style jsx global>{`
      .fg-search-results {
        background: #f8fffe;
        border: 1px solid #def2f1;
        border-radius: 20px;
        padding: 1.5rem;
      }

      .fg-search-row {
        background: #ffffff;
        border: 1px solid #def2f1;
        border-radius: 14px;
        margin-bottom: 10px;
        overflow: hidden;
        transition: border-color 0.2s;
      }

      .fg-search-row:last-child {
        margin-bottom: 0;
      }

      .fg-search-row.open {
        border-color: #3aafa9;
      }

      .fg-search-row-head {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px 18px;
        cursor: pointer;
        user-select: none;
        flex-wrap: wrap;
      }

      .fg-search-route-label {
        font-size: 15px;
        font-weight: 700;
        color: #17252a;
        flex: 1;
        min-width: 120px;
      }

      .fg-search-route-sub {
        font-size: 11px;
        color: #8abfbd;
        margin-top: 2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 340px;
      }

      .fg-search-times {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        font-weight: 600;
        color: #17252a;
        white-space: nowrap;
      }

      .fg-search-times span {
        color: #8abfbd;
        font-weight: 400;
      }

      .fg-search-date {
        font-size: 11px;
        color: #8abfbd;
        white-space: nowrap;
        margin-left: 4px;
      }

      .fg-search-pill {
        font-size: 11px;
        font-weight: 600;
        padding: 4px 11px;
        border-radius: 999px;
        white-space: nowrap;
      }

      .fg-search-pill-ontime {
        background: #def2f1;
        color: #0f6e56;
      }

      .fg-search-pill-delayed {
        background: #fff3e0;
        color: #854f0b;
      }

      .fg-search-pill-active {
        background: #3aafa9;
        color: #ffffff;
      }

      .fg-search-pill-landed {
        background: #eaf3de;
        color: #3b6d11;
      }

      .fg-search-pill-scheduled {
        background: #f3f4f6;
        color: #6b7280;
      }

      .fg-search-toggle {
        font-size: 12px;
        font-weight: 500;
        color: #3aafa9;
        border: 1px solid #def2f1;
        border-radius: 999px;
        padding: 5px 14px;
        background: #ffffff;
        cursor: pointer;
        transition: background 0.15s;
        white-space: nowrap;
        flex-shrink: 0;
      }

      .fg-search-toggle:hover {
        background: #f0fafa;
      }

      .fg-search-body {
        border-top: 1px solid #def2f1;
        padding: 20px 18px;
        display: none;
      }

      .fg-search-row.open .fg-search-body {
        display: block;
      }

      .fg-airline-row {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 18px;
      }

      .fg-airline-logo {
        width: 38px;
        height: 38px;
        border-radius: 8px;
        background: #f0fafa;
        border: 1px solid #def2f1;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 700;
        color: #3aafa9;
        flex-shrink: 0;
      }

      .fg-airline-name {
        font-size: 14px;
        font-weight: 700;
        color: #17252a;
      }

      .fg-airline-sub {
        font-size: 11px;
        color: #8abfbd;
        margin-top: 1px;
      }

      .fg-live-badge {
        margin-left: auto;
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 600;
        padding: 5px 12px;
        border-radius: 999px;
        flex-shrink: 0;
      }

      .fg-live-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: currentColor;
        display: inline-block;
      }

      .fg-live-air {
        background: #3aafa9;
        color: #ffffff;
      }

      .fg-live-ontime {
        background: #def2f1;
        color: #0f6e56;
      }

      .fg-live-delayed {
        background: #fff3e0;
        color: #854f0b;
      }

      .fg-live-landed {
        background: #eaf3de;
        color: #3b6d11;
      }

      .fg-time-strip {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        background: #f8fffe;
        border: 1px solid #def2f1;
        border-radius: 12px;
        padding: 16px 18px;
        margin-bottom: 14px;
      }

      .fg-time-airport {
        display: flex;
        flex-direction: column;
      }

      .fg-time-airport.right {
        align-items: flex-end;
      }

      .fg-time-code {
        font-size: 22px;
        font-weight: 700;
        color: #17252a;
        letter-spacing: -0.02em;
      }

      .fg-time-city {
        font-size: 11px;
        color: #8abfbd;
        margin-top: 1px;
      }

      .fg-time-clock {
        font-size: 18px;
        font-weight: 700;
        color: #17252a;
        margin-top: 6px;
      }

      .fg-time-date {
        font-size: 11px;
        color: #8abfbd;
      }

      .fg-time-meta {
        font-size: 11px;
        color: #3aafa9;
        margin-top: 3px;
        font-weight: 500;
      }

      .fg-time-meta.warn {
        color: #854f0b;
      }

      .fg-time-mid {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 0 16px;
      }

      .fg-time-plane {
        font-size: 18px;
        color: #3aafa9;
      }

      .fg-time-duration {
        font-size: 12px;
        font-weight: 600;
        color: #17252a;
      }

      .fg-time-duration-sub {
        font-size: 10px;
        color: #8abfbd;
      }

      .fg-progress-wrap {
        margin-bottom: 14px;
      }

      .fg-progress-labels {
        display: flex;
        justify-content: space-between;
        font-size: 10px;
        color: #8abfbd;
        margin-bottom: 5px;
        font-weight: 500;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }

      .fg-progress-track {
        height: 5px;
        background: #eef9f8;
        border-radius: 999px;
        overflow: visible;
        position: relative;
      }

      .fg-progress-fill {
        height: 100%;
        background: #3aafa9;
        border-radius: 999px;
        position: relative;
      }

      .fg-progress-dot {
        width: 12px;
        height: 12px;
        background: #3aafa9;
        border: 2px solid #ffffff;
        border-radius: 50%;
        position: absolute;
        right: -6px;
        top: 50%;
        transform: translateY(-50%);
        box-shadow: 0 0 0 2px #3aafa9;
      }

      .fg-detail-grid-search {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
        gap: 10px;
        margin-bottom: 18px;
      }

      .fg-detail-chip {
        background: #f8fffe;
        border: 1px solid #def2f1;
        border-radius: 10px;
        padding: 10px 12px;
      }

      .fg-detail-chip-label {
        font-size: 10px;
        font-weight: 500;
        letter-spacing: 0.07em;
        text-transform: uppercase;
        color: #8abfbd;
        margin-bottom: 3px;
      }

      .fg-detail-chip-value {
        font-size: 14px;
        font-weight: 600;
        color: #17252a;
      }

      .fg-weather-strip {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-bottom: 20px;
      }

      .fg-weather-tile {
        background: #f8fffe;
        border: 1px solid #def2f1;
        border-radius: 10px;
        padding: 10px 14px;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .fg-weather-icon {
        flex-shrink: 0;
        font-size: 22px;
      }

      .fg-weather-city {
        font-size: 10px;
        color: #8abfbd;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.07em;
      }

      .fg-weather-temp {
        font-size: 16px;
        font-weight: 700;
        color: #17252a;
      }

      .fg-weather-desc {
        font-size: 11px;
        color: #8abfbd;
      }

      .fg-aff-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
        gap: 10px;
        flex-wrap: wrap;
      }

      .fg-aff-label {
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: #8abfbd;
      }

      .fg-aff-note {
        font-size: 10px;
        color: #b0d4d2;
        font-style: italic;
      }

      .fg-aff-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }

      .fg-aff-card {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 14px;
        border-radius: 10px;
        border: 1px solid #def2f1;
        background: #ffffff;
      }

      .fg-aff-icon {
        width: 34px;
        height: 34px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        font-size: 16px;
      }

      .fg-aff-icon-alt {
        background: #eef9f8;
        color: #3aafa9;
      }

      .fg-aff-icon-book {
        background: #eaf3de;
        color: #3b6d11;
      }

      .fg-aff-icon-hotel {
        background: #e6f1fb;
        color: #185fa5;
      }

      .fg-aff-icon-transport {
        background: #faeeda;
        color: #854f0b;
      }

      .fg-aff-title {
        font-size: 12px;
        font-weight: 600;
        color: #17252a;
      }

      .fg-aff-sub {
        font-size: 11px;
        color: #8abfbd;
        margin-top: 1px;
      }

      .fg-aff-partner {
        font-size: 10px;
        color: #3aafa9;
        margin-top: 2px;
        font-weight: 500;
      }

      .fg-aff-arrow {
        margin-left: auto;
        color: #def2f1;
        font-size: 14px;
        flex-shrink: 0;
      }

      @media (max-width: 600px) {
        .fg-aff-grid {
          grid-template-columns: 1fr;
        }

        .fg-detail-grid-search {
          grid-template-columns: 1fr 1fr;
        }

        .fg-weather-strip {
          grid-template-columns: 1fr;
        }

        .fg-search-results {
          padding: 1rem;
        }

        .fg-search-body {
          padding: 16px 14px;
        }

        .fg-search-row-head {
          padding: 14px;
        }

        .fg-search-date {
          display: none;
        }

        .fg-time-strip {
          grid-template-columns: 1fr;
          gap: 14px;
        }

        .fg-time-airport.right {
          align-items: flex-start;
        }
      }
    `}</style>
  );
}

function TrackerResultCardStyles() {
  return (
    <style jsx global>{`
      .fg-inline-flight-card {
        position: relative;
        width: 100%;
        overflow: hidden;
        border: 1px solid rgba(58, 175, 169, 0.22);
        border-radius: 32px;
        background: linear-gradient(180deg, #f9fffe 0%, #f5fffe 100%);
        box-shadow:
          0 26px 64px rgba(43, 122, 120, 0.14),
          0 8px 20px rgba(43, 122, 120, 0.08),
          inset 0 1px 0 rgba(255, 255, 255, 0.96);
      }

      .fg-inline-flight-card::before {
        content: '';
        position: absolute;
        inset: 0;
        background:
          radial-gradient(ellipse at top left, rgba(122, 217, 211, 0.16), transparent 42%),
          radial-gradient(ellipse at bottom right, rgba(43, 122, 120, 0.08), transparent 28%);
        pointer-events: none;
        z-index: 0;
      }

      .fg-card-live-notice {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin: 16px 0 0 18px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        background: rgba(255, 255, 255, 0.88);
        border: 1px solid rgba(58, 175, 169, 0.16);
        color: rgba(23, 37, 42, 0.72);
        position: relative;
        z-index: 3;
        box-shadow: 0 6px 16px rgba(43, 122, 120, 0.08);
      }

      .fg-card-live-notice::before {
        content: '';
        width: 6px;
        height: 6px;
        border-radius: 999px;
        background: #3AAFA9;
        box-shadow: 0 0 0 4px rgba(58, 175, 169, 0.14);
      }

      .fg-card-live-notice-mock::before {
        background: rgba(43, 122, 120, 0.38);
        box-shadow: 0 0 0 4px rgba(43, 122, 120, 0.08);
      }

      .fg-result-summary {
        position: relative;
        z-index: 1;
        padding: 12px 16px 0;
      }

      .fg-result-summary-row {
        display: grid;
        grid-template-columns: minmax(0, 1.4fr) auto;
        gap: 18px;
        align-items: center;
        padding: 14px 18px;
        border-radius: 18px 18px 0 0;
        border: 1px solid rgba(58, 175, 169, 0.18);
        border-bottom: none;
        background: linear-gradient(180deg, rgba(233, 249, 248, 0.98), rgba(239, 252, 251, 0.9));
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.92);
      }

      .fg-result-route { min-width: 0; }
      .fg-result-route strong {
        display: block;
        color: #17252A;
        font-size: 1rem;
        font-weight: 800;
        letter-spacing: -0.03em;
      }
      .fg-result-route p {
        margin-top: 4px;
        color: rgba(23, 37, 42, 0.52);
        font-size: 0.74rem;
        line-height: 1.35;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .fg-result-rail-meta {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        justify-content: flex-end;
      }
      .fg-result-rail-times { text-align: right; }
      .fg-result-rail-times strong {
        display: block;
        color: #17252A;
        font-size: 0.95rem;
        font-weight: 800;
      }
      .fg-result-rail-times span {
        display: block;
        margin-top: 2px;
        color: rgba(23, 37, 42, 0.44);
        font-size: 0.72rem;
        font-weight: 600;
      }

      .fg-result-rail-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: flex-end;
      }

      .fg-result-pill,
      .fg-result-pill-ghost {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 32px;
        padding: 0 14px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 800;
        letter-spacing: 0.01em;
        white-space: nowrap;
      }

      .fg-result-pill {
        background: linear-gradient(135deg, #48bbb5, #2B7A78);
        color: #FFFFFF;
        box-shadow: 0 8px 18px rgba(58, 175, 169, 0.2);
      }
      .fg-result-pill-warning {
        background: #FFF6E5;
        color: #8A6217;
        box-shadow: none;
      }
      .fg-result-pill-ghost {
        background: rgba(255, 255, 255, 0.9);
        border: 1px solid rgba(58, 175, 169, 0.18);
        color: #2B7A78;
      }

      .fg-weather-row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0,1fr));
        min-height: 116px;
        overflow: visible;
        border-top: 1px solid rgba(58, 175, 169, 0.12);
      }

      .fg-weather-panel {
        position: relative;
        padding: 16px 20px;
        overflow: hidden;
      }

      .fg-weather-panel-sun.fg-weather-tone-sunny-day,
      .fg-weather-panel-sun.fg-weather-tone-sunrise-warm,
      .fg-weather-panel-sun.fg-weather-tone-humid-day {
        background:
          radial-gradient(circle at 78% 34%, rgba(255, 245, 181, 0.78), transparent 14%),
          linear-gradient(90deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 209, 95, 0.12) 28%, transparent 54%),
          linear-gradient(135deg, #f9bf47 0%, #f6a321 38%, #f08d12 62%, #d36a06 100%);
      }

      .fg-weather-panel-rain.fg-weather-tone-cloudy-evening,
      .fg-weather-panel-rain.fg-weather-tone-rainy-night {
        background:
          radial-gradient(circle at 82% 24%, rgba(206, 231, 255, 0.2), transparent 16%),
          linear-gradient(180deg, rgba(14, 27, 49, 0.22), transparent 42%),
          linear-gradient(135deg, #2c4866 0%, #1f3954 30%, #15293f 62%, #0b1828 100%);
      }

      .fg-weather-mist {
        position: absolute;
        inset: 0;
        background:
          radial-gradient(circle at 18% 18%, rgba(255,255,255,0.18), transparent 22%),
          radial-gradient(circle at 76% 72%, rgba(255,255,255,0.12), transparent 28%);
        opacity: 0.7;
        pointer-events: none;
      }

      .fg-weather-copy { position: relative; z-index: 2; max-width: 180px; }
      .fg-eyebrow {
        display: inline-block;
        color: rgba(255,255,255,0.74);
        font-size: 0.56rem;
        font-weight: 700;
        letter-spacing: 0.18em;
        text-transform: uppercase;
      }
      .fg-weather-copy strong {
        display: block;
        margin-top: 10px;
        font-size: 2.35rem;
        line-height: 1;
        font-weight: 800;
        letter-spacing: -0.06em;
        color: #ffffff;
      }
      .fg-weather-copy p {
        margin-top: 7px;
        color: rgba(255,255,255,0.78);
        font-size: 0.66rem;
        line-height: 1.35;
      }

      .fg-sun-scene, .fg-storm-scene { position: absolute; inset: 0; }
      .fg-storm-scene { overflow: hidden; }
      .fg-sun-rays {
        position: absolute; top: 0; right: 24px; width: 140px; height: 140px; border-radius: 50%;
        background: conic-gradient(from 0deg,
          rgba(255,255,255,0.28) 0deg, transparent 14deg, transparent 28deg,
          rgba(255,255,255,0.20) 42deg, transparent 58deg, transparent 76deg,
          rgba(255,255,255,0.28) 90deg, transparent 108deg, transparent 130deg,
          rgba(255,255,255,0.20) 148deg, transparent 168deg, transparent 192deg,
          rgba(255,255,255,0.26) 208deg, transparent 228deg, transparent 250deg,
          rgba(255,255,255,0.18) 264deg, transparent 284deg, transparent 310deg,
          rgba(255,255,255,0.26) 328deg, transparent 348deg);
        filter: blur(1px); opacity: 0.76; animation: fg-spinSlow 22s linear infinite;
      }
      .fg-sun-orbit {
        position: absolute; top: 22px; right: 34px; width: 96px; height: 96px; border-radius: 50%;
        border: 1px dashed rgba(255,255,255,0.30); animation: fg-spinSlow 18s linear infinite;
      }
      .fg-sun-core {
        position: absolute; top: 36px; right: 48px; width: 60px; height: 60px; border-radius: 50%;
        background: radial-gradient(circle at 34% 34%, #fffde7 0%, #fff59d 32%, #ffe082 68%, rgba(255,224,130,0.28) 100%);
        box-shadow: 0 0 0 14px rgba(255,248,192,0.18), 0 0 52px rgba(255,204,80,0.60), 0 0 90px rgba(255,204,80,0.26);
        animation: fg-sunFloat 7s ease-in-out infinite;
      }
      .fg-sun-halo {
        position: absolute; top: 16px; right: 24px; width: 130px; height: 130px; border-radius: 50%;
        background: radial-gradient(circle, rgba(255,234,130,0.40) 0%, rgba(255,200,80,0.16) 44%, transparent 70%);
        animation: fg-haloPulse 5s ease-in-out infinite;
      }
      .fg-sun-reflection {
        position: absolute; inset: auto 0 -10px 0; height: 50px;
        background: linear-gradient(180deg, rgba(255,255,255,0), rgba(255,230,130,0.16));
        clip-path: ellipse(36% 70% at 68% 0%);
      }
      .fg-heat-line {
        position: absolute; right: 150px; width: 78px; height: 14px; border-radius: 999px;
        background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,242,200,0.92), rgba(255,255,255,0));
        filter: blur(2px);
      }
      .fg-heat-line-a { top: 74px; animation: fg-breezeLine 3.8s ease-in-out infinite; }
      .fg-heat-line-b { top: 98px; width: 96px; opacity: 0.68; animation: fg-breezeLine 4.6s ease-in-out infinite reverse; }
      .fg-moon-glow {
        position: absolute; top: 6px; right: 56px; width: 104px; height: 104px; border-radius: 50%;
        background: radial-gradient(circle, rgba(150,200,234,0.22) 0%, rgba(100,160,202,0.08) 44%, transparent 72%);
        animation: fg-haloPulse 6s ease-in-out infinite;
      }
      .fg-moon {
        position: absolute; top: 30px; right: 86px; width: 38px; height: 38px; border-radius: 50%;
        background: radial-gradient(circle at 30% 30%, #e8f4f8 0%, #b0d4e8 52%, #88b8cc 100%);
        box-shadow: 0 0 30px rgba(180,222,244,0.28);
      }
      .fg-moon::after {
        content: ''; position: absolute; top: 4px; left: 14px; width: 38px; height: 38px; border-radius: 50%; background: #1a3f58;
      }
      .fg-star {
        position: absolute; width: 3px; height: 3px; border-radius: 50%;
        background: rgba(200,230,255,0.92); box-shadow: 0 0 8px rgba(200,230,255,0.40);
        animation: fg-starTwinkle 3.6s ease-in-out infinite;
      }
      .fg-star-a { top: 22px; right: 174px; }
      .fg-star-b { top: 46px; right: 142px; animation-delay: 1s; }
      .fg-star-c { top: 18px; right: 48px; animation-delay: 1.9s; }
      .fg-cloud { position: absolute; border-radius: 999px; animation: fg-cloudDrift 5.2s ease-in-out infinite; }
      .fg-cloud::before, .fg-cloud::after { content: ''; position: absolute; border-radius: 50%; background: inherit; }
      .fg-cloud-back { top: 54px; right: 36px; width: 116px; height: 30px; background: rgba(120,170,212,0.40); }
      .fg-cloud-back::before { width: 58px; height: 58px; left: 14px; bottom: 14px; }
      .fg-cloud-back::after { width: 46px; height: 46px; left: 60px; bottom: 14px; }
      .fg-cloud-front { top: 72px; right: 6px; width: 134px; height: 36px; background: rgba(190,216,236,0.82); animation-duration: 6.4s; }
      .fg-cloud-front::before { width: 62px; height: 62px; left: 18px; bottom: 16px; }
      .fg-cloud-front::after { width: 50px; height: 50px; left: 72px; bottom: 16px; }
      .fg-rain-columns { position: absolute; inset: 0; }
      .fg-rain-drop {
        position: absolute; top: -40px; right: calc(18px + var(--offset));
        width: 1.5px; height: 32px; border-radius: 999px;
        background: linear-gradient(180deg, rgba(180,220,255,0), rgba(180,220,255,0.90));
        transform: rotate(12deg);
        animation: fg-rainFall 1.45s linear infinite;
        animation-delay: var(--delay);
      }

      .fg-card-content { position: relative; z-index: 1; padding: 18px 18px 22px; }
      .fg-top-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-bottom: 18px; }
      .fg-airline-group { display: flex; align-items: center; gap: 12px; min-width: 0; }
      .fg-airline-badge {
        display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px;
        background: linear-gradient(145deg, rgba(235,251,249,0.98), rgba(222,242,241,0.9));
        border: 1px solid rgba(58,175,169,0.18); color: #2B7A78; font-size: 0.68rem; font-weight: 800; letter-spacing: 0.14em;
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.9); flex-shrink: 0;
      }
      .fg-micro-label, .fg-flight-id { letter-spacing: 0.12em; text-transform: uppercase; }
      .fg-micro-label { color: rgba(23,37,42,0.42); font-size: 0.58rem; font-weight: 700; }
      .fg-airline-group h2 { margin: 4px 0 2px; font-size: 1.04rem; font-weight: 800; line-height: 1.08; color: #17252A; }
      .fg-flight-id { color: #2B7A78; font-size: 0.58rem; font-weight: 700; letter-spacing: 0.18em; }
      .fg-meta-stack { display: grid; justify-items: end; flex-shrink: 0; }
      .fg-status-chip {
        display: inline-flex; align-items: center; gap: 7px; padding: 7px 16px; border-radius: 999px;
        background: linear-gradient(135deg, #3AAFA9, #2B7A78); border: 1px solid transparent; color: #FFFFFF;
        font-size: 0.7rem; font-weight: 700; letter-spacing: 0.01em; white-space: nowrap;
        box-shadow: 0 6px 18px rgba(58,175,169,0.18), inset 0 1px 0 rgba(255,255,255,0.18);
      }
      .fg-status-chip.fg-status-delayed {
        background: #FFF6E5; border-color: rgba(138,98,23,0.22); color: #7B5C1C; box-shadow: none;
      }

      .fg-route-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(230px, 0.9fr) minmax(0, 1fr); gap: 10px; align-items: center; }
      .fg-stop-card { padding: 18px 18px; min-height: 198px; border-radius: 20px; border: 1px solid rgba(43,122,120,0.10); }
      .fg-stop-card-primary {
        background:
          radial-gradient(ellipse at 92% 4%, rgba(255,255,255,0.14), transparent 34%),
          radial-gradient(ellipse at 4% 92%, rgba(58,175,169,0.18), transparent 38%),
          linear-gradient(158deg, #2B7A78 0%, #1a4a56 55%, #17252A 100%);
        color: #FFFFFF; border-color: transparent;
        box-shadow: 0 18px 44px rgba(43,122,120,0.26), 0 4px 12px rgba(43,122,120,0.14), inset 0 1px 0 rgba(255,255,255,0.12);
      }
      .fg-stop-card-right { text-align: right; }
      .fg-stop-card h3 { margin: 8px 0 6px; font-size: clamp(3rem, 4vw, 4rem); line-height: 0.9; letter-spacing: -0.07em; color: #FFFFFF; text-shadow: 0 2px 16px rgba(0,0,0,0.14); }
      .fg-stop-card p, .fg-stop-card span { color: rgba(23,37,42,0.68); font-size: 0.78rem; }
      .fg-stop-card-primary .fg-micro-label, .fg-stop-card-primary p, .fg-stop-card-primary span { color: rgba(255,255,255,0.72); }
      .fg-stop-card strong { display: block; margin: 18px 0 5px; font-size: 1.8rem; letter-spacing: -0.05em; color: #FFFFFF; text-shadow: 0 1px 8px rgba(0,0,0,0.12); }
      .fg-stop-support { margin-top: 16px; padding-top: 12px; border-top: 1px solid rgba(43,122,120,0.10); font-size: 0.72rem; line-height: 1.42; color: rgba(23,37,42,0.46); }
      .fg-stop-card-primary .fg-stop-support { border-top-color: rgba(255,255,255,0.12); color: rgba(255,255,255,0.62); }

      .fg-journey-core {
        min-width: 0; width: 100%; max-width: 330px; justify-self: center; padding: 18px 18px 16px; border-radius: 22px;
        background: linear-gradient(180deg, rgba(255,255,255,0.99), rgba(222,242,241,0.68));
        border: 1px solid rgba(43,122,120,0.10);
        box-shadow: 0 10px 28px rgba(43,122,120,0.08), 0 2px 6px rgba(43,122,120,0.04), inset 0 1px 0 rgba(255,255,255,0.98);
        align-self: center;
        margin-top: 26px;
      }
      .fg-journey-line { display: flex; align-items: center; justify-content: center; position: relative; }
      .fg-journey-node { width: 11px; height: 11px; border-radius: 50%; background: #3AAFA9; box-shadow: 0 0 0 3px rgba(58,175,169,0.18), 0 0 14px rgba(58,175,169,0.20); flex-shrink: 0; }
      .fg-journey-track { flex: 1 1 auto; height: 2px; background: linear-gradient(90deg, rgba(58,175,169,0.12), rgba(58,175,169,0.68), rgba(58,175,169,0.12)); border-radius: 999px; }
      .fg-journey-marker {
        position: absolute; left: var(--journey-progress); top: 50%; display: inline-grid; place-items: center;
        width: 46px; height: 46px; border-radius: 50%;
        background: linear-gradient(170deg, #ffffff, rgba(222,242,241,0.88));
        border: 1.5px solid rgba(43,122,120,0.16);
        box-shadow: 0 8px 24px rgba(43,122,120,0.14), 0 2px 6px rgba(43,122,120,0.08), inset 0 1px 0 rgba(255,255,255,0.98);
        transform: translate(-50%, -50%); transition: left 420ms ease, transform 420ms ease, color 220ms ease;
        z-index: 2; color: #2B7A78;
      }
      .fg-journey-marker svg { width: 18px; height: 18px; }
      .fg-journey-marker.fg-journey-marker-in-flight {
        box-shadow: 0 8px 24px rgba(43,122,120,0.18), 0 0 28px rgba(58,175,169,0.20), inset 0 1px 0 rgba(255,255,255,0.98);
        animation: fg-planePulse 4s ease-in-out infinite;
      }
      .fg-journey-marker.fg-journey-marker-arrived {
        background: linear-gradient(170deg, rgba(222,242,241,0.98), rgba(222,242,241,0.80));
        border-color: rgba(58,175,169,0.30);
        box-shadow: 0 0 28px rgba(58,175,169,0.20), inset 0 1px 0 rgba(255,255,255,0.98);
      }
      .fg-journey-marker.fg-journey-marker-delayed {
        color: #7B5C1C;
        background: linear-gradient(170deg, #FFF6E5, rgba(255,246,229,0.90));
        border-color: rgba(138,98,23,0.22);
      }
      .fg-journey-meta {
        display: flex; align-items: center; justify-content: space-between; margin-top: 14px;
        color: rgba(23,37,42,0.46); font-size: 0.56rem; letter-spacing: 0.08em; text-transform: uppercase;
      }
      .fg-journey-meta strong {
        color: #17252A; font-size: 1.02rem; font-weight: 800; letter-spacing: normal; text-transform: none; display: grid; justify-items: center; gap: 2px;
      }
      .fg-journey-meta strong small {
        color: rgba(23,37,42,0.46); font-size: 0.59rem; font-weight: 700; letter-spacing: 0.10em; text-transform: uppercase;
      }
      .fg-journey-remaining { margin-top: 8px; text-align: center; color: rgba(23,37,42,0.46); font-size: 0.68rem; font-weight: 700; letter-spacing: 0.03em; }
      .fg-journey-stage { margin-top: 8px; text-align: center; color: #2B7A78; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.03em; }

      .fg-detail-grid { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 10px; margin-top: 18px; }
      .fg-detail-card {
        position: relative; padding: 14px 12px 12px; border-radius: 16px;
        background: linear-gradient(180deg, rgba(255,255,255,0.98), rgba(234,247,246,0.82));
        border: 1px solid rgba(43,122,120,0.10); text-align: center; overflow: hidden;
        transition: background 140ms, border-color 140ms, box-shadow 140ms, transform 140ms;
      }
      .fg-detail-card::before {
        content: ''; position: absolute; top: 0; left: 20%; right: 20%; height: 2px; border-radius: 0 0 4px 4px;
        background: linear-gradient(90deg, #3AAFA9, #2B7A78); opacity: 0.40; transition: opacity 140ms, left 140ms, right 140ms;
      }
      .fg-detail-card:hover {
        background: linear-gradient(180deg, rgba(240,251,250,0.98), rgba(222,242,241,0.88));
        border-color: rgba(43,122,120,0.16); box-shadow: 0 6px 18px rgba(43,122,120,0.10); transform: translateY(-1px);
      }
      .fg-detail-card:hover::before { opacity: 1; left: 14px; right: 14px; }
      .fg-detail-card .fg-micro-label { display: block; text-align: center; }
      .fg-detail-card strong { display: block; margin-top: 8px; font-size: 1.08rem; font-weight: 800; text-align: center; color: #17252A; }

      @keyframes fg-sunFloat { 0%,100% { transform: translate3d(0,0,0) scale(1); } 50% { transform: translate3d(-8px,-10px,0) scale(1.06); } }
      @keyframes fg-haloPulse { 0%,100% { transform: scale(0.94); opacity: 0.72; } 50% { transform: scale(1.06); opacity: 1; } }
      @keyframes fg-spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      @keyframes fg-breezeLine { 0%,100% { transform: translateX(0); opacity: 0.50; } 50% { transform: translateX(18px); opacity: 0.94; } }
      @keyframes fg-cloudDrift { 0%,100% { transform: translateX(0); } 50% { transform: translateX(-10px); } }
      @keyframes fg-rainFall { 0% { transform: translate3d(0,-12px,0) rotate(12deg); opacity: 0; } 16% { opacity: 1; } 100% { transform: translate3d(-22px,220px,0) rotate(12deg); opacity: 0; } }
      @keyframes fg-starTwinkle { 0%,100% { transform: scale(0.85); opacity: 0.45; } 50% { transform: scale(1.20); opacity: 1; } }
      @keyframes fg-planePulse {
        0%,100% { transform: translate(-50%,-50%); }
        50% { transform: translate(-50%, calc(-50% - 5px)); box-shadow: 0 12px 28px rgba(43,122,120,0.20), 0 0 40px rgba(58,175,169,0.20), inset 0 1px 0 rgba(255,255,255,0.98); }
      }

      @media (max-width: 980px) {
        .fg-result-summary-row,
        .fg-weather-row,
        .fg-detail-grid,
        .fg-route-layout { grid-template-columns: 1fr; }
        .fg-stop-card-right { text-align: left; }
        .fg-result-rail-meta,
        .fg-result-rail-actions { justify-content: flex-start; }
        .fg-result-rail-times { text-align: left; }
      }
      @media (max-width: 640px) {
        .fg-result-summary { padding: 12px 12px 0; }
        .fg-result-summary-row { padding: 12px 14px; gap: 10px; }
        .fg-weather-panel { min-height: 180px; }
        .fg-top-row { flex-direction: column; align-items: flex-start; }
        .fg-airline-group { align-items: flex-start; }
        .fg-card-content { padding: 16px 14px 20px; }
        .fg-stop-card { padding: 16px 14px; min-height: unset; }
        .fg-stop-card h3 { font-size: clamp(2rem, 8vw, 2.8rem); }
        .fg-stop-card strong { font-size: 1.4rem; }
        .fg-journey-core { padding: 14px 12px; }
        .fg-detail-grid { grid-template-columns: 1fr 1fr; }
      }
      @media (prefers-reduced-motion: reduce) {
        .fg-sun-core, .fg-sun-halo, .fg-sun-orbit, .fg-heat-line, .fg-cloud, .fg-rain-drop, .fg-journey-marker { animation: none; }
        .fg-detail-card:hover { transform: none; }
      }
    `}</style>
  );
}
function TechBackground() {
  const [planes] = useState<FlightPath[]>(createFlightPaths);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#FFFFFF]">
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#DEF2F1] blur-[120px] rounded-full animate-pulse opacity-70" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-[#3AAFA9]/10 blur-[100px] rounded-full" />

      <div
        className="absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            'linear-gradient(#DEF2F1 1px, transparent 1px), linear-gradient(90deg, #DEF2F1 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      {planes.map((plane) => (
        <div
          key={plane.id}
          className="absolute animate-global-flight"
          style={{
            top: plane.top,
            left: plane.direction === 'right' ? '-50px' : 'auto',
            right: plane.direction === 'left' ? '-50px' : 'auto',
            animationDuration: `${plane.duration}s`,
            animationDelay: `${plane.delay}s`,
            opacity: plane.opacity,
            ['--flight-dir' as string]:
              plane.direction === 'right' ? '120vw' : '-120vw',
          }}
        >
          <Plane
            size={plane.size}
            className="text-[#3AAFA9]"
            style={{ transform: `rotate(${plane.rotation}deg)` }}
          />
        </div>
      ))}

      <style jsx global>{`
        @keyframes global-flight {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(var(--flight-dir));
          }
        }

        .animate-global-flight {
          animation-name: global-flight;
          animation-iteration-count: infinite;
          animation-timing-function: linear;
        }
      `}</style>
    </div>
  );
}

function ServiceCard({
  icon: Icon,
  title,
  desc,
  status,
  onClick,
}: ServiceCardItem & { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="p-8 rounded-[2.5rem] bg-[#FFFFFF] border border-[#DEF2F1] hover:border-[#3AAFA9] hover:shadow-[0_10px_40px_-10px_rgba(58,175,169,0.2)] transition-all group flex flex-col items-center text-center w-full"
    >
      <div className="w-14 h-14 rounded-2xl bg-[#DEF2F1] flex items-center justify-center text-[#3AAFA9] mb-6 group-hover:scale-110 transition-transform">
        <Icon size={24} />
      </div>
      <span className="mb-2 px-3 py-1 rounded-md bg-[#DEF2F1]/50 text-[9px] font-black text-[#2B7A78] uppercase tracking-widest">
        {status}
      </span>
      <h3 className="text-xl font-bold mb-3 tracking-tight text-[#17252A] group-hover:text-[#3AAFA9] transition-colors">
        {title}
      </h3>
      <p className="text-[#17252A]/70 leading-relaxed text-sm font-medium">{desc}</p>
    </button>
  );
}

function LockedDealCard({ location, type }: DealCardItem) {
  return (
    <div className="relative bg-[#FFFFFF] border border-[#DEF2F1] rounded-3xl p-8 cursor-not-allowed overflow-hidden h-[160px] flex flex-col justify-center shadow-sm">
      <div className="blur-[2.5px] opacity-40 grayscale pointer-events-none select-none flex items-center gap-4">
        <div className="p-3 rounded-xl bg-[#DEF2F1] text-[#3AAFA9]">
          {type === 'Flight' ? <Plane size={24} /> : <Hotel size={24} />}
        </div>
        <h4 className="text-xl font-bold text-[#17252A]">{location}</h4>
      </div>

      <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#DEF2F1]/60 backdrop-blur-[1px]">
        <div className="bg-[#17252A] border border-[#17252A] px-5 py-2.5 rounded-full backdrop-blur-md flex items-center gap-2 text-xs font-black tracking-wide text-[#FFFFFF] shadow-xl">
          <Lock size={14} /> Live Deals Coming Soon
        </div>
      </div>
    </div>
  );
}

function FlightSearchResultCard({
  response,
}: {
  response: TrackerSuccessPayload;
}) {
  const [isOpen, setIsOpen] = useState(true);

  if (!response.result) {
    return null;
  }

  const { result } = response;
  const departureIso = result.departure.estimated ?? result.departure.scheduled;
  const arrivalIso = result.arrival.estimated ?? result.arrival.scheduled;
  const departureInfo = formatTrackerLocalParts(departureIso);
  const arrivalInfo = formatTrackerLocalParts(arrivalIso);
  const departureLabel = formatAirportLabel(result.departure.airport, result.departure.iata);
  const arrivalLabel = formatAirportLabel(result.arrival.airport, result.arrival.iata);
  const departureCode = result.departure.iata ?? '--';
  const arrivalCode = result.arrival.iata ?? '--';
  const delayMinutes = result.departure.delayMinutes ?? result.arrival.delayMinutes ?? 0;
  const statusLower = result.status.toLowerCase();
  const journeyMinutes =
    result.departure.scheduled && result.arrival.scheduled
      ? Math.max(
          0,
          Math.round(
            (new Date(result.arrival.scheduled.replace(' ', 'T')).getTime() -
              new Date(result.departure.scheduled.replace(' ', 'T')).getTime()) /
              60000,
          ),
        )
      : 0;
  const durationLabel =
    journeyMinutes > 0
      ? `${Math.floor(journeyMinutes / 60)}h ${String(journeyMinutes % 60).padStart(2, '0')}m`
      : 'Duration unavailable';
  const progress =
    statusLower === 'landed'
      ? 100
      : statusLower === 'delayed'
        ? 2
        : calculateLiveBoardProgress({
            status: result.status,
            departureScheduled: result.departure.scheduled,
            arrivalScheduled: result.arrival.scheduled,
          });
  const statusVariant =
    statusLower === 'active'
      ? 'active'
      : statusLower === 'landed'
        ? 'landed'
        : statusLower === 'delayed'
          ? 'delayed'
          : delayMinutes > 0
            ? 'delayed'
            : statusLower === 'scheduled'
              ? 'scheduled'
              : 'ontime';
  const pillText =
    statusVariant === 'delayed'
      ? `Delayed +${delayMinutes}m`
      : statusVariant === 'active'
        ? 'In air'
        : statusVariant === 'landed'
          ? 'Landed'
          : statusVariant === 'scheduled'
            ? 'Scheduled'
            : 'On time';
  const liveBadgeText =
    statusVariant === 'delayed'
      ? `Delayed +${delayMinutes}m`
      : statusVariant === 'active'
        ? 'In air'
        : statusVariant === 'landed'
          ? 'Landed'
          : 'On time';
  const progressLabel =
    statusVariant === 'active'
      ? `${progress}% complete`
      : statusVariant === 'landed'
        ? '100% · Landed'
        : statusVariant === 'delayed'
          ? '0% · Boarding'
          : statusVariant === 'scheduled'
            ? 'Not departed'
            : '0% · Scheduled';
  const departureMeta =
    statusVariant === 'delayed'
      ? `Delayed by ${delayMinutes}m`
      : result.departure.terminal || result.departure.gate
        ? `${result.departure.terminal ? `${result.departure.terminal}` : 'Terminal TBA'}${result.departure.gate ? ` · Gate ${result.departure.gate}` : ''}`
        : '';
  const arrivalMeta =
    statusVariant === 'delayed'
      ? `Arrival shifting`
      : result.arrival.terminal || result.arrival.baggage
        ? `${result.arrival.terminal ? `${result.arrival.terminal}` : 'Terminal TBA'}${result.arrival.baggage ? ` · ${result.arrival.baggage}` : ''}`
        : '';
  const airlineCode = (
    result.airline.iata ??
    result.airline.icao ??
    result.airline.name?.slice(0, 3) ??
    'FG'
  )
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 3)
    .toUpperCase();
  const aircraftValue =
    result.aircraft.iata ??
    result.aircraft.icao ??
    result.aircraft.registration ??
    'Aircraft unavailable';
  const altitudeValue =
    typeof result.live.altitude === 'number'
      ? `${Math.round(result.live.altitude).toLocaleString()} ft`
      : null;
  const speedValue =
    typeof result.live.speedHorizontal === 'number'
      ? `${Math.round(result.live.speedHorizontal)} kt`
      : null;
  const departureWeather = inferTrackerWeatherMood(result.departure.iata, departureIso);
  const arrivalWeather = inferTrackerWeatherMood(result.arrival.iata, arrivalIso);
  const weatherIcon = (variant: 'sun' | 'rain') => (variant === 'sun' ? '☀' : '☁');
  const weatherColor = (variant: 'sun' | 'rain') => (variant === 'sun' ? '#BA7517' : '#378ADD');
  const affiliateCards = [
    {
      icon: '↔',
      iconClass: 'fg-aff-icon-alt',
      title: 'Alternative flights',
      sub: `Other ${departureCode} → ${arrivalCode} options`,
      partner: 'Affiliate search soon',
    },
    {
      icon: '✈',
      iconClass: 'fg-aff-icon-book',
      title: 'Book this flight',
      sub: 'Affiliate booking rollout next',
      partner: 'Flight monetization soon',
    },
    {
      icon: '🏨',
      iconClass: 'fg-aff-icon-hotel',
      title: `Hotels in ${arrivalCode}`,
      sub: 'Nearby stays around arrival city',
      partner: 'Hotel partnerships soon',
    },
    {
      icon: '🚘',
      iconClass: 'fg-aff-icon-transport',
      title: 'Ground transport',
      sub: `${arrivalCode} airport onward travel`,
      partner: 'Transfer links soon',
    },
  ];

  return (
    <>
      <SearchResultCardStyles />
      <div className="mt-5">
        <div className="fg-search-results">
          <div className={`fg-search-row${isOpen ? ' open' : ''}`}>
            <div
              className="fg-search-row-head"
              onClick={() => setIsOpen((value) => !value)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setIsOpen((value) => !value);
                }
              }}
            >
              <div style={{ flex: 1, minWidth: 120 }}>
                <div className="fg-search-route-label">
                  {departureCode} → {arrivalCode}
                </div>
                <div className="fg-search-route-sub">
                  {departureLabel} / {arrivalLabel}
                </div>
              </div>
              <div className="fg-search-times">
                {departureInfo.time} <span>→</span> {arrivalInfo.time}
              </div>
              <div className="fg-search-date">{departureInfo.date}</div>
              <span className={`fg-search-pill fg-search-pill-${statusVariant}`}>{pillText}</span>
              <button
                type="button"
                className="fg-search-toggle"
                onClick={(event) => {
                  event.stopPropagation();
                  setIsOpen((value) => !value);
                }}
              >
                {isOpen ? 'Collapse ↑' : 'Expand ↓'}
              </button>
            </div>

            <div className="fg-search-body">
              <div className="fg-airline-row">
                <div className="fg-airline-logo">{airlineCode}</div>
                <div>
                  <div className="fg-airline-name">{result.airline.name ?? 'Unknown Airline'}</div>
                  <div className="fg-airline-sub">
                    {result.flightNumber} · {aircraftValue}
                  </div>
                </div>
                <div className={`fg-live-badge fg-live-${statusVariant === 'scheduled' ? 'ontime' : statusVariant}`}>
                  <span className="fg-live-dot" /> {liveBadgeText}
                </div>
              </div>

              <div className="fg-time-strip">
                <div className="fg-time-airport">
                  <div className="fg-time-code">{departureCode}</div>
                  <div className="fg-time-city">{departureLabel}</div>
                  <div className="fg-time-clock">{departureInfo.time}</div>
                  <div className="fg-time-date">{departureInfo.date}</div>
                  {departureMeta ? (
                    <div className={`fg-time-meta${statusVariant === 'delayed' ? ' warn' : ''}`}>
                      {departureMeta}
                    </div>
                  ) : null}
                </div>

                <div className="fg-time-mid">
                  <div className="fg-time-plane">✈</div>
                  <div className="fg-time-duration">{durationLabel}</div>
                  <div className="fg-time-duration-sub">
                    {statusVariant === 'active'
                      ? `${Math.max(journeyMinutes - Math.round((journeyMinutes * progress) / 100), 0)}m remaining`
                      : statusVariant === 'delayed'
                        ? 'Boarding'
                        : statusVariant === 'landed'
                          ? 'Completed'
                          : 'Scheduled'}
                  </div>
                </div>

                <div className="fg-time-airport right">
                  <div className="fg-time-code">{arrivalCode}</div>
                  <div className="fg-time-city">{arrivalLabel}</div>
                  <div className="fg-time-clock">{arrivalInfo.time}</div>
                  <div className="fg-time-date">{arrivalInfo.date}</div>
                  {arrivalMeta ? (
                    <div className={`fg-time-meta${statusVariant === 'delayed' ? ' warn' : ''}`}>
                      {arrivalMeta}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="fg-progress-wrap">
                <div className="fg-progress-labels">
                  <span>{departureCode}</span>
                  <span>{progressLabel}</span>
                  <span>{arrivalCode}</span>
                </div>
                <div className="fg-progress-track">
                  <div className="fg-progress-fill" style={{ width: `${Math.max(statusVariant === 'scheduled' ? 0 : progress, 1)}%` }}>
                    <div className="fg-progress-dot" />
                  </div>
                </div>
              </div>

              <div className="fg-detail-grid-search">
                <div className="fg-detail-chip">
                  <div className="fg-detail-chip-label">Status</div>
                  <div className="fg-detail-chip-value" style={{ color: statusVariant === 'delayed' ? '#854F0B' : statusVariant === 'active' ? '#3AAFA9' : statusVariant === 'landed' ? '#3B6D11' : '#0F6E56' }}>
                    {statusVariant === 'delayed' ? `Delayed +${delayMinutes}m` : statusVariant === 'active' ? 'On time' : statusVariant === 'landed' ? 'Landed' : 'On time'}
                  </div>
                </div>
                <div className="fg-detail-chip">
                  <div className="fg-detail-chip-label">Aircraft</div>
                  <div className="fg-detail-chip-value">{aircraftValue}</div>
                </div>
                <div className="fg-detail-chip">
                  <div className="fg-detail-chip-label">Dep. terminal</div>
                  <div className="fg-detail-chip-value">
                    {result.departure.terminal ?? '—'}{result.departure.gate ? ` · Gate ${result.departure.gate}` : ''}
                  </div>
                </div>
                <div className="fg-detail-chip">
                  <div className="fg-detail-chip-label">Arr. terminal</div>
                  <div className="fg-detail-chip-value">
                    {result.arrival.terminal ?? '—'}{result.arrival.baggage ? ` · ${result.arrival.baggage}` : ''}
                  </div>
                </div>
                {altitudeValue ? (
                  <div className="fg-detail-chip">
                    <div className="fg-detail-chip-label">Altitude</div>
                    <div className="fg-detail-chip-value">{altitudeValue}</div>
                  </div>
                ) : null}
                {speedValue ? (
                  <div className="fg-detail-chip">
                    <div className="fg-detail-chip-label">Speed</div>
                    <div className="fg-detail-chip-value">{speedValue}</div>
                  </div>
                ) : null}
              </div>

              <div className="fg-weather-strip">
                <div className="fg-weather-tile">
                  <span className="fg-weather-icon" style={{ color: weatherColor(departureWeather.weatherVariant) }}>
                    {weatherIcon(departureWeather.weatherVariant)}
                  </span>
                  <div>
                    <div className="fg-weather-city">{departureWeather.city}</div>
                    <div className="fg-weather-temp">{departureWeather.weatherTemp}</div>
                    <div className="fg-weather-desc">{departureWeather.weatherSummary}</div>
                  </div>
                </div>
                <div className="fg-weather-tile">
                  <span className="fg-weather-icon" style={{ color: weatherColor(arrivalWeather.weatherVariant) }}>
                    {weatherIcon(arrivalWeather.weatherVariant)}
                  </span>
                  <div>
                    <div className="fg-weather-city">{arrivalWeather.city}</div>
                    <div className="fg-weather-temp">{arrivalWeather.weatherTemp}</div>
                    <div className="fg-weather-desc">{arrivalWeather.weatherSummary}</div>
                  </div>
                </div>
              </div>

              <div className="fg-aff-header">
                <div className="fg-aff-label">You might also need</div>
                <div className="fg-aff-note">Affiliate connections unlock in the next FlyGamma phase</div>
              </div>
              <div className="fg-aff-grid">
                {affiliateCards.map((card) => (
                  <div key={card.title} className="fg-aff-card">
                    <div className={`fg-aff-icon ${card.iconClass}`}>{card.icon}</div>
                    <div>
                      <div className="fg-aff-title">{card.title}</div>
                      <div className="fg-aff-sub">{card.sub}</div>
                      <div className="fg-aff-partner">{card.partner}</div>
                    </div>
                    <span className="fg-aff-arrow">›</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function TrackerResultPanel({
  response,
}: {
  response: TrackerSuccessResponse | TrackerErrorPayload | null;
}) {
  if (!response) {
    return null;
  }

  if (!response.ok) {
    return (
      <div className="mt-5 rounded-3xl border border-[#F2B8B8] bg-[#FDECEC] p-5 text-left">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 text-[#A33A3A]" />
          <div>
            <p className="text-sm font-black uppercase tracking-widest text-[#A33A3A]">
              Search error
            </p>
            <p className="mt-2 text-sm font-medium text-[#7A2C2C]">{response.error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (response.kind === 'not_found') {
    return (
      <div className="mt-5 rounded-3xl border border-[#E9D29C] bg-[#FFF6E5] p-5 text-left">
        <div className="flex items-start gap-3">
          <Search className="mt-0.5 h-5 w-5 text-[#8A6217]" />
          <div className="space-y-2">
            <p className="text-sm font-black uppercase tracking-widest text-[#8A6217]">
              No flight found
            </p>
            <p className="text-sm font-medium text-[#7B5C1C]">{response.message}</p>
            <p className="text-xs font-bold uppercase tracking-wide text-[#8A6217]/70">
              Cached until {formatIsoDateTime(response.cachedUntil)}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (response.kind === 'airport_board') {
    return <AirportBoardPanel response={response} />;
  }

  if (response.kind === 'airport_delays') {
    return <DelaySummaryPanel response={response} />;
  }

  return (
    <FlightSearchResultCard
      key={`${response.cachedAt}-${response.result?.flightNumber ?? 'result'}`}
      response={response}
    />
  );
}

function LiveFlightsBoard({
  response,
  isLoading,
  userNow,
}: {
  response: LiveBoardSuccessPayload | LiveBoardErrorPayload | null;
  isLoading: boolean;
  userNow: Date;
}) {
  return (
    <section className="px-6 pb-20 relative z-10">
      <div className="mx-auto max-w-6xl rounded-[24px] border border-[#DEF2F1] bg-[#FFFFFF] px-8 py-10 shadow-[0_18px_45px_-28px_rgba(23,37,42,0.18)]">
        <div className="mb-7 flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-[7px] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#3AAFA9]">
              <span className="h-[7px] w-[7px] animate-pulse rounded-full bg-[#3AAFA9]" />
              Live flights moving now
            </div>
            <h2 className="text-[28px] font-bold leading-[1.2] text-[#000000]">
              Ongoing flights around the world
            </h2>
            <p className="mt-[0.35rem] max-w-[480px] text-[13px] text-[#8ABFBD]">
              A quick live board of active flights, cached to protect API usage while keeping the homepage useful.
            </p>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <div className="min-w-[100px] rounded-[10px] border border-[#DEF2F1] bg-[#F0FAFA] px-4 py-[9px] text-center">
              <p className="mb-[3px] text-[9px] font-semibold uppercase tracking-[0.1em] text-[#8ABFBD]">
                UTC
              </p>
              <p className="text-[17px] font-bold tracking-[-0.02em] text-[#17252A] tabular-nums">
                {formatClock(userNow, 'UTC')}
              </p>
            </div>
            <div className="min-w-[100px] rounded-[10px] border border-[#DEF2F1] bg-[#F0FAFA] px-4 py-[9px] text-center">
              <p className="mb-[3px] text-[9px] font-semibold uppercase tracking-[0.1em] text-[#8ABFBD]">
                Your time
              </p>
              <p className="text-[17px] font-bold tracking-[-0.02em] text-[#17252A] tabular-nums">
                {formatClock(userNow)}
              </p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="mt-6 flex items-center gap-3 rounded-[14px] border border-[#DEF2F1] bg-[#F0FAFA] px-5 py-4 text-sm font-bold text-[#2B7A78]">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading current flights...
          </div>
        ) : null}

        {response && !response.ok ? (
          <div className="mt-6 rounded-[14px] border border-[#F2B8B8] bg-[#FDECEC] px-5 py-4 text-sm font-medium text-[#7A2C2C]">
            {response.error}
          </div>
        ) : null}

        {response && response.ok ? (
          <>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-3">
              {response.board.map((flight) => {
                const progress = calculateLiveBoardProgress({
                  status: flight.status,
                  departureScheduled: flight.departureScheduled,
                  arrivalScheduled: flight.arrivalScheduled,
                });
                const meta = getLiveBoardMeta(flight.status, progress);
                const departureInfo = formatTrackerLocalParts(flight.departureScheduled);
                const routeFromName = getAirportDisplayName(
                  flight.departureAirport,
                  flight.departureIata,
                );
                const routeToName = getAirportDisplayName(
                  flight.arrivalAirport,
                  flight.arrivalIata,
                );

                return (
                  <article
                    key={`${flight.flightNumber}-${flight.updatedAt ?? flight.departureScheduled ?? flight.arrivalScheduled ?? 'live'}`}
                    className="flex cursor-default flex-col rounded-[14px] border border-[#DEF2F1] bg-[#FFFFFF] px-4 py-[14px] transition-[border-color,transform] duration-150 hover:-translate-y-[1px] hover:border-[#3AAFA9]"
                  >
                    <div className="mb-[10px] flex items-start justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8ABFBD]">
                        {flight.airlineName ?? 'Live carrier'}
                      </span>
                      <span
                        className={`rounded-full px-[9px] py-[3px] text-[10px] font-semibold tracking-[0.06em] ${getLiveBoardBadgeClass(
                          flight.status,
                        )}`}
                      >
                        {formatLiveBoardStatusLabel(flight.status)}
                      </span>
                    </div>

                    <div className="mb-[10px] text-[20px] font-bold tracking-[-0.02em] text-[#17252A]">
                      {flight.flightNumber}
                    </div>

                    <div className="mb-[10px] flex items-center">
                      <div className="text-left">
                        <div className="text-[13px] font-bold text-[#17252A]">
                          {flight.departureIata ?? '--'}
                        </div>
                        <div className="mt-[1px] text-[10px] text-[#8ABFBD]">{routeFromName}</div>
                      </div>
                      <div className="flex flex-1 flex-col items-center gap-[2px] px-2">
                        <div className="relative h-px w-full bg-[#DEF2F1]">
                          <Plane className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-[55%] text-[#3AAFA9]" />
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[13px] font-bold text-[#17252A]">
                          {flight.arrivalIata ?? '--'}
                        </div>
                        <div className="mt-[1px] text-[10px] text-[#8ABFBD]">{routeToName}</div>
                      </div>
                    </div>

                    {flight.status.toLowerCase() !== 'scheduled' ? (
                      <div className="mb-[10px] h-[3px] overflow-hidden rounded-full bg-[#EEF9F8]">
                        <div
                          className="h-full rounded-full bg-[#3AAFA9]"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    ) : (
                      <div className="mb-[10px] h-[13px]" />
                    )}

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[10px] text-[#8ABFBD]">Departure</div>
                        <div className="mt-[1px] text-[12px] font-semibold text-[#17252A]">
                          {departureInfo.date} · {departureInfo.time}
                        </div>
                      </div>
                      <div className={`text-right text-[11px] font-semibold ${meta.className}`}>
                        {meta.label}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-5 flex flex-col gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#17252A]/45 md:flex-row md:items-center md:justify-between">
              <span>
                {response.source === 'live' ? 'Fresh live board' : 'Board served from cache'}
              </span>
              <span>Cache until {formatIsoDateTime(response.cachedUntil)}</span>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}

export function FlyGammaLandingPage() {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState<HeroTab['id']>('tracker');
  const [activeTrackerMode, setActiveTrackerMode] = useState<TrackerModeId>('status');
  const [scrolled, setScrolled] = useState(false);
  const [showHeroModal, setShowHeroModal] = useState(false);
  const [heroEmail, setHeroEmail] = useState('');
  const [heroSubmitted, setHeroSubmitted] = useState(false);
  const [trackerFlightNumber, setTrackerFlightNumber] = useState('');
  const [trackerFlightDate, setTrackerFlightDate] = useState('');
  const [trackerAirportCode, setTrackerAirportCode] = useState('');
  const [trackerDirection, setTrackerDirection] = useState('departures');
  const [trackerAlertEmail, setTrackerAlertEmail] = useState('');
  const [trackerResponse, setTrackerResponse] = useState<
    TrackerSuccessResponse | TrackerErrorPayload | null
  >(null);
  const [isTracking, setIsTracking] = useState(false);
  const [liveBoardResponse, setLiveBoardResponse] = useState<
    LiveBoardSuccessPayload | LiveBoardErrorPayload | null
  >(null);
  const [isLiveBoardLoading, setIsLiveBoardLoading] = useState(true);
  const [userNow, setUserNow] = useState(() => new Date());

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setUserNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadLiveBoard = async () => {
      try {
        const response = await fetch('/api/tracking/live-board', { method: 'GET' });
        const payload = (await response.json()) as
          | LiveBoardSuccessPayload
          | LiveBoardErrorPayload;

        if (isMounted) {
          setLiveBoardResponse(payload);
        }
      } catch {
        if (isMounted) {
          setLiveBoardResponse({
            ok: false,
            error: 'Unable to load live flights right now.',
          });
        }
      } finally {
        if (isMounted) {
          setIsLiveBoardLoading(false);
        }
      }
    };

    void loadLiveBoard();

    return () => {
      isMounted = false;
    };
  }, []);

  const activeTrackerConfig = TRACKER_MODE_CONFIG[activeTrackerMode];
  const trackerModeIsLive = activeTrackerConfig.isLive;

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const closeHeroModal = () => {
    setShowHeroModal(false);
    setHeroSubmitted(false);
    setHeroEmail('');
  };

  const handleTrackerSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!trackerModeIsLive) {
      setTrackerResponse({
        ok: false,
        error: 'This FlyGamma search mode is coming soon. Use Status or History for live tracking right now.',
      });
      return;
    }

    if (
      (activeTrackerMode === 'status' || activeTrackerMode === 'history') &&
      !trackerFlightNumber.trim()
    ) {
      setTrackerResponse({
        ok: false,
        error: 'Enter a flight number like AA123 to start tracking.',
      });
      return;
    }

    if (
      (activeTrackerMode === 'airport' || activeTrackerMode === 'delays') &&
      !trackerAirportCode.trim()
    ) {
      setTrackerResponse({
        ok: false,
        error: 'Enter an airport IATA code like KHI, DXB, or LHR.',
      });
      return;
    }

    setIsTracking(true);

    try {
      let endpoint = '/api/tracking/flight';
      const params = new URLSearchParams();

      if (activeTrackerMode === 'status' || activeTrackerMode === 'history') {
        params.set('flightNumber', trackerFlightNumber.trim());
        if (activeTrackerMode === 'history' && trackerFlightDate) {
          params.set('flightDate', trackerFlightDate);
        }
      }

      if (activeTrackerMode === 'airport') {
        endpoint = '/api/tracking/airport';
        params.set('airportCode', trackerAirportCode.trim());
        params.set('direction', trackerDirection);
      }

      if (activeTrackerMode === 'delays') {
        endpoint = '/api/tracking/delays';
        params.set('airportCode', trackerAirportCode.trim());
      }

      const response = await fetch(`${endpoint}?${params.toString()}`, { method: 'GET' });

      const payload = (await response.json()) as TrackerSuccessResponse | TrackerErrorPayload;
      setTrackerResponse(payload);
    } catch {
      setTrackerResponse({
        ok: false,
        error: 'Unable to search right now. Please try again in a moment.',
      });
    } finally {
      setIsTracking(false);
    }
  };

  const trackerFooterLabel = isTracking
    ? 'Searching...'
    : trackerResponse?.ok
      ? trackerResponse.source === 'live'
        ? 'Live Result Ready'
        : 'Served From Cache'
      : 'Live Data Stream';

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#17252A] font-sans selection:bg-[#3AAFA9]/30 overflow-x-hidden">
      <TechBackground />

      <div className="fixed top-0 z-[60] w-full overflow-hidden border-b border-[#DEF2F1] bg-[#17252A] text-[#DEF2F1]">
        <div className="animate-flygamma-marquee flex w-max min-w-full py-2 text-[10px] font-black uppercase tracking-[0.35em]">
          {[0, 1].map((group) => (
            <div key={group} className="flex shrink-0 items-center">
              {ANNOUNCEMENT_ITEMS.map((item) => (
                <div key={`${group}-${item}`} className="flex items-center">
                  <span className="mx-10 whitespace-nowrap">{item}</span>
                  <span className="text-[#3AAFA9]/70">ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <nav
        className={`fixed top-[33px] w-full z-50 transition-all duration-500 ${
          scrolled ? 'bg-[#2B7A78] shadow-lg py-3' : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2 group cursor-pointer" onClick={scrollToTop}>
            <div
              className={`p-1.5 rounded-xl group-hover:rotate-12 transition-all shadow-md ${
                scrolled ? 'bg-[#FFFFFF] text-[#3AAFA9]' : 'bg-[#3AAFA9] text-[#FFFFFF]'
              }`}
            >
              <Plane className="w-5 h-5" />
            </div>
            <span
              className={`text-xl font-black tracking-tighter ${
                scrolled ? 'text-[#FFFFFF]' : 'text-[#17252A]'
              }`}
            >
              FlyGamma
            </span>
          </div>

          <div
            className={`hidden md:flex items-center gap-8 text-sm font-bold ${
              scrolled ? 'text-[#DEF2F1]' : 'text-[#17252A]/70'
            }`}
          >
            <button
              onClick={() => scrollToSection('services')}
              className={`transition-colors ${scrolled ? 'hover:text-[#FFFFFF]' : 'hover:text-[#3AAFA9]'}`}
            >
              Services
            </button>
            <button
              onClick={() => scrollToSection('deals')}
              className={`transition-colors ${scrolled ? 'hover:text-[#FFFFFF]' : 'hover:text-[#3AAFA9]'}`}
            >
              Deals
            </button>
            <button
              onClick={() => scrollToSection('waitlist')}
              className={`px-6 py-2.5 rounded-full font-bold transition-all shadow-lg ${
                scrolled
                  ? 'bg-[#FFFFFF] text-[#2B7A78] hover:bg-[#DEF2F1]'
                  : 'bg-[#17252A] text-[#FFFFFF] hover:bg-[#3AAFA9]'
              }`}
            >
              Get Beta Access
            </button>
          </div>
        </div>
      </nav>

      <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 px-6 z-10">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6 text-[#17252A] leading-[0.95]">
            The All-In-One <br /> Travel&nbsp;Ecosystem.
          </h1>

          <div className="flex flex-col items-center gap-3 mb-10">
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => scrollToSection('waitlist')}
                className="bg-[#17252A] text-[#FFFFFF] px-8 py-3.5 rounded-full font-bold hover:bg-[#2B7A78] transition-all shadow-xl flex items-center justify-center gap-2"
              >
                Get Beta Access
              </button>
              <button
                onClick={() => setShowHeroModal(true)}
                className="bg-[#DEF2F1] text-[#2B7A78] border border-[#3AAFA9]/30 px-8 py-3.5 rounded-full font-bold hover:bg-[#3AAFA9] hover:text-[#FFFFFF] transition-all flex items-center justify-center gap-2"
              >
                Join the Waitlist
              </button>
            </div>
            <p className="text-xs text-[#17252A]/60 font-bold tracking-wide">
              Launching soon - be the first to try it.
            </p>
          </div>

          <div className="max-w-4xl mx-auto rounded-[2rem] border-[1.5px] border-[#DEF2F1] bg-[#FFFFFF] p-4 shadow-[0_20px_60px_-15px_rgba(23,37,42,0.1)] relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-[0.07]">
              <svg viewBox="0 0 780 340" className="h-full w-full fill-none" xmlns="http://www.w3.org/2000/svg">
                <g stroke="#3AAFA9" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M55 45 L70 30 L63 45 L70 60 Z M63 45 L82 45" transform="rotate(25,63,45)" />
                  <path d="M680 55 L695 40 L688 55 L695 70 Z M688 55 L707 55" transform="rotate(-20,688,55)" />
                  <path d="M110 230 L125 215 L118 230 L125 245 Z M118 230 L137 230" transform="rotate(55,118,230)" />
                  <path d="M700 210 L715 195 L708 210 L715 225 Z M708 210 L727 210" transform="rotate(-50,708,210)" />
                  <path d="M330 22 L345 7 L338 22 L345 37 Z M338 22 L357 22" transform="rotate(10,338,22)" />
                  <path d="M440 300 L455 285 L448 300 L455 315 Z M448 300 L467 300" transform="rotate(-35,448,300)" />
                </g>
              </svg>
            </div>

            <div className="relative z-10 flex flex-wrap justify-center gap-2 rounded-full border-[1.5px] border-[#DEF2F1] bg-[#EEF9F8] p-1 mx-auto w-fit mb-6">
              {HERO_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setTrackerResponse(null);
                    }}
                    className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[#3AAFA9] text-[#FFFFFF]'
                        : 'text-[#2B7A78] hover:bg-[#3AAFA9]/8 hover:text-[#17252A]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative z-10 rounded-[1.25rem] border-[1.5px] border-[#DEF2F1] bg-[#FFFFFF] overflow-hidden">
              {activeTab === 'tracker' ? (
                <form onSubmit={handleTrackerSubmit} className="text-left">
                  <div className="flex border-b-[1.5px] border-[#DEF2F1]">
                    {TRACKER_MODE_TABS.map((mode) => {
                      const Icon = mode.icon;
                      const isActive = activeTrackerMode === mode.id;

                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => {
                            setActiveTrackerMode(mode.id);
                            setTrackerResponse(null);
                          }}
                          className={`relative flex-1 px-2 py-4 transition-colors ${
                            isActive ? 'bg-[#FFFFFF]' : 'bg-transparent hover:bg-[#f4fdfc]'
                          }`}
                        >
                          <div className="flex flex-col items-center gap-1">
                            <Icon className={`h-[18px] w-[18px] ${isActive ? 'text-[#17252A]' : 'text-[#3AAFA9]'}`} />
                            <span className={`text-[10px] font-medium uppercase tracking-[0.08em] ${isActive ? 'text-[#17252A]' : 'text-[#8ABFBD]'}`}>
                              {mode.label}
                            </span>
                          </div>
                          {isActive ? (
                            <span className="absolute bottom-0 left-[20%] right-[20%] h-[2.5px] rounded-t-[2px] bg-[#3AAFA9]" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-end gap-[10px] p-5">
                    {activeTrackerConfig.fields.map((field) => (
                      <div
                        key={field.key}
                        className={`flex min-w-[140px] flex-1 flex-col gap-1.5 ${
                          activeTrackerConfig.fields.length === 1 ? 'md:min-w-[220px]' : ''
                        }`}
                      >
                        <span className="pl-[14px] text-[10px] font-medium uppercase tracking-[0.1em] text-[#3AAFA9]">
                          {field.label}
                        </span>

                        {'options' in field ? (
                          <select
                            value={trackerDirection}
                            onChange={(event) => setTrackerDirection(event.target.value)}
                            disabled={!trackerModeIsLive}
                            className="h-[50px] w-full appearance-none rounded-full border-[1.5px] border-[#DEF2F1] bg-[#F7FFFE] px-[18px] pr-10 text-[15px] font-medium text-[#17252A] outline-none transition-colors focus:border-[#3AAFA9] focus:bg-[#FFFFFF] disabled:cursor-not-allowed disabled:text-[#8ABFBD]"
                            style={{
                              backgroundImage:
                                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%233AAFA9' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
                              backgroundRepeat: 'no-repeat',
                              backgroundPosition: 'right 16px center',
                            }}
                          >
                            {field.options.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={field.type ?? 'text'}
                            value={
                              field.key === 'flightNumber'
                                ? trackerFlightNumber
                                : field.key === 'date'
                                  ? trackerFlightDate
                                  : field.key === 'airportCode'
                                    ? trackerAirportCode
                                    : trackerAlertEmail
                            }
                            onChange={(event) => {
                              const value = event.target.value;
                              if (field.key === 'flightNumber') setTrackerFlightNumber(value);
                              if (field.key === 'date') setTrackerFlightDate(value);
                              if (field.key === 'airportCode') setTrackerAirportCode(value);
                              if (field.key === 'email') setTrackerAlertEmail(value);
                            }}
                            placeholder={field.placeholder}
                            disabled={!trackerModeIsLive}
                            className="h-[50px] w-full rounded-full border-[1.5px] border-[#DEF2F1] bg-[#F7FFFE] px-[18px] text-[15px] font-medium text-[#17252A] outline-none transition-colors placeholder:text-[#B0D4D2] focus:border-[#3AAFA9] focus:bg-[#FFFFFF] disabled:cursor-not-allowed disabled:text-[#8ABFBD]"
                          />
                        )}
                      </div>
                    ))}

                    <button
                      type={trackerModeIsLive ? 'submit' : 'button'}
                      disabled={isTracking || !trackerModeIsLive}
                      onClick={!trackerModeIsLive ? () => scrollToSection('waitlist') : undefined}
                      className="flex h-[50px] flex-shrink-0 items-center gap-2 self-end rounded-full bg-[#3AAFA9] px-[26px] text-[14px] font-medium text-[#FFFFFF] transition-all hover:bg-[#2B7A78] disabled:cursor-not-allowed disabled:bg-[#3AAFA9]/60"
                    >
                      {isTracking ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Searching
                        </>
                      ) : (
                        <>
                          <Search className="h-4 w-4" />
                          {trackerModeIsLive ? 'Search' : 'Coming Soon'}
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-2 px-[22px] pb-4 text-[11.5px] text-[#8ABFBD]">
                    <AlertCircle className="h-[13px] w-[13px] text-[#3AAFA9]" />
                    <span>{activeTrackerConfig.hint}</span>
                  </div>

                  {trackerModeIsLive ? (
                    <div className="px-5 pb-5">
                      <TrackerResultPanel response={trackerResponse} />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3 px-5 pb-6 pt-2 text-center text-sm text-[#8ABFBD]">
                      <Hourglass className="h-7 w-7 text-[#DEF2F1]" />
                      <p>{activeTrackerConfig.hint}</p>
                    </div>
                  )}
                </form>
              ) : (
                <div className="flex flex-col items-center gap-3 px-5 py-10 text-center text-sm text-[#8ABFBD]">
                  {activeTab === 'hotels' ? (
                    <Hotel className="h-8 w-8 text-[#DEF2F1]" />
                  ) : activeTab === 'flights' ? (
                    <Plane className="h-8 w-8 text-[#DEF2F1]" />
                  ) : (
                    <Globe className="h-8 w-8 text-[#DEF2F1]" />
                  )}
                  <p>
                    {activeTab === 'hotels'
                      ? 'Hotel search - coming soon'
                      : activeTab === 'flights'
                        ? 'Flight booking - coming soon'
                        : 'Package deals - coming soon'}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-3 px-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 text-[10px] font-bold text-[#17252A]/60 uppercase tracking-wide">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3AAFA9]" /> Live Flight Network
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold text-[#17252A]/60 uppercase tracking-wide">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2B7A78]" /> Smart Cache Layer
                </div>
              </div>
              <span className="text-[9px] font-black text-[#3AAFA9] uppercase tracking-[0.2em]">
                {trackerFooterLabel}
              </span>
            </div>
          </div>
        </div>
      </section>

      <LiveFlightsBoard
        response={liveBoardResponse}
        isLoading={isLiveBoardLoading}
        userNow={userNow}
      />

      <section className="py-32 px-6 relative z-10 border-t border-[#DEF2F1] bg-[#DEF2F1]/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 md:mb-20">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter text-[#17252A]">
              Travel planning should not be <br className="hidden md:block" />
              <span className="text-[#17252A]/40">this complicated.</span>
            </h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 lg:gap-10 items-stretch">
            <div className="bg-[#17252A] border border-[#17252A] rounded-[2.5rem] p-10 md:p-14 relative overflow-hidden flex flex-col shadow-2xl">
              <div className="absolute top-0 left-0 w-full h-1 bg-[#3AAFA9]" />

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#3AAFA9]/20 border border-[#3AAFA9]/30 text-[#DEF2F1] text-[10px] font-black uppercase tracking-[0.2em] w-fit mb-12">
                <span className="w-2 h-2 rounded-full bg-[#3AAFA9]" /> The Problem
              </div>

              <div className="space-y-8 flex-1 flex flex-col justify-center">
                <div className="flex items-start gap-5 opacity-80 hover:opacity-100 transition-opacity">
                  <XCircle className="w-6 h-6 text-[#3AAFA9] shrink-0 mt-1" />
                  <p className="text-xl md:text-2xl font-bold text-[#FFFFFF] tracking-tight">
                    Too many tabs, too many platforms
                  </p>
                </div>
                <div className="flex items-start gap-5 opacity-80 hover:opacity-100 transition-opacity">
                  <AlertCircle className="w-6 h-6 text-[#3AAFA9] shrink-0 mt-1" />
                  <p className="text-xl md:text-2xl font-bold text-[#FFFFFF] tracking-tight">
                    Flights, hotels, deals all scattered
                  </p>
                </div>
                <div className="flex items-start gap-5 opacity-80 hover:opacity-100 transition-opacity">
                  <Hourglass className="w-6 h-6 text-[#DEF2F1] shrink-0 mt-1" />
                  <p className="text-xl md:text-2xl font-bold text-[#FFFFFF] tracking-tight">
                    Time-consuming and frustrating
                  </p>
                </div>
              </div>
            </div>

            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-[#3AAFA9] to-[#2B7A78] rounded-[2.5rem] blur-2xl opacity-40 group-hover:opacity-60 transition-opacity duration-700" />

              <div className="relative h-full bg-gradient-to-br from-[#3AAFA9] to-[#2B7A78] border border-[#2B7A78] p-10 md:p-14 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#FFFFFF]/10 blur-[80px] rounded-full pointer-events-none" />

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#17252A]/20 border border-[#17252A]/20 text-[#17252A] text-[10px] font-black uppercase tracking-[0.2em] w-fit mb-12">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#17252A] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#17252A]" />
                  </span>
                  The Solution
                </div>

                <div className="space-y-10 flex-1 flex flex-col justify-center">
                  {[
                    'Everything in one place',
                    'Flights, hotels & packages simplified',
                    'Smarter deals, faster decisions',
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-5">
                      <div className="bg-[#FFFFFF]/20 p-1.5 rounded-full mt-0.5">
                        <CheckCircle2 className="w-6 h-6 text-[#17252A] shrink-0" />
                      </div>
                      <p className="text-2xl md:text-3xl font-black text-[#FFFFFF] tracking-tight">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="py-24 px-6 relative z-10 bg-[#FFFFFF]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-[#17252A] mb-4">
              Everything You Need to Fly.
            </h2>
            <p className="text-[#17252A]/70 font-medium">
              Coming soon: A complete suite of travel tools powered by industry leaders.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICE_CARDS.map((card) => (
              <ServiceCard
                key={card.title}
                icon={card.icon}
                title={card.title}
                status={card.status}
                desc={card.desc}
                onClick={() => scrollToSection('waitlist')}
              />
            ))}
          </div>
        </div>
      </section>

      <section id="deals" className="py-24 px-6 relative z-10 bg-[#DEF2F1]/40 border-t border-[#DEF2F1]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <div className="flex items-center gap-2 text-[#3AAFA9] font-black text-[10px] uppercase tracking-[0.3em] mb-4">
                <TrendingUp className="w-4 h-4" /> Live Market Pulse
              </div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-[#17252A]">
                Live Deals <span className="text-[#17252A]/30">(Coming Soon)</span>
              </h2>
            </div>
            <p className="text-[#17252A]/70 max-w-sm text-sm font-bold leading-relaxed">
              Browse what deals will look like once we go live.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {LIVE_DEALS.map((deal) => (
              <LockedDealCard key={deal.location} location={deal.location} type={deal.type} />
            ))}
          </div>
        </div>
      </section>

      <section id="waitlist" className="py-32 px-6 z-10 relative bg-[#FFFFFF]">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-[#3AAFA9] to-[#2B7A78] rounded-[3rem] md:rounded-[5rem] p-12 md:p-24 text-center relative overflow-hidden shadow-[0_20px_50px_rgba(43,122,120,0.3)]">
            <div className="absolute inset-0 bg-[#FFFFFF]/5 pointer-events-none" />
            <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter text-[#FFFFFF] leading-tight">
              Secure your place in <br /> the future of travel.
            </h2>
            <p className="text-[#DEF2F1] mb-12 text-lg font-medium">
              The public beta launches in Q3. Join 5,000+ early adopters.
            </p>

            {isSubmitted ? (
              <div className="bg-[#FFFFFF]/10 backdrop-blur-md rounded-3xl p-10 flex flex-col items-center gap-4 border border-[#FFFFFF]/20 animate-in zoom-in">
                <CheckCircle2 className="w-12 h-12 text-[#FFFFFF]" />
                <h3 className="text-2xl font-bold text-[#FFFFFF]">You&apos;re on the list!</h3>
                <p className="text-[#DEF2F1] text-sm">
                  We&apos;ll notify you as soon as the booking engine goes live.
                </p>
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="mt-4 text-[#FFFFFF]/70 hover:text-[#FFFFFF] text-[10px] font-black uppercase tracking-widest underline underline-offset-4"
                >
                  Edit Registration
                </button>
              </div>
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  setIsSubmitted(true);
                }}
                className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 bg-[#FFFFFF]/10 border border-[#FFFFFF]/30 rounded-2xl py-5 px-8 focus:outline-none focus:ring-2 focus:ring-[#FFFFFF] transition-all text-[#FFFFFF] placeholder:text-[#FFFFFF]/60 font-bold"
                />
                <button
                  type="submit"
                  className="bg-[#17252A] text-[#FFFFFF] px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-[#FFFFFF] hover:text-[#17252A] transition-all active:scale-95 shadow-xl"
                >
                  Join Beta
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {showHeroModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#17252A]/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#FFFFFF] border border-[#DEF2F1] rounded-[2.5rem] p-10 max-w-md w-full relative shadow-2xl">
            <button
              onClick={closeHeroModal}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-[#DEF2F1] transition-colors text-[#17252A]/50 hover:text-[#17252A]"
            >
              <X size={20} />
            </button>
            <div className="text-center">
              {heroSubmitted ? (
                <div className="flex flex-col items-center gap-4 animate-in zoom-in">
                  <div className="w-16 h-16 bg-[#DEF2F1] rounded-2xl flex items-center justify-center text-[#3AAFA9] mx-auto mb-2">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="text-2xl font-black tracking-tight text-[#17252A]">
                    You&apos;re on the list!
                  </h3>
                  <p className="text-[#17252A]/70 mb-8 font-medium">
                    We&apos;ll notify <span className="text-[#17252A] font-bold">{heroEmail}</span>{' '}
                    as soon as we launch.
                  </p>

                  <button
                    onClick={closeHeroModal}
                    className="w-full bg-[#3AAFA9] text-[#FFFFFF] hover:bg-[#2B7A78] py-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all shadow-md"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    setHeroSubmitted(true);
                  }}
                >
                  <div className="w-16 h-16 bg-[#DEF2F1] rounded-2xl flex items-center justify-center text-[#3AAFA9] mx-auto mb-6">
                    <Zap size={32} />
                  </div>
                  <h3 className="text-2xl font-black tracking-tight mb-2 text-[#17252A]">
                    Join the Waitlist
                  </h3>
                  <p className="text-[#17252A]/70 mb-8 font-medium">
                    Be the first to experience the future of travel.
                  </p>

                  <input
                    type="email"
                    required
                    value={heroEmail}
                    onChange={(event) => setHeroEmail(event.target.value)}
                    placeholder="Enter your email"
                    className="w-full bg-[#DEF2F1]/40 border border-[#DEF2F1] rounded-xl py-4 px-6 focus:outline-none focus:border-[#3AAFA9] focus:ring-1 focus:ring-[#3AAFA9] transition-all text-[#17252A] placeholder:text-[#17252A]/40 font-bold mb-4"
                  />

                  <button
                    type="submit"
                    className="w-full bg-[#3AAFA9] text-[#FFFFFF] hover:bg-[#2B7A78] py-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all flex justify-center items-center gap-2 shadow-md"
                  >
                    Confirm Email <ArrowRight size={16} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <footer className="py-20 border-t border-[#DEF2F1] px-6 z-10 relative bg-[#FFFFFF]">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12 text-center md:text-left">
          <div className="md:col-span-2 space-y-6">
            <div
              className="flex items-center justify-center md:justify-start gap-2 cursor-pointer"
              onClick={scrollToTop}
            >
              <Plane className="w-6 h-6 text-[#3AAFA9]" />
              <span className="text-2xl font-black tracking-tighter text-[#17252A]">FlyGamma</span>
            </div>
            <p className="text-[#17252A]/70 text-sm font-medium max-w-sm leading-relaxed">
              Consolidating real-time flight data with a global booking network to build the
              most comprehensive travel hub ever created.
            </p>
          </div>
          <div>
            <h4 className="text-[#17252A] font-black mb-6 text-sm">Platform</h4>
            <div className="flex flex-col gap-4 text-[#17252A]/70 text-xs font-bold uppercase tracking-widest">
              {PLATFORM_LINKS.map((label) => (
                <button
                  key={label}
                  onClick={() => scrollToSection('waitlist')}
                  className="text-left hover:text-[#3AAFA9] transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-[#17252A] font-black mb-6 text-sm">Coming Soon</h4>
            <div className="flex flex-col gap-4 text-[#17252A]/70 text-xs font-bold uppercase tracking-widest">
              {COMING_SOON_LINKS.map((label) => (
                <button
                  key={label}
                  onClick={() => scrollToSection('waitlist')}
                  className="text-left hover:text-[#3AAFA9] transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-[#DEF2F1] flex flex-col md:flex-row justify-center items-center gap-6 text-[10px] text-[#17252A]/50 font-bold uppercase tracking-widest">
          <p>&copy; 2026 FlyGamma Travel Technologies.</p>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes flygamma-marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-flygamma-marquee {
          animation: flygamma-marquee 28s linear infinite;
        }
      `}</style>
    </div>
  );
}

