import type {
  RawBookingOption,
  TrustedAgencyItem,
  VerifiedBookingOption
} from '../config/trustedAgencies';

export type AirlineCategory = 'traditional' | 'lcc';
export type FlightTypeFilter = 'all' | 'direct' | 'connecting';
export type AirlineCategoryFilter = 'all' | 'traditional' | 'lcc';
export type DateMode = 'specific' | 'flexible';
export type TripType = 'roundtrip' | 'oneway';
export type CabinClass = 'economy' | 'premium_economy' | 'business';
export type FlightSortBy = 'price_asc' | 'duration_asc' | 'depart_asc';
export type AppTab = 'flights' | 'asiamiles' | 'itinerary' | 'stays';
export type FlightsSubTab = 'search' | 'watchlist';

export interface AirlineInfo {
  code: string;
  nameZh: string;
  nameEn: string;
  category: AirlineCategory;
  badgeBg: string;
  badgeText: string;
  baggageNote: string;
}

export interface DestinationInfo {
  code: string;
  searchCodes: string[];
  cityZh: string;
  cityEn: string;
  airportZh: string;
  countryZh: string;
  popular: boolean;
  aliases: string[];
}

export interface FlightOffer {
  id: string;
  origin: string;
  destination: string;
  destinationCityZh: string;
  destinationAirportZh: string;
  airlineCode: string;
  airlineNameZh: string;
  airlineCategory: AirlineCategory;
  flightNumber: string;
  departTime: string;
  arriveTime: string;
  nextDayArrival: boolean;
  durationMinutes: number;
  stops: number;
  stopoverInfo?: string;
  departDate: string;
  returnDate?: string;
  tripType: TripType;
  priceHkd: number;
  baggageNote: string;
  aircraft: string;
  fareTag?: string;
  /** SerpApi Google Flights booking_token for fetching live multi-agency booking_options */
  bookingToken?: string;
  /** Raw unverified booking quotes (mock or pre-fetched) before whitelist filtering */
  rawBookingOptions?: RawBookingOption[];
  /** Pre-verified trusted booking quotes stored in public/data/flights_cache.json */
  verifiedBookingOptions?: VerifiedBookingOption[];
  /** Number of unverified agencies filtered out when building cache */
  filteredOutCount?: number;
  /** Number of verified trusted booking options available under current whitelist */
  trustedPlatformCount?: number;
  /** True when this flight came from live/cached SerpApi Google Flights data */
  isRealData?: boolean;
}

export interface CachedRouteEntry {
  routeId: string;
  origin: string;
  destination: string;
  destinationCityZh: string;
  dateMode?: DateMode;
  departDate: string;
  returnDate?: string | null;
  flexibleMonth?: string | null;
  tripType: TripType;
  targetPriceHkd: number;
  lowestPriceHkd: number | null;
  isTargetHit: boolean;
  flights: FlightOffer[];
}

export interface FlightsCachePayload {
  version: number;
  source: 'serpapi' | 'empty';
  updatedAtHkt: string | null;
  updatedAtIso: string | null;
  quotaSummary?: {
    serpApiCallsUsed?: number;
    maxQuotesPerRoute?: number;
  };
  routes: CachedRouteEntry[];
}

export interface BookingComparisonResult {
  offers: VerifiedBookingOption[];
  filteredOutCount: number;
  source: 'mock' | 'serpapi';
  notice?: string;
}

export interface FlightSearchParams {
  origin: string;
  destinationQuery: string;
  dateMode: DateMode;
  departDate: string;
  returnDate: string;
  flexibleMonth: string; // YYYY-MM
  tripType: TripType;
  flightType: FlightTypeFilter;
  airlineCategory: AirlineCategoryFilter;
  selectedAirlines: string[];
  sortBy: FlightSortBy;
}

export interface PriceHistoryPoint {
  date: string; // MM/DD
  fullDate: string; // YYYY-MM-DD
  priceHkd: number;
}

export interface TrackedRoute {
  id: string;
  origin: string;
  destination: string;
  destinationCityZh: string;
  dateMode: DateMode;
  departDate?: string;
  returnDate?: string;
  flexibleMonth?: string;
  tripType: TripType;
  flightType: FlightTypeFilter;
  airlineCategory: AirlineCategoryFilter;
  preferredAirlines: string[];
  targetPriceHkd: number;
  currentLowestPriceHkd: number;
  lowestOfferSummary: string;
  priceHistory7d: PriceHistoryPoint[];
  createdAt: string;
  lastCheckedAt: string;
}

export interface NotificationSettings {
  dataSource: 'mock' | 'serpapi';
  serpApiKey: string;
  serpApiProxyUrl: string;
  trustedAgencies: TrustedAgencyItem[];
  telegram: {
    enabled: boolean;
    botToken: string;
    chatId: string;
  };
  email: {
    enabled: boolean;
    recipient: string;
    provider: 'resend' | 'webhook';
    apiKey: string;
  };
  githubActions: {
    enabled: boolean;
    scheduleCron: string;
    scheduleLabel: string;
    repoSlug: string;
  };
}

export interface AsiaMilesRouteChart {
  code: string;
  cityZh: string;
  airportZh: string;
  zoneLabel: string;
  distanceMiles: number;
  economyOneWay: number;
  economyRoundTrip: number;
  premiumEconomyOneWay: number;
  premiumEconomyRoundTrip: number;
  businessOneWay: number;
  businessRoundTrip: number;
  estimatedTaxOneWayHkd: number;
  estimatedTaxRoundTripHkd: number;
  cashEconomyOneWayHkd: number;
  cashEconomyRoundTripHkd: number;
  cashPremiumEconomyOneWayHkd: number;
  cashPremiumEconomyRoundTripHkd: number;
  cashBusinessOneWayHkd: number;
  cashBusinessRoundTripHkd: number;
  tipZh: string;
}

export interface AsiaMilesReminderSelection {
  sevenDays: boolean;
  oneDay: boolean;
  sameDay0735: boolean;
}

export interface SavedMilesReminder {
  id: string;
  destinationCode: string;
  destinationCityZh: string;
  departDate: string; // YYYY-MM-DD
  releaseDateStr: string; // YYYY-MM-DD
  cabin: CabinClass;
  adults?: number;
  children?: number;
  reminders: AsiaMilesReminderSelection;
  createdAt: string;
}
