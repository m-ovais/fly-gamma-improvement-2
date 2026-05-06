'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Globe,
  Hotel,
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

type HeroFieldContent = {
  primaryLabel: string;
  primaryPlaceholder: string;
  secondaryLabel: string;
  secondaryPlaceholder: string;
};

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

type TrackerErrorPayload = {
  ok: false;
  error: string;
};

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

const getHeroFieldContent = (activeTab: HeroTab['id']): HeroFieldContent => {
  switch (activeTab) {
    case 'hotels':
      return {
        primaryLabel: 'Location',
        primaryPlaceholder: 'San Francisco (SFO)',
        secondaryLabel: 'Check-in',
        secondaryPlaceholder: 'Oct 12, 2026',
      };
    case 'tracker':
      return {
        primaryLabel: 'Flight Number',
        primaryPlaceholder: 'e.g. AA123',
        secondaryLabel: 'Date',
        secondaryPlaceholder: 'Today',
      };
    default:
      return {
        primaryLabel: 'Origin',
        primaryPlaceholder: 'San Francisco (SFO)',
        secondaryLabel: 'Destination',
        secondaryPlaceholder: 'Tokyo (NRT)',
      };
  }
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

const formatDateTimeInZone = (value: string | null, timeZone?: string | null) => {
  if (!value) {
    return 'Unavailable';
  }

  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: timeZone ?? undefined,
    }).format(new Date(value));
  } catch {
    return formatIsoDateTime(value);
  }
};

const formatAirportLabel = (airport: string | null, iata: string | null) => {
  if (!airport && !iata) {
    return 'Unavailable';
  }

  if (airport && iata) {
    return `${airport} (${iata})`;
  }

  return airport ?? iata ?? 'Unavailable';
};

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

function TabButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: LucideIcon;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
        active
          ? 'bg-[#3AAFA9] text-[#FFFFFF] shadow-md'
          : 'text-[#17252A]/60 hover:bg-[#FFFFFF] hover:text-[#17252A]'
      }`}
    >
      <Icon className="w-4 h-4" /> {label}
    </button>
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

function TrackerResultPanel({
  response,
}: {
  response: TrackerSuccessPayload | TrackerErrorPayload | null;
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

  if (!response.result) {
    return null;
  }

  const { result } = response;

  return (
    <div className="mt-5 rounded-3xl border border-[#DEF2F1] bg-[#FFFFFF] p-5 text-left shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DEF2F1] text-[#3AAFA9]">
              <Plane className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#17252A]/50">
                Live tracker result
              </p>
              <h3 className="text-2xl font-black tracking-tight text-[#17252A]">
                {result.flightNumber}
              </h3>
            </div>
            <span
              className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] ${getStatusTone(
                result.status,
              )}`}
            >
              {result.status}
            </span>
          </div>
          <p className="text-sm font-medium text-[#17252A]/70">
            {result.airline.name ?? 'Unknown Airline'}
          </p>
        </div>

        <div className="rounded-2xl bg-[#DEF2F1]/40 px-4 py-3 text-sm font-bold text-[#2B7A78]">
          {response.source === 'live' ? 'Fresh provider response' : 'Served from cache'}
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-[#DEF2F1]/35 p-4">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#17252A]/50">
            Departure
          </p>
          <p className="mt-2 text-lg font-black text-[#17252A]">
            {formatAirportLabel(result.departure.airport, result.departure.iata)}
          </p>
          <div className="mt-3 space-y-1 text-sm font-medium text-[#17252A]/70">
            <p>Scheduled: {formatIsoDateTime(result.departure.scheduled)}</p>
            <p>Estimated: {formatIsoDateTime(result.departure.estimated)}</p>
            <p>
              Terminal/Gate: {result.departure.terminal ?? '-'} / {result.departure.gate ?? '-'}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#DEF2F1]/35 p-4">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#17252A]/50">
            Arrival
          </p>
          <p className="mt-2 text-lg font-black text-[#17252A]">
            {formatAirportLabel(result.arrival.airport, result.arrival.iata)}
          </p>
          <div className="mt-3 space-y-1 text-sm font-medium text-[#17252A]/70">
            <p>Scheduled: {formatIsoDateTime(result.arrival.scheduled)}</p>
            <p>Estimated: {formatIsoDateTime(result.arrival.estimated)}</p>
            <p>
              Terminal/Gate: {result.arrival.terminal ?? '-'} / {result.arrival.gate ?? '-'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-[#DEF2F1] p-4">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#17252A]/50">
            Delay
          </p>
          <p className="mt-2 text-lg font-black text-[#17252A]">
            {result.departure.delayMinutes ?? result.arrival.delayMinutes ?? 0} min
          </p>
        </div>
        <div className="rounded-2xl border border-[#DEF2F1] p-4">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#17252A]/50">
            Aircraft
          </p>
          <p className="mt-2 text-lg font-black text-[#17252A]">
            {result.aircraft.registration ?? result.aircraft.icao ?? 'Unavailable'}
          </p>
        </div>
        <div className="rounded-2xl border border-[#DEF2F1] p-4">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#17252A]/50">
            Cache window
          </p>
          <p className="mt-2 text-sm font-black text-[#17252A]">
            Until {formatIsoDateTime(response.cachedUntil)}
          </p>
        </div>
      </div>
    </div>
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
      <div className="mx-auto max-w-6xl rounded-[2.5rem] border border-[#DEF2F1] bg-[#FFFFFF]/90 p-6 shadow-[0_20px_50px_-20px_rgba(23,37,42,0.14)] backdrop-blur">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[#3AAFA9] font-black text-[10px] uppercase tracking-[0.3em] mb-3">
              <Radar className="h-4 w-4" /> Live flights moving now
            </div>
            <h2 className="text-3xl md:text-4xl font-black tracking-tighter text-[#17252A]">
              Ongoing flights around the world
            </h2>
            <p className="mt-3 max-w-2xl text-sm font-medium text-[#17252A]/65">
              A quick live board of active flights, cached to protect API usage while keeping the homepage useful.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#DEF2F1] bg-[#DEF2F1]/35 px-4 py-3">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#17252A]/45">
                Global UTC
              </p>
              <p className="mt-1 text-lg font-black text-[#17252A]">
                {formatClock(userNow, 'UTC')}
              </p>
            </div>
            <div className="rounded-2xl border border-[#DEF2F1] bg-[#DEF2F1]/35 px-4 py-3">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#17252A]/45">
                Your local time
              </p>
              <p className="mt-1 text-lg font-black text-[#17252A]">{formatClock(userNow)}</p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="mt-8 flex items-center gap-3 rounded-2xl border border-[#DEF2F1] bg-[#DEF2F1]/35 px-5 py-4 text-sm font-bold text-[#2B7A78]">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading current flights...
          </div>
        ) : null}

        {response && !response.ok ? (
          <div className="mt-8 rounded-2xl border border-[#F2B8B8] bg-[#FDECEC] px-5 py-4 text-sm font-medium text-[#7A2C2C]">
            {response.error}
          </div>
        ) : null}

        {response && response.ok ? (
          <>
            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {response.board.map((flight) => (
                <article
                  key={`${flight.flightNumber}-${flight.updatedAt ?? flight.departureScheduled ?? flight.arrivalScheduled ?? 'live'}`}
                  className="rounded-[1.75rem] border border-[#DEF2F1] bg-[#FFFFFF] p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#17252A]/45">
                        {flight.airlineName ?? 'Live Airline'}
                      </p>
                      <h3 className="mt-2 text-xl font-black tracking-tight text-[#17252A]">
                        {flight.flightNumber}
                      </h3>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] ${getStatusTone(
                        flight.status,
                      )}`}
                    >
                      {flight.status}
                    </span>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#17252A]/45">
                        Departure
                      </p>
                      <p className="mt-1 text-sm font-black text-[#17252A]">
                        {formatAirportLabel(flight.departureAirport, flight.departureIata)}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#17252A]/65">
                        {formatDateTimeInZone(
                          flight.departureScheduled,
                          flight.departureTimezone,
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#17252A]/45">
                        Arrival
                      </p>
                      <p className="mt-1 text-sm font-black text-[#17252A]">
                        {formatAirportLabel(flight.arrivalAirport, flight.arrivalIata)}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#17252A]/65">
                        {formatDateTimeInZone(
                          flight.arrivalScheduled,
                          flight.arrivalTimezone,
                        )}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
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
  const [scrolled, setScrolled] = useState(false);
  const [showHeroModal, setShowHeroModal] = useState(false);
  const [heroEmail, setHeroEmail] = useState('');
  const [heroSubmitted, setHeroSubmitted] = useState(false);
  const [trackerFlightNumber, setTrackerFlightNumber] = useState('');
  const [trackerFlightDate, setTrackerFlightDate] = useState('');
  const [trackerResponse, setTrackerResponse] = useState<
    TrackerSuccessPayload | TrackerErrorPayload | null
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

  const heroFieldContent = getHeroFieldContent(activeTab);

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

    if (!trackerFlightNumber.trim()) {
      setTrackerResponse({
        ok: false,
        error: 'Enter a flight number like AA123 to start tracking.',
      });
      return;
    }

    setIsTracking(true);

    try {
      const params = new URLSearchParams({
        flightNumber: trackerFlightNumber.trim(),
      });

      if (trackerFlightDate) {
        params.set('flightDate', trackerFlightDate);
      }

      const response = await fetch(`/api/tracking/flight?${params.toString()}`, {
        method: 'GET',
      });

      const payload = (await response.json()) as TrackerSuccessPayload | TrackerErrorPayload;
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
                  <span className="text-[#3AAFA9]/70">•</span>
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

          <div className="max-w-4xl mx-auto bg-[#FFFFFF] border border-[#DEF2F1] rounded-[2.5rem] p-4 shadow-[0_20px_60px_-15px_rgba(23,37,42,0.1)] relative">
            <div className="flex flex-wrap justify-center gap-2 mb-6 p-1 bg-[#DEF2F1]/50 rounded-2xl w-fit mx-auto border border-[#DEF2F1]">
              {HERO_TABS.map((tab) => (
                <TabButton
                  key={tab.id}
                  active={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  icon={tab.icon}
                  label={tab.label}
                />
              ))}
            </div>

            {activeTab === 'tracker' ? (
              <form onSubmit={handleTrackerSubmit} className="bg-[#DEF2F1]/30 border border-[#DEF2F1] rounded-3xl p-8 text-left">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#17252A]/60">
                      {heroFieldContent.primaryLabel}
                    </p>
                    <input
                      type="text"
                      value={trackerFlightNumber}
                      onChange={(event) => setTrackerFlightNumber(event.target.value)}
                      placeholder={heroFieldContent.primaryPlaceholder}
                      className="w-full bg-[#FFFFFF] p-4 rounded-xl border border-[#DEF2F1] font-bold text-[#17252A] focus:outline-none focus:border-[#3AAFA9] transition-colors placeholder:text-[#17252A]/30 shadow-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#17252A]/60">
                      {heroFieldContent.secondaryLabel}
                    </p>
                    <input
                      type="date"
                      value={trackerFlightDate}
                      onChange={(event) => setTrackerFlightDate(event.target.value)}
                      className="w-full bg-[#FFFFFF] p-4 rounded-xl border border-[#DEF2F1] font-bold text-[#17252A] focus:outline-none focus:border-[#3AAFA9] transition-colors shadow-sm"
                    />
                  </div>
                  <div className="space-y-2 flex flex-col justify-end">
                    <button
                      type="submit"
                      disabled={isTracking}
                      className="bg-[#3AAFA9] text-[#FFFFFF] hover:bg-[#2B7A78] disabled:bg-[#3AAFA9]/60 w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#3AAFA9]/20"
                    >
                      {isTracking ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> Searching
                        </>
                      ) : (
                        <>
                          <Radar className="h-4 w-4" /> Track Flight
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <TrackerResultPanel response={trackerResponse} />
              </form>
            ) : (
              <div className="bg-[#DEF2F1]/30 border border-[#DEF2F1] rounded-3xl p-8 min-h-[120px] flex items-center">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full text-left">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#17252A]/60">
                      {heroFieldContent.primaryLabel}
                    </p>
                    <input
                      type="text"
                      placeholder={heroFieldContent.primaryPlaceholder}
                      className="w-full bg-[#FFFFFF] p-4 rounded-xl border border-[#DEF2F1] font-bold text-[#17252A] focus:outline-none focus:border-[#3AAFA9] transition-colors placeholder:text-[#17252A]/30 shadow-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#17252A]/60">
                      {heroFieldContent.secondaryLabel}
                    </p>
                    <input
                      type="text"
                      placeholder={heroFieldContent.secondaryPlaceholder}
                      className="w-full bg-[#FFFFFF] p-4 rounded-xl border border-[#DEF2F1] font-bold text-[#17252A] focus:outline-none focus:border-[#3AAFA9] transition-colors placeholder:text-[#17252A]/30 shadow-sm"
                    />
                  </div>
                  <div className="space-y-2 flex flex-col justify-end">
                    <button
                      onClick={() => scrollToSection('waitlist')}
                      className="bg-[#3AAFA9] text-[#FFFFFF] hover:bg-[#2B7A78] w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#3AAFA9]/20"
                    >
                      Get Beta Access
                    </button>
                  </div>
                </div>
              </div>
            )}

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
