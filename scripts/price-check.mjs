#!/usr/bin/env node
/**
 * FlyHK Automated Flight Price Checker (GitHub Actions / Cron ready)
 *
 * Usage:
 *   1. Export watchlist.json from the app Settings Modal and place it at ./watchlist.json
 *   2. Add Secrets in GitHub Repository Settings -> Actions:
 *      - SERPAPI_KEY
 *      - TELEGRAM_BOT_TOKEN
 *      - TELEGRAM_CHAT_ID
 *      - RESEND_API_KEY (optional, for Email alerts)
 *      - ALERT_EMAIL (optional, recipient email)
 *   3. Run locally: node scripts/price-check.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const watchlistPath = path.resolve(__dirname, '../watchlist.json');

const {
  SERPAPI_KEY = '',
  TELEGRAM_BOT_TOKEN = '',
  TELEGRAM_CHAT_ID = '',
  RESEND_API_KEY = '',
  ALERT_EMAIL = ''
} = process.env;

function loadRoutes() {
  if (!fs.existsSync(watchlistPath)) {
    console.log('[FlyHK] 未找到 watchlist.json，使用範例香港出發航線作測試。');
    return [
      {
        id: 'demo-hkg-nrt',
        origin: 'HKG',
        destination: 'NRT',
        destinationCityZh: '東京',
        dateMode: 'flexible',
        flexibleMonth: '2027-04',
        tripType: 'roundtrip',
        flightType: 'direct',
        targetPriceHkd: 2200
      }
    ];
  }
  const parsed = JSON.parse(fs.readFileSync(watchlistPath, 'utf-8'));
  return Array.isArray(parsed.routes) ? parsed.routes : [];
}

async function queryLowestPriceHkd(route) {
  if (!SERPAPI_KEY) {
    console.log(`[FlyHK] 未設定 SERPAPI_KEY，跳過即時查詢（${route.origin}→${route.destination}）`);
    return null;
  }

  const outboundDate =
    route.dateMode === 'flexible' ? `${route.flexibleMonth || '2027-04'}-10` : route.departDate;
  const returnDate =
    route.tripType === 'roundtrip'
      ? route.dateMode === 'flexible'
        ? `${route.flexibleMonth || '2027-04'}-15`
        : route.returnDate
      : undefined;

  const qs = new URLSearchParams({
    engine: 'google_flights',
    departure_id: route.origin || 'HKG',
    arrival_id: route.destination,
    outbound_date: outboundDate,
    currency: 'HKD',
    hl: 'zh-tw',
    gl: 'hk',
    type: route.tripType === 'roundtrip' ? '1' : '2',
    api_key: SERPAPI_KEY
  });

  if (returnDate) qs.set('return_date', returnDate);
  if (route.flightType === 'direct') qs.set('stops', '1');
  if (Array.isArray(route.preferredAirlines) && route.preferredAirlines.length > 0) {
    qs.set('include_airlines', route.preferredAirlines.join(','));
  }

  const res = await fetch(`https://serpapi.com/search.json?${qs.toString()}`);
  if (!res.ok) {
    throw new Error(`SerpApi HTTP ${res.status}`);
  }
  const data = await res.json();
  const candidates = [...(data.best_flights || []), ...(data.other_flights || [])].filter(
    (item) => typeof item.price === 'number' && item.price > 0
  );

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.price - b.price);
  const best = candidates[0];
  const firstLeg = best.flights?.[0] || {};
  return {
    priceHkd: best.price,
    summary: `${firstLeg.airline || '航班'} ${firstLeg.flight_number || ''}`.trim()
  };
}

async function sendTelegramAlert(text) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return;
  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text,
      parse_mode: 'Markdown'
    })
  });
  if (!res.ok) {
    console.error(`[FlyHK] Telegram 推送失敗: HTTP ${res.status}`);
  }
}

async function sendEmailAlert(subject, text) {
  if (!RESEND_API_KEY || !ALERT_EMAIL) return;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'FlyHK Alerts <onboarding@resend.dev>',
      to: [ALERT_EMAIL],
      subject,
      text
    })
  });
  if (!res.ok) {
    console.error(`[FlyHK] Email 推送失敗: HTTP ${res.status}`);
  }
}

async function main() {
  const routes = loadRoutes();
  console.log(`[FlyHK] 開始檢查 ${routes.length} 條追蹤航線...`);

  for (const route of routes) {
    try {
      const result = await queryLowestPriceHkd(route);
      if (!result) continue;

      const hit = result.priceHkd <= route.targetPriceHkd;
      console.log(
        `[FlyHK] ${route.origin}->${route.destination}: HK$${result.priceHkd} (目標 HK$${route.targetPriceHkd}) ${
          hit ? '🔥 HIT' : ''
        }`
      );

      if (hit) {
        const diff = route.targetPriceHkd - result.priceHkd;
        const msg = [
          '🔥 *FlyHK 機票已達目標價！*',
          `航線：*${route.origin} ✈ ${route.destination} (${route.destinationCityZh || ''})*`,
          `最新最低價：*HK$${result.priceHkd.toLocaleString()}*`,
          `目標價：HK$${route.targetPriceHkd.toLocaleString()}（平咗 HK$${diff.toLocaleString()}）`,
          `航班：${result.summary}`
        ].join('\n');

        await sendTelegramAlert(msg);
        await sendEmailAlert(
          `🔥 已達目標價！${route.origin}→${route.destination} 低至 HK$${result.priceHkd}`,
          msg.replace(/\*/g, '')
        );
      }
    } catch (err) {
      console.error(`[FlyHK] 檢查 ${route.origin}->${route.destination} 失敗:`, err.message);
    }
  }
}

main();
