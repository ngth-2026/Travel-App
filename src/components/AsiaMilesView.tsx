import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BellRing,
  CalendarPlus,
  CheckCircle2,
  Clock,
  ExternalLink,
  Minus,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Users
} from 'lucide-react';
import {
  ASIA_MILES_ROUTES,
  buildSeatsAeroSearchUrl,
  calculate360DayRelease,
  CATHAY_REDEEM_URL,
  downloadAsiaMilesIcs,
  evaluateMilesVsCash,
  getCabinLabelZh
} from '../services/asiaMilesService';
import {
  AsiaMilesReminderSelection,
  CabinClass,
  SavedMilesReminder,
  TripType
} from '../services/types';
import { FreeAlertContext, FreeAwardAlertModal } from './FreeAwardAlertModal';

interface AsiaMilesViewProps {
  savedReminders: SavedMilesReminder[];
  onSaveReminder: (item: SavedMilesReminder) => void;
  onDeleteReminder: (id: string) => void;
}

function getDefaultFutureDepartDate(): string {
  const future = new Date(Date.now() + 374 * 86400000);
  const y = future.getFullYear();
  const m = String(future.getMonth() + 1).padStart(2, '0');
  const d = String(future.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const PASSENGER_PRESETS: Array<{ label: string; adults: number; children: number }> = [
  { label: '1 位成人', adults: 1, children: 0 },
  { label: '2 位成人', adults: 2, children: 0 },
  { label: '2 大 1 小', adults: 2, children: 1 },
  { label: '2 大 2 小', adults: 2, children: 2 }
];

export const AsiaMilesView: React.FC<AsiaMilesViewProps> = ({
  savedReminders,
  onSaveReminder,
  onDeleteReminder
}) => {
  const [selectedRouteCode, setSelectedRouteCode] = useState<string>('TYO');
  const [departDate, setDepartDate] = useState<string>(getDefaultFutureDepartDate);
  const [cabin, setCabin] = useState<CabinClass>('business');
  const [tripType, setTripType] = useState<TripType>('roundtrip');
  const [adults, setAdults] = useState<number>(2);
  const [children, setChildren] = useState<number>(1);
  const [reminders, setReminders] = useState<AsiaMilesReminderSelection>({
    sevenDays: true,
    oneDay: true,
    sameDay0735: true
  });
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [alertGuideContext, setAlertGuideContext] = useState<FreeAlertContext | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedRoute = useMemo(
    () => ASIA_MILES_ROUTES.find((r) => r.code === selectedRouteCode) || ASIA_MILES_ROUTES[1],
    [selectedRouteCode]
  );

  const releaseInfo = useMemo(
    () => calculate360DayRelease(departDate, nowMs),
    [departDate, nowMs]
  );

  const totalPassengers = adults + children;
  const paxSummaryLabel =
    children > 0 ? `${adults} 大 ${children} 小（共 ${totalPassengers} 人）` : `${adults} 位成人`;

  const selectedEval = useMemo(
    () => evaluateMilesVsCash(selectedRoute, tripType, cabin, { adults, children }),
    [selectedRoute, tripType, cabin, adults, children]
  );

  const heroSeatsAeroUrl = useMemo(
    () =>
      buildSeatsAeroSearchUrl({
        origin: 'HKG',
        destination: selectedRoute.code,
        departDate
      }),
    [selectedRoute.code, departDate]
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const handleDownloadIcs = () => {
    downloadAsiaMilesIcs({
      routeCode: selectedRoute.code,
      cityZh: selectedRoute.cityZh,
      departDateStr: departDate,
      cabin,
      adults,
      children,
      reminders
    });
    showToast('已產生 .ics 日曆檔！在 iPhone Safari 點擊即可匯入 Apple 日曆。');
  };

  const handleSaveReminder = () => {
    const item: SavedMilesReminder = {
      id: `am-${selectedRoute.code}-${departDate}-${cabin}-${Date.now()}`,
      destinationCode: selectedRoute.code,
      destinationCityZh: selectedRoute.cityZh,
      departDate,
      releaseDateStr: releaseInfo.releaseDateStr,
      cabin,
      adults,
      children,
      reminders: { ...reminders },
      createdAt: new Date().toISOString()
    };
    onSaveReminder(item);
    showToast(`已儲存 HKG → ${selectedRoute.cityZh} 放飛提醒至本機清單`);
  };

  return (
    <div className="view-stack">
      {toastMsg && (
        <div className="toast-banner" role="status">
          <CheckCircle2 size={16} />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* 360-Day Release Countdown Calculator + Live Award Availability */}
      <section className="card am-hero-card" aria-label="Asia Miles 360日放飛倒數計算器">
        <div className="am-card-header">
          <div className="am-title-group">
            <span className="am-badge">
              <Award size={14} /> 國泰放飛策略 · 即時查位與划算試算
            </span>
            <h2 className="section-heading">360 日放飛倒數與所需里數試算</h2>
            <p className="section-sub">
              國泰航空於出發日前 360 日香港時間 08:00 放飛；GitHub Actions 亦支援提前 7 日、1 日及當日 07:35 自動發送 Gmail 提醒。
            </p>
          </div>
        </div>

        <div className="am-inputs-grid-2">
          <label className="field-box">
            <span className="field-label">目標航線（香港 HKG 出發）</span>
            <div className="field-input-wrap">
              <select
                id="select-am-route"
                value={selectedRouteCode}
                onChange={(e) => setSelectedRouteCode(e.target.value)}
              >
                {ASIA_MILES_ROUTES.map((r) => (
                  <option key={r.code} value={r.code}>
                    HKG → {r.cityZh} ({r.code}) · {r.zoneLabel}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="field-box">
            <span className="field-label">心儀出發日期</span>
            <div className="field-input-wrap">
              <input
                id="input-am-depart"
                type="date"
                value={departDate}
                onChange={(e) => setDepartDate(e.target.value)}
              />
            </div>
          </label>
        </div>

        {/* Cabin (3 classes) & Trip Type */}
        <div className="am-selector-row">
          <div className="field-box">
            <span className="field-label">兌換艙等（經濟 / 特選經濟 / 商務）</span>
            <div className="pill-switch pill-switch-3 full-width" role="group" aria-label="艙等選擇">
              <button
                type="button"
                id="btn-am-economy"
                className={`pill-switch-btn ${cabin === 'economy' ? 'active' : ''}`}
                onClick={() => setCabin('economy')}
              >
                經濟艙
              </button>
              <button
                type="button"
                id="btn-am-premium-economy"
                className={`pill-switch-btn ${cabin === 'premium_economy' ? 'active' : ''}`}
                onClick={() => setCabin('premium_economy')}
              >
                特選經濟艙
              </button>
              <button
                type="button"
                id="btn-am-business"
                className={`pill-switch-btn ${cabin === 'business' ? 'active' : ''}`}
                onClick={() => setCabin('business')}
              >
                商務艙
              </button>
            </div>
          </div>

          <div className="field-box">
            <span className="field-label">單程 / 來回</span>
            <div className="pill-switch full-width" role="group" aria-label="單程或來回">
              <button
                type="button"
                id="btn-am-oneway"
                className={`pill-switch-btn ${tripType === 'oneway' ? 'active' : ''}`}
                onClick={() => setTripType('oneway')}
              >
                單程
              </button>
              <button
                type="button"
                id="btn-am-roundtrip"
                className={`pill-switch-btn ${tripType === 'roundtrip' ? 'active' : ''}`}
                onClick={() => setTripType('roundtrip')}
              >
                來回
              </button>
            </div>
          </div>
        </div>

        {/* Passenger Count Selector (Adults + Children, e.g. 2大1小) */}
        <div className="pax-selector-panel">
          <div className="pax-panel-top">
            <span className="pax-title">
              <Users size={15} /> 人數選擇：<strong>{paxSummaryLabel}</strong>
            </span>
            <div className="pax-preset-chips">
              {PASSENGER_PRESETS.map((preset) => {
                const isActive = adults === preset.adults && children === preset.children;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    className={`pax-preset-btn ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      setAdults(preset.adults);
                      setChildren(preset.children);
                    }}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pax-steppers-grid">
            <div className="pax-stepper-row">
              <div>
                <strong>成人</strong>
                <small>12 歲或以上</small>
              </div>
              <div className="stepper-controls">
                <button
                  type="button"
                  id="btn-adults-minus"
                  className="stepper-btn"
                  aria-label="減少成人人數"
                  disabled={adults <= 1}
                  onClick={() => setAdults((v) => Math.max(1, v - 1))}
                >
                  <Minus size={14} />
                </button>
                <span className="stepper-val" id="val-adults">
                  {adults}
                </span>
                <button
                  type="button"
                  id="btn-adults-plus"
                  className="stepper-btn"
                  aria-label="增加成人人數"
                  disabled={adults >= 9}
                  onClick={() => setAdults((v) => Math.min(9, v + 1))}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="pax-stepper-row">
              <div>
                <strong>小童</strong>
                <small>2–11 歲（里數同成人）</small>
              </div>
              <div className="stepper-controls">
                <button
                  type="button"
                  id="btn-children-minus"
                  className="stepper-btn"
                  aria-label="減少小童人數"
                  disabled={children <= 0}
                  onClick={() => setChildren((v) => Math.max(0, v - 1))}
                >
                  <Minus size={14} />
                </button>
                <span className="stepper-val" id="val-children">
                  {children}
                </span>
                <button
                  type="button"
                  id="btn-children-plus"
                  className="stepper-btn"
                  aria-label="增加小童人數"
                  disabled={children >= 6}
                  onClick={() => setChildren((v) => Math.min(6, v + 1))}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Route Live Total Miles vs Total Cash Summary */}
        <div className="am-total-compare-box">
          <div className="am-total-head">
            <div>
              <strong>
                HKG ✈ {selectedRoute.cityZh} ({selectedRoute.code}) · {getCabinLabelZh(cabin)} ·{' '}
                {tripType === 'roundtrip' ? '來回' : '單程'}
              </strong>
              <span className="am-total-pax-sub">{paxSummaryLabel} 總計試算</span>
            </div>
            <span className={`verdict-pill verdict-${selectedEval.verdict}`}>
              {selectedEval.verdict === 'miles' && <Sparkles size={13} />}
              {selectedEval.verdictLabel}
            </span>
          </div>

          <div className="am-total-metrics">
            <div className="am-total-cell">
              <span className="cell-label">總共所需 Asia Miles</span>
              <strong className="am-total-miles" id="am-hero-total-miles">
                {selectedEval.milesRequired.toLocaleString()} <small>里</small>
              </strong>
              <span className="cell-sub">
                每人 {selectedEval.perPersonMiles.toLocaleString()} 里 · 總稅項約 HK$
                {selectedEval.estimatedTaxHkd.toLocaleString()}
              </span>
            </div>

            <div className="am-total-cell">
              <span className="cell-label">目前現金機票總價（參考）</span>
              <strong className="am-total-cash" id="am-hero-total-cash">
                HK${selectedEval.cashPriceHkd.toLocaleString()}
              </strong>
              <span className="cell-sub">{selectedEval.verdictDetail}</span>
            </div>
          </div>

          {/* Three Core Quick-Action Buttons for Selected Route */}
          <div className="am-quick-trio">
            <a
              id="btn-hero-seats-aero"
              href={heroSeatsAeroUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
            >
              <Search size={14} /> 查即時里數機位 (Seats.aero) <ExternalLink size={13} />
            </a>

            <a
              id="link-cathay-redeem"
              href={CATHAY_REDEEM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-gold btn-sm"
            >
              國泰官網直接兌換 <ExternalLink size={13} />
            </a>

            <button
              type="button"
              id="btn-hero-free-alert"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                setAlertGuideContext({
                  originCode: 'HKG',
                  destCode: selectedRoute.code,
                  cityZh: selectedRoute.cityZh,
                  departDate
                })
              }
            >
              <BellRing size={14} /> 設定免費放位提醒
            </button>
          </div>
        </div>

        {/* Exact 360-Day Release Time & Live Countdown Display */}
        <div className={`countdown-panel ${releaseInfo.status}`}>
          <div className="countdown-meta">
            <span className="countdown-label">
              <Clock size={14} /> 精準開放兌換時間（出發日前 360 日）
            </span>
            <strong className="release-datetime">{releaseInfo.releaseDisplayZh}</strong>
          </div>

          {releaseInfo.status === 'released' ? (
            <div className="countdown-released-box">
              <span className="released-pill">已開放兌換</span>
              <p>
                此出發日已於 <strong>{releaseInfo.daysSinceRelease} 日前</strong> 開放兌換，建議立即用 Seats.aero 或前往國泰查閱剩餘機位。
              </p>
            </div>
          ) : (
            <div className="countdown-digits-row">
              <div className="digit-box">
                <span className="digit-num">{releaseInfo.daysRemaining}</span>
                <span className="digit-unit">日</span>
              </div>
              <div className="digit-box">
                <span className="digit-num">{String(releaseInfo.hoursRemaining).padStart(2, '0')}</span>
                <span className="digit-unit">小時</span>
              </div>
              <div className="digit-box">
                <span className="digit-num">{String(releaseInfo.minutesRemaining).padStart(2, '0')}</span>
                <span className="digit-unit">分</span>
              </div>
              <div className="countdown-hint">距離放飛</div>
            </div>
          )}
        </div>

        {/* Advance Reminder Checkboxes (7d / 1d / 07:35 HKT) */}
        <div className="reminder-options">
          <div className="reminder-options-title">
            <BellRing size={14} /> 提前提醒設定（同步支援手機 .ics 日曆及 GitHub Actions Gmail 每日 07:35 提醒）：
          </div>
          <div className="reminder-checkbox-grid">
            <label className="reminder-check-card">
              <input
                type="checkbox"
                checked={reminders.sevenDays}
                onChange={(e) =>
                  setReminders((prev) => ({ ...prev, sevenDays: e.target.checked }))
                }
              />
              <div>
                <strong>放飛前 7 日</strong>
                <span>{releaseInfo.reminderTimestamps.sevenDaysZh}</span>
              </div>
            </label>

            <label className="reminder-check-card">
              <input
                type="checkbox"
                checked={reminders.oneDay}
                onChange={(e) =>
                  setReminders((prev) => ({ ...prev, oneDay: e.target.checked }))
                }
              />
              <div>
                <strong>放飛前 1 日</strong>
                <span>{releaseInfo.reminderTimestamps.oneDayZh}</span>
              </div>
            </label>

            <label className="reminder-check-card">
              <input
                type="checkbox"
                checked={reminders.sameDay0735}
                onChange={(e) =>
                  setReminders((prev) => ({ ...prev, sameDay0735: e.target.checked }))
                }
              />
              <div>
                <strong>放飛當日 07:35</strong>
                <span>{releaseInfo.reminderTimestamps.sameDay0735Zh}</span>
              </div>
            </label>
          </div>
        </div>

        {/* Calendar & Save Actions */}
        <div className="am-action-row">
          <button
            type="button"
            id="btn-download-ics"
            className="btn btn-primary"
            onClick={handleDownloadIcs}
          >
            <CalendarPlus size={16} /> 加入手機日曆 (.ics 下載)
          </button>

          <button
            type="button"
            id="btn-save-am-reminder"
            className="btn btn-secondary"
            onClick={handleSaveReminder}
          >
            <BellRing size={16} /> 儲存至提醒清單
          </button>
        </div>
      </section>

      {/* Saved Reminders List */}
      {savedReminders.length > 0 && (
        <section className="card saved-reminders-card">
          <h3 className="sub-heading">我的放飛提醒清單（{savedReminders.length}）</h3>
          <div className="saved-reminders-list">
            {savedReminders.map((item) => {
              const info = calculate360DayRelease(item.departDate, nowMs);
              const itemPax =
                (item.children || 0) > 0
                  ? `${item.adults || 1}大${item.children}小`
                  : `${item.adults || 1}位成人`;
              const itemSeatsUrl = buildSeatsAeroSearchUrl({
                origin: 'HKG',
                destination: item.destinationCode,
                departDate: item.departDate
              });

              return (
                <div key={item.id} className="saved-reminder-card-item">
                  <div className="saved-reminder-top">
                    <div>
                      <div className="saved-reminder-title">
                        HKG ✈ {item.destinationCityZh} ({item.destinationCode}) ·{' '}
                        {getCabinLabelZh(item.cabin)} · {itemPax}
                      </div>
                      <div className="saved-reminder-sub">
                        出發 {item.departDate} · 放飛 {info.releaseDisplayZh}
                        {info.status === 'released'
                          ? '（已開放）'
                          : `（尚餘 ${info.daysRemaining} 日）`}
                      </div>
                    </div>
                    <div className="saved-reminder-actions">
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() =>
                          downloadAsiaMilesIcs({
                            routeCode: item.destinationCode,
                            cityZh: item.destinationCityZh,
                            departDateStr: item.departDate,
                            cabin: item.cabin,
                            adults: item.adults,
                            children: item.children,
                            reminders: item.reminders
                          })
                        }
                      >
                        <CalendarPlus size={14} /> .ics
                      </button>
                      <button
                        type="button"
                        className="btn-ghost danger"
                        onClick={() => onDeleteReminder(item.id)}
                        aria-label="刪除提醒"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="card-trio-actions">
                    <a
                      href={itemSeatsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="trio-link trio-seats"
                    >
                      查即時里數機位 (Seats.aero) <ExternalLink size={12} />
                    </a>
                    <a
                      href={CATHAY_REDEEM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="trio-link trio-cathay"
                    >
                      國泰官網直接兌換 <ExternalLink size={12} />
                    </a>
                    <button
                      type="button"
                      className="trio-link trio-alert"
                      onClick={() =>
                        setAlertGuideContext({
                          originCode: 'HKG',
                          destCode: item.destinationCode,
                          cityZh: item.destinationCityZh,
                          departDate: item.departDate
                        })
                      }
                    >
                      <BellRing size={12} /> 設定免費放位提醒
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Asia Miles Award Chart & Total Cash Comparison (All Routes) */}
      <section className="card chart-section-card" aria-label="Asia Miles 常見航線參考表與現金比較">
        <div className="chart-header">
          <div>
            <h2 className="section-heading">
              常見航線 Asia Miles 總里數 vs 現金總價（{getCabinLabelZh(cabin)} · {paxSummaryLabel}）
            </h2>
            <p className="section-sub">
              已按你所選的「{getCabinLabelZh(cabin)}、{tripType === 'roundtrip' ? '來回' : '單程'}、{paxSummaryLabel}」自動換算總所需里數與現金總價；每張卡片均支援一鍵查 Seats.aero 即時機位。
            </p>
          </div>
        </div>

        <div className="miles-chart-grid">
          {ASIA_MILES_ROUTES.map((route) => {
            const evalRes = evaluateMilesVsCash(route, tripType, cabin, { adults, children });
            const isSelected = route.code === selectedRouteCode;
            const routeSeatsUrl = buildSeatsAeroSearchUrl({
              origin: 'HKG',
              destination: route.code,
              departDate
            });

            return (
              <article
                key={route.code}
                className={`miles-route-card ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedRouteCode(route.code)}
              >
                <div className="miles-route-head">
                  <div>
                    <div className="miles-city">
                      HKG ✈ {route.cityZh} <small>{route.code}</small>
                    </div>
                    <div className="miles-zone">{route.zoneLabel}</div>
                  </div>

                  <span className={`verdict-pill verdict-${evalRes.verdict}`}>
                    {evalRes.verdict === 'miles' && <Sparkles size={13} />}
                    {evalRes.verdictLabel}
                  </span>
                </div>

                <div className="miles-numbers-row">
                  <div className="miles-num-cell">
                    <span className="cell-label">
                      總需里數（{totalPassengers} 人）
                    </span>
                    <strong className="cell-miles">
                      {evalRes.milesRequired.toLocaleString()} <small>里</small>
                    </strong>
                    <span className="cell-sub">
                      {totalPassengers > 1
                        ? `每人 ${evalRes.perPersonMiles.toLocaleString()} 里 · `
                        : ''}
                      稅約 HK${evalRes.estimatedTaxHkd.toLocaleString()}
                    </span>
                  </div>

                  <div className="miles-num-cell">
                    <span className="cell-label">
                      現金總價（{totalPassengers} 人）
                    </span>
                    <strong className="cell-cash">
                      HK${evalRes.cashPriceHkd.toLocaleString()}
                    </strong>
                    <span className="cell-sub">
                      每里值 <strong>HK${evalRes.hkdPerMile.toFixed(2)}</strong>
                    </span>
                  </div>
                </div>

                <p className="miles-route-tip">{route.tipZh}</p>

                {/* Three Quick Actions on EVERY Asia Miles Route Card */}
                <div
                  className="card-trio-actions"
                  onClick={(e) => e.stopPropagation()}
                >
                  <a
                    href={routeSeatsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="trio-link trio-seats"
                  >
                    查即時里數機位 (Seats.aero) <ExternalLink size={12} />
                  </a>
                  <a
                    href={CATHAY_REDEEM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="trio-link trio-cathay"
                  >
                    國泰官網直接兌換 <ExternalLink size={12} />
                  </a>
                  <button
                    type="button"
                    className="trio-link trio-alert"
                    onClick={() =>
                      setAlertGuideContext({
                        originCode: 'HKG',
                        destCode: route.code,
                        cityZh: route.cityZh,
                        departDate
                      })
                    }
                  >
                    <BellRing size={12} /> 設定免費放位提醒
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <FreeAwardAlertModal
        context={alertGuideContext}
        onClose={() => setAlertGuideContext(null)}
      />
    </div>
  );
};
