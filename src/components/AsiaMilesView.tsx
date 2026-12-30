import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BellRing,
  CalendarPlus,
  CheckCircle2,
  Clock,
  ExternalLink,
  Sparkles,
  Trash2
} from 'lucide-react';
import {
  ASIA_MILES_ROUTES,
  CATHAY_REDEEM_URL,
  calculate360DayRelease,
  downloadAsiaMilesIcs,
  evaluateMilesVsCash
} from '../services/asiaMilesService';
import {
  AsiaMilesReminderSelection,
  CabinClass,
  SavedMilesReminder,
  TripType
} from '../services/types';

interface AsiaMilesViewProps {
  savedReminders: SavedMilesReminder[];
  onSaveReminder: (item: SavedMilesReminder) => void;
  onDeleteReminder: (id: string) => void;
}

function getDefaultFutureDepartDate(): string {
  // Default to ~374 days from today so user immediately sees a live upcoming 360-day countdown
  const future = new Date(Date.now() + 374 * 86400000);
  const y = future.getFullYear();
  const m = String(future.getMonth() + 1).padStart(2, '0');
  const d = String(future.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const AsiaMilesView: React.FC<AsiaMilesViewProps> = ({
  savedReminders,
  onSaveReminder,
  onDeleteReminder
}) => {
  const [selectedRouteCode, setSelectedRouteCode] = useState<string>('TYO');
  const [departDate, setDepartDate] = useState<string>(getDefaultFutureDepartDate);
  const [calcCabin, setCalcCabin] = useState<CabinClass>('business');
  const [reminders, setReminders] = useState<AsiaMilesReminderSelection>({
    sevenDays: true,
    oneDay: true,
    sameDay0745: true
  });
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Award Chart Comparator state
  const [chartTripType, setChartTripType] = useState<TripType>('roundtrip');
  const [chartCabin, setChartCabin] = useState<CabinClass>('economy');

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

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3200);
  };

  const handleDownloadIcs = () => {
    downloadAsiaMilesIcs({
      routeCode: selectedRoute.code,
      cityZh: selectedRoute.cityZh,
      departDateStr: departDate,
      cabin: calcCabin,
      reminders
    });
    showToast('已產生 .ics 日曆檔！在 iPhone Safari 點擊即可匯入 Apple 日曆。');
  };

  const handleSaveReminder = () => {
    const item: SavedMilesReminder = {
      id: `am-${selectedRoute.code}-${departDate}-${calcCabin}-${Date.now()}`,
      destinationCode: selectedRoute.code,
      destinationCityZh: selectedRoute.cityZh,
      departDate,
      releaseDateStr: releaseInfo.releaseDateStr,
      cabin: calcCabin,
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

      {/* 360-Day Release Countdown Calculator */}
      <section className="card am-hero-card" aria-label="Asia Miles 360日放飛倒數計算器">
        <div className="am-card-header">
          <div className="am-title-group">
            <span className="am-badge">
              <Award size={14} /> 國泰放飛策略
            </span>
            <h2 className="section-heading">360 日放飛倒數計算器</h2>
            <p className="section-sub">
              國泰航空一般於出發日前 360 日香港時間 08:00 開放最新獎勵機位。
            </p>
          </div>
        </div>

        <div className="am-inputs-grid">
          <label className="field-box">
            <span className="field-label">目標航線（香港出發）</span>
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

          <div className="field-box">
            <span className="field-label">目標兌換艙等</span>
            <div className="pill-switch full-width">
              <button
                type="button"
                className={`pill-switch-btn ${calcCabin === 'economy' ? 'active' : ''}`}
                onClick={() => setCalcCabin('economy')}
              >
                經濟艙
              </button>
              <button
                type="button"
                className={`pill-switch-btn ${calcCabin === 'business' ? 'active' : ''}`}
                onClick={() => setCalcCabin('business')}
              >
                商務艙
              </button>
            </div>
          </div>
        </div>

        {/* Exact Release Time & Live Countdown Display */}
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
                此出發日已於 <strong>{releaseInfo.daysSinceRelease} 日前</strong> 開放兌換，建議立即前往國泰查閱剩餘機位。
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

        {/* Advance Reminder Checkboxes */}
        <div className="reminder-options">
          <div className="reminder-options-title">
            <BellRing size={14} /> 選擇提前提醒（將自動寫入日曆鬧鐘）：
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
                checked={reminders.sameDay0745}
                onChange={(e) =>
                  setReminders((prev) => ({ ...prev, sameDay0745: e.target.checked }))
                }
              />
              <div>
                <strong>放飛當日 07:45</strong>
                <span>{releaseInfo.reminderTimestamps.sameDay0745Zh}</span>
              </div>
            </label>
          </div>
        </div>

        {/* Quick Actions */}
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
            <BellRing size={16} /> 儲存提醒
          </button>

          <a
            id="link-cathay-redeem"
            href={CATHAY_REDEEM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-gold"
          >
            一鍵前往國泰兌換 <ExternalLink size={15} />
          </a>
        </div>
      </section>

      {/* Saved Reminders List */}
      {savedReminders.length > 0 && (
        <section className="card saved-reminders-card">
          <h3 className="sub-heading">我的放飛提醒清單（{savedReminders.length}）</h3>
          <div className="saved-reminders-list">
            {savedReminders.map((item) => {
              const info = calculate360DayRelease(item.departDate, nowMs);
              return (
                <div key={item.id} className="saved-reminder-row">
                  <div>
                    <div className="saved-reminder-title">
                      HKG ✈ {item.destinationCityZh} ({item.destinationCode}) ·{' '}
                      {item.cabin === 'business' ? '商務艙' : '經濟艙'}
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
              );
            })}
          </div>
        </section>
      )}

      {/* Asia Miles Award Chart & Cash Comparison */}
      <section className="card chart-section-card" aria-label="Asia Miles 常見航線參考表與現金比較">
        <div className="chart-header">
          <div>
            <h2 className="section-heading">常見航線 Asia Miles 參考表與現金比較</h2>
            <p className="section-sub">
              自動扣除參考稅項及燃油附加費，按每里 HK$0.12 門檻評估「換里數」定「現金買飛」更抵。
            </p>
          </div>

          <div className="chart-controls">
            <div className="pill-switch" role="group" aria-label="單程或來回">
              <button
                type="button"
                id="btn-am-oneway"
                className={`pill-switch-btn ${chartTripType === 'oneway' ? 'active' : ''}`}
                onClick={() => setChartTripType('oneway')}
              >
                單程
              </button>
              <button
                type="button"
                id="btn-am-roundtrip"
                className={`pill-switch-btn ${chartTripType === 'roundtrip' ? 'active' : ''}`}
                onClick={() => setChartTripType('roundtrip')}
              >
                來回
              </button>
            </div>

            <div className="pill-switch" role="group" aria-label="經濟艙或商務艙">
              <button
                type="button"
                id="btn-am-economy"
                className={`pill-switch-btn ${chartCabin === 'economy' ? 'active' : ''}`}
                onClick={() => setChartCabin('economy')}
              >
                經濟艙
              </button>
              <button
                type="button"
                id="btn-am-business"
                className={`pill-switch-btn ${chartCabin === 'business' ? 'active' : ''}`}
                onClick={() => setChartCabin('business')}
              >
                商務艙
              </button>
            </div>
          </div>
        </div>

        <div className="miles-chart-grid">
          {ASIA_MILES_ROUTES.map((route) => {
            const evalRes = evaluateMilesVsCash(route, chartTripType, chartCabin);
            const isSelected = route.code === selectedRouteCode;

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
                    <span className="cell-label">所需里數</span>
                    <strong className="cell-miles">
                      {evalRes.milesRequired.toLocaleString()} <small>里</small>
                    </strong>
                    <span className="cell-sub">+ 稅約 HK${evalRes.estimatedTaxHkd.toLocaleString()}</span>
                  </div>

                  <div className="miles-num-cell">
                    <span className="cell-label">參考現金票價</span>
                    <strong className="cell-cash">
                      HK${evalRes.cashPriceHkd.toLocaleString()}
                    </strong>
                    <span className="cell-sub">
                      每里值 <strong>HK${evalRes.hkdPerMile.toFixed(2)}</strong>
                    </span>
                  </div>
                </div>

                <p className="miles-route-tip">{route.tipZh}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
