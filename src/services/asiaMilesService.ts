import {
  AsiaMilesReminderSelection,
  AsiaMilesRouteChart,
  CabinClass,
  TripType
} from './types';

export const CATHAY_REDEEM_URL =
  'https://www.cathaypacific.com/cx/zh_HK/book-a-trip/redeem-flights/redeem-flight-awards.html';

/**
 * Standard Cathay Pacific Asia Miles Award Chart reference (HKG origin, updated distance zones).
 * Cash reference prices reflect typical HKG Cathay Pacific full-service fares for comparison.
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
    businessOneWay: 16000,
    businessRoundTrip: 32000,
    estimatedTaxOneWayHkd: 430,
    estimatedTaxRoundTripHkd: 860,
    cashEconomyOneWayHkd: 1050,
    cashEconomyRoundTripHkd: 1790,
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
    businessOneWay: 32000,
    businessRoundTrip: 64000,
    estimatedTaxOneWayHkd: 590,
    estimatedTaxRoundTripHkd: 1180,
    cashEconomyOneWayHkd: 2150,
    cashEconomyRoundTripHkd: 3480,
    cashBusinessOneWayHkd: 8900,
    cashBusinessRoundTripHkd: 15200,
    tipZh: '櫻花季、紅葉季及聖誕旺季必搶 360 日放飛，商務艙回報率最高！'
  },
  {
    code: 'KIX',
    cityZh: '大阪',
    airportZh: '關西 KIX',
    zoneLabel: '短途 Type 2 (751–2,750 哩)',
    distanceMiles: 1544,
    economyOneWay: 12500,
    economyRoundTrip: 25000,
    businessOneWay: 32000,
    businessRoundTrip: 64000,
    estimatedTaxOneWayHkd: 610,
    estimatedTaxRoundTripHkd: 1220,
    cashEconomyOneWayHkd: 1920,
    cashEconomyRoundTripHkd: 3080,
    cashBusinessOneWayHkd: 8400,
    cashBusinessRoundTripHkd: 14400,
    tipZh: '淡季廉航或促銷買現金較抵，長假期及商務艙建議用里數。'
  },
  {
    code: 'ICN',
    cityZh: '首爾',
    airportZh: '仁川 ICN',
    zoneLabel: '短途 Type 1 (751–2,750 哩)',
    distanceMiles: 1285,
    economyOneWay: 12500,
    economyRoundTrip: 25000,
    businessOneWay: 28000,
    businessRoundTrip: 56000,
    estimatedTaxOneWayHkd: 560,
    estimatedTaxRoundTripHkd: 1120,
    cashEconomyOneWayHkd: 1780,
    cashEconomyRoundTripHkd: 2790,
    cashBusinessOneWayHkd: 7200,
    cashBusinessRoundTripHkd: 12200,
    tipZh: '首爾商務艙僅需 28,000 里單程，比日本航線更省里數。'
  },
  {
    code: 'BKK',
    cityZh: '曼谷',
    airportZh: '蘇萬那普 BKK',
    zoneLabel: '短途 Type 1 (751–2,750 哩)',
    distanceMiles: 1049,
    economyOneWay: 12500,
    economyRoundTrip: 25000,
    businessOneWay: 28000,
    businessRoundTrip: 56000,
    estimatedTaxOneWayHkd: 520,
    estimatedTaxRoundTripHkd: 1040,
    cashEconomyOneWayHkd: 1380,
    cashEconomyRoundTripHkd: 2180,
    cashBusinessOneWayHkd: 5800,
    cashBusinessRoundTripHkd: 9800,
    tipZh: '經濟艙現金票價親民，一般建議現金購買留里數換長途或商務。'
  },
  {
    code: 'CTS',
    cityZh: '札幌',
    airportZh: '新千歲 CTS',
    zoneLabel: '短途 Type 2 (751–2,750 哩)',
    distanceMiles: 2124,
    economyOneWay: 12500,
    economyRoundTrip: 25000,
    businessOneWay: 32000,
    businessRoundTrip: 64000,
    estimatedTaxOneWayHkd: 580,
    estimatedTaxRoundTripHkd: 1160,
    cashEconomyOneWayHkd: 2850,
    cashEconomyRoundTripHkd: 4480,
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
    businessOneWay: 58000,
    businessRoundTrip: 116000,
    estimatedTaxOneWayHkd: 1150,
    estimatedTaxRoundTripHkd: 2350,
    cashEconomyOneWayHkd: 4200,
    cashEconomyRoundTripHkd: 6850,
    cashBusinessOneWayHkd: 18900,
    cashBusinessRoundTripHkd: 31500,
    tipZh: '澳紐線商務艙 58,000 里單程直飛，是里數兌換的黃金甜區。'
  },
  {
    code: 'LHR',
    cityZh: '倫敦',
    airportZh: '希斯路 LHR',
    zoneLabel: '長途 (5,001–7,500 哩)',
    distanceMiles: 5994,
    economyOneWay: 27000,
    economyRoundTrip: 54000,
    businessOneWay: 84000,
    businessRoundTrip: 168000,
    estimatedTaxOneWayHkd: 1450,
    estimatedTaxRoundTripHkd: 3480,
    cashEconomyOneWayHkd: 4850,
    cashEconomyRoundTripHkd: 6880,
    cashBusinessOneWayHkd: 24500,
    cashBusinessRoundTripHkd: 41800,
    tipZh: '倫敦回程離境稅較高；經濟艙淡季買現金更化算，商務艙換里數最著數。'
  },
  {
    code: 'YVR',
    cityZh: '溫哥華',
    airportZh: '溫哥華 YVR',
    zoneLabel: '長途 (5,001–7,500 哩)',
    distanceMiles: 6392,
    economyOneWay: 27000,
    economyRoundTrip: 54000,
    businessOneWay: 84000,
    businessRoundTrip: 168000,
    estimatedTaxOneWayHkd: 1180,
    estimatedTaxRoundTripHkd: 2320,
    cashEconomyOneWayHkd: 5400,
    cashEconomyRoundTripHkd: 8450,
    cashBusinessOneWayHkd: 25800,
    cashBusinessRoundTripHkd: 43500,
    tipZh: '暑假及農曆新年直航昂貴，提早 360 日 08:00 鎖定機位最關鍵。'
  }
];

export interface ReleaseCountdownInfo {
  departDateStr: string;
  releaseDateStr: string; // YYYY-MM-DD (HKT)
  releaseDisplayZh: string; // e.g. 2026年12月29日 (二) 08:00 HKT
  releaseEpochMs: number;
  status: 'upcoming' | 'today' | 'released';
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  daysSinceRelease: number;
  reminderTimestamps: {
    sevenDaysZh: string;
    oneDayZh: string;
    sameDay0745Zh: string;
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
  // 08:00 HKT (UTC+8) == 00:00 UTC on releaseDateStr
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
        sevenDaysZh: formatYmdZh(sevenDaysDate, '09:00 HKT'),
        oneDayZh: formatYmdZh(oneDayDate, '20:00 HKT'),
        sameDay0745Zh: formatYmdZh(releaseDateStr, '07:45 HKT')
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
      sevenDaysZh: formatYmdZh(sevenDaysDate, '09:00 HKT'),
      oneDayZh: formatYmdZh(oneDayDate, '20:00 HKT'),
      sameDay0745Zh: formatYmdZh(releaseDateStr, '07:45 HKT')
    }
  };
}

export interface MilesComparisonResult {
  milesRequired: number;
  estimatedTaxHkd: number;
  cashPriceHkd: number;
  netCashSavedHkd: number;
  hkdPerMile: number;
  verdict: 'miles' | 'neutral' | 'cash';
  verdictLabel: string;
  verdictDetail: string;
}

export function evaluateMilesVsCash(
  route: AsiaMilesRouteChart,
  tripType: TripType,
  cabin: CabinClass,
  customCashHkd?: number
): MilesComparisonResult {
  const milesRequired =
    cabin === 'economy'
      ? tripType === 'oneway'
        ? route.economyOneWay
        : route.economyRoundTrip
      : tripType === 'oneway'
        ? route.businessOneWay
        : route.businessRoundTrip;

  const estimatedTaxHkd =
    tripType === 'oneway' ? route.estimatedTaxOneWayHkd : route.estimatedTaxRoundTripHkd;

  const defaultCash =
    cabin === 'economy'
      ? tripType === 'oneway'
        ? route.cashEconomyOneWayHkd
        : route.cashEconomyRoundTripHkd
      : tripType === 'oneway'
        ? route.cashBusinessOneWayHkd
        : route.cashBusinessRoundTripHkd;

  const cashPriceHkd = customCashHkd && customCashHkd > 0 ? customCashHkd : defaultCash;
  const netCashSavedHkd = Math.max(0, cashPriceHkd - estimatedTaxHkd);
  const hkdPerMile = milesRequired > 0 ? netCashSavedHkd / milesRequired : 0;

  if (hkdPerMile >= 0.12) {
    return {
      milesRequired,
      estimatedTaxHkd,
      cashPriceHkd,
      netCashSavedHkd,
      hkdPerMile,
      verdict: 'miles',
      verdictLabel: '建議換里數',
      verdictDetail: `每里價值 HK$${hkdPerMile.toFixed(2)}（高於 HK$0.12 基準）`
    };
  }

  if (hkdPerMile >= 0.09) {
    return {
      milesRequired,
      estimatedTaxHkd,
      cashPriceHkd,
      netCashSavedHkd,
      hkdPerMile,
      verdict: 'neutral',
      verdictLabel: '里數 / 現金皆可',
      verdictDetail: `每里價值 HK$${hkdPerMile.toFixed(2)}（屬合理區間）`
    };
  }

  return {
    milesRequired,
    estimatedTaxHkd,
    cashPriceHkd,
    netCashSavedHkd,
    hkdPerMile,
    verdict: 'cash',
    verdictLabel: '建議現金買飛',
    verdictDetail: `每里僅值 HK$${hkdPerMile.toFixed(2)}，留里數換旺季或商務更抵`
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
  reminders: AsiaMilesReminderSelection;
}): string {
  const info = calculate360DayRelease(params.departDateStr);
  const cabinZh = params.cabin === 'business' ? '商務艙' : '經濟艙';
  const nowStamp = toIcsUtcStamp(Date.now());
  const startStamp = toIcsUtcStamp(info.releaseEpochMs);
  const endStamp = toIcsUtcStamp(info.releaseEpochMs + 30 * 60 * 1000);
  const uidBase = `flyhk-asiamiles-${params.routeCode}-${params.departDateStr}@flyhk.local`;

  const alarms: string[] = [];
  if (params.reminders.sameDay0745) {
    alarms.push(
      [
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:15分鐘後 (08:00 HKT) 國泰開放兌換 HKG-${params.routeCode} (${params.departDateStr})！請立即登入準備。`,
        'TRIGGER:-PT15M',
        'END:VALARM'
      ].join('\r\n')
    );
  }
  if (params.reminders.oneDay) {
    alarms.push(
      [
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:聽朝 08:00 HKT 國泰放飛！HKG-${params.cityZh} (${params.departDateStr} ${cabinZh})，請先確認里數餘額及同行人資料。`,
        'TRIGGER:-PT12H',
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
    `SUMMARY:✈️ Asia Miles 360日放飛｜HKG → ${params.cityZh} (${params.routeCode}) ${cabinZh}`,
    `DESCRIPTION:出發日期：${params.departDateStr}\\n開放時間：${info.releaseDisplayZh}\\n艙等：${cabinZh}\\n快速兌換連結：${CATHAY_REDEEM_URL}`,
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
