import { AIRLINES, generateMockOffers, resolveDestination } from './mockFlightData';
import { storageService } from './storageService';
import { FlightOffer, FlightSearchParams, TrackedRoute } from './types';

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

function applyClientFiltersAndSort(offers: FlightOffer[], params: FlightSearchParams): FlightOffer[] {
  let filtered = offers.filter((offer) => {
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
    // Brief realistic network feel without sluggishness
    await new Promise((r) => setTimeout(r, 140));
    const resolved = resolveDestination(params.destinationQuery);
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
      offers: applyClientFiltersAndSort(rawOffers, params),
      source: 'mock',
      resolvedDestination: resolved
    };
  }
}

/**
 * SerpApi (Google Flights) Provider Adapter
 * Ready to switch once API key & CORS proxy (or backend endpoint) are configured in Settings.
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
      query.set('stops', '1'); // SerpApi stops=1 means nonstop only
    }

    if (params.selectedAirlines.length > 0) {
      query.set('include_airlines', params.selectedAirlines.join(','));
    }

    const base = this.proxyUrl?.trim() || 'https://serpapi.com/search.json';
    return `${base}?${query.toString()}`;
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
      aircraft: String(firstLeg.airplane || '客機')
    };
  }

  async searchFlights(params: FlightSearchParams): Promise<FlightSearchResponse> {
    const resolved = resolveDestination(params.destinationQuery);
    const url = this.buildRequestUrl(params, resolved.searchCodes[0]);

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
      offers: applyClientFiltersAndSort(mapped, params),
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

    // In mock mode, apply a small realistic live price fluctuation (-6% to +4%) so user can verify alerts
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
