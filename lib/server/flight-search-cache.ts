import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { hasDatabaseUrl } from '@/lib/env';

type CacheValue = {
  cachedAt: string;
  cachedUntil: string;
  payload: unknown;
};

type MemoryEntry = {
  expiresAt: number;
  value: CacheValue;
};

const memoryCache = new Map<string, MemoryEntry>();

const getMemoryEntry = (cacheKey: string) => {
  const cached = memoryCache.get(cacheKey);

  if (!cached) {
    return null;
  }

  if (cached.expiresAt <= Date.now()) {
    memoryCache.delete(cacheKey);
    return null;
  }

  return cached.value;
};

export async function getCachedFlightSearch(cacheKey: string) {
  const memoryEntry = getMemoryEntry(cacheKey);

  if (memoryEntry) {
    return { ...memoryEntry, source: 'memory' as const };
  }

  if (!hasDatabaseUrl()) {
    return null;
  }

  try {
    const record = await prisma.flightSearchCache.findUnique({
      where: { cacheKey },
    });

    if (!record) {
      return null;
    }

    if (record.expiresAt.getTime() <= Date.now()) {
      return null;
    }

    const cachedValue: CacheValue = {
      cachedAt: record.updatedAt.toISOString(),
      cachedUntil: record.expiresAt.toISOString(),
      payload: record.payload,
    };

    memoryCache.set(cacheKey, {
      expiresAt: record.expiresAt.getTime(),
      value: cachedValue,
    });

    return { ...cachedValue, source: 'database' as const };
  } catch {
    return null;
  }
}

export async function setCachedFlightSearch({
  cacheKey,
  flightNumber,
  flightDate,
  payload,
  ttlSeconds,
}: {
  cacheKey: string;
  flightNumber: string;
  flightDate?: string;
  payload: unknown;
  ttlSeconds: number;
}) {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttlSeconds * 1000);

  const value: CacheValue = {
    cachedAt: now.toISOString(),
    cachedUntil: expiresAt.toISOString(),
    payload,
  };
  const jsonPayload = payload as Prisma.InputJsonValue;

  memoryCache.set(cacheKey, {
    expiresAt: expiresAt.getTime(),
    value,
  });

  if (!hasDatabaseUrl()) {
    return value;
  }

  try {
    await prisma.flightSearchCache.upsert({
      where: { cacheKey },
      update: {
        flightNumber,
        flightDate,
        payload: jsonPayload,
        expiresAt,
      },
      create: {
        cacheKey,
        flightNumber,
        flightDate,
        payload: jsonPayload,
        expiresAt,
      },
    });
  } catch {
    return value;
  }

  return value;
}

export async function getCachedProviderPayload(cacheKey: string) {
  return getCachedFlightSearch(cacheKey);
}

export async function setCachedProviderPayload({
  cacheKey,
  payload,
  ttlSeconds,
  flightNumber = '__provider_cache__',
  flightDate,
}: {
  cacheKey: string;
  payload: unknown;
  ttlSeconds: number;
  flightNumber?: string;
  flightDate?: string;
}) {
  return setCachedFlightSearch({
    cacheKey,
    flightNumber,
    flightDate,
    payload,
    ttlSeconds,
  });
}
