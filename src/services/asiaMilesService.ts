import { normalizeYmdDate, resolveJumpIataCode } from './flightService';
import {
  AsiaMilesReminderSelection,
  AsiaMilesRouteChart,
  CabinClass,
  TripType
} from './types';

export const CATHAY_REDEEM_URL =
  'https://www.cathaypacific.com/cx/zh_HK/book-a-trip/redeem-flights/redeem-flight-awards.html';

export const SEATS_AERO_ALERTS_URL = 'https://seats.aero/alerts';
export const AWARD_TRAVEL_FINDER_URL = 'https://www.awardtool.com/';

export function getCabinLabelZh(cabin: CabinClass): string {
  if (cabin === 'business') return '商務艙';
  if (cabin === 'premium_economy') return '特選經濟艙';
  return '經濟艙';
}

/**
 * Builds the exact Seats.aero Cathay Pacific award search URL with strict 3-letter IATA codes & YYYY-MM-DD date.
 */
export function buildSeatsAeroSearchUrl(params: {
  origin?: string;
  destination: string;
  departDate: string;
}): string {
  const originCode = resolveJumpIataCode(params.origin || 'HKG', 'HKG');
  const destCode = resolveJumpIataCode(params.destination, 'TYO');
  const departDate = normalizeYmdDate(params.departDate) || '2027-04-01';
  return `https://seats.aero/search?origins=${originCode}&destinations=${destCode}&date=${departDate}&sources=cathay`;
}

/**
 * Standard Cathay Pacific Asia Miles Award Chart reference (HKG origin, updated distance zones).
 * Includes Economy, Premium Economy, and Business standard award miles and realistic HKG cash comparisons.
 */
export const ASIA_MILES_ROUTES: AsiaMilesRouteChart[] = [
  {
    code: 'TPE',
    cityZh: '台北',
    airportZh: '桃園 TPE',
    zoneLabel: '超短途 (≤750 哩)',
    distanceMiles: 501,
    economyOneWay: 7500,
    economyRoundTrip: 15000,
    premiumEconomyOneWay: 12000,
    premiumEconomyRoundTrip: 24000,
    businessOneWay: 16000,
    businessRoundTrip: 32000,
    estimatedTaxOneWayHkd: 430,
    estimatedTaxRoundTripHkd: 860,
    cashEconomyOneWayHkd: 1050,
    cashEconomyRoundTripHkd: 1790,
    cashPremiumEconomyOneWayHkd: 2150,
    cashPremiumEconomyRoundTripHkd: 3680,
    cashBusinessOneWayHkd: 3650,
    cashBusinessRoundTripHkd: 6400,
    tipZh: '台北經濟艙現金經常做特價，通常商務艙換里數更抵。'
  },
  {
    code: 'TYO',
    cityZh: '東京',
    airportZh: '成田 NRT / 羽田 HND',
    zoneLabel: '短途 Type 2 (751–2,750 哩)',
    distanceMiles: 1823,
    economyOneWay: 12500,
    economyRoundTrip: 25000,
    premiumEconomyOneWay: 22500,
    premiumEconomyRoundTrip: 45000,
    businessOneWay: 32000,
    businessRoundTrip: 64000,
    estimatedTaxOneWayHkd: 590,
    estimatedTaxRoundTripHkd: 1180,
    cashEconomyOneWayHkd: 2150,
    cashEconomyRoundTripHkd: 3480,
    cashPremiumEconomyOneWayHkd: 4250,
    cashPremiumEconomyRoundTripHkd: 7280,
    cashBusinessOneWayHkd: 8900,
    cashBusinessRoundTripHkd: 15200,
    tipZh: '櫻花季、紅葉季及聖誕旺季必搶 360 日放飛，特選經濟與商務艙回報率最高！'
  },
  {
    code: 'KIX',
    cityZh: '大阪',
    airportZh: '關西 KIX',
    zoneLabel: '短途 Type 2 (751–2,750 哩)',
    distanceMiles: 1544,
    economyOneWay: 12500,
    economyRoundTrip: 25000,
    premiumEconomyOneWay: 22500,
    premiumEconomyRoundTrip: 45000,
    businessOneWay: 32000,
    businessRoundTrip: 64000,
    estimatedTaxOneWayHkd: 610,
    estimatedTaxRoundTripHkd: 1220,
    cashEconomyOneWayHkd: 1920,
    cashEconomyRoundTripHkd: 3080,
    cashPremiumEconomyOneWayHkd: 3980,
    cashPremiumEconomyRoundTripHkd: 6850,
    cashBusinessOneWayHkd: 8400,
    cashBusinessRoundTripHkd: 14400,
    tipZh: '淡季廉航或促銷買現金較抵，一家大細長假期及特選經濟／商務建議換里數。'
  },
  {
    code: 'ICN',
    cityZh: '首爾',
    airportZh: '仁川 ICN',
    zoneLabel: '短途 Type 1 (751–2,750 哩)',
    distanceMiles: 1285,
    economyOneWay: 12500,
    economyRoundTrip: 25000,
    premiumEconomyOneWay: 20000,
    premiumEconomyRoundTrip: 40000,
    businessOneWay: 28000,
    businessRoundTrip: 56000,
    estimatedTaxOneWayHkd: 560,
    estimatedTaxRoundTripHkd: 1120,
    cashEconomyOneWayHkd: 1780,
    cashEconomyRoundTripHkd: 2790,
    cashPremiumEconomyOneWayHkd: 3580,
    cashPremiumEconomyRoundTripHkd: 6150,
    cashBusinessOneWayHkd: 7200,
    cashBusinessRoundTripHkd: 12200,
    tipZh: '首爾商務艙僅需 28,000 里單程、特選經濟 20,000 里，比日本線更省里數。'
  },
  {
    code: 'BKK',
    cityZh: '曼谷',
    airportZh: '蘇萬那普 BKK',
    zoneLabel: '短途 Type 1 (751–2,750 哩)',
    distanceMiles: 1049,
    economyOneWay: 12500,
    economyRoundTrip: 25000,
    premiumEconomyOneWay: 20000,
    premiumEconomyRoundTrip: 40000,
    businessOneWay: 28000,
    businessRoundTrip: 56000,
    estimatedTaxOneWayHkd: 520,
    estimatedTaxRoundTripHkd: 1040,
    cashEconomyOneWayHkd: 1380,
    cashEconomyRoundTripHkd: 2180,
    cashPremiumEconomyOneWayHkd: 2980,
    cashPremiumEconomyRoundTripHkd: 5150,
    cashBusinessOneWayHkd: 5800,
    cashBusinessRoundTripHkd: 9800,
    tipZh: '經濟艙現金票價親民，一般建議現金購買，留里數換長途或商務。'
  },
  {
    code: 'CTS',
    cityZh: '札幌',
    airportZh: '新千歲 CTS',
    zoneLabel: '短途 Type 2 (751–2,750 哩)',
    distanceMiles: 2124,
    economyOneWay: 12500,
    economyRoundTrip: 25000,
    premiumEconomyOneWay: 22500,
    premiumEconomyRoundTrip: 45000,
    businessOneWay: 32000,
    businessRoundTrip: 64000,
    estimatedTaxOneWayHkd: 580,
    estimatedTaxRoundTripHkd: 1160,
    cashEconomyOneWayHkd: 2850,
    cashEconomyRoundTripHkd: 4480,
    cashPremiumEconomyOneWayHkd: 5200,
    cashPremiumEconomyRoundTripHkd: 8900,
    cashBusinessOneWayHkd: 10500,
    cashBusinessRoundTripHkd: 17800,
    tipZh: '冬季滑雪季直航現金票價高企，用 25,000 里換經濟來回極高性價比！'
  },
  {
    code: 'SYD',
    cityZh: '雪梨',
    airportZh: '京斯福特史密斯 SYD',
    zoneLabel: '中途 (2,751–5,000 哩)',
    distanceMiles: 4581,
    economyOneWay: 20000,
    economyRoundTrip: 40000,
    premiumEconomyOneWay: 38000,
    premiumEconomyRoundTrip: 76000,
    businessOneWay: 58000,
    businessRoundTrip: 116000,
    estimatedTaxOneWayHkd: 1150,
    estimatedTaxRoundTripHkd: 2350,
    cashEconomyOneWayHkd: 4200,
    cashEconomyRoundTripHkd: 6850,
    cashPremiumEconomyOneWayHkd: 8200,
    cashPremiumEconomyRoundTripHkd: 13800,
    cashBusinessOneWayHkd: 18900,
    cashBusinessRoundTripHkd: 31500,
    tipZh: '澳紐線特選經濟與商務艙直飛長途性價比極高，是里數黃金甜區。'
  },
  {
    code: 'LHR',
    cityZh: '倫敦',
    airportZh: '希斯路 LHR',
    zoneLabel: '長途 (5,001–7,500 哩)',
    distanceMiles: 5994,
    economyOneWay: 27000,
    economyRoundTrip: 54000,
    premiumEconomyOneWay: 50000,
    premiumEconomyRoundTrip: 100000,
    businessOneWay: 84000,
    businessRoundTrip: 168000,
    estimatedTaxOneWayHkd: 1450,
    estimatedTaxRoundTripHkd: 3480,
    cashEconomyOneWayHkd: 4850,
    cashEconomyRoundTripHkd: 6880,
    cashPremiumEconomyOneWayHkd: 9600,
    cashPremiumEconomyRoundTripHkd: 15800,
    cashBusinessOneWayHkd: 24500,
    cashBusinessRoundTripHkd: 41800,
    tipZh: '倫敦回程離境稅較高；經濟艙淡季買現金更化算，特選經濟及商務艙換里數最著數。'
  },
  {
    code: 'YVR',
    cityZh: '溫哥華',
    airportZh: '溫哥華 YVR',
    zoneLabel: '長途 (5,001–7,500 哩)',
    distanceMiles: 6392,
    economyOneWay: 27000,
    economyRoundTrip: 54000,
    premiumEconomyOneWay: 50000,
    premiumEconomyRoundTrip: 100000,
    businessOneWay: 84000,
    businessRoundTrip: 168000,
    estimatedTaxOneWayHkd: 1180,
    estimatedTaxRoundTripHkd: 2320,
    cashEconomyOneWayHkd: 5400,
    cashEconomyRoundTripHkd: 8450,
    cashPremiumEconomyOneWayHkd: 10200,
    cashPremiumEconomyRoundTripHkd: 16800,
    cashBusinessOneWayHkd: 25800,
    cashBusinessRoundTripHkd: 43500,
    tipZh: '暑假及農曆新年直航昂貴，提早 360 日 08:00 鎖定家庭多張機位最關鍵。'
  }
];

export interface ReleaseCountdownInfo {
  departDateStr: string;
  releaseDateStr: string; // YYYY-MM-DD (HKT)
  releaseDisplayZh: string; // e.g. 2026年12月29日（二）08:00 HKT
  releaseEpochMs: number;
  status: 'upcoming' | 'today' | 'released';
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  daysSinceRelease: number;
  reminderTimestamps: {
    sevenDaysZh: string;
    oneDayZh: string;
    sameDay0735Zh: string;
  };
}

const WEEKDAYS_ZH = ['日', '一', '二', '三', '四', '五', '六'];

function subtractDaysFromYmd(ymd: string, days: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d - days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function formatYmdZh(ymd: string, timeLabel: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const weekday = WEEKDAYS_ZH[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${y}年${m}月${d}日（${weekday}）${timeLabel}`;
}

/**
 * Calculates exact Cathay Pacific 360-day award release time (08:00 Hong Kong Time, UTC+8).
 */
export function calculate360DayRelease(departDateStr: string, nowMs = Date.now()): ReleaseCountdownInfo {
  const safeDepart = /^\d{4}-\d{2}-\d{2}$/.test(departDateStr) ? departDateStr : '2028-01-15';
  const releaseDateStr = subtractDaysFromYmd(safeDepart, 360);
  const releaseEpochMs = Date.parse(`${releaseDateStr}T08:00:00+08:00`);
  const diffMs = releaseEpochMs - nowMs;

  const sevenDaysDate = subtractDaysFromYmd(releaseDateStr, 7);
  const oneDayDate = subtractDaysFromYmd(releaseDateStr, 1);

  if (diffMs <= 0) {
    const elapsedDays = Math.floor(Math.abs(diffMs) / 86400000);
    return {
      departDateStr: safeDepart,
      releaseDateStr,
      releaseDisplayZh: formatYmdZh(releaseDateStr, '08:00 HKT'),
      releaseEpochMs,
      status: 'released',
      daysRemaining: 0,
      hoursRemaining: 0,
      minutesRemaining: 0,
      daysSinceRelease: elapsedDays,
      reminderTimestamps: {
        sevenDaysZh: formatYmdZh(sevenDaysDate, '07:35 HKT'),
        oneDayZh: formatYmdZh(oneDayDate, '07:35 HKT'),
        sameDay0735Zh: formatYmdZh(releaseDateStr, '07:35 HKT')
      }
    };
  }

  const totalMinutes = Math.ceil(diffMs / 60000);
  const daysRemaining = Math.floor(totalMinutes / (60 * 24));
  const hoursRemaining = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutesRemaining = totalMinutes % 60;

  return {
    departDateStr: safeDepart,
    releaseDateStr,
    releaseDisplayZh: formatYmdZh(releaseDateStr, '08:00 HKT'),
    releaseEpochMs,
    status: daysRemaining === 0 ? 'today' : 'upcoming',
    daysRemaining,
    hoursRemaining,
    minutesRemaining,
    daysSinceRelease: 0,
    reminderTimestamps: {
      sevenDaysZh: formatYmdZh(sevenDaysDate, '07:35 HKT'),
      oneDayZh: formatYmdZh(oneDayDate, '07:35 HKT'),
      sameDay0735Zh: formatYmdZh(releaseDateStr, '07:35 HKT')
    }
  };
}

export interface MilesComparisonResult {
  perPersonMiles: number;
  milesRequired: number;
  estimatedTaxHkd: number;
  cashPriceHkd: number;
  netCashSavedHkd: number;
  hkdPerMile: number;
  adults: number;
  children: number;
  totalPassengers: number;
  verdict: 'miles' | 'neutral' | 'cash';
  verdictLabel: string;
  verdictDetail: string;
}

export function evaluateMilesVsCash(
  route: AsiaMilesRouteChart,
  tripType: TripType,
  cabin: CabinClass,
  passengers: { adults: number; children: number } = { adults: 1, children: 0 },
  customCashPerAdultHkd?: number
): MilesComparisonResult {
  const adults = Math.max(1, Math.floor(passengers.adults || 1));
  const children = Math.max(0, Math.floor(passengers.children || 0));
  const totalPassengers = adults + children;

  const perPersonMiles =
    cabin === 'economy'
      ? tripType === 'oneway'
        ? route.economyOneWay
        : route.economyRoundTrip
      : cabin === 'premium_economy'
        ? tripType === 'oneway'
          ? route.premiumEconomyOneWay
          : route.premiumEconomyRoundTrip
        : tripType === 'oneway'
          ? route.businessOneWay
          : route.businessRoundTrip;

  const perAdultTax =
    tripType === 'oneway' ? route.estimatedTaxOneWayHkd : route.estimatedTaxRoundTripHkd;

  const defaultCashPerAdult =
    cabin === 'economy'
      ? tripType === 'oneway'
        ? route.cashEconomyOneWayHkd
        : route.cashEconomyRoundTripHkd
      : cabin === 'premium_economy'
        ? tripType === 'oneway'
          ? route.cashPremiumEconomyOneWayHkd
          : route.cashPremiumEconomyRoundTripHkd
        : tripType === 'oneway'
          ? route.cashBusinessOneWayHkd
          : route.cashBusinessRoundTripHkd;

  const adultCash =
    customCashPerAdultHkd && customCashPerAdultHkd > 0
      ? customCashPerAdultHkd
      : defaultCashPerAdult;

  // Cathay Pacific: Children (2-11) require 100% standard award miles; cash tickets are typically ~85% of adult fare.
  const milesRequired = perPersonMiles * totalPassengers;
  const estimatedTaxHkd = adults * perAdultTax + children * Math.round(perAdultTax * 0.85);
  const cashPriceHkd = adults * adultCash + children * Math.round(adultCash * 0.85);
  const netCashSavedHkd = Math.max(0, cashPriceHkd - estimatedTaxHkd);
  const hkdPerMile = milesRequired > 0 ? netCashSavedHkd / milesRequired : 0;

  if (hkdPerMile >= 0.12) {
    return {
      perPersonMiles,
      milesRequired,
      estimatedTaxHkd,
      cashPriceHkd,
      netCashSavedHkd,
      hkdPerMile,
      adults,
      children,
      totalPassengers,
      verdict: 'miles',
      verdictLabel: '建議換里數',
      verdictDetail: `每里價值 HK$${hkdPerMile.toFixed(2)}（總省約 HK$${netCashSavedHkd.toLocaleString()}）`
    };
  }

  if (hkdPerMile >= 0.09) {
    return {
      perPersonMiles,
      milesRequired,
      estimatedTaxHkd,
      cashPriceHkd,
      netCashSavedHkd,
      hkdPerMile,
      adults,
      children,
      totalPassengers,
      verdict: 'neutral',
      verdictLabel: '里數 / 現金皆可',
      verdictDetail: `每里價值 HK$${hkdPerMile.toFixed(2)}（屬合理區間）`
    };
  }

  return {
    perPersonMiles,
    milesRequired,
    estimatedTaxHkd,
    cashPriceHkd,
    netCashSavedHkd,
    hkdPerMile,
    adults,
    children,
    totalPassengers,
    verdict: 'cash',
    verdictLabel: '建議現金買飛',
    verdictDetail: `每里僅值 HK$${hkdPerMile.toFixed(2)}，留里數換旺季或高艙等更抵`
  };
}

function toIcsUtcStamp(epochMs: number): string {
  const dt = new Date(epochMs);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  const hh = String(dt.getUTCHours()).padStart(2, '0');
  const mm = String(dt.getUTCMinutes()).padStart(2, '0');
  const ss = String(dt.getUTCSeconds()).padStart(2, '0');
  return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

/**
 * Generates an iPhone Safari / Apple Calendar compatible .ics file for Asia Miles 360-day release.
 */
export function generateAsiaMilesIcs(params: {
  routeCode: string;
  cityZh: string;
  departDateStr: string;
  cabin: CabinClass;
  adults?: number;
  children?: number;
  reminders: AsiaMilesReminderSelection;
}): string {
  const info = calculate360DayRelease(params.departDateStr);
  const cabinZh = getCabinLabelZh(params.cabin);
  const paxText =
    (params.children || 0) > 0
      ? `${params.adults || 1}大${params.children}小`
      : `${params.adults || 1}位成人`;
  const nowStamp = toIcsUtcStamp(Date.now());
  const startStamp = toIcsUtcStamp(info.releaseEpochMs);
  const endStamp = toIcsUtcStamp(info.releaseEpochMs + 30 * 60 * 1000);
  const uidBase = `flyhk-asiamiles-${params.routeCode}-${params.departDateStr}@flyhk.local`;

  const alarms: string[] = [];
  if (params.reminders.sameDay0735) {
    alarms.push(
      [
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:25分鐘後 (08:00 HKT) 國泰開放兌換 HKG-${params.routeCode} (${params.departDateStr} · ${cabinZh} ${paxText})！請立即登入準備。`,
        'TRIGGER:-PT25M',
        'END:VALARM'
      ].join('\r\n')
    );
  }
  if (params.reminders.oneDay) {
    alarms.push(
      [
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:聽朝 08:00 HKT 國泰放飛！HKG-${params.cityZh} (${params.departDateStr} ${cabinZh} ${paxText})，請先確認里數餘額及同行人資料。`,
        'TRIGGER:-P1D',
        'END:VALARM'
      ].join('\r\n')
    );
  }
  if (params.reminders.sevenDays) {
    alarms.push(
      [
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:仲有 7 日開放兌換 HKG-${params.cityZh} (${params.departDateStr})！記得提早轉移信用卡積分至 Asia Miles。`,
        'TRIGGER:-P7D',
        'END:VALARM'
      ].join('\r\n')
    );
  }

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//FlyHK Travel Assistant//Asia Miles 360 Calculator//ZH-HK',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uidBase}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${startStamp}`,
    `DTEND:${endStamp}`,
    `SUMMARY:✈️ Asia Miles 360日放飛｜HKG → ${params.cityZh} (${params.routeCode}) ${cabinZh} (${paxText})`,
    `DESCRIPTION:出發日期：${params.departDateStr}\\n開放時間：${info.releaseDisplayZh}\\n艙等與人數：${cabinZh}（${paxText}）\\n快速兌換連結：${CATHAY_REDEEM_URL}`,
    `URL:${CATHAY_REDEEM_URL}`,
    ...alarms,
    'END:VEVENT',
    'END:VCALENDAR'
  ];

  return lines.join('\r\n');
}

export function downloadAsiaMilesIcs(params: {
  routeCode: string;
  cityZh: string;
  departDateStr: string;
  cabin: CabinClass;
  adults?: number;
  children?: number;
  reminders: AsiaMilesReminderSelection;
}): void {
  const icsContent = generateAsiaMilesIcs(params);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `AsiaMiles-360-${params.routeCode}-${params.departDateStr}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
