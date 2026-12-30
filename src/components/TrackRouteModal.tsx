import React, { useEffect, useState } from 'react';
import { BellPlus } from 'lucide-react';
import { DESTINATIONS, generate7DayHistory, resolveDestination } from '../services/mockFlightData';
import {
  AirlineCategoryFilter,
  DateMode,
  FlightOffer,
  FlightSearchParams,
  FlightTypeFilter,
  TrackedRoute,
  TripType
} from '../services/types';

export interface TrackModalDraft {
  offer?: FlightOffer;
  searchContext?: FlightSearchParams;
}

interface TrackRouteModalProps {
  open: boolean;
  draft: TrackModalDraft | null;
  onClose: () => void;
  onConfirm: (route: TrackedRoute) => void;
}

export const TrackRouteModal: React.FC<TrackRouteModalProps> = ({
  open,
  draft,
  onClose,
  onConfirm
}) => {
  const [origin, setOrigin] = useState('HKG');
  const [destination, setDestination] = useState('NRT');
  const [destinationCityZh, setDestinationCityZh] = useState('東京');
  const [dateMode, setDateMode] = useState<DateMode>('flexible');
  const [departDate, setDepartDate] = useState('2027-04-12');
  const [returnDate, setReturnDate] = useState('2027-04-17');
  const [flexibleMonth, setFlexibleMonth] = useState('2027-04');
  const [tripType, setTripType] = useState<TripType>('roundtrip');
  const [flightType, setFlightType] = useState<FlightTypeFilter>('direct');
  const [airlineCategory, setAirlineCategory] = useState<AirlineCategoryFilter>('all');
  const [currentPriceHkd, setCurrentPriceHkd] = useState(2200);
  const [targetPriceHkd, setTargetPriceHkd] = useState(2000);
  const [offerSummary, setOfferSummary] = useState('香港出發精選最低價');

  useEffect(() => {
    if (!open) return;

    if (draft?.offer) {
      const o = draft.offer;
      const ctx = draft.searchContext;
      setOrigin(o.origin);
      setDestination(o.destination);
      setDestinationCityZh(o.destinationCityZh);
      setDateMode(ctx?.dateMode || 'specific');
      setDepartDate(o.departDate);
      setReturnDate(o.returnDate || '2027-04-17');
      setFlexibleMonth(ctx?.flexibleMonth || o.departDate.slice(0, 7));
      setTripType(o.tripType);
      setFlightType(ctx?.flightType || (o.stops === 0 ? 'direct' : 'all'));
      setAirlineCategory(ctx?.airlineCategory || 'all');
      setCurrentPriceHkd(o.priceHkd);
      // Suggest a realistic target price (~8% below current price, rounded to nearest 50)
      const suggested = Math.max(500, Math.round((o.priceHkd * 0.92) / 50) * 50);
      setTargetPriceHkd(suggested);
      setOfferSummary(`${o.airlineNameZh} ${o.flightNumber} · ${o.stops === 0 ? '直航' : '轉機'}`);
    } else {
      setOrigin('HKG');
      setDestination('KIX');
      setDestinationCityZh('大阪');
      setDateMode('flexible');
      setFlexibleMonth('2027-05');
      setDepartDate('2027-05-10');
      setReturnDate('2027-05-15');
      setTripType('roundtrip');
      setFlightType('direct');
      setAirlineCategory('all');
      setCurrentPriceHkd(1850);
      setTargetPriceHkd(1600);
      setOfferSummary('HK Express / 國泰參考最低價');
    }
  }, [open, draft]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolved = resolveDestination(destination);
    const upperDest = destination.trim().toUpperCase();
    const finalDestCode = resolved.searchCodes.includes(upperDest)
      ? upperDest
      : resolved.searchCodes[0];
    const id = `track-${origin}-${finalDestCode}-${Date.now()}`;
    const nowIso = new Date().toISOString();

    const newRoute: TrackedRoute = {
      id,
      origin: origin.toUpperCase() || 'HKG',
      destination: finalDestCode,
      destinationCityZh: destinationCityZh || resolved.cityZh,
      dateMode,
      departDate: dateMode === 'specific' ? departDate : undefined,
      returnDate: dateMode === 'specific' && tripType === 'roundtrip' ? returnDate : undefined,
      flexibleMonth: dateMode === 'flexible' ? flexibleMonth : undefined,
      tripType,
      flightType,
      airlineCategory,
      preferredAirlines: draft?.searchContext?.selectedAirlines || [],
      targetPriceHkd: Math.max(300, Number(targetPriceHkd) || 1500),
      currentLowestPriceHkd: currentPriceHkd,
      lowestOfferSummary: offerSummary,
      priceHistory7d: generate7DayHistory(currentPriceHkd, id),
      createdAt: nowIso,
      lastCheckedAt: nowIso
    };

    onConfirm(newRoute);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal-sheet"
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3>加入減價目標追蹤</h3>
            <p className="modal-subtitle">當票價低於你的目標價時，卡片會即時顯示達標提醒</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body settings-sections">
          {!draft?.offer ? (
            <div className="settings-fields two-col">
              <label className="field-box">
                <span className="field-label">出發地</span>
                <input
                  type="text"
                  maxLength={3}
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                />
              </label>

              <label className="field-box">
                <span className="field-label">目的地</span>
                <select
                  value={destination}
                  onChange={(e) => {
                    const code = e.target.value;
                    const found = DESTINATIONS.find(
                      (d) => d.code === code || d.searchCodes.includes(code)
                    );
                    setDestination(code);
                    if (found) setDestinationCityZh(found.cityZh);
                  }}
                >
                  <option value="NRT">東京 成田 (NRT)</option>
                  <option value="HND">東京 羽田 (HND)</option>
                  <option value="KIX">大阪 關西 (KIX)</option>
                  <option value="TPE">台北 桃園 (TPE)</option>
                  <option value="ICN">首爾 仁川 (ICN)</option>
                  <option value="LHR">倫敦 希斯路 (LHR)</option>
                  <option value="CTS">札幌 新千歲 (CTS)</option>
                  <option value="BKK">曼谷 (BKK)</option>
                </select>
              </label>
            </div>
          ) : (
            <div className="track-summary-banner">
              <strong>
                {origin} ✈ {destination} ({destinationCityZh})
              </strong>
              <span>
                目前查詢最低價：<strong>HK${currentPriceHkd.toLocaleString()}</strong> · {offerSummary}
              </span>
            </div>
          )}

          <div className="settings-fields two-col">
            <label className="field-box">
              <span className="field-label">日期模式</span>
              <select
                value={dateMode}
                onChange={(e) => setDateMode(e.target.value as DateMode)}
              >
                <option value="flexible">彈性月份</option>
                <option value="specific">指定日期</option>
              </select>
            </label>

            {dateMode === 'flexible' ? (
              <label className="field-box">
                <span className="field-label">追蹤月份</span>
                <input
                  type="month"
                  value={flexibleMonth}
                  onChange={(e) => setFlexibleMonth(e.target.value)}
                />
              </label>
            ) : (
              <label className="field-box">
                <span className="field-label">出發日期</span>
                <input
                  type="date"
                  value={departDate}
                  onChange={(e) => setDepartDate(e.target.value)}
                />
              </label>
            )}
          </div>

          <div className="settings-fields two-col">
            <label className="field-box">
              <span className="field-label">航班偏好</span>
              <select
                value={flightType}
                onChange={(e) => setFlightType(e.target.value as FlightTypeFilter)}
              >
                <option value="all">全部（直航或轉機）</option>
                <option value="direct">僅限直航</option>
                <option value="connecting">轉機</option>
              </select>
            </label>

            <label className="field-box">
              <span className="field-label">航空公司類別</span>
              <select
                value={airlineCategory}
                onChange={(e) => setAirlineCategory(e.target.value as AirlineCategoryFilter)}
              >
                <option value="all">全部航空</option>
                <option value="traditional">僅限傳統航空</option>
                <option value="lcc">僅限廉價航空</option>
              </select>
            </label>
          </div>

          <label className="field-box target-price-field">
            <span className="field-label">設定目標價（HKD）</span>
            <div className="target-input-wrap">
              <span className="currency-prefix">HK$</span>
              <input
                id="input-target-price-hkd"
                type="number"
                min={300}
                step={50}
                required
                value={targetPriceHkd}
                onChange={(e) => setTargetPriceHkd(Number(e.target.value))}
              />
            </div>
            <span className="field-hint">
              {targetPriceHkd >= currentPriceHkd
                ? '目前票價已經低於或等於此目標價，加入後會立即觸發「🔥 已達目標價」！'
                : `較目前最低價再平 HK$${(currentPriceHkd - targetPriceHkd).toLocaleString()} 時通知你`}
            </span>
          </label>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            取消
          </button>
          <button type="submit" id="btn-confirm-track" className="btn btn-primary">
            <BellPlus size={15} /> 確認加入追蹤
          </button>
        </div>
      </form>
    </div>
  );
};
