import {
  buildAgencyBookingUrl,
  OFFICIAL_AIRLINES_DIRECTORY,
  RawBookingOption
} from '../config/trustedAgencies';
import { AirlineInfo, DestinationInfo, FlightOffer, PriceHistoryPoint, TripType } from './types';

export const AIRLINES: Record<string, AirlineInfo> = {
  CX: {
    code: 'CX',
    nameZh: '國泰航空',
    nameEn: 'Cathay Pacific',
    category: 'traditional',
    badgeBg: '#005D5B',
    badgeText: '#FFFFFF',
    baggageNote: '包 23kg 寄艙行李'
  },
  JL: {
    code: 'JL',
    nameZh: '日本航空 JAL',
    nameEn: 'Japan Airlines',
    category: 'traditional',
    badgeBg: '#B81D24',
    badgeText: '#FFFFFF',
    baggageNote: '包 2×23kg 寄艙行李'
  },
  NH: {
    code: 'NH',
    nameZh: '全日空 ANA',
    nameEn: 'All Nippon Airways',
    category: 'traditional',
    badgeBg: '#123A8C',
    badgeText: '#FFFFFF',
    baggageNote: '包 23kg 寄艙行李'
  },
  BR: {
    code: 'BR',
    nameZh: '長榮航空',
    nameEn: 'EVA Air',
    category: 'traditional',
    badgeBg: '#0E6B3A',
    badgeText: '#FFFFFF',
    baggageNote: '包 23kg 寄艙行李'
  },
  CI: {
    code: 'CI',
    nameZh: '中華航空',
    nameEn: 'China Airlines',
    category: 'traditional',
    badgeBg: '#8A2B60',
    badgeText: '#FFFFFF',
    baggageNote: '包 23kg 寄艙行李'
  },
  JX: {
    code: 'JX',
    nameZh: '星宇航空',
    nameEn: 'STARLUX',
    category: 'traditional',
    badgeBg: '#6B5439',
    badgeText: '#FFFFFF',
    baggageNote: '包 23kg 寄艙行李'
  },
  KE: {
    code: 'KE',
    nameZh: '大韓航空',
    nameEn: 'Korean Air',
    category: 'traditional',
    badgeBg: '#0062A8',
    badgeText: '#FFFFFF',
    baggageNote: '包 23kg 寄艙行李'
  },
  BA: {
    code: 'BA',
    nameZh: '英國航空',
    nameEn: 'British Airways',
    category: 'traditional',
    badgeBg: '#1C355E',
    badgeText: '#FFFFFF',
    baggageNote: '包 23kg 寄艙行李'
  },
  SQ: {
    code: 'SQ',
    nameZh: '新加坡航空',
    nameEn: 'Singapore Airlines',
    category: 'traditional',
    badgeBg: '#1E2A4A',
    badgeText: '#F5C451',
    baggageNote: '包 25kg 寄艙行李'
  },
  UO: {
    code: 'UO',
    nameZh: 'HK Express',
    nameEn: 'HK Express',
    category: 'lcc',
    badgeBg: '#4E2A84',
    badgeText: '#FFFFFF',
    baggageNote: '隨身物品（寄艙另購）'
  },
  MM: {
    code: 'MM',
    nameZh: 'Peach 樂桃',
    nameEn: 'Peach Aviation',
    category: 'lcc',
    badgeBg: '#C21875',
    badgeText: '#FFFFFF',
    baggageNote: '7kg 手提（寄艙另購）'
  },
  HB: {
    code: 'HB',
    nameZh: '大灣區航空',
    nameEn: 'Greater Bay Airlines',
    category: 'lcc',
    badgeBg: '#00698F',
    badgeText: '#FFFFFF',
    baggageNote: '7kg 手提（寄艙另購）'
  },
  '7C': {
    code: '7C',
    nameZh: '濟州航空',
    nameEn: 'Jeju Air',
    category: 'lcc',
    badgeBg: '#DF551E',
    badgeText: '#FFFFFF',
    baggageNote: '10kg 手提（寄艙另購）'
  }
};

export const DESTINATIONS: DestinationInfo[] = [
  {
    code: 'TYO',
    searchCodes: ['NRT', 'HND'],
    cityZh: '東京',
    cityEn: 'Tokyo',
    airportZh: '成田 / 羽田 (NRT/HND)',
    countryZh: '日本',
    popular: true,
    aliases: ['東京', 'tokyo', 'tyo', 'nrt', 'hnd', '成田', '羽田', '日本']
  },
  {
    code: 'KIX',
    searchCodes: ['KIX'],
    cityZh: '大阪',
    cityEn: 'Osaka',
    airportZh: '關西國際機場 (KIX)',
    countryZh: '日本',
    popular: true,
    aliases: ['大阪', 'osaka', 'kix', '關西', 'kansai']
  },
  {
    code: 'TPE',
    searchCodes: ['TPE'],
    cityZh: '台北',
    cityEn: 'Taipei',
    airportZh: '桃園國際機場 (TPE)',
    countryZh: '台灣',
    popular: true,
    aliases: ['台北', '臺北', 'taipei', 'tpe', '桃園', '台灣']
  },
  {
    code: 'ICN',
    searchCodes: ['ICN'],
    cityZh: '首爾',
    cityEn: 'Seoul',
    airportZh: '仁川國際機場 (ICN)',
    countryZh: '韓國',
    popular: true,
    aliases: ['首爾', 'seoul', 'icn', '仁川', '韓國']
  },
  {
    code: 'LHR',
    searchCodes: ['LHR'],
    cityZh: '倫敦',
    cityEn: 'London',
    airportZh: '希斯路機場 (LHR)',
    countryZh: '英國',
    popular: true,
    aliases: ['倫敦', 'london', 'lhr', '希斯路', '英國']
  },
  {
    code: 'CTS',
    searchCodes: ['CTS'],
    cityZh: '札幌',
    cityEn: 'Sapporo',
    airportZh: '新千歲機場 (CTS)',
    countryZh: '日本',
    popular: false,
    aliases: ['札幌', 'sapporo', 'cts', '北海道', 'hokkaido']
  },
  {
    code: 'BKK',
    searchCodes: ['BKK'],
    cityZh: '曼谷',
    cityEn: 'Bangkok',
    airportZh: '蘇萬那普機場 (BKK)',
    countryZh: '泰國',
    popular: false,
    aliases: ['曼谷', 'bangkok', 'bkk', '泰國']
  },
  {
    code: 'SIN',
    searchCodes: ['SIN'],
    cityZh: '新加坡',
    cityEn: 'Singapore',
    airportZh: '樟宜機場 (SIN)',
    countryZh: '新加坡',
    popular: false,
    aliases: ['新加坡', 'singapore', 'sin', '樟宜']
  }
];

interface RouteTemplate {
  destination: string;
  destinationCityZh: string;
  destinationAirportZh: string;
  airlineCode: string;
  flightNumber: string;
  departTime: string;
  arriveTime: string;
  nextDayArrival: boolean;
  durationMinutes: number;
  stops: number;
  stopoverInfo?: string;
  baseRoundTripHkd: number;
  aircraft: string;
  fareTag?: string;
}

const ROUTE_TEMPLATES: Record<string, RouteTemplate[]> = {
  TYO: [
    {
      destination: 'NRT',
      destinationCityZh: '東京',
      destinationAirportZh: '成田 NRT',
      airlineCode: 'UO',
      flightNumber: 'UO646',
      departTime: '08:50',
      arriveTime: '14:10',
      nextDayArrival: false,
      durationMinutes: 260,
      stops: 0,
      baseRoundTripHkd: 1780,
      aircraft: 'A321neo',
      fareTag: '早機抵步'
    },
    {
      destination: 'NRT',
      destinationCityZh: '東京',
      destinationAirportZh: '成田 NRT',
      airlineCode: 'HB',
      flightNumber: 'HB320',
      departTime: '09:20',
      arriveTime: '14:50',
      nextDayArrival: false,
      durationMinutes: 270,
      stops: 0,
      baseRoundTripHkd: 1940,
      aircraft: 'B737-800'
    },
    {
      destination: 'HND',
      destinationCityZh: '東京',
      destinationAirportZh: '羽田 HND',
      airlineCode: 'UO',
      flightNumber: 'UO622',
      departTime: '17:55',
      arriveTime: '23:10',
      nextDayArrival: false,
      durationMinutes: 255,
      stops: 0,
      baseRoundTripHkd: 2150,
      aircraft: 'A320neo',
      fareTag: '羽田直航'
    },
    {
      destination: 'NRT',
      destinationCityZh: '東京',
      destinationAirportZh: '成田 NRT',
      airlineCode: 'CX',
      flightNumber: 'CX504',
      departTime: '09:05',
      arriveTime: '14:25',
      nextDayArrival: false,
      durationMinutes: 260,
      stops: 0,
      baseRoundTripHkd: 3280,
      aircraft: 'A350-900',
      fareTag: '熱門早機'
    },
    {
      destination: 'HND',
      destinationCityZh: '東京',
      destinationAirportZh: '羽田 HND',
      airlineCode: 'CX',
      flightNumber: 'CX548',
      departTime: '08:40',
      arriveTime: '13:55',
      nextDayArrival: false,
      durationMinutes: 255,
      stops: 0,
      baseRoundTripHkd: 3620,
      aircraft: 'B777-300ER'
    },
    {
      destination: 'HND',
      destinationCityZh: '東京',
      destinationAirportZh: '羽田 HND',
      airlineCode: 'JL',
      flightNumber: 'JL026',
      departTime: '15:15',
      arriveTime: '20:25',
      nextDayArrival: false,
      durationMinutes: 250,
      stops: 0,
      baseRoundTripHkd: 3490,
      aircraft: 'B787-8',
      fareTag: '雙行李額'
    },
    {
      destination: 'NRT',
      destinationCityZh: '東京',
      destinationAirportZh: '成田 NRT',
      airlineCode: 'NH',
      flightNumber: 'NH812',
      departTime: '09:45',
      arriveTime: '15:10',
      nextDayArrival: false,
      durationMinutes: 265,
      stops: 0,
      baseRoundTripHkd: 3560,
      aircraft: 'B787-9'
    },
    {
      destination: 'NRT',
      destinationCityZh: '東京',
      destinationAirportZh: '成田 NRT',
      airlineCode: 'BR',
      flightNumber: 'BR892 / BR198',
      departTime: '09:50',
      arriveTime: '17:55',
      nextDayArrival: false,
      durationMinutes: 425,
      stops: 1,
      stopoverInfo: '台北 TPE 轉機 1小時40分',
      baseRoundTripHkd: 2690,
      aircraft: 'B787-10'
    },
    {
      destination: 'NRT',
      destinationCityZh: '東京',
      destinationAirportZh: '成田 NRT',
      airlineCode: 'JX',
      flightNumber: 'JX232 / JX802',
      departTime: '10:35',
      arriveTime: '18:45',
      nextDayArrival: false,
      durationMinutes: 430,
      stops: 1,
      stopoverInfo: '台北 TPE 轉機 1小時55分',
      baseRoundTripHkd: 2820,
      aircraft: 'A350-900'
    }
  ],
  KIX: [
    {
      destination: 'KIX',
      destinationCityZh: '大阪',
      destinationAirportZh: '關西 KIX',
      airlineCode: 'MM',
      flightNumber: 'MM068',
      departTime: '01:25',
      arriveTime: '06:05',
      nextDayArrival: false,
      durationMinutes: 220,
      stops: 0,
      baseRoundTripHkd: 1460,
      aircraft: 'A320neo',
      fareTag: '紅眼超值'
    },
    {
      destination: 'KIX',
      destinationCityZh: '大阪',
      destinationAirportZh: '關西 KIX',
      airlineCode: 'UO',
      flightNumber: 'UO686',
      departTime: '09:10',
      arriveTime: '14:00',
      nextDayArrival: false,
      durationMinutes: 230,
      stops: 0,
      baseRoundTripHkd: 1690,
      aircraft: 'A321neo'
    },
    {
      destination: 'KIX',
      destinationCityZh: '大阪',
      destinationAirportZh: '關西 KIX',
      airlineCode: 'HB',
      flightNumber: 'HB340',
      departTime: '09:15',
      arriveTime: '14:05',
      nextDayArrival: false,
      durationMinutes: 230,
      stops: 0,
      baseRoundTripHkd: 1790,
      aircraft: 'B737-800'
    },
    {
      destination: 'KIX',
      destinationCityZh: '大阪',
      destinationAirportZh: '關西 KIX',
      airlineCode: 'CX',
      flightNumber: 'CX596',
      departTime: '08:10',
      arriveTime: '12:55',
      nextDayArrival: false,
      durationMinutes: 225,
      stops: 0,
      baseRoundTripHkd: 2980,
      aircraft: 'A330-300',
      fareTag: '靚時間直航'
    },
    {
      destination: 'KIX',
      destinationCityZh: '大阪',
      destinationAirportZh: '關西 KIX',
      airlineCode: 'CX',
      flightNumber: 'CX506',
      departTime: '10:30',
      arriveTime: '15:20',
      nextDayArrival: false,
      durationMinutes: 230,
      stops: 0,
      baseRoundTripHkd: 3150,
      aircraft: 'A350-900'
    },
    {
      destination: 'KIX',
      destinationCityZh: '大阪',
      destinationAirportZh: '關西 KIX',
      airlineCode: 'BR',
      flightNumber: 'BR852 / BR130',
      departTime: '11:10',
      arriveTime: '18:20',
      nextDayArrival: false,
      durationMinutes: 370,
      stops: 1,
      stopoverInfo: '台北 TPE 轉機 1小時25分',
      baseRoundTripHkd: 2420,
      aircraft: 'A330-300'
    }
  ],
  TPE: [
    {
      destination: 'TPE',
      destinationCityZh: '台北',
      destinationAirportZh: '桃園 TPE',
      airlineCode: 'UO',
      flightNumber: 'UO110',
      departTime: '07:55',
      arriveTime: '09:45',
      nextDayArrival: false,
      durationMinutes: 110,
      stops: 0,
      baseRoundTripHkd: 1090,
      aircraft: 'A320neo',
      fareTag: '週末快閃'
    },
    {
      destination: 'TPE',
      destinationCityZh: '台北',
      destinationAirportZh: '桃園 TPE',
      airlineCode: 'HB',
      flightNumber: 'HB702',
      departTime: '10:20',
      arriveTime: '12:15',
      nextDayArrival: false,
      durationMinutes: 115,
      stops: 0,
      baseRoundTripHkd: 1180,
      aircraft: 'B737-800'
    },
    {
      destination: 'TPE',
      destinationCityZh: '台北',
      destinationAirportZh: '桃園 TPE',
      airlineCode: 'BR',
      flightNumber: 'BR892',
      departTime: '09:50',
      arriveTime: '11:35',
      nextDayArrival: false,
      durationMinutes: 105,
      stops: 0,
      baseRoundTripHkd: 1620,
      aircraft: 'B787-10',
      fareTag: '性價比之選'
    },
    {
      destination: 'TPE',
      destinationCityZh: '台北',
      destinationAirportZh: '桃園 TPE',
      airlineCode: 'CI',
      flightNumber: 'CI904',
      departTime: '11:05',
      arriveTime: '12:55',
      nextDayArrival: false,
      durationMinutes: 110,
      stops: 0,
      baseRoundTripHkd: 1580,
      aircraft: 'A350-900'
    },
    {
      destination: 'TPE',
      destinationCityZh: '台北',
      destinationAirportZh: '桃園 TPE',
      airlineCode: 'CX',
      flightNumber: 'CX494',
      departTime: '10:25',
      arriveTime: '12:20',
      nextDayArrival: false,
      durationMinutes: 115,
      stops: 0,
      baseRoundTripHkd: 1790,
      aircraft: 'A350-1000'
    },
    {
      destination: 'TPE',
      destinationCityZh: '台北',
      destinationAirportZh: '桃園 TPE',
      airlineCode: 'JX',
      flightNumber: 'JX234',
      departTime: '14:15',
      arriveTime: '16:05',
      nextDayArrival: false,
      durationMinutes: 110,
      stops: 0,
      baseRoundTripHkd: 1860,
      aircraft: 'A321neo'
    }
  ],
  ICN: [
    {
      destination: 'ICN',
      destinationCityZh: '首爾',
      destinationAirportZh: '仁川 ICN',
      airlineCode: '7C',
      flightNumber: '7C2102',
      departTime: '13:45',
      arriveTime: '18:25',
      nextDayArrival: false,
      durationMinutes: 220,
      stops: 0,
      baseRoundTripHkd: 1420,
      aircraft: 'B737-800',
      fareTag: '低價直航'
    },
    {
      destination: 'ICN',
      destinationCityZh: '首爾',
      destinationAirportZh: '仁川 ICN',
      airlineCode: 'UO',
      flightNumber: 'UO618',
      departTime: '07:25',
      arriveTime: '12:05',
      nextDayArrival: false,
      durationMinutes: 220,
      stops: 0,
      baseRoundTripHkd: 1580,
      aircraft: 'A321neo'
    },
    {
      destination: 'ICN',
      destinationCityZh: '首爾',
      destinationAirportZh: '仁川 ICN',
      airlineCode: 'HB',
      flightNumber: 'HB760',
      departTime: '08:40',
      arriveTime: '13:20',
      nextDayArrival: false,
      durationMinutes: 220,
      stops: 0,
      baseRoundTripHkd: 1640,
      aircraft: 'B737-800'
    },
    {
      destination: 'ICN',
      destinationCityZh: '首爾',
      destinationAirportZh: '仁川 ICN',
      airlineCode: 'KE',
      flightNumber: 'KE174',
      departTime: '13:25',
      arriveTime: '18:05',
      nextDayArrival: false,
      durationMinutes: 220,
      stops: 0,
      baseRoundTripHkd: 2560,
      aircraft: 'B787-9',
      fareTag: '傳統航空首選'
    },
    {
      destination: 'ICN',
      destinationCityZh: '首爾',
      destinationAirportZh: '仁川 ICN',
      airlineCode: 'CX',
      flightNumber: 'CX416',
      departTime: '16:25',
      arriveTime: '21:10',
      nextDayArrival: false,
      durationMinutes: 225,
      stops: 0,
      baseRoundTripHkd: 2790,
      aircraft: 'A350-900'
    },
    {
      destination: 'ICN',
      destinationCityZh: '首爾',
      destinationAirportZh: '仁川 ICN',
      airlineCode: 'BR',
      flightNumber: 'BR868 / BR160',
      departTime: '10:30',
      arriveTime: '18:45',
      nextDayArrival: false,
      durationMinutes: 435,
      stops: 1,
      stopoverInfo: '台北 TPE 轉機 1小時50分',
      baseRoundTripHkd: 2240,
      aircraft: 'B777-300ER'
    }
  ],
  LHR: [
    {
      destination: 'LHR',
      destinationCityZh: '倫敦',
      destinationAirportZh: '希斯路 LHR',
      airlineCode: 'CX',
      flightNumber: 'CX251',
      departTime: '23:55',
      arriveTime: '06:20',
      nextDayArrival: true,
      durationMinutes: 865,
      stops: 0,
      baseRoundTripHkd: 6880,
      aircraft: 'B777-300ER',
      fareTag: '夜機直達'
    },
    {
      destination: 'LHR',
      destinationCityZh: '倫敦',
      destinationAirportZh: '希斯路 LHR',
      airlineCode: 'BA',
      flightNumber: 'BA032',
      departTime: '23:00',
      arriveTime: '05:35',
      nextDayArrival: true,
      durationMinutes: 875,
      stops: 0,
      baseRoundTripHkd: 6490,
      aircraft: 'A350-1000',
      fareTag: '直航特價'
    },
    {
      destination: 'LHR',
      destinationCityZh: '倫敦',
      destinationAirportZh: '希斯路 LHR',
      airlineCode: 'SQ',
      flightNumber: 'SQ895 / SQ322',
      departTime: '18:50',
      arriveTime: '05:55',
      nextDayArrival: true,
      durationMinutes: 1145,
      stops: 1,
      stopoverInfo: '新加坡 SIN 轉機 1小時45分',
      baseRoundTripHkd: 5420,
      aircraft: 'A380-800',
      fareTag: '五星轉機'
    },
    {
      destination: 'LHR',
      destinationCityZh: '倫敦',
      destinationAirportZh: '希斯路 LHR',
      airlineCode: 'JL',
      flightNumber: 'JL026 / JL043',
      departTime: '15:15',
      arriveTime: '15:20',
      nextDayArrival: true,
      durationMinutes: 1445,
      stops: 1,
      stopoverInfo: '東京羽田 HND 轉機 3小時10分',
      baseRoundTripHkd: 5780,
      aircraft: 'A350-1000'
    },
    {
      destination: 'LHR',
      destinationCityZh: '倫敦',
      destinationAirportZh: '希斯路 LHR',
      airlineCode: 'BR',
      flightNumber: 'BR870 / BR067',
      departTime: '15:25',
      arriveTime: '19:15',
      nextDayArrival: true,
      durationMinutes: 1370,
      stops: 1,
      stopoverInfo: '台北 TPE & 曼谷 BKK 經停',
      baseRoundTripHkd: 5290,
      aircraft: 'B777-300ER'
    }
  ],
  CTS: [
    {
      destination: 'CTS',
      destinationCityZh: '札幌',
      destinationAirportZh: '新千歲 CTS',
      airlineCode: 'CX',
      flightNumber: 'CX580',
      departTime: '09:15',
      arriveTime: '15:10',
      nextDayArrival: false,
      durationMinutes: 295,
      stops: 0,
      baseRoundTripHkd: 4280,
      aircraft: 'B777-300',
      fareTag: '北海道直航'
    },
    {
      destination: 'CTS',
      destinationCityZh: '札幌',
      destinationAirportZh: '新千歲 CTS',
      airlineCode: 'UO',
      flightNumber: 'UO820',
      departTime: '08:15',
      arriveTime: '14:15',
      nextDayArrival: false,
      durationMinutes: 300,
      stops: 0,
      baseRoundTripHkd: 2680,
      aircraft: 'A321neo'
    },
    {
      destination: 'CTS',
      destinationCityZh: '札幌',
      destinationAirportZh: '新千歲 CTS',
      airlineCode: 'NH',
      flightNumber: 'NH812 / NH069',
      departTime: '09:45',
      arriveTime: '18:35',
      nextDayArrival: false,
      durationMinutes: 470,
      stops: 1,
      stopoverInfo: '東京 HND 轉機 1小時55分',
      baseRoundTripHkd: 3450,
      aircraft: 'B787-8'
    }
  ],
  BKK: [
    {
      destination: 'BKK',
      destinationCityZh: '曼谷',
      destinationAirportZh: '蘇萬那普 BKK',
      airlineCode: 'UO',
      flightNumber: 'UO704',
      departTime: '08:00',
      arriveTime: '10:05',
      nextDayArrival: false,
      durationMinutes: 185,
      stops: 0,
      baseRoundTripHkd: 1290,
      aircraft: 'A320neo'
    },
    {
      destination: 'BKK',
      destinationCityZh: '曼谷',
      destinationAirportZh: '蘇萬那普 BKK',
      airlineCode: 'HB',
      flightNumber: 'HB281',
      departTime: '11:15',
      arriveTime: '13:20',
      nextDayArrival: false,
      durationMinutes: 185,
      stops: 0,
      baseRoundTripHkd: 1380,
      aircraft: 'B737-800'
    },
    {
      destination: 'BKK',
      destinationCityZh: '曼谷',
      destinationAirportZh: '蘇萬那普 BKK',
      airlineCode: 'CX',
      flightNumber: 'CX755',
      departTime: '09:20',
      arriveTime: '11:25',
      nextDayArrival: false,
      durationMinutes: 185,
      stops: 0,
      baseRoundTripHkd: 2180,
      aircraft: 'A330-300',
      fareTag: '直航精選'
    }
  ],
  SIN: [
    {
      destination: 'SIN',
      destinationCityZh: '新加坡',
      destinationAirportZh: '樟宜 SIN',
      airlineCode: 'SQ',
      flightNumber: 'SQ883',
      departTime: '14:25',
      arriveTime: '18:25',
      nextDayArrival: false,
      durationMinutes: 240,
      stops: 0,
      baseRoundTripHkd: 2490,
      aircraft: 'A350-900',
      fareTag: '五星直航'
    },
    {
      destination: 'SIN',
      destinationCityZh: '新加坡',
      destinationAirportZh: '樟宜 SIN',
      airlineCode: 'CX',
      flightNumber: 'CX739',
      departTime: '11:20',
      arriveTime: '15:15',
      nextDayArrival: false,
      durationMinutes: 235,
      stops: 0,
      baseRoundTripHkd: 2620,
      aircraft: 'A350-900'
    }
  ]
};

export function resolveDestination(query: string): DestinationInfo {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return DESTINATIONS[0];

  const found = DESTINATIONS.find(
    (d) =>
      d.code.toLowerCase() === normalized ||
      d.searchCodes.some((c) => c.toLowerCase() === normalized) ||
      d.aliases.some((alias) => normalized.includes(alias) || alias.includes(normalized))
  );

  if (found) return found;

  const upperCode = query.trim().toUpperCase().slice(0, 3) || 'NRT';
  return {
    code: upperCode,
    searchCodes: [upperCode],
    cityZh: query.trim(),
    cityEn: upperCode,
    airportZh: `${query.trim()} (${upperCode})`,
    countryZh: '國際航線',
    popular: false,
    aliases: [normalized]
  };
}

function getSeasonalMultiplier(monthIndex: number, destCode: string): number {
  // 1-indexed month (1..12)
  const isJapan = ['TYO', 'NRT', 'HND', 'KIX', 'CTS'].includes(destCode);
  if (isJapan) {
    if (monthIndex === 4) return 1.16; // Sakura season
    if (monthIndex === 11 || monthIndex === 12) return 1.14; // Autumn / Christmas
    if (monthIndex === 2) return 1.18; // Lunar New Year
    if (monthIndex === 5 || monthIndex === 6 || monthIndex === 9) return 0.89; // Value shoulder season
  }
  if (destCode === 'LHR') {
    if (monthIndex === 7 || monthIndex === 8 || monthIndex === 12) return 1.22;
    if (monthIndex === 2 || monthIndex === 3 || monthIndex === 11) return 0.9;
  }
  if (monthIndex === 4 || monthIndex === 12) return 1.08;
  return 0.97;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function addDaysToIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function generateMockBookingOptionsForOffer(offer: {
  id: string;
  origin: string;
  destination: string;
  airlineCode: string;
  airlineNameZh: string;
  airlineCategory: 'traditional' | 'lcc';
  departDate: string;
  returnDate?: string;
  priceHkd: number;
  baggageNote: string;
}): RawBookingOption[] {
  const seed = hashSeed(`${offer.id}-${offer.airlineCode}-${offer.destination}`);
  const officialRule = OFFICIAL_AIRLINES_DIRECTORY[offer.airlineCode];
  const isLcc = offer.airlineCategory === 'lcc';

  const urlParams = {
    origin: offer.origin,
    destination: offer.destination,
    departDate: offer.departDate,
    returnDate: offer.returnDate,
    airlineCode: offer.airlineCode
  };

  // Realistic price deltas: LCCs are often cheapest direct on official site;
  // traditional airlines sometimes have Trip.com / Wing On / Expedia promos slightly below or above official site.
  const officialDelta = isLcc ? 0 : (seed % 3 === 0 ? 0 : 70 + (seed % 3) * 30);
  const tripDelta = isLcc ? 60 + (seed % 3) * 20 : (seed % 3 === 0 ? 50 : 0);
  const expediaDelta = 90 + (seed % 4) * 30;
  const wingOnDelta = isLcc ? 110 + (seed % 3) * 20 : 30 + (seed % 4) * 25;

  const secondaryPool: Array<{
    agencyId: string;
    name: string;
    domain: string;
    delta: number;
    baggage: string;
    fareNote: string;
  }> = [
    {
      agencyId: 'hutchgo',
      name: 'Hutchgo',
      domain: 'hutchgo.com.hk',
      delta: 120 + (seed % 3) * 20,
      baggage: offer.baggageNote,
      fareNote: '香港旅行社出票 · 支援港幣結算'
    },
    {
      agencyId: 'booking-com',
      name: 'Booking.com',
      domain: 'flights.booking.com',
      delta: 140 + (seed % 4) * 20,
      baggage: offer.baggageNote,
      fareNote: '即時確認電子機票'
    },
    {
      agencyId: 'agoda',
      name: 'Agoda',
      domain: 'agoda.com',
      delta: 80 + (seed % 3) * 30,
      baggage: isLcc ? '7kg 手提（寄艙可於結帳加購）' : offer.baggageNote,
      fareNote: '支援連同酒店組合優惠'
    },
    {
      agencyId: 'klook',
      name: 'Klook',
      domain: 'klook.com',
      delta: 110 + (seed % 2) * 30,
      baggage: offer.baggageNote,
      fareNote: '可賺取 Klook 積分回贈'
    }
  ];

  const extraTrusted = secondaryPool[seed % secondaryPool.length];

  const rawOptions: RawBookingOption[] = [
    {
      id: `${offer.id}-official`,
      providerName: officialRule?.nameZh || `${offer.airlineNameZh}官網`,
      providerDomain: officialRule?.domains[0],
      priceHkd: Math.max(580, offer.priceHkd + officialDelta),
      baggageNote: offer.baggageNote,
      bookingUrl: buildAgencyBookingUrl('official', urlParams),
      isOfficialAirlineHint: true,
      fareClassNote: isLcc ? '官網直訂 · 改期加購行李最方便' : '官網直訂 · 累積里數及售後保障最高'
    },
    {
      id: `${offer.id}-trip`,
      providerName: 'Trip.com',
      providerDomain: 'hk.trip.com',
      priceHkd: Math.max(580, offer.priceHkd + tripDelta),
      baggageNote: offer.baggageNote,
      bookingUrl: buildAgencyBookingUrl('trip-com', urlParams),
      fareClassNote: '支援香港信用卡 / AlipayHK · 24小時中文客服'
    },
    {
      id: `${offer.id}-wingon`,
      providerName: '永安旅遊 (Wing On Travel)',
      providerDomain: 'flights.wingontravel.com',
      priceHkd: Math.max(580, offer.priceHkd + wingOnDelta),
      baggageNote: offer.baggageNote,
      bookingUrl: buildAgencyBookingUrl('wing-on-travel', urlParams),
      fareClassNote: '香港持牌老字號旅行社 · 港幣直付'
    },
    {
      id: `${offer.id}-expedia`,
      providerName: 'Expedia',
      providerDomain: 'expedia.com.hk',
      priceHkd: Math.max(580, offer.priceHkd + expediaDelta),
      baggageNote: offer.baggageNote,
      bookingUrl: buildAgencyBookingUrl('expedia', urlParams),
      fareClassNote: '24 小時免費取消保障（視乎票價條款）'
    },
    {
      id: `${offer.id}-${extraTrusted.agencyId}`,
      providerName: extraTrusted.name,
      providerDomain: extraTrusted.domain,
      priceHkd: Math.max(580, offer.priceHkd + extraTrusted.delta),
      baggageNote: extraTrusted.baggage,
      bookingUrl: buildAgencyBookingUrl(extraTrusted.agencyId, urlParams),
      fareClassNote: extraTrusted.fareNote
    },
    // Unverified overseas OTA examples included in raw pool to demonstrate strict whitelist filtering
    {
      id: `${offer.id}-untrusted-gotogate`,
      providerName: 'GoToGate',
      providerDomain: 'gotogate.com',
      priceHkd: Math.max(520, offer.priceHkd - 90),
      baggageNote: '未列明寄艙行李額',
      bookingUrl: 'https://www.gotogate.com/'
    },
    {
      id: `${offer.id}-untrusted-budgetair`,
      providerName: 'BudgetAir',
      providerDomain: 'budgetair.com',
      priceHkd: Math.max(520, offer.priceHkd - 60),
      baggageNote: '可能收取額外手續費',
      bookingUrl: 'https://www.budgetair.com/'
    }
  ];

  return rawOptions;
}

export function generateMockOffers(params: {
  origin: string;
  destinationQuery: string;
  dateMode: 'specific' | 'flexible';
  departDate: string;
  returnDate: string;
  flexibleMonth: string;
  tripType: TripType;
}): FlightOffer[] {
  const dest = resolveDestination(params.destinationQuery);
  let templates = ROUTE_TEMPLATES[dest.code];

  // If user specifically typed NRT or HND, filter Tokyo templates to that airport
  const qUpper = params.destinationQuery.trim().toUpperCase();
  if (dest.code === 'TYO' && (qUpper === 'NRT' || qUpper === 'HND')) {
    templates = templates.filter((t) => t.destination === qUpper);
  }

  // Fallback synthetic route for any arbitrary user-entered destination
  if (!templates) {
    templates = [
      {
        destination: dest.code,
        destinationCityZh: dest.cityZh,
        destinationAirportZh: dest.airportZh,
        airlineCode: 'CX',
        flightNumber: 'CX882',
        departTime: '10:15',
        arriveTime: '16:40',
        nextDayArrival: false,
        durationMinutes: 385,
        stops: 0,
        baseRoundTripHkd: 4380,
        aircraft: 'A350-900',
        fareTag: '直航推薦'
      },
      {
        destination: dest.code,
        destinationCityZh: dest.cityZh,
        destinationAirportZh: dest.airportZh,
        airlineCode: 'SQ',
        flightNumber: 'SQ891 / SQ412',
        departTime: '12:30',
        arriveTime: '21:15',
        nextDayArrival: false,
        durationMinutes: 525,
        stops: 1,
        stopoverInfo: '新加坡 SIN 轉機 1小時40分',
        baseRoundTripHkd: 3690,
        aircraft: 'B787-10'
      },
      {
        destination: dest.code,
        destinationCityZh: dest.cityZh,
        destinationAirportZh: dest.airportZh,
        airlineCode: 'UO',
        flightNumber: 'UO512',
        departTime: '08:20',
        arriveTime: '14:55',
        nextDayArrival: false,
        durationMinutes: 395,
        stops: 0,
        baseRoundTripHkd: 2590,
        aircraft: 'A321neo'
      }
    ];
  }

  const targetMonth =
    params.dateMode === 'flexible'
      ? Number((params.flexibleMonth || '2027-04').split('-')[1] || 4)
      : Number((params.departDate || '2027-04-12').split('-')[1] || 4);

  const seasonal = getSeasonalMultiplier(targetMonth, dest.code);
  const tripMultiplier = params.tripType === 'oneway' ? 0.56 : 1;

  return templates.map((tpl, idx) => {
    const airline = AIRLINES[tpl.airlineCode];
    const seedKey = `${params.origin}-${tpl.destination}-${tpl.flightNumber}-${
      params.dateMode === 'flexible' ? params.flexibleMonth : params.departDate
    }-${params.tripType}`;
    const jitter = ((hashSeed(seedKey) % 15) - 7) * 18; // -126 .. +126 HKD

    const rawPrice = Math.round((tpl.baseRoundTripHkd * seasonal * tripMultiplier + jitter) / 10) * 10;
    const priceHkd = Math.max(680, rawPrice);

    let departDate = params.departDate;
    let returnDate: string | undefined =
      params.tripType === 'roundtrip' && params.returnDate ? params.returnDate : undefined;

    if (params.dateMode === 'flexible') {
      const flexMonth = params.flexibleMonth || '2027-04';
      const candidateDays = [4, 7, 11, 14, 18, 21, 25];
      const dayNum = candidateDays[(idx + (hashSeed(seedKey) % 3)) % candidateDays.length];
      departDate = `${flexMonth}-${String(dayNum).padStart(2, '0')}`;
      returnDate =
        params.tripType === 'roundtrip'
          ? addDaysToIso(departDate, dest.code === 'LHR' ? 9 : 5)
          : undefined;
    } else if (params.tripType === 'roundtrip' && departDate && (!returnDate || returnDate < departDate)) {
      returnDate = addDaysToIso(departDate, 4);
    }

    const baseOffer: FlightOffer = {
      id: `${tpl.flightNumber.replace(/\s+/g, '')}-${departDate}-${params.tripType}-${idx}`,
      origin: params.origin.toUpperCase() || 'HKG',
      destination: tpl.destination,
      destinationCityZh: tpl.destinationCityZh,
      destinationAirportZh: tpl.destinationAirportZh,
      airlineCode: tpl.airlineCode,
      airlineNameZh: airline?.nameZh ?? tpl.airlineCode,
      airlineCategory: airline?.category ?? 'traditional',
      flightNumber: tpl.flightNumber,
      departTime: tpl.departTime,
      arriveTime: tpl.arriveTime,
      nextDayArrival: tpl.nextDayArrival,
      durationMinutes: tpl.durationMinutes,
      stops: tpl.stops,
      stopoverInfo: tpl.stopoverInfo,
      departDate,
      returnDate,
      tripType: params.tripType,
      priceHkd,
      baggageNote: airline?.baggageNote ?? '請查閱票價條款',
      aircraft: tpl.aircraft,
      fareTag: tpl.fareTag
    };

    return {
      ...baseOffer,
      rawBookingOptions: generateMockBookingOptionsForOffer(baseOffer)
    };
  });
}

export function generate7DayHistory(currentPriceHkd: number, seedKey: string): PriceHistoryPoint[] {
  const points: PriceHistoryPoint[] = [];
  const today = new Date();
  const baseSeed = hashSeed(seedKey);

  for (let offset = 6; offset >= 0; offset -= 1) {
    const dt = new Date(today.getTime() - offset * 86400000);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    const label = `${Number(mm)}/${Number(dd)}`;
    const fullDate = `${yyyy}-${mm}-${dd}`;

    if (offset === 0) {
      points.push({ date: label, fullDate, priceHkd: currentPriceHkd });
    } else {
      const wave = Math.sin((offset + (baseSeed % 5)) * 1.15) * 0.065;
      const drift = offset * 0.015;
      const delta = Math.round((currentPriceHkd * (wave + drift)) / 10) * 10;
      points.push({
        date: label,
        fullDate,
        priceHkd: Math.max(580, currentPriceHkd + delta)
      });
    }
  }
  return points;
}
