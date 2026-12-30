import {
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
  FlightOffer,
  FlightSearchParams,
  TrackedRoute
} from './types';

export interface FlightSearchResponse {
  offers: FlightOffer[];
  source: 'mock' | 'serpapi';
  resolvedDestination: ReturnType<typeof resolveDestination>;
  notice?: string;
}

export interface IFlightProvider {
  readonly name: 'mock' | 'serpapi';
  searchFlights(params: FlightSearchParams): Promise<FlightSearchResponse>;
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
    if (!offer.rawBookingOptions || offer.rawBookingOptions.length === 0) return offer;
    const { trustedOffers } = filterAndRankTrustedBookings(offer.rawBookingOptions, whitelist, {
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
 * Realistic Hong Kong Mock Flight Provider (Phase 1 default)
 */
class MockFlightProvider implements IFlightProvider {
  readonly name = 'mock' as const;

  async searchFlights(params: FlightSearchParams): Promise<FlightSearchResponse> {
    await new Promise((r) => setTimeout(r, 120));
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
      resolvedDestination: resolved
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
      bookingToken: item.booking_token ? String(item.booking_token) : undefined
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
      resolvedDestination: resolved
    };
  }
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
    const provider = this.getActiveProvider();
    if (provider.name === 'serpapi') {
      try {
        return await provider.searchFlights(params);
      } catch {
        const fallback = await this.mockProvider.searchFlights(params);
        return {
          ...fallback,
          notice:
            'SerpApi 連線失敗（瀏覽器可能受 CORS 限制或 API Key 無效），已暫時顯示香港模擬數據。建議填入 Proxy URL 或透過 GitHub Actions 後端定時查詢。'
        };
      }
    }
    return provider.searchFlights(params);
  }

  /**
   * Fetches and strictly filters multi-platform booking quotes for a single flight.
   * Supports SerpApi Google Flights `booking_options` (via `booking_token`) and Mock Data.
   */
  async getBookingOptions(
    offer: FlightOffer,
    whitelistOverride?: TrustedAgencyItem[]
  ): Promise<BookingComparisonResult> {
    const settings = storageService.getSettings();
    const whitelist = whitelistOverride || settings.trustedAgencies;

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
        // Fallback smoothly to mock quotes if browser hits CORS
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
