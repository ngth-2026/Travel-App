import {
  buildAgencyBookingUrl,
  filterAndRankTrustedBookings,
  RawBookingOption,
  TrustedAgencyItem
} from '../config/trustedAgencies';
import {
  AIRLINES,
  generateMockBookingOptionsForOffer,
  generateMockOffers,
  resolveDestination
} from './mockFlightData';
import { storageService } from './storageService';
import {
  BookingComparisonResult,
  CachedRouteEntry,
  FlightOffer,
  FlightSearchParams,
  FlightsCachePayload,
  TrackedRoute
} from './types';

export interface FlightSearchResponse {
  offers: FlightOffer[];
  source: 'mock' | 'serpapi';
  resolvedDestination: ReturnType<typeof resolveDestination>;
  cacheUpdatedAtHkt: string | null;
  cachedDestinations: Array<{
    code: string;
    cityZh: string;
    departDate: string;
    returnDate?: string | null;
    tripType: 'roundtrip' | 'oneway';
  }>;
  usingCachedRealData: boolean;
  matchedCachedRoute?: CachedRouteEntry;
  otherDateCachedRoutes: CachedRouteEntry[];
  notice?: string;
}

export interface IFlightProvider {
  readonly name: 'mock' | 'serpapi';
  searchFlights(params: FlightSearchParams): Promise<FlightSearchResponse>;
}

const EXTRA_CITY_IATA_MAP: Record<string, string> = {
  香港: 'HKG',
  'hong kong': 'HKG',
  澳門: 'MFM',
  macau: 'MFM',
  東京: 'TYO',
  tokyo: 'TYO',
  成田: 'NRT',
  羽田: 'HND',
  大阪: 'KIX',
  osaka: 'KIX',
  關西: 'KIX',
  台北: 'TPE',
  臺北: 'TPE',
  taipei: 'TPE',
  桃園: 'TPE',
  首爾: 'ICN',
  seoul: 'ICN',
  仁川: 'ICN',
  倫敦: 'LHR',
  london: 'LHR',
  希斯路: 'LHR',
  札幌: 'CTS',
  sapporo: 'CTS',
  北海道: 'CTS',
  曼谷: 'BKK',
  bangkok: 'BKK',
  新加坡: 'SIN',
  singapore: 'SIN',
  福岡: 'FUK',
  沖繩: 'OKA',
  名古屋: 'NGO',
  雪梨: 'SYD',
  悉尼: 'SYD',
  墨爾本: 'MEL',
  溫哥華: 'YVR',
  多倫多: 'YYZ',
  巴黎: 'CDG',
  紐約: 'JFK'
};

/**
 * Converts Chinese/English city names or airport codes into a strict 3-letter uppercase IATA code.
 */
export function resolveJumpIataCode(input: string, fallback = 'TYO'): string {
  const trimmed = (input || '').trim();
  if (!trimmed) return fallback;

  const upper = trimmed.toUpperCase();
  // Exact 3-letter ASCII IATA code (e.g. HKG, KIX, NRT, HND, TYO, TPE, ICN, LHR)
  if (/^[A-Z]{3}$/.test(upper)) {
    return upper;
  }

  // Extract parenthesized 3-letter code if present (e.g. "大阪 (KIX)")
  const parenMatch = upper.match(/\(([A-Z]{3})\)/);
  if (parenMatch) {
    return parenMatch[1];
  }

  const lower = trimmed.toLowerCase();
  if (EXTRA_CITY_IATA_MAP[lower]) {
    return EXTRA_CITY_IATA_MAP[lower];
  }
  for (const [key, code] of Object.entries(EXTRA_CITY_IATA_MAP)) {
    if (lower.includes(key)) {
      return code;
    }
  }

  const resolved = resolveDestination(trimmed);
  if (/^[A-Z]{3}$/.test(resolved.code)) {
    return resolved.code;
  }
  return resolved.searchCodes[0] || fallback;
}

/**
 * Normalizes date strings (YYYY-MM-DD, DD/MM/YYYY, YYYY/MM/DD) strictly into YYYY-MM-DD.
 */
export function normalizeYmdDate(input?: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  const ymd = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (ymd) {
    return `${ymd[1]}-${ymd[2].padStart(2, '0')}-${ymd[3].padStart(2, '0')}`;
  }
  const dmy = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }
  return trimmed;
}

/**
 * Builds an exact Google Flights live search URL in HKD & Traditional Chinese.
 */
export function buildGoogleFlightsJumpUrl(params: {
  origin: string;
  destination: string;
  departDate: string;
  returnDate?: string;
  tripType: 'roundtrip' | 'oneway';
}): string {
  const originCode = resolveJumpIataCode(params.origin, 'HKG');
  const destCode = resolveJumpIataCode(params.destination, 'TYO');
  const departDate = normalizeYmdDate(params.departDate) || '2027-04-01';
  const returnDate = normalizeYmdDate(params.returnDate);

  if (params.tripType === 'roundtrip' && returnDate) {
    return `https://www.google.com/travel/flights?q=Flights%20to%20${destCode}%20from%20${originCode}%20on%20${departDate}%20through%20${returnDate}&curr=HKD&hl=zh-TW`;
  }
  return `https://www.google.com/travel/flights?q=Flights%20to%20${destCode}%20from%20${originCode}%20on%20${departDate}%20oneway&curr=HKD&hl=zh-TW`;
}

/**
 * Builds an exact Trip.com Hong Kong Traditional Chinese (HKD) live search URL.
 */
export function buildTripComJumpUrl(params: {
  origin: string;
  destination: string;
  departDate: string;
  returnDate?: string;
  tripType: 'roundtrip' | 'oneway';
}): string {
  const originCode = resolveJumpIataCode(params.origin, 'HKG');
  const destCode = resolveJumpIataCode(params.destination, 'TYO');
  const departDate = normalizeYmdDate(params.departDate) || '2027-04-01';
  const returnDate = normalizeYmdDate(params.returnDate);

  return buildAgencyBookingUrl('trip-com', {
    origin: originCode,
    destination: destCode,
    departDate,
    returnDate: params.tripType === 'roundtrip' && returnDate ? returnDate : undefined
  });
}

let memoryCachePromise: Promise<FlightsCachePayload | null> | null = null;

export async function fetchFlightsCache(forceRefresh = false): Promise<FlightsCachePayload | null> {
  if (!forceRefresh && memoryCachePromise) {
    return memoryCachePromise;
  }

  memoryCachePromise = (async () => {
    try {
      const res = await fetch('./data/flights_cache.json', { cache: 'no-cache' });
      if (!res.ok) return null;
      const data = (await res.json()) as FlightsCachePayload;
      if (!data || typeof data !== 'object' || !Array.isArray(data.routes)) {
        return null;
      }
      return data;
    } catch {
      return null;
    }
  })();

  return memoryCachePromise;
}

/**
 * Pure parser for SerpApi Google Flights `booking_options` response payload.
 * Extracts agency name, price, baggage info, and booking_request.url, then strictly filters
 * through the Official Airline + Hong Kong Trusted Agencies whitelist.
 */
export function parseSerpApiBookingOptions(
  payload: Record<string, unknown>,
  offer: FlightOffer,
  whitelist: TrustedAgencyItem[]
): {
  offers: BookingComparisonResult['offers'];
  filteredOutCount: number;
} {
  const rawList = Array.isArray(payload.booking_options)
    ? (payload.booking_options as Record<string, unknown>[])
    : [];

  const normalized: RawBookingOption[] = [];

  rawList.forEach((entry, idx) => {
    const together = (entry.together || entry.departing || entry) as Record<string, unknown>;
    if (!together || typeof together !== 'object') return;

    const providerName = String(together.book_with || '').trim();
    const priceNum = Number(together.price || 0);
    const reqObj = (together.booking_request || {}) as Record<string, unknown>;
    const bookingUrl = String(reqObj.url || '').trim();
    if (!providerName || !Number.isFinite(priceNum) || priceNum <= 0 || !bookingUrl) {
      return;
    }

    const baggagePrices = Array.isArray(together.baggage_prices)
      ? (together.baggage_prices as string[]).join(' · ')
      : undefined;

    normalized.push({
      id: `serp-opt-${idx}-${providerName.replace(/\s+/g, '')}`,
      providerName,
      priceHkd: Math.round(priceNum),
      baggageNote: baggagePrices || offer.baggageNote,
      bookingUrl,
      isOfficialAirlineHint: Boolean(together.airline),
      fareClassNote: together.option_title ? String(together.option_title) : undefined
    });
  });

  const { trustedOffers, filteredOutCount } = filterAndRankTrustedBookings(normalized, whitelist, {
    airlineCode: offer.airlineCode,
    airlineNameZh: offer.airlineNameZh
  });

  return { offers: trustedOffers, filteredOutCount };
}

function applyClientFiltersAndSort(
  offers: FlightOffer[],
  params: FlightSearchParams,
  whitelist: TrustedAgencyItem[]
): FlightOffer[] {
  // Align each offer's headline price and trusted count with currently enabled whitelist
  const aligned = offers.map((offer) => {
    const sourceRaw =
      offer.rawBookingOptions && offer.rawBookingOptions.length > 0
        ? offer.rawBookingOptions
        : offer.verifiedBookingOptions && offer.verifiedBookingOptions.length > 0
          ? offer.verifiedBookingOptions
          : null;

    if (!sourceRaw) return offer;
    const { trustedOffers } = filterAndRankTrustedBookings(sourceRaw, whitelist, {
      airlineCode: offer.airlineCode,
      airlineNameZh: offer.airlineNameZh
    });
    if (trustedOffers.length === 0) {
      return { ...offer, trustedPlatformCount: 0 };
    }
    return {
      ...offer,
      priceHkd: trustedOffers[0].priceHkd,
      trustedPlatformCount: trustedOffers.length
    };
  });

  let filtered = aligned.filter((offer) => {
    if (params.flightType === 'direct' && offer.stops > 0) return false;
    if (params.flightType === 'connecting' && offer.stops === 0) return false;
    if (params.airlineCategory !== 'all' && offer.airlineCategory !== params.airlineCategory) return false;
    if (params.selectedAirlines.length > 0 && !params.selectedAirlines.includes(offer.airlineCode)) {
      return false;
    }
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    if (params.sortBy === 'duration_asc') return a.durationMinutes - b.durationMinutes;
    if (params.sortBy === 'depart_asc') return a.departTime.localeCompare(b.departTime);
    return a.priceHkd - b.priceHkd;
  });

  return filtered;
}

/**
 * Realistic Hong Kong Mock Flight Provider (graceful fallback when cache is empty or route not cached)
 */
class MockFlightProvider implements IFlightProvider {
  readonly name = 'mock' as const;

  async searchFlights(params: FlightSearchParams): Promise<FlightSearchResponse> {
    await new Promise((r) => setTimeout(r, 100));
    const resolved = resolveDestination(params.destinationQuery);
    const settings = storageService.getSettings();
    const rawOffers = generateMockOffers({
      origin: params.origin,
      destinationQuery: params.destinationQuery,
      dateMode: params.dateMode,
      departDate: params.departDate,
      returnDate: params.returnDate,
      flexibleMonth: params.flexibleMonth,
      tripType: params.tripType
    });

    return {
      offers: applyClientFiltersAndSort(rawOffers, params, settings.trustedAgencies),
      source: 'mock',
      resolvedDestination: resolved,
      cacheUpdatedAtHkt: null,
      cachedDestinations: [],
      usingCachedRealData: false,
      otherDateCachedRoutes: []
    };
  }
}

/**
 * SerpApi (Google Flights) Provider Adapter
 * Supports both initial search (`engine=google_flights`) and `booking_token` multi-platform quotes.
 */
class SerpApiFlightProvider implements IFlightProvider {
  readonly name = 'serpapi' as const;

  constructor(
    private readonly apiKey: string,
    private readonly proxyUrl: string
  ) {}

  buildRequestUrl(params: FlightSearchParams, arrivalId: string): string {
    const query = new URLSearchParams({
      engine: 'google_flights',
      departure_id: params.origin.toUpperCase() || 'HKG',
      arrival_id: arrivalId,
      outbound_date:
        params.dateMode === 'flexible' ? `${params.flexibleMonth}-10` : params.departDate,
      currency: 'HKD',
      hl: 'zh-tw',
      gl: 'hk',
      type: params.tripType === 'roundtrip' ? '1' : '2',
      api_key: this.apiKey
    });

    if (params.tripType === 'roundtrip') {
      query.set(
        'return_date',
        params.dateMode === 'flexible' ? `${params.flexibleMonth}-15` : params.returnDate
      );
    }

    if (params.flightType === 'direct') {
      query.set('stops', '1');
    }

    if (params.selectedAirlines.length > 0) {
      query.set('include_airlines', params.selectedAirlines.join(','));
    }

    const base = this.proxyUrl?.trim() || 'https://serpapi.com/search.json';
    return `${base}?${query.toString()}`;
  }

  buildBookingOptionsUrl(offer: FlightOffer): string {
    const query = new URLSearchParams({
      engine: 'google_flights',
      departure_id: offer.origin.toUpperCase() || 'HKG',
      arrival_id: offer.destination.toUpperCase(),
      outbound_date: offer.departDate,
      booking_token: offer.bookingToken || '',
      currency: 'HKD',
      hl: 'zh-tw',
      gl: 'hk',
      type: offer.tripType === 'roundtrip' ? '1' : '2',
      api_key: this.apiKey
    });

    if (offer.tripType === 'roundtrip' && offer.returnDate) {
      query.set('return_date', offer.returnDate);
    }

    const base = this.proxyUrl?.trim() || 'https://serpapi.com/search.json';
    return `${base}?${query.toString()}`;
  }

  async fetchBookingOptions(
    offer: FlightOffer,
    whitelist: TrustedAgencyItem[]
  ): Promise<BookingComparisonResult> {
    if (!offer.bookingToken) {
      throw new Error('Missing SerpApi booking_token');
    }
    const url = this.buildBookingOptionsUrl(offer);
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`SerpApi booking_options HTTP ${res.status}`);
    }
    const payload = (await res.json()) as Record<string, unknown>;
    const parsed = parseSerpApiBookingOptions(payload, offer, whitelist);
    return {
      offers: parsed.offers,
      filteredOutCount: parsed.filteredOutCount,
      source: 'serpapi'
    };
  }

  private mapSerpFlight(
    item: Record<string, unknown>,
    params: FlightSearchParams,
    dest: ReturnType<typeof resolveDestination>,
    idx: number
  ): FlightOffer | null {
    const flights = Array.isArray(item.flights) ? (item.flights as Record<string, unknown>[]) : [];
    if (flights.length === 0) return null;

    const firstLeg = flights[0];
    const lastLeg = flights[flights.length - 1];
    const flightNo = String(firstLeg.flight_number || 'CX000');
    const airlineCode = flightNo.split(' ')[0]?.replace(/[^A-Z0-9]/g, '').slice(0, 2) || 'CX';
    const knownAirline = AIRLINES[airlineCode];

    const depObj = (firstLeg.departure_airport || {}) as Record<string, unknown>;
    const arrObj = (lastLeg.arrival_airport || {}) as Record<string, unknown>;
    const depTimeStr = String(depObj.time || '09:00').slice(-5);
    const arrTimeStr = String(arrObj.time || '14:00').slice(-5);
    const layovers = Array.isArray(item.layovers) ? (item.layovers as Record<string, unknown>[]) : [];

    return {
      id: `serp-${flightNo.replace(/\s+/g, '')}-${idx}`,
      origin: String(depObj.id || params.origin || 'HKG'),
      destination: String(arrObj.id || dest.searchCodes[0]),
      destinationCityZh: dest.cityZh,
      destinationAirportZh: String(arrObj.name || dest.airportZh),
      airlineCode,
      airlineNameZh: knownAirline?.nameZh || String(firstLeg.airline || airlineCode),
      airlineCategory: knownAirline?.category || 'traditional',
      flightNumber: flightNo,
      departTime: depTimeStr,
      arriveTime: arrTimeStr,
      nextDayArrival: Number(item.total_duration || 0) >= 600,
      durationMinutes: Number(item.total_duration || 240),
      stops: Math.max(0, flights.length - 1),
      stopoverInfo:
        layovers.length > 0
          ? `${String(layovers[0].id || '')} 轉機 ${Math.round(Number(layovers[0].duration || 90) / 60)}小時`
          : undefined,
      departDate:
        params.dateMode === 'flexible' ? `${params.flexibleMonth}-10` : params.departDate,
      returnDate:
        params.tripType === 'roundtrip'
          ? params.dateMode === 'flexible'
            ? `${params.flexibleMonth}-15`
            : params.returnDate
          : undefined,
      tripType: params.tripType,
      priceHkd: Number(item.price || 0),
      baggageNote: knownAirline?.baggageNote || '以航空公司票價規則為準',
      aircraft: String(firstLeg.airplane || '客機'),
      bookingToken: item.booking_token ? String(item.booking_token) : undefined,
      isRealData: true
    };
  }

  async searchFlights(params: FlightSearchParams): Promise<FlightSearchResponse> {
    const resolved = resolveDestination(params.destinationQuery);
    const url = this.buildRequestUrl(params, resolved.searchCodes[0]);
    const settings = storageService.getSettings();

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`SerpApi HTTP ${res.status}`);
    }
    const payload = (await res.json()) as {
      best_flights?: Record<string, unknown>[];
      other_flights?: Record<string, unknown>[];
    };

    const rawItems = [...(payload.best_flights || []), ...(payload.other_flights || [])];
    const mapped = rawItems
      .map((item, idx) => this.mapSerpFlight(item, params, resolved, idx))
      .filter((x): x is FlightOffer => Boolean(x && x.priceHkd > 0));

    return {
      offers: applyClientFiltersAndSort(mapped, params, settings.trustedAgencies),
      source: 'serpapi',
      resolvedDestination: resolved,
      cacheUpdatedAtHkt: null,
      cachedDestinations: [],
      usingCachedRealData: false,
      otherDateCachedRoutes: []
    };
  }
}

function matchesRouteOriginAndDest(
  entry: CachedRouteEntry,
  origin: string,
  resolvedDest: ReturnType<typeof resolveDestination>,
  rawQuery: string
): boolean {
  const normOrigin = (origin || 'HKG').toUpperCase();
  if ((entry.origin || 'HKG').toUpperCase() !== normOrigin) return false;

  const qUpper = rawQuery.trim().toUpperCase();
  const entryDest = (entry.destination || '').toUpperCase();
  if (entryDest === qUpper) return true;
  if (resolvedDest.searchCodes.includes(entryDest)) return true;
  if (entry.destinationCityZh && entry.destinationCityZh === resolvedDest.cityZh) return true;
  return false;
}

function matchesRouteDatesAndTrip(entry: CachedRouteEntry, params: FlightSearchParams): boolean {
  if (entry.tripType !== params.tripType) return false;

  if (params.dateMode === 'specific') {
    if (entry.departDate !== params.departDate) return false;
    if (params.tripType === 'roundtrip') {
      return (entry.returnDate || '') === (params.returnDate || '');
    }
    return true;
  }

  // Flexible month mode: cached departDate must fall within the selected YYYY-MM month
  return Boolean(params.flexibleMonth && entry.departDate.startsWith(params.flexibleMonth));
}

export function filterOffersForCachedRoute(
  entry: CachedRouteEntry,
  params: FlightSearchParams,
  whitelist: TrustedAgencyItem[]
): FlightOffer[] {
  const realOffers: FlightOffer[] = (entry.flights || []).map((f) => ({
    ...f,
    departDate: f.departDate || entry.departDate,
    returnDate: entry.tripType === 'roundtrip' ? f.returnDate || entry.returnDate || undefined : undefined,
    tripType: entry.tripType,
    isRealData: true
  }));
  return applyClientFiltersAndSort(realOffers, params, whitelist);
}

class FlightService {
  private readonly mockProvider = new MockFlightProvider();

  private getActiveProvider(): IFlightProvider {
    const settings = storageService.getSettings();
    if (settings.dataSource === 'serpapi' && settings.serpApiKey.trim()) {
      return new SerpApiFlightProvider(settings.serpApiKey.trim(), settings.serpApiProxyUrl);
    }
    return this.mockProvider;
  }

  async searchFlights(params: FlightSearchParams): Promise<FlightSearchResponse> {
    const resolved = resolveDestination(params.destinationQuery);
    const settings = storageService.getSettings();
    const cache = await fetchFlightsCache();

    const cachedDestinations =
      cache && cache.source === 'serpapi'
        ? cache.routes
            .filter((r) => Array.isArray(r.flights) && r.flights.length > 0)
            .map((r) => ({
              code: r.destination,
              cityZh: r.destinationCityZh,
              departDate: r.departDate,
              returnDate: r.returnDate,
              tripType: r.tripType
            }))
        : [];

    const sameDestRoutes =
      cache && cache.source === 'serpapi'
        ? cache.routes.filter(
            (r) =>
              Array.isArray(r.flights) &&
              r.flights.length > 0 &&
              matchesRouteOriginAndDest(r, params.origin, resolved, params.destinationQuery)
          )
        : [];

    // 1. STRICT match: origin + destination + tripType + exact depart/return dates (or flexible month)
    const exactMatch = sameDestRoutes.find((r) => matchesRouteDatesAndTrip(r, params));
    const otherDateCachedRoutes = sameDestRoutes.filter((r) => r !== exactMatch);

    if (exactMatch) {
      return {
        offers: filterOffersForCachedRoute(exactMatch, params, settings.trustedAgencies),
        source: 'serpapi',
        resolvedDestination: resolved,
        cacheUpdatedAtHkt: cache?.updatedAtHkt || null,
        cachedDestinations,
        usingCachedRealData: true,
        matchedCachedRoute: exactMatch,
        otherDateCachedRoutes
      };
    }

    // 2. Direct frontend SerpApi mode if user manually configured key + proxy
    const provider = this.getActiveProvider();
    if (provider.name === 'serpapi') {
      try {
        const liveRes = await provider.searchFlights(params);
        return {
          ...liveRes,
          cacheUpdatedAtHkt: cache?.updatedAtHkt || null,
          cachedDestinations,
          otherDateCachedRoutes
        };
      } catch {
        const fallback = await this.mockProvider.searchFlights(params);
        return {
          ...fallback,
          cacheUpdatedAtHkt: cache?.updatedAtHkt || null,
          cachedDestinations,
          otherDateCachedRoutes,
          notice:
            'SerpApi 前端直連失敗（瀏覽器受 CORS 限制或金鑰無效），已退回香港模擬數據。建議透過 GitHub Actions 自動更新真實快取。'
        };
      }
    }

    // 3. Graceful fallback to realistic Hong Kong Mock Data (with strictly bound selected dates)
    const mockRes = await this.mockProvider.searchFlights(params);
    return {
      ...mockRes,
      cacheUpdatedAtHkt: cache?.updatedAtHkt || null,
      cachedDestinations,
      otherDateCachedRoutes
    };
  }

  /**
   * Fetches and strictly filters multi-platform booking quotes for a single flight.
   * Priority:
   *  1. Real cached SerpApi `verifiedBookingOptions` / `rawBookingOptions` (re-filtered by live user whitelist)
   *  2. Live SerpApi `booking_token` query (if frontend key + proxy configured)
   *  3. Graceful fallback quotes / direct trusted search links
   */
  async getBookingOptions(
    offer: FlightOffer,
    whitelistOverride?: TrustedAgencyItem[]
  ): Promise<BookingComparisonResult> {
    const settings = storageService.getSettings();
    const whitelist = whitelistOverride || settings.trustedAgencies;

    // 1. Real cached SerpApi flight
    if (offer.isRealData) {
      const cachedRaw =
        offer.rawBookingOptions && offer.rawBookingOptions.length > 0
          ? offer.rawBookingOptions
          : offer.verifiedBookingOptions || [];

      if (cachedRaw.length > 0) {
        const { trustedOffers, filteredOutCount } = filterAndRankTrustedBookings(
          cachedRaw,
          whitelist,
          {
            airlineCode: offer.airlineCode,
            airlineNameZh: offer.airlineNameZh
          }
        );
        return {
          offers: trustedOffers,
          filteredOutCount: filteredOutCount + (offer.filteredOutCount || 0),
          source: 'serpapi'
        };
      }

      // Real flight ranked #4+ (booking_options skipped to save SerpApi free quota):
      // provide safe direct search links to official airline + enabled HK trusted OTAs
      const fallbackLinks = generateMockBookingOptionsForOffer(offer).map((item) => ({
        ...item,
        priceHkd: offer.priceHkd,
        fareClassNote: '點擊即時查閱最新連稅票價（節省 API 額度未預抓此班機細項）'
      }));
      const { trustedOffers, filteredOutCount } = filterAndRankTrustedBookings(
        fallbackLinks,
        whitelist,
        {
          airlineCode: offer.airlineCode,
          airlineNameZh: offer.airlineNameZh
        }
      );
      return {
        offers: trustedOffers,
        filteredOutCount,
        source: 'serpapi',
        notice:
          '為節省每月 250 次 SerpApi 免費額度，系統僅針對每條航線最便宜的前 3 班抓取多平台細項報價；以下提供官網及可信代理即時跳轉連結。'
      };
    }

    // 2. Direct frontend SerpApi mode
    if (
      settings.dataSource === 'serpapi' &&
      settings.serpApiKey.trim() &&
      offer.bookingToken
    ) {
      const serpProvider = new SerpApiFlightProvider(
        settings.serpApiKey.trim(),
        settings.serpApiProxyUrl
      );
      try {
        return await serpProvider.fetchBookingOptions(offer, whitelist);
      } catch {
        const fallbackRaw =
          offer.rawBookingOptions || generateMockBookingOptionsForOffer(offer);
        const filtered = filterAndRankTrustedBookings(fallbackRaw, whitelist, {
          airlineCode: offer.airlineCode,
          airlineNameZh: offer.airlineNameZh
        });
        return {
          offers: filtered.trustedOffers,
          filteredOutCount: filtered.filteredOutCount,
          source: 'mock',
          notice: 'SerpApi 即時報價連線失敗，已改用模擬多平台報價並套用你的白名單過濾。'
        };
      }
    }

    // 3. Mock data mode
    await new Promise((r) => setTimeout(r, 90));
    const rawOptions = offer.rawBookingOptions || generateMockBookingOptionsForOffer(offer);
    const { trustedOffers, filteredOutCount } = filterAndRankTrustedBookings(
      rawOptions,
      whitelist,
      {
        airlineCode: offer.airlineCode,
        airlineNameZh: offer.airlineNameZh
      }
    );

    return {
      offers: trustedOffers,
      filteredOutCount,
      source: 'mock'
    };
  }

  /**
   * Simulates or fetches an updated price check for a tracked route.
   * When switched to SerpApi, calls SerpApiFlightProvider automatically.
   */
  async refreshTrackedRoutePrice(route: TrackedRoute): Promise<{
    priceHkd: number;
    summary: string;
    source: 'mock' | 'serpapi';
  }> {
    const searchRes = await this.searchFlights({
      origin: route.origin,
      destinationQuery: route.destination,
      dateMode: route.dateMode,
      departDate: route.departDate || '2027-04-12',
      returnDate: route.returnDate || '2027-04-17',
      flexibleMonth: route.flexibleMonth || '2027-04',
      tripType: route.tripType,
      flightType: route.flightType,
      airlineCategory: route.airlineCategory,
      selectedAirlines: route.preferredAirlines,
      sortBy: 'price_asc'
    });

    const best = searchRes.offers[0];
    if (!best) {
      return {
        priceHkd: route.currentLowestPriceHkd,
        summary: route.lowestOfferSummary,
        source: searchRes.source
      };
    }

    let latestPrice = best.priceHkd;
    if (searchRes.source === 'mock') {
      const factor = 0.94 + Math.random() * 0.1;
      latestPrice = Math.max(580, Math.round((route.currentLowestPriceHkd * factor) / 10) * 10);
    }

    const stopLabel = best.stops === 0 ? '直航' : `轉機${best.stops}次`;
    return {
      priceHkd: latestPrice,
      summary: `${best.airlineNameZh} ${best.flightNumber} · ${stopLabel}`,
      source: searchRes.source
    };
  }
}

export const flightService = new FlightService();
