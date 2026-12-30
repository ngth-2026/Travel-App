export type TrustBadgeType = 'official' | 'trusted_ota';

export interface TrustedAgencyItem {
  id: string;
  name: string;
  displayNameZh: string;
  domains: string[];
  aliases: string[];
  enabled: boolean;
  isBuiltIn: boolean;
}

export interface OfficialAirlineDomainRule {
  code: string;
  nameZh: string;
  nameEn: string;
  domains: string[];
  aliases: string[];
  bookingHomeUrl: string;
}

export interface RawBookingOption {
  id: string;
  providerName: string;
  providerDomain?: string;
  priceHkd: number;
  baggageNote?: string;
  bookingUrl: string;
  isOfficialAirlineHint?: boolean;
  fareClassNote?: string;
}

export interface VerifiedBookingOption extends RawBookingOption {
  trustType: TrustBadgeType;
  trustBadgeLabel: string;
  displayProviderName: string;
  matchedAgencyId?: string;
  isCheapest: boolean;
}

/**
 * Official airline direct booking directory (Hong Kong departure carriers).
 * Automatically recognized and highlighted with "🛡️ 官網直購".
 */
export const OFFICIAL_AIRLINES_DIRECTORY: Record<string, OfficialAirlineDomainRule> = {
  CX: {
    code: 'CX',
    nameZh: '國泰航空官網',
    nameEn: 'Cathay Pacific',
    domains: ['cathaypacific.com'],
    aliases: ['cathay pacific', 'cathay', '國泰', '國泰航空'],
    bookingHomeUrl: 'https://www.cathaypacific.com/cx/zh_HK.html'
  },
  JL: {
    code: 'JL',
    nameZh: '日本航空 JAL 官網',
    nameEn: 'Japan Airlines',
    domains: ['jal.co.jp', 'jal.com'],
    aliases: ['japan airlines', 'jal', '日本航空', '日航'],
    bookingHomeUrl: 'https://www.jal.co.jp/hk/zhhk/'
  },
  NH: {
    code: 'NH',
    nameZh: '全日空 ANA 官網',
    nameEn: 'ANA',
    domains: ['ana.co.jp'],
    aliases: ['all nippon airways', 'ana', '全日空'],
    bookingHomeUrl: 'https://www.ana.co.jp/zh/hk/'
  },
  BR: {
    code: 'BR',
    nameZh: '長榮航空官網',
    nameEn: 'EVA Air',
    domains: ['evaair.com'],
    aliases: ['eva air', 'eva', '長榮', '長榮航空'],
    bookingHomeUrl: 'https://www.evaair.com/zh-hk/index.html'
  },
  CI: {
    code: 'CI',
    nameZh: '中華航空官網',
    nameEn: 'China Airlines',
    domains: ['china-airlines.com'],
    aliases: ['china airlines', '中華航空', '華航'],
    bookingHomeUrl: 'https://www.china-airlines.com/hk/zh'
  },
  JX: {
    code: 'JX',
    nameZh: '星宇航空官網',
    nameEn: 'STARLUX Airlines',
    domains: ['starlux-airlines.com'],
    aliases: ['starlux', '星宇', '星宇航空'],
    bookingHomeUrl: 'https://www.starlux-airlines.com/zh-HK'
  },
  KE: {
    code: 'KE',
    nameZh: '大韓航空官網',
    nameEn: 'Korean Air',
    domains: ['koreanair.com'],
    aliases: ['korean air', '大韓航空'],
    bookingHomeUrl: 'https://www.koreanair.com/hk/zh-hk'
  },
  BA: {
    code: 'BA',
    nameZh: '英國航空官網',
    nameEn: 'British Airways',
    domains: ['britishairways.com'],
    aliases: ['british airways', '英國航空', '英航'],
    bookingHomeUrl: 'https://www.britishairways.com/travel/home/public/zh_hk/'
  },
  SQ: {
    code: 'SQ',
    nameZh: '新加坡航空官網',
    nameEn: 'Singapore Airlines',
    domains: ['singaporeair.com'],
    aliases: ['singapore airlines', '新加坡航空', '新航'],
    bookingHomeUrl: 'https://www.singaporeair.com/zh_TW/hk/home'
  },
  UO: {
    code: 'UO',
    nameZh: 'HK Express 官網',
    nameEn: 'HK Express',
    domains: ['hkexpress.com'],
    aliases: ['hk express', 'hong kong express', '香港快運'],
    bookingHomeUrl: 'https://www.hkexpress.com/zh-hk/'
  },
  MM: {
    code: 'MM',
    nameZh: 'Peach 樂桃航空官網',
    nameEn: 'Peach Aviation',
    domains: ['flypeach.com'],
    aliases: ['peach', 'peach aviation', '樂桃'],
    bookingHomeUrl: 'https://www.flypeach.com/hk'
  },
  HB: {
    code: 'HB',
    nameZh: '大灣區航空官網',
    nameEn: 'Greater Bay Airlines',
    domains: ['greaterbay-airlines.com'],
    aliases: ['greater bay airlines', 'greater bay', '大灣區航空'],
    bookingHomeUrl: 'https://www.greaterbay-airlines.com/hk/zh_hk.html'
  },
  '7C': {
    code: '7C',
    nameZh: '濟州航空官網',
    nameEn: 'Jeju Air',
    domains: ['jejuair.net'],
    aliases: ['jeju air', '濟州航空'],
    bookingHomeUrl: 'https://www.jejuair.net/zh-hk/main/base/index.do'
  }
};

/**
 * Default Hong Kong trusted OTA whitelist ("✅ 可信代理").
 * Users can toggle or add custom trusted agencies in Settings.
 */
export const DEFAULT_TRUSTED_AGENCIES: TrustedAgencyItem[] = [
  {
    id: 'trip-com',
    name: 'Trip.com',
    displayNameZh: 'Trip.com',
    domains: ['trip.com', 'hk.trip.com'],
    aliases: ['trip.com', 'tripcom', 'ctrip', '攜程'],
    enabled: true,
    isBuiltIn: true
  },
  {
    id: 'expedia',
    name: 'Expedia',
    displayNameZh: 'Expedia 香港',
    domains: ['expedia.com.hk', 'expedia.com'],
    aliases: ['expedia', 'expedia.com.hk'],
    enabled: true,
    isBuiltIn: true
  },
  {
    id: 'wing-on-travel',
    name: 'Wing On Travel',
    displayNameZh: '永安旅遊 (Wing On Travel)',
    domains: ['wingontravel.com', 'flights.wingontravel.com'],
    aliases: ['wing on', 'wing on travel', 'wingontravel', '永安旅遊', '永安'],
    enabled: true,
    isBuiltIn: true
  },
  {
    id: 'booking-com',
    name: 'Booking.com',
    displayNameZh: 'Booking.com',
    domains: ['booking.com', 'flights.booking.com'],
    aliases: ['booking.com', 'booking'],
    enabled: true,
    isBuiltIn: true
  },
  {
    id: 'agoda',
    name: 'Agoda',
    displayNameZh: 'Agoda',
    domains: ['agoda.com'],
    aliases: ['agoda', 'agoda.com'],
    enabled: true,
    isBuiltIn: true
  },
  {
    id: 'klook',
    name: 'Klook',
    displayNameZh: 'Klook 客路',
    domains: ['klook.com'],
    aliases: ['klook', 'klook.com', '客路'],
    enabled: true,
    isBuiltIn: true
  },
  {
    id: 'hutchgo',
    name: 'Hutchgo',
    displayNameZh: 'Hutchgo 縱橫遊/和記旅遊',
    domains: ['hutchgo.com.hk', 'hutchgo.com'],
    aliases: ['hutchgo', 'hutchgo.com.hk', 'hutchgo.com'],
    enabled: true,
    isBuiltIn: true
  }
];

function extractHostname(urlOrDomain?: string): string {
  if (!urlOrDomain) return '';
  const trimmed = urlOrDomain.trim().toLowerCase();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return trimmed.replace(/^www\./, '').split('/')[0];
  }
}

function matchesDomain(host: string, allowedDomains: string[]): boolean {
  if (!host) return false;
  return allowedDomains.some((d) => {
    const clean = d.trim().toLowerCase().replace(/^www\./, '');
    if (!clean) return false;
    return host === clean || host.endsWith(`.${clean}`);
  });
}

function matchesAlias(name: string, aliases: string[]): boolean {
  const norm = name.trim().toLowerCase();
  if (!norm) return false;
  return aliases.some((a) => {
    const clean = a.trim().toLowerCase();
    return clean.length > 0 && (norm === clean || norm.includes(clean));
  });
}

export function isOfficialAirlineBooking(
  option: RawBookingOption,
  airlineCode?: string,
  airlineNameZh?: string
): OfficialAirlineDomainRule | null {
  const host = extractHostname(option.providerDomain || option.bookingUrl);
  const providerLower = option.providerName.trim().toLowerCase();

  // Check against matching airline first if provided
  if (airlineCode && OFFICIAL_AIRLINES_DIRECTORY[airlineCode]) {
    const rule = OFFICIAL_AIRLINES_DIRECTORY[airlineCode];
    if (
      option.isOfficialAirlineHint ||
      matchesDomain(host, rule.domains) ||
      matchesAlias(providerLower, rule.aliases)
    ) {
      return rule;
    }
  }

  // Fallback: check across all known official airline directories
  for (const rule of Object.values(OFFICIAL_AIRLINES_DIRECTORY)) {
    if (matchesDomain(host, rule.domains) || matchesAlias(providerLower, rule.aliases)) {
      return rule;
    }
  }

  // If SerpApi explicitly marks option as official airline (`airline: true`)
  if (option.isOfficialAirlineHint) {
    return {
      code: airlineCode || '',
      nameZh: airlineNameZh ? `${airlineNameZh}官網` : `${option.providerName}（官網）`,
      nameEn: option.providerName,
      domains: host ? [host] : [],
      aliases: [providerLower],
      bookingHomeUrl: option.bookingUrl
    };
  }

  return null;
}

/**
 * Strictly filters raw booking options:
 * - Keeps ONLY official airline direct bookings ("🛡️ 官網直購") and enabled whitelisted OTAs ("✅ 可信代理").
 * - Drops all unverified/unknown third-party agencies.
 * - Sorts ascending by price (official airline prioritized on equal price) and marks cheapest option.
 */
export function filterAndRankTrustedBookings(
  rawOptions: RawBookingOption[],
  whitelist: TrustedAgencyItem[],
  context?: { airlineCode?: string; airlineNameZh?: string }
): {
  trustedOffers: VerifiedBookingOption[];
  filteredOutCount: number;
} {
  const enabledAgencies = whitelist.filter((a) => a.enabled);
  const verified: VerifiedBookingOption[] = [];
  let filteredOutCount = 0;

  for (const raw of rawOptions) {
    if (!raw || !Number.isFinite(raw.priceHkd) || raw.priceHkd <= 0) {
      filteredOutCount += 1;
      continue;
    }

    const officialRule = isOfficialAirlineBooking(
      raw,
      context?.airlineCode,
      context?.airlineNameZh
    );

    if (officialRule) {
      verified.push({
        ...raw,
        trustType: 'official',
        trustBadgeLabel: '🛡️ 官網直購',
        displayProviderName: officialRule.nameZh || raw.providerName,
        isCheapest: false
      });
      continue;
    }

    const host = extractHostname(raw.providerDomain || raw.bookingUrl);
    const matchedAgency = enabledAgencies.find(
      (agency) =>
        matchesDomain(host, agency.domains) ||
        matchesAlias(raw.providerName, [...agency.aliases, agency.name, agency.displayNameZh])
    );

    if (matchedAgency) {
      verified.push({
        ...raw,
        trustType: 'trusted_ota',
        trustBadgeLabel: '✅ 可信代理',
        displayProviderName: matchedAgency.displayNameZh || matchedAgency.name,
        matchedAgencyId: matchedAgency.id,
        isCheapest: false
      });
    } else {
      filteredOutCount += 1;
    }
  }

  // Sort by price ascending; if tied, prefer official airline direct first
  verified.sort((a, b) => {
    if (a.priceHkd !== b.priceHkd) return a.priceHkd - b.priceHkd;
    if (a.trustType !== b.trustType) return a.trustType === 'official' ? -1 : 1;
    return 0;
  });

  if (verified.length > 0) {
    const minPrice = verified[0].priceHkd;
    for (const item of verified) {
      item.isCheapest = item.priceHkd === minPrice;
    }
  }

  return {
    trustedOffers: verified,
    filteredOutCount
  };
}

/**
 * Builds real, working Hong Kong OTA / Official Airline search jump URLs for a flight offer.
 */
export function buildAgencyBookingUrl(
  agencyId: string,
  params: {
    origin: string;
    destination: string;
    departDate: string;
    returnDate?: string;
    airlineCode?: string;
  }
): string {
  const origin = (params.origin || 'HKG').toUpperCase();
  const dest = (params.destination || 'NRT').toUpperCase();
  const departDate = params.departDate || '2027-04-12';
  const returnDate = params.returnDate;

  switch (agencyId) {
    case 'official': {
      const rule = params.airlineCode ? OFFICIAL_AIRLINES_DIRECTORY[params.airlineCode] : undefined;
      return rule?.bookingHomeUrl || 'https://www.cathaypacific.com/cx/zh_HK.html';
    }
    case 'trip-com': {
      const o = origin.toLowerCase();
      const d = dest.toLowerCase();
      if (returnDate) {
        return `https://hk.trip.com/flights/showfarefirst?dcity=${o}&acity=${d}&ddate=${departDate}&rdate=${returnDate}&triptype=rt&class=y&quantity=1&curr=HKD`;
      }
      return `https://hk.trip.com/flights/showfarefirst?dcity=${o}&acity=${d}&ddate=${departDate}&triptype=ow&class=y&quantity=1&curr=HKD`;
    }
    case 'expedia': {
      const trip = returnDate ? 'roundtrip' : 'oneway';
      const leg2 = returnDate ? `&leg2=from:${dest},to:${origin},departure:${returnDate}TANYT` : '';
      return `https://www.expedia.com.hk/Flights-Search?trip=${trip}&leg1=from:${origin},to:${dest},departure:${departDate}TANYT${leg2}&passengers=adults:1,children:0,infantinlap:N&mode=search`;
    }
    case 'wing-on-travel': {
      const rt = returnDate ? `&rdate=${returnDate}&tripType=RT` : '&tripType=OW';
      return `https://flights.wingontravel.com/search?dcity=${origin}&acity=${dest}&ddate=${departDate}${rt}`;
    }
    case 'booking-com': {
      const type = returnDate ? 'ROUNDTRIP' : 'ONEWAY';
      const ret = returnDate ? `&return=${returnDate}` : '';
      return `https://flights.booking.com/flights/${origin}.AIRPORT-${dest}.AIRPORT/?type=${type}&adults=1&depart=${departDate}${ret}&currency=HKD`;
    }
    case 'agoda': {
      const ret = returnDate ? `&returnDate=${returnDate}&tripType=2` : '&tripType=1';
      return `https://www.agoda.com/zh-hk/flights/results?departureFrom=${origin}&arrivalTo=${dest}&departDate=${departDate}${ret}&adults=1&currency=HKD`;
    }
    case 'klook':
      return `https://www.klook.com/zh-HK/flights/`;
    case 'hutchgo':
      return `https://www.hutchgo.com.hk/zh-hk/flights`;
    default:
      return `https://www.google.com/travel/flights?q=Flights+from+${origin}+to+${dest}+on+${departDate}`;
  }
}
