import { DEFAULT_TRUSTED_AGENCIES, TrustedAgencyItem } from '../config/trustedAgencies';
import { generate7DayHistory } from './mockFlightData';
import { NotificationSettings, SavedMilesReminder, TrackedRoute } from './types';

const KEYS = {
  WATCHLIST: 'flyhk_watchlist_v1',
  SETTINGS: 'flyhk_settings_v1',
  MILES_REMINDERS: 'flyhk_asiamiles_reminders_v1'
};

export const DEFAULT_SETTINGS: NotificationSettings = {
  dataSource: 'mock',
  serpApiKey: '',
  serpApiProxyUrl: '',
  trustedAgencies: DEFAULT_TRUSTED_AGENCIES,
  telegram: {
    enabled: false,
    botToken: '',
    chatId: ''
  },
  email: {
    enabled: false,
    recipient: '',
    provider: 'resend',
    apiKey: ''
  },
  githubActions: {
    enabled: true,
    scheduleCron: '0 0,12 * * *',
    scheduleLabel: '每日香港時間 08:00 及 20:00',
    repoSlug: 'ngth-2026/Travel-App'
  }
};

function mergeTrustedAgencies(stored?: TrustedAgencyItem[]): TrustedAgencyItem[] {
  if (!Array.isArray(stored) || stored.length === 0) {
    return DEFAULT_TRUSTED_AGENCIES.map((a) => ({ ...a }));
  }

  const storedMap = new Map(stored.map((item) => [item.id, item]));
  const mergedBuiltIns = DEFAULT_TRUSTED_AGENCIES.map((def) => {
    const existing = storedMap.get(def.id);
    return existing ? { ...def, enabled: existing.enabled } : { ...def };
  });

  const builtInIds = new Set(DEFAULT_TRUSTED_AGENCIES.map((d) => d.id));
  const customOnes = stored.filter((item) => !builtInIds.has(item.id));
  return [...mergedBuiltIns, ...customOnes];
}

export function createSeedWatchlist(): TrackedRoute[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: 'seed-hkg-nrt-apr2027',
      origin: 'HKG',
      destination: 'NRT',
      destinationCityZh: '東京',
      dateMode: 'flexible',
      flexibleMonth: '2027-04',
      tripType: 'roundtrip',
      flightType: 'direct',
      airlineCategory: 'all',
      preferredAirlines: [],
      targetPriceHkd: 2250,
      currentLowestPriceHkd: 2040,
      lowestOfferSummary: 'HK Express UO646 · 直航',
      priceHistory7d: generate7DayHistory(2040, 'seed-hkg-nrt-apr2027'),
      createdAt: nowIso,
      lastCheckedAt: nowIso
    },
    {
      id: 'seed-hkg-kix-may2027',
      origin: 'HKG',
      destination: 'KIX',
      destinationCityZh: '大阪',
      dateMode: 'specific',
      departDate: '2027-05-01',
      returnDate: '2027-05-05',
      tripType: 'roundtrip',
      flightType: 'direct',
      airlineCategory: 'traditional',
      preferredAirlines: ['CX'],
      targetPriceHkd: 2500,
      currentLowestPriceHkd: 2740,
      lowestOfferSummary: '國泰航空 CX596 · 直航',
      priceHistory7d: generate7DayHistory(2740, 'seed-hkg-kix-may2027'),
      createdAt: nowIso,
      lastCheckedAt: nowIso
    },
    {
      id: 'seed-hkg-lhr-jul2027',
      origin: 'HKG',
      destination: 'LHR',
      destinationCityZh: '倫敦',
      dateMode: 'flexible',
      flexibleMonth: '2027-07',
      tripType: 'roundtrip',
      flightType: 'all',
      airlineCategory: 'traditional',
      preferredAirlines: [],
      targetPriceHkd: 6200,
      currentLowestPriceHkd: 6580,
      lowestOfferSummary: '新加坡航空 SQ895 · 轉機1次',
      priceHistory7d: generate7DayHistory(6580, 'seed-hkg-lhr-jul2027'),
      createdAt: nowIso,
      lastCheckedAt: nowIso
    }
  ];
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const storageService = {
  getWatchlist(): TrackedRoute[] {
    const raw = window.localStorage.getItem(KEYS.WATCHLIST);
    if (!raw) {
      const seed = createSeedWatchlist();
      this.saveWatchlist(seed);
      return seed;
    }
    return safeParse<TrackedRoute[]>(raw, []);
  },

  saveWatchlist(routes: TrackedRoute[]): void {
    window.localStorage.setItem(KEYS.WATCHLIST, JSON.stringify(routes));
  },

  resetWatchlistDemo(): TrackedRoute[] {
    const seed = createSeedWatchlist();
    this.saveWatchlist(seed);
    return seed;
  },

  getSettings(): NotificationSettings {
    const raw = window.localStorage.getItem(KEYS.SETTINGS);
    const parsed = safeParse<Partial<NotificationSettings>>(raw, {});
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      trustedAgencies: mergeTrustedAgencies(parsed.trustedAgencies),
      telegram: { ...DEFAULT_SETTINGS.telegram, ...(parsed.telegram || {}) },
      email: { ...DEFAULT_SETTINGS.email, ...(parsed.email || {}) },
      githubActions: { ...DEFAULT_SETTINGS.githubActions, ...(parsed.githubActions || {}) }
    };
  },

  saveSettings(settings: NotificationSettings): void {
    window.localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  },

  getMilesReminders(): SavedMilesReminder[] {
    const raw = window.localStorage.getItem(KEYS.MILES_REMINDERS);
    return safeParse<SavedMilesReminder[]>(raw, []);
  },

  saveMilesReminders(items: SavedMilesReminder[]): void {
    window.localStorage.setItem(KEYS.MILES_REMINDERS, JSON.stringify(items));
  },

  exportWatchlistJson(routes: TrackedRoute[]): string {
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        currency: 'HKD',
        routes: routes.map((r) => ({
          id: r.id,
          origin: r.origin,
          destination: r.destination,
          destinationCityZh: r.destinationCityZh,
          dateMode: r.dateMode,
          departDate: r.departDate,
          returnDate: r.returnDate,
          flexibleMonth: r.flexibleMonth,
          tripType: r.tripType,
          flightType: r.flightType,
          airlineCategory: r.airlineCategory,
          preferredAirlines: r.preferredAirlines,
          targetPriceHkd: r.targetPriceHkd
        }))
      },
      null,
      2
    );
  }
};
