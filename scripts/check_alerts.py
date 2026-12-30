#!/usr/bin/env python3
"""
FlyHK Real Flight Price Checker & Asia Miles 360-Day Alert Script
-----------------------------------------------------------------
1. Reads tracked routes & Asia Miles reminders from `data/watchlist.json`.
2. Queries SerpApi Google Flights (`engine=google_flights`, `currency=HKD`, `hl=zh-tw`, `gl=hk`).
3. Quota-aware: fetches multi-platform `booking_options` ONLY for the top 3 cheapest flights per route
   (supporting both one-way `booking_token` and round-trip `departure_token` -> `booking_token`).
4. Strictly filters booking options through the Official Airline + Hong Kong Trusted Agencies whitelist.
5. Saves real flight results + HKT timestamp to `public/data/flights_cache.json` for the PWA frontend.
6. Checks price-drop targets and Asia Miles 360-day release milestones, sending alerts via Gmail (and optional Telegram).
"""

from __future__ import annotations

import json
import os
import smtplib
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta, timezone
from email.mime.text import MIMEText
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
WATCHLIST_CANDIDATES = [
    ROOT_DIR / "data" / "watchlist.json",
    ROOT_DIR / "watchlist.json",
]
CACHE_OUTPUT_PATH = ROOT_DIR / "public" / "data" / "flights_cache.json"

HKT = timezone(timedelta(hours=8), name="HKT")
SERPAPI_ENDPOINT = "https://serpapi.com/search.json"
MAX_BOOKING_QUOTES_PER_ROUTE = int(os.getenv("MAX_BOOKING_QUOTES_PER_ROUTE", "3"))

AIRLINE_META: dict[str, dict[str, Any]] = {
    "CX": {
        "nameZh": "國泰航空",
        "officialNameZh": "國泰航空官網",
        "category": "traditional",
        "baggageNote": "包 23kg 寄艙行李",
        "domains": ["cathaypacific.com"],
        "aliases": ["cathay pacific", "cathay", "國泰", "國泰航空"],
        "homeUrl": "https://www.cathaypacific.com/cx/zh_HK.html",
    },
    "JL": {
        "nameZh": "日本航空 JAL",
        "officialNameZh": "日本航空 JAL 官網",
        "category": "traditional",
        "baggageNote": "包 2×23kg 寄艙行李",
        "domains": ["jal.co.jp", "jal.com"],
        "aliases": ["japan airlines", "jal", "日本航空", "日航"],
        "homeUrl": "https://www.jal.co.jp/hk/zhhk/",
    },
    "NH": {
        "nameZh": "全日空 ANA",
        "officialNameZh": "全日空 ANA 官網",
        "category": "traditional",
        "baggageNote": "包 23kg 寄艙行李",
        "domains": ["ana.co.jp"],
        "aliases": ["all nippon airways", "ana", "全日空"],
        "homeUrl": "https://www.ana.co.jp/zh/hk/",
    },
    "BR": {
        "nameZh": "長榮航空",
        "officialNameZh": "長榮航空官網",
        "category": "traditional",
        "baggageNote": "包 23kg 寄艙行李",
        "domains": ["evaair.com"],
        "aliases": ["eva air", "eva", "長榮", "長榮航空"],
        "homeUrl": "https://www.evaair.com/zh-hk/index.html",
    },
    "CI": {
        "nameZh": "中華航空",
        "officialNameZh": "中華航空官網",
        "category": "traditional",
        "baggageNote": "包 23kg 寄艙行李",
        "domains": ["china-airlines.com"],
        "aliases": ["china airlines", "中華航空", "華航"],
        "homeUrl": "https://www.china-airlines.com/hk/zh",
    },
    "JX": {
        "nameZh": "星宇航空",
        "officialNameZh": "星宇航空官網",
        "category": "traditional",
        "baggageNote": "包 23kg 寄艙行李",
        "domains": ["starlux-airlines.com"],
        "aliases": ["starlux", "星宇", "星宇航空"],
        "homeUrl": "https://www.starlux-airlines.com/zh-HK",
    },
    "KE": {
        "nameZh": "大韓航空",
        "officialNameZh": "大韓航空官網",
        "category": "traditional",
        "baggageNote": "包 23kg 寄艙行李",
        "domains": ["koreanair.com"],
        "aliases": ["korean air", "大韓航空"],
        "homeUrl": "https://www.koreanair.com/hk/zh-hk",
    },
    "BA": {
        "nameZh": "英國航空",
        "officialNameZh": "英國航空官網",
        "category": "traditional",
        "baggageNote": "包 23kg 寄艙行李",
        "domains": ["britishairways.com"],
        "aliases": ["british airways", "英國航空", "英航"],
        "homeUrl": "https://www.britishairways.com/travel/home/public/zh_hk/",
    },
    "SQ": {
        "nameZh": "新加坡航空",
        "officialNameZh": "新加坡航空官網",
        "category": "traditional",
        "baggageNote": "包 25kg 寄艙行李",
        "domains": ["singaporeair.com"],
        "aliases": ["singapore airlines", "新加坡航空", "新航"],
        "homeUrl": "https://www.singaporeair.com/zh_TW/hk/home",
    },
    "UO": {
        "nameZh": "HK Express",
        "officialNameZh": "HK Express 官網",
        "category": "lcc",
        "baggageNote": "隨身物品（寄艙另購）",
        "domains": ["hkexpress.com"],
        "aliases": ["hk express", "hong kong express", "香港快運"],
        "homeUrl": "https://www.hkexpress.com/zh-hk/",
    },
    "MM": {
        "nameZh": "Peach 樂桃",
        "officialNameZh": "Peach 樂桃航空官網",
        "category": "lcc",
        "baggageNote": "7kg 手提（寄艙另購）",
        "domains": ["flypeach.com"],
        "aliases": ["peach", "peach aviation", "樂桃"],
        "homeUrl": "https://www.flypeach.com/hk",
    },
    "HB": {
        "nameZh": "大灣區航空",
        "officialNameZh": "大灣區航空官網",
        "category": "lcc",
        "baggageNote": "7kg 手提（寄艙另購）",
        "domains": ["greaterbay-airlines.com"],
        "aliases": ["greater bay airlines", "greater bay", "大灣區航空"],
        "homeUrl": "https://www.greaterbay-airlines.com/hk/zh_hk.html",
    },
    "7C": {
        "nameZh": "濟州航空",
        "officialNameZh": "濟州航空官網",
        "category": "lcc",
        "baggageNote": "10kg 手提（寄艙另購）",
        "domains": ["jejuair.net"],
        "aliases": ["jeju air", "濟州航空"],
        "homeUrl": "https://www.jejuair.net/zh-hk/main/base/index.do",
    },
}

TRUSTED_AGENCIES: list[dict[str, Any]] = [
    {
        "id": "trip-com",
        "displayNameZh": "Trip.com",
        "domains": ["trip.com", "hk.trip.com"],
        "aliases": ["trip.com", "tripcom", "ctrip", "攜程"],
    },
    {
        "id": "expedia",
        "displayNameZh": "Expedia 香港",
        "domains": ["expedia.com.hk", "expedia.com"],
        "aliases": ["expedia", "expedia.com.hk"],
    },
    {
        "id": "wing-on-travel",
        "displayNameZh": "永安旅遊 (Wing On Travel)",
        "domains": ["wingontravel.com", "flights.wingontravel.com"],
        "aliases": ["wing on", "wing on travel", "wingontravel", "永安旅遊", "永安"],
    },
    {
        "id": "booking-com",
        "displayNameZh": "Booking.com",
        "domains": ["booking.com", "flights.booking.com"],
        "aliases": ["booking.com", "booking"],
    },
    {
        "id": "agoda",
        "displayNameZh": "Agoda",
        "domains": ["agoda.com"],
        "aliases": ["agoda", "agoda.com"],
    },
    {
        "id": "klook",
        "displayNameZh": "Klook 客路",
        "domains": ["klook.com"],
        "aliases": ["klook", "klook.com", "客路"],
    },
    {
        "id": "hutchgo",
        "displayNameZh": "Hutchgo 縱橫遊/和記旅遊",
        "domains": ["hutchgo.com.hk", "hutchgo.com"],
        "aliases": ["hutchgo", "hutchgo.com.hk", "hutchgo.com"],
    },
]

serpapi_call_count = 0


def serpapi_get(params: dict[str, Any], api_key: str) -> dict[str, Any]:
    global serpapi_call_count
    query = {k: str(v) for k, v in params.items() if v is not None and str(v) != ""}
    query["api_key"] = api_key
    url = f"{SERPAPI_ENDPOINT}?{urllib.parse.urlencode(query)}"

    serpapi_call_count += 1
    req = urllib.request.Request(url, headers={"User-Agent": "FlyHK-AlertBot/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read().decode("utf-8")
        return json.loads(raw)


def extract_host(url_or_domain: str) -> str:
    if not url_or_domain:
        return ""
    text = url_or_domain.strip().lower()
    if not text.startswith(("http://", "https://")):
        text = "https://" + text
    try:
        host = urllib.parse.urlparse(text).hostname or ""
        return host[4:] if host.startswith("www.") else host
    except Exception:
        return ""


def matches_domain(host: str, domains: list[str]) -> bool:
    if not host:
        return False
    for d in domains:
        clean = d.strip().lower().removeprefix("www.")
        if host == clean or host.endswith(f".{clean}"):
            return True
    return False


def matches_alias(name: str, aliases: list[str]) -> bool:
    norm = name.strip().lower()
    if not norm:
        return False
    return any(a in norm or norm == a for a in aliases)


def classify_and_filter_booking_options(
    booking_options_raw: list[dict[str, Any]],
    airline_code: str,
    airline_name_zh: str,
    default_baggage: str,
) -> tuple[list[dict[str, Any]], int]:
    """
    Strictly filters SerpApi `booking_options` to keep ONLY:
      - Official airline direct bookings ("🛡️ 官網直購")
      - Hong Kong trusted OTA whitelist ("✅ 可信代理")
    """
    verified: list[dict[str, Any]] = []
    filtered_out = 0

    for idx, entry in enumerate(booking_options_raw):
        together = entry.get("together") or entry.get("departing") or entry
        if not isinstance(together, dict):
            filtered_out += 1
            continue

        book_with = str(together.get("book_with") or "").strip()
        price = together.get("price")
        booking_req = together.get("booking_request") or {}
        booking_url = str(booking_req.get("url") or "").strip()

        if not book_with or not isinstance(price, (int, float)) or price <= 0 or not booking_url:
            filtered_out += 1
            continue

        baggage_list = together.get("baggage_prices")
        baggage_note = (
            " · ".join(str(x) for x in baggage_list if x)
            if isinstance(baggage_list, list) and baggage_list
            else default_baggage
        )
        fare_note = str(together.get("option_title") or "").strip() or None
        is_airline_flag = bool(together.get("airline"))
        host = extract_host(booking_url)

        # 1. Check Official Airline Direct
        matched_official = None
        if airline_code in AIRLINE_META:
            meta = AIRLINE_META[airline_code]
            if (
                is_airline_flag
                or matches_domain(host, meta["domains"])
                or matches_alias(book_with, meta["aliases"])
            ):
                matched_official = meta["officialNameZh"]

        if not matched_official:
            for meta in AIRLINE_META.values():
                if matches_domain(host, meta["domains"]) or matches_alias(book_with, meta["aliases"]):
                    matched_official = meta["officialNameZh"]
                    break

        if not matched_official and is_airline_flag:
            matched_official = f"{airline_name_zh}官網" if airline_name_zh else f"{book_with}（官網）"

        if matched_official:
            verified.append(
                {
                    "id": f"real-official-{idx}-{airline_code}",
                    "providerName": book_with,
                    "providerDomain": host,
                    "displayProviderName": matched_official,
                    "priceHkd": int(round(price)),
                    "baggageNote": baggage_note,
                    "bookingUrl": booking_url,
                    "isOfficialAirlineHint": True,
                    "fareClassNote": fare_note or "官網直訂 · SerpApi 即時報價",
                    "trustType": "official",
                    "trustBadgeLabel": "🛡️ 官網直購",
                    "isCheapest": False,
                }
            )
            continue

        # 2. Check Hong Kong Trusted Agencies Whitelist
        matched_ota = None
        for agency in TRUSTED_AGENCIES:
            if matches_domain(host, agency["domains"]) or matches_alias(book_with, agency["aliases"]):
                matched_ota = agency
                break

        if matched_ota:
            verified.append(
                {
                    "id": f"real-ota-{idx}-{matched_ota['id']}",
                    "providerName": book_with,
                    "providerDomain": host,
                    "displayProviderName": matched_ota["displayNameZh"],
                    "matchedAgencyId": matched_ota["id"],
                    "priceHkd": int(round(price)),
                    "baggageNote": baggage_note,
                    "bookingUrl": booking_url,
                    "isOfficialAirlineHint": False,
                    "fareClassNote": fare_note or "SerpApi 即時代理報價",
                    "trustType": "trusted_ota",
                    "trustBadgeLabel": "✅ 可信代理",
                    "isCheapest": False,
                }
            )
        else:
            filtered_out += 1

    # Sort ascending by HKD price; official airline first on tie
    verified.sort(key=lambda x: (x["priceHkd"], 0 if x["trustType"] == "official" else 1))

    if verified:
        min_price = verified[0]["priceHkd"]
        for item in verified:
            item["isCheapest"] = item["priceHkd"] == min_price

    return verified, filtered_out


def resolve_route_dates(route: dict[str, Any]) -> tuple[str, str | None]:
    trip_type = route.get("tripType", "roundtrip")
    date_mode = route.get("dateMode", "specific")

    if date_mode == "flexible":
        flex_month = str(route.get("flexibleMonth") or "2027-04")
        depart_date = f"{flex_month}-10"
        return_date = f"{flex_month}-15" if trip_type == "roundtrip" else None
    else:
        depart_date = str(route.get("departDate") or "2027-04-10")
        return_date = str(route.get("returnDate")) if trip_type == "roundtrip" and route.get("returnDate") else None

    # Ensure depart_date is in the future so Google Flights doesn't reject past dates
    today_hkt = datetime.now(HKT).date()
    try:
        dep_dt = date.fromisoformat(depart_date)
        if dep_dt <= today_hkt:
            shift_days = (today_hkt - dep_dt).days + 30
            dep_dt = dep_dt + timedelta(days=shift_days)
            depart_date = dep_dt.isoformat()
            if return_date:
                ret_dt = date.fromisoformat(return_date) + timedelta(days=shift_days)
                return_date = ret_dt.isoformat()
    except ValueError:
        pass

    return depart_date, return_date


def map_serpapi_flight_offer(
    item: dict[str, Any],
    route: dict[str, Any],
    depart_date: str,
    return_date: str | None,
    idx: int,
) -> dict[str, Any] | None:
    legs = item.get("flights") or []
    if not legs:
        return None

    price = item.get("price")
    if not isinstance(price, (int, float)) or price <= 0:
        return None

    first_leg = legs[0]
    last_leg = legs[-1]
    flight_number = str(first_leg.get("flight_number") or "CX000").strip()
    airline_code = "".join(ch for ch in flight_number.split(" ")[0] if ch.isalnum())[:2].upper() or "CX"
    meta = AIRLINE_META.get(airline_code)

    dep_airport = first_leg.get("departure_airport") or {}
    arr_airport = last_leg.get("arrival_airport") or {}
    dep_time = str(dep_airport.get("time") or "09:00")[-5:]
    arr_time = str(arr_airport.get("time") or "14:00")[-5:]
    total_duration = int(item.get("total_duration") or 240)
    layovers = item.get("layovers") or []

    stopover_info = None
    if layovers:
        first_lay = layovers[0]
        lay_min = int(first_lay.get("duration") or 90)
        lay_h, lay_m = divmod(lay_min, 60)
        lay_str = f"{lay_h}小時{lay_m}分" if lay_m else f"{lay_h}小時"
        stopover_info = f"{first_lay.get('id') or first_lay.get('name') or '轉機'} 轉機 {lay_str}"

    origin = str(dep_airport.get("id") or route.get("origin") or "HKG").upper()
    dest_code = str(arr_airport.get("id") or route.get("destination") or "NRT").upper()

    return {
        "id": f"serp-{flight_number.replace(' ', '')}-{depart_date}-{idx}",
        "origin": origin,
        "destination": dest_code,
        "destinationCityZh": route.get("destinationCityZh") or dest_code,
        "destinationAirportZh": str(arr_airport.get("name") or dest_code),
        "airlineCode": airline_code,
        "airlineNameZh": meta["nameZh"] if meta else str(first_leg.get("airline") or airline_code),
        "airlineCategory": meta["category"] if meta else "traditional",
        "flightNumber": flight_number,
        "departTime": dep_time,
        "arriveTime": arr_time,
        "nextDayArrival": total_duration >= 600,
        "durationMinutes": total_duration,
        "stops": max(0, len(legs) - 1),
        "stopoverInfo": stopover_info,
        "departDate": depart_date,
        "returnDate": return_date,
        "tripType": route.get("tripType", "roundtrip"),
        "priceHkd": int(round(price)),
        "baggageNote": meta["baggageNote"] if meta else "以航空公司票價規則為準",
        "aircraft": str(first_leg.get("airplane") or "客機"),
        "bookingToken": item.get("booking_token"),
        "departureToken": item.get("departure_token"),
        "rawBookingOptions": [],
        "verifiedBookingOptions": [],
        "filteredOutCount": 0,
    }


def fetch_booking_options_for_flight(
    flight: dict[str, Any],
    api_key: str,
) -> tuple[list[dict[str, Any]], int]:
    """
    Fetches real SerpApi `booking_options` for a flight:
    - If `bookingToken` exists directly (one-way or pre-supplied), queries directly.
    - If round-trip has `departureToken`, performs 1 return-leg query to get cheapest `booking_token`,
      then queries `booking_options`.
    """
    base_params: dict[str, Any] = {
        "engine": "google_flights",
        "departure_id": flight["origin"],
        "arrival_id": flight["destination"],
        "outbound_date": flight["departDate"],
        "currency": "HKD",
        "hl": "zh-tw",
        "gl": "hk",
        "type": "1" if flight["tripType"] == "roundtrip" else "2",
    }
    if flight["tripType"] == "roundtrip" and flight.get("returnDate"):
        base_params["return_date"] = flight["returnDate"]

    booking_token = flight.get("bookingToken")

    # Round-trip step: resolve departure_token -> cheapest return flight's booking_token
    if not booking_token and flight.get("departureToken"):
        ret_params = {**base_params, "departure_token": flight["departureToken"]}
        ret_data = serpapi_get(ret_params, api_key)
        ret_candidates = [
            *(ret_data.get("best_flights") or []),
            *(ret_data.get("other_flights") or []),
        ]
        ret_candidates = [
            c for c in ret_candidates if c.get("booking_token") and isinstance(c.get("price"), (int, float))
        ]
        ret_candidates.sort(key=lambda c: c["price"])
        if ret_candidates:
            booking_token = ret_candidates[0]["booking_token"]
            flight["bookingToken"] = booking_token

    if not booking_token:
        return [], 0

    book_params = {**base_params, "booking_token": booking_token}
    book_data = serpapi_get(book_params, api_key)
    raw_options = book_data.get("booking_options") or []

    verified, filtered_out = classify_and_filter_booking_options(
        raw_options,
        airline_code=flight["airlineCode"],
        airline_name_zh=flight["airlineNameZh"],
        default_baggage=flight["baggageNote"],
    )
    return verified, filtered_out


def load_watchlist() -> dict[str, Any]:
    for path in WATCHLIST_CANDIDATES:
        if path.exists():
            print(f"[FlyHK] 讀取追蹤清單：{path}")
            return json.loads(path.read_text(encoding="utf-8"))
    print("[FlyHK] 未找到 data/watchlist.json，使用預設空清單。")
    return {"routes": [], "asia_miles_reminders": []}


def check_asia_miles_alerts(reminders: list[dict[str, Any]]) -> list[str]:
    alerts: list[str] = []
    today_hkt = datetime.now(HKT).date()

    cabin_map = {
        "economy": "經濟艙",
        "premium_economy": "特選經濟艙",
        "business": "商務艙",
    }

    for item in reminders:
        depart_str = str(item.get("departDate") or "")
        try:
            depart_dt = date.fromisoformat(depart_str)
        except ValueError:
            continue

        release_dt = depart_dt - timedelta(days=360)
        days_left = (release_dt - today_hkt).days
        notify_days = item.get("notifyDaysBefore") or [7, 1, 0]

        if days_left in notify_days:
            origin = str(item.get("origin") or "HKG").upper()
            city = item.get("destinationCityZh") or item.get("destination") or ""
            code = str(item.get("destination") or "TYO").upper()
            cabin = cabin_map.get(str(item.get("cabin") or "economy"), "經濟艙")
            adults = int(item.get("adults") or 1)
            children = int(item.get("children") or 0)
            pax_str = f"{adults}大{children}小" if children > 0 else f"{adults}位成人"
            seats_url = (
                f"https://seats.aero/search?origins={origin}&destinations={code}"
                f"&date={depart_str}&sources=cathay"
            )

            if days_left == 0:
                status_text = "🚨 今日 08:00 HKT 正式開放兌換！（現為 07:35 提前提醒，請立即登入準備）"
            else:
                status_text = f"⏰ 距離放飛仲有 {days_left} 日（{release_dt.isoformat()} 08:00 HKT）"
            alerts.append(
                f"【Asia Miles 360 日放飛提醒】\n"
                f"航線：{origin} ✈ {city} ({code}) · {cabin}（{pax_str}）\n"
                f"出發日期：{depart_str}\n"
                f"{status_text}\n"
                f"Seats.aero 即時查位：{seats_url}\n"
                f"國泰官網直接兌換：https://www.cathaypacific.com/cx/zh_HK/book-a-trip/redeem-flights/redeem-flight-awards.html"
            )

    return alerts


def send_gmail_notification(subject: str, body: str) -> None:
    gmail_user = os.getenv("GMAIL_USER", "").strip()
    gmail_pass = os.getenv("GMAIL_APP_PASSWORD", "").strip()
    recipient = (os.getenv("ALERT_EMAIL") or os.getenv("GMAIL_TO") or gmail_user).strip()

    if not gmail_user or not gmail_pass or not recipient:
        print("[FlyHK] 未設定 GMAIL_USER / GMAIL_APP_PASSWORD，跳過 Gmail 發送。")
        return

    msg = MIMEText(body, "plain", "utf-8")
    msg["Subject"] = subject
    msg["From"] = gmail_user
    msg["To"] = recipient

    with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=20) as server:
        server.login(gmail_user, gmail_pass)
        server.send_message(msg)
    print(f"[FlyHK] 已透過 Gmail 發送通知至 {recipient}")


def send_telegram_notification(text: str) -> None:
    bot_token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.getenv("TELEGRAM_CHAT_ID", "").strip()
    if not bot_token or not chat_id:
        return

    payload = json.dumps({"chat_id": chat_id, "text": text}).encode("utf-8")
    req = urllib.request.Request(
        f"https://api.telegram.org/bot{bot_token}/sendMessage",
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            if resp.status == 200:
                print("[FlyHK] 已發送 Telegram 通知。")
    except Exception as exc:
        print(f"[FlyHK] Telegram 通知失敗：{exc}", file=sys.stderr)


def main() -> int:
    api_key = os.getenv("SERPAPI_KEY", "").strip()
    watchlist = load_watchlist()
    routes = watchlist.get("routes") or []
    miles_reminders = watchlist.get("asia_miles_reminders") or []

    now_hkt = datetime.now(HKT)
    updated_at_hkt = now_hkt.strftime("%Y-%m-%d %H:%M HKT")
    updated_at_iso = now_hkt.isoformat(timespec="seconds")

    cached_routes: list[dict[str, Any]] = []
    alert_messages: list[str] = []

    if not api_key:
        print("[FlyHK] 警告：未設定 SERPAPI_KEY 環境變數，跳過 SerpApi 航班查詢。")
    else:
        print(f"[FlyHK] 開始使用 SerpApi 查詢 {len(routes)} 條追蹤航線（每條最多抓取前 {MAX_BOOKING_QUOTES_PER_ROUTE} 平航班的多平台報價）...")
        for route in routes:
            origin = str(route.get("origin") or "HKG").upper()
            destination = str(route.get("destination") or "NRT").upper()
            city_zh = str(route.get("destinationCityZh") or destination)
            trip_type = str(route.get("tripType") or "roundtrip")
            target_price = int(route.get("targetPriceHkd") or 0)
            depart_date, return_date = resolve_route_dates(route)

            search_params: dict[str, Any] = {
                "engine": "google_flights",
                "departure_id": origin,
                "arrival_id": destination,
                "outbound_date": depart_date,
                "currency": "HKD",
                "hl": "zh-tw",
                "gl": "hk",
                "type": "1" if trip_type == "roundtrip" else "2",
            }
            if trip_type == "roundtrip" and return_date:
                search_params["return_date"] = return_date
            if route.get("flightType") == "direct":
                search_params["stops"] = "1"
            preferred = route.get("preferredAirlines") or []
            if preferred:
                search_params["include_airlines"] = ",".join(str(x).upper() for x in preferred)

            try:
                data = serpapi_get(search_params, api_key)
            except Exception as exc:
                print(f"[FlyHK] 查詢 {origin}->{destination} 失敗：{exc}", file=sys.stderr)
                continue

            raw_flights = [*(data.get("best_flights") or []), *(data.get("other_flights") or [])]
            mapped_flights: list[dict[str, Any]] = []
            for idx, item in enumerate(raw_flights):
                mapped = map_serpapi_flight_offer(item, route, depart_date, return_date, idx)
                if mapped:
                    mapped_flights.append(mapped)

            mapped_flights.sort(key=lambda f: f["priceHkd"])

            # Quota optimization: fetch booking_options ONLY for the cheapest N flights
            for flight in mapped_flights[:MAX_BOOKING_QUOTES_PER_ROUTE]:
                try:
                    verified_opts, filtered_count = fetch_booking_options_for_flight(flight, api_key)
                    flight["verifiedBookingOptions"] = verified_opts
                    flight["rawBookingOptions"] = verified_opts
                    flight["trustedPlatformCount"] = len(verified_opts)
                    flight["filteredOutCount"] = filtered_count
                    if verified_opts:
                        flight["priceHkd"] = verified_opts[0]["priceHkd"]
                except Exception as exc:
                    print(
                        f"[FlyHK] 讀取 {flight['flightNumber']} 多平台報價失敗：{exc}",
                        file=sys.stderr,
                    )

            # Remove temporary token fields to keep cache clean & compact
            for flight in mapped_flights:
                flight.pop("departureToken", None)

            # Keep top 12 flights per route for a rich, fast frontend cache
            top_flights = sorted(mapped_flights, key=lambda f: f["priceHkd"])[:12]
            lowest_price = top_flights[0]["priceHkd"] if top_flights else None
            is_hit = bool(lowest_price is not None and target_price > 0 and lowest_price <= target_price)

            cached_routes.append(
                {
                    "routeId": route.get("id") or f"{origin}-{destination}",
                    "origin": origin,
                    "destination": destination,
                    "destinationCityZh": city_zh,
                    "dateMode": route.get("dateMode", "specific"),
                    "departDate": depart_date,
                    "returnDate": return_date,
                    "flexibleMonth": route.get("flexibleMonth"),
                    "tripType": trip_type,
                    "targetPriceHkd": target_price,
                    "lowestPriceHkd": lowest_price,
                    "isTargetHit": is_hit,
                    "flights": top_flights,
                }
            )

            print(
                f"[FlyHK] {origin}->{destination} ({city_zh}): 找到 {len(top_flights)} 班，"
                f"最低 HK${lowest_price}（目標 HK${target_price}）{' 🔥 達標' if is_hit else ''}"
            )

            if is_hit and top_flights:
                best = top_flights[0]
                best_platform = (
                    best["verifiedBookingOptions"][0]["displayProviderName"]
                    if best.get("verifiedBookingOptions")
                    else best["airlineNameZh"]
                )
                best_url = (
                    best["verifiedBookingOptions"][0]["bookingUrl"]
                    if best.get("verifiedBookingOptions")
                    else ""
                )
                alert_messages.append(
                    f"🔥【機票已達目標價】{origin} ✈ {destination} ({city_zh})\n"
                    f"日期：{depart_date}" + (f" ~ {return_date}" if return_date else "") + "\n"
                    f"最新最低價：HK${lowest_price:,}（目標價 HK${target_price:,}）\n"
                    f"航班：{best['airlineNameZh']} {best['flightNumber']}（{best['departTime']}→{best['arriveTime']}）\n"
                    f"最抵可信平台：{best_platform}" + (f"\n預訂連結：{best_url}" if best_url else "")
                )

        # Write cache JSON for PWA frontend when we queried SerpApi
        CACHE_OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
        cache_payload = {
            "version": 1,
            "source": "serpapi" if cached_routes else "empty",
            "updatedAtHkt": updated_at_hkt,
            "updatedAtIso": updated_at_iso,
            "quotaSummary": {
                "serpApiCallsUsed": serpapi_call_count,
                "maxQuotesPerRoute": MAX_BOOKING_QUOTES_PER_ROUTE,
            },
            "routes": cached_routes,
        }
        CACHE_OUTPUT_PATH.write_text(
            json.dumps(cache_payload, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(
            f"[FlyHK] 已寫入快取 {CACHE_OUTPUT_PATH}（本次共消耗 {serpapi_call_count} 次 SerpApi 呼叫）"
        )

    # Always run Asia Miles 360-day check even if SERPAPI_KEY is unset
    miles_alerts = check_asia_miles_alerts(miles_reminders)
    alert_messages.extend(miles_alerts)

    if alert_messages:
        full_body = (
            f"FlyHK 旅伴自動監察報告（{updated_at_hkt}）\n"
            + "=" * 42
            + "\n\n"
            + "\n\n---\n\n".join(alert_messages)
            + "\n\n查看完整格價：https://ngth-2026.github.io/Travel-App/\n"
        )
        subject = f"🔥 FlyHK 旅伴通知：發現 {len(alert_messages)} 項達標／放飛提醒"
        send_gmail_notification(subject, full_body)
        send_telegram_notification(full_body)
    else:
        print("[FlyHK] 本次檢查未有達標減價或 Asia Miles 放飛提醒。")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
