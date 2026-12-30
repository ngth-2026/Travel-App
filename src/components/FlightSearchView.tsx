import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BellPlus,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Filter,
  Luggage,
  Plane,
  Search,
  ShieldCheck,
  SlidersHorizontal
} from 'lucide-react';
import { TrustedAgencyItem } from '../config/trustedAgencies';
import { AIRLINES, DESTINATIONS, resolveDestination } from '../services/mockFlightData';
import {
  buildGoogleFlightsJumpUrl,
  buildTripComJumpUrl,
  flightService
} from '../services/flightService';
import {
  AirlineCategoryFilter,
  DateMode,
  FlightOffer,
  FlightSearchParams,
  FlightSortBy,
  FlightTypeFilter,
  TrackedRoute,
  TripType
} from '../services/types';
import { BookingComparisonModal } from './BookingComparisonModal';

interface FlightSearchViewProps {
  watchlist: TrackedRoute[];
  trustedAgencies: TrustedAgencyItem[];
  onTrackOffer: (offer: FlightOffer, searchContext: FlightSearchParams) => void;
  onJumpToWatchlist: () => void;
  onOpenSettings: () => void;
}

const FLEXIBLE_MONTHS = [
  { value: '2027-01', label: '2027年1月' },
  { value: '2027-02', label: '2027年2月 (農曆新年)' },
  { value: '2027-03', label: '2027年3月' },
  { value: '2027-04', label: '2027年4月 (櫻花/復活節)' },
  { value: '2027-05', label: '2027年5月 (黃金週)' },
  { value: '2027-06', label: '2027年6月' },
  { value: '2027-07', label: '2027年7月 (暑假)' },
  { value: '2027-08', label: '2027年8月 (暑假)' },
  { value: '2027-09', label: '2027年9月' },
  { value: '2027-10', label: '2027年10月' },
  { value: '2027-11', label: '2027年11月 (紅葉)' },
  { value: '2027-12', label: '2027年12月 (聖誕)' }
];

function formatDurationZh(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}小時${m}分` : `${h}小時`;
}

export const FlightSearchView: React.FC<FlightSearchViewProps> = ({
  watchlist,
  trustedAgencies,
  onTrackOffer,
  onJumpToWatchlist,
  onOpenSettings
}) => {
  const [origin, setOrigin] = useState('HKG');
  const [destinationQuery, setDestinationQuery] = useState('東京');
  const [tripType, setTripType] = useState<TripType>('roundtrip');
  const [dateMode, setDateMode] = useState<DateMode>('flexible');
  const [departDate, setDepartDate] = useState('2027-04-10');
  const [returnDate, setReturnDate] = useState('2027-04-15');
  const [flexibleMonth, setFlexibleMonth] = useState('2027-04');

  const [flightType, setFlightType] = useState<FlightTypeFilter>('all');
  const [airlineCategory, setAirlineCategory] = useState<AirlineCategoryFilter>('all');
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [showAirlinePicker, setShowAirlinePicker] = useState(false);
  const [sortBy, setSortBy] = useState<FlightSortBy>('price_asc');

  const [offers, setOffers] = useState<FlightOffer[]>([]);
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<'mock' | 'serpapi'>('mock');
  const [cacheUpdatedAtHkt, setCacheUpdatedAtHkt] = useState<string | null>(null);
  const [cachedDestinations, setCachedDestinations] = useState<
    Array<{ code: string; cityZh: string; departDate: string; returnDate?: string | null }>
  >([]);
  const [usingCachedRealData, setUsingCachedRealData] = useState(false);
  const [notice, setNotice] = useState<string | undefined>(undefined);
  const [resolvedLabel, setResolvedLabel] = useState('東京 (NRT/HND)');
  const [comparingOffer, setComparingOffer] = useState<FlightOffer | null>(null);

  const currentParams: FlightSearchParams = useMemo(
    () => ({
      origin,
      destinationQuery,
      dateMode,
      departDate,
      returnDate,
      flexibleMonth,
      tripType,
      flightType,
      airlineCategory,
      selectedAirlines,
      sortBy
    }),
    [
      origin,
      destinationQuery,
      dateMode,
      departDate,
      returnDate,
      flexibleMonth,
      tripType,
      flightType,
      airlineCategory,
      selectedAirlines,
      sortBy
    ]
  );

  useEffect(() => {
    let cancelled = false;
    const runSearch = async () => {
      setLoading(true);
      const res = await flightService.searchFlights(currentParams);
      if (!cancelled) {
        setOffers(res.offers);
        setDataSource(res.source);
        setCacheUpdatedAtHkt(res.cacheUpdatedAtHkt);
        setCachedDestinations(res.cachedDestinations);
        setUsingCachedRealData(res.usingCachedRealData);
        setNotice(res.notice);
        setResolvedLabel(
          `${res.resolvedDestination.cityZh} (${res.resolvedDestination.searchCodes.join('/')})`
        );
        setLoading(false);
      }
    };
    runSearch();
    return () => {
      cancelled = true;
    };
  }, [currentParams, trustedAgencies]);

  const toggleAirline = (code: string) => {
    setSelectedAirlines((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const allAirlinesList = useMemo(() => Object.values(AIRLINES), []);

  const isOfferTracked = (offer: FlightOffer) =>
    watchlist.some(
      (item) =>
        item.origin === offer.origin &&
        item.destination === offer.destination &&
        item.tripType === offer.tripType &&
        (dateMode === 'flexible'
          ? item.dateMode === 'flexible' && item.flexibleMonth === flexibleMonth
          : item.dateMode === 'specific' && item.departDate === offer.departDate)
    );

  const popularDestinations = DESTINATIONS.filter((d) => d.popular);

  const liveJumpUrls = useMemo(() => {
    const dest = resolveDestination(destinationQuery);
    const destCode = dest.searchCodes[0] || dest.code;
    const jumpDepart = dateMode === 'flexible' ? `${flexibleMonth}-10` : departDate;
    const jumpReturn =
      tripType === 'roundtrip'
        ? dateMode === 'flexible'
          ? `${flexibleMonth}-15`
          : returnDate
        : undefined;

    return {
      googleFlights: buildGoogleFlightsJumpUrl({
        origin,
        destination: destCode,
        departDate: jumpDepart,
        returnDate: jumpReturn,
        tripType
      }),
      tripCom: buildTripComJumpUrl({
        origin,
        destination: destCode,
        departDate: jumpDepart,
        returnDate: jumpReturn,
        tripType
      })
    };
  }, [origin, destinationQuery, dateMode, flexibleMonth, departDate, returnDate, tripType]);

  return (
    <div className="view-stack">
      {/* Real vs Mock Data Status & Last Updated Strip */}
      <div
        className={`data-status-bar ${dataSource === 'serpapi' ? 'status-real' : 'status-mock'}`}
        role="status"
      >
        <div className="status-left">
          <span
            className={`status-pill ${dataSource === 'serpapi' ? 'pill-real' : 'pill-mock'}`}
          >
            <span className="status-dot" aria-hidden="true" />
            {dataSource === 'serpapi' ? '真實數據 · Google Flights' : '模擬數據'}
          </span>
          <span className="status-updated">
            <Clock size={13} />
            {cacheUpdatedAtHkt
              ? `最後更新：${cacheUpdatedAtHkt}`
              : '尚未執行首次 SerpApi 排程，現顯示香港模擬票價'}
          </span>
        </div>

        {!usingCachedRealData && cachedDestinations.length > 0 && (
          <div className="status-cached-shortcuts">
            <span>已有真實快取：</span>
            {cachedDestinations.map((cd) => (
              <button
                key={`${cd.code}-${cd.departDate}`}
                type="button"
                className="cached-route-chip"
                onClick={() => setDestinationQuery(cd.cityZh)}
              >
                {cd.cityZh} {cd.code}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Search Box Card */}
      <section className="card search-card" aria-label="機票搜尋條件">
        <div className="search-top-row">
          <div className="pill-switch" role="group" aria-label="行程類型">
            <button
              type="button"
              id="btn-trip-roundtrip"
              className={`pill-switch-btn ${tripType === 'roundtrip' ? 'active' : ''}`}
              onClick={() => setTripType('roundtrip')}
            >
              來回
            </button>
            <button
              type="button"
              id="btn-trip-oneway"
              className={`pill-switch-btn ${tripType === 'oneway' ? 'active' : ''}`}
              onClick={() => setTripType('oneway')}
            >
              單程
            </button>
          </div>

          <div className="pill-switch" role="group" aria-label="日期搜尋模式">
            <button
              type="button"
              id="btn-date-specific"
              className={`pill-switch-btn ${dateMode === 'specific' ? 'active' : ''}`}
              onClick={() => setDateMode('specific')}
            >
              指定日期
            </button>
            <button
              type="button"
              id="btn-date-flexible"
              className={`pill-switch-btn ${dateMode === 'flexible' ? 'active' : ''}`}
              onClick={() => setDateMode('flexible')}
            >
              彈性月份
            </button>
          </div>
        </div>

        <div className="route-inputs-grid">
          <label className="field-box origin-field">
            <span className="field-label">出發地</span>
            <div className="field-input-wrap">
              <Plane size={16} className="field-icon" />
              <input
                id="input-origin"
                type="text"
                value={origin}
                maxLength={3}
                onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                placeholder="HKG"
              />
              <span className="field-suffix">香港</span>
            </div>
          </label>

          <label className="field-box dest-field">
            <span className="field-label">目的地（城市或機場代碼）</span>
            <div className="field-input-wrap">
              <Search size={16} className="field-icon" />
              <input
                id="input-destination"
                type="text"
                value={destinationQuery}
                onChange={(e) => setDestinationQuery(e.target.value)}
                placeholder="例如：東京、NRT、KIX、LHR"
              />
            </div>
          </label>
        </div>

        {/* Popular Destination Chips */}
        <div className="chips-row" aria-label="熱門目的地快捷選擇">
          <span className="chips-label">熱門：</span>
          {popularDestinations.map((dest) => {
            const isActive =
              destinationQuery.trim().toLowerCase() === dest.cityZh.toLowerCase() ||
              dest.searchCodes.includes(destinationQuery.trim().toUpperCase()) ||
              destinationQuery.trim().toUpperCase() === dest.code;
            return (
              <button
                key={dest.code}
                type="button"
                id={`chip-dest-${dest.code}`}
                className={`dest-chip ${isActive ? 'active' : ''}`}
                onClick={() => setDestinationQuery(dest.cityZh)}
              >
                {dest.cityZh} <small>{dest.searchCodes.join('/')}</small>
              </button>
            );
          })}
          {DESTINATIONS.filter((d) => !d.popular).map((dest) => {
            const isActive = destinationQuery.trim().toLowerCase() === dest.cityZh.toLowerCase();
            return (
              <button
                key={dest.code}
                type="button"
                className={`dest-chip secondary ${isActive ? 'active' : ''}`}
                onClick={() => setDestinationQuery(dest.cityZh)}
              >
                {dest.cityZh} <small>{dest.code}</small>
              </button>
            );
          })}
        </div>

        {/* Date Picker or Flexible Month */}
        {dateMode === 'specific' ? (
          <div className="date-inputs-grid">
            <label className="field-box">
              <span className="field-label">出發日期</span>
              <div className="field-input-wrap">
                <Calendar size={15} className="field-icon" />
                <input
                  id="input-depart-date"
                  type="date"
                  value={departDate}
                  onChange={(e) => setDepartDate(e.target.value)}
                />
              </div>
            </label>

            {tripType === 'roundtrip' && (
              <label className="field-box">
                <span className="field-label">回程日期</span>
                <div className="field-input-wrap">
                  <Calendar size={15} className="field-icon" />
                  <input
                    id="input-return-date"
                    type="date"
                    value={returnDate}
                    min={departDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                  />
                </div>
              </label>
            )}
          </div>
        ) : (
          <label className="field-box">
            <span className="field-label">彈性出發月份（自動搜尋該月最抵組合）</span>
            <div className="field-input-wrap">
              <Calendar size={15} className="field-icon" />
              <select
                id="select-flexible-month"
                value={flexibleMonth}
                onChange={(e) => setFlexibleMonth(e.target.value)}
              >
                {FLEXIBLE_MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </label>
        )}
        {/* Live External Search Shortcuts */}
        <div className="live-jump-bar">
          <span className="live-jump-label">臨時查其他日期或未追蹤航線：</span>
          <div className="live-jump-actions">
            <a
              id="link-jump-google-flights"
              href={liveJumpUrls.googleFlights}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm live-jump-btn"
            >
              即時查 Google Flights <ExternalLink size={13} />
            </a>
            <a
              id="link-jump-trip-com"
              href={liveJumpUrls.tripCom}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm live-jump-btn"
            >
              即時查 Trip.com <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </section>

      {/* Filter Panel */}
      <section className="card filter-card" aria-label="篩選條件">
        <div className="filter-group-row">
          <div className="filter-block">
            <span className="filter-title">
              <Filter size={13} /> 航班類型
            </span>
            <div className="filter-chips">
              {(
                [
                  ['all', '全部'],
                  ['direct', '僅限直航'],
                  ['connecting', '轉機']
                ] as [FlightTypeFilter, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  id={`filter-type-${val}`}
                  className={`filter-chip ${flightType === val ? 'active' : ''}`}
                  onClick={() => setFlightType(val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <span className="filter-title">
              <SlidersHorizontal size={13} /> 航空公司類別
            </span>
            <div className="filter-chips">
              {(
                [
                  ['all', '全部'],
                  ['traditional', '傳統航空'],
                  ['lcc', '廉價航空']
                ] as [AirlineCategoryFilter, string][]
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  id={`filter-cat-${val}`}
                  className={`filter-chip ${airlineCategory === val ? 'active' : ''}`}
                  onClick={() => setAirlineCategory(val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="airline-picker-bar">
          <button
            type="button"
            id="btn-toggle-airlines"
            className="airline-picker-toggle"
            onClick={() => setShowAirlinePicker((v) => !v)}
          >
            <span>
              自訂特定航空公司
              {selectedAirlines.length > 0 && (
                <strong className="count-badge">{selectedAirlines.length}</strong>
              )}
            </span>
            {showAirlinePicker ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          <div className="sort-control">
            <label htmlFor="select-sort">排序：</label>
            <select
              id="select-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as FlightSortBy)}
            >
              <option value="price_asc">票價由低至高</option>
              <option value="duration_asc">飛行時間最短</option>
              <option value="depart_asc">出發時間最早</option>
            </select>
          </div>
        </div>

        {showAirlinePicker && (
          <div className="airline-multi-panel">
            <div className="airline-multi-header">
              <span>點選指定航空公司（可多選）：</span>
              {selectedAirlines.length > 0 && (
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() => setSelectedAirlines([])}
                >
                  清除已選
                </button>
              )}
            </div>
            <div className="airline-multi-grid">
              {allAirlinesList.map((airline) => {
                const checked = selectedAirlines.includes(airline.code);
                return (
                  <button
                    key={airline.code}
                    type="button"
                    className={`airline-select-pill ${checked ? 'selected' : ''}`}
                    onClick={() => toggleAirline(airline.code)}
                  >
                    <span
                      className="airline-dot"
                      style={{ backgroundColor: airline.badgeBg }}
                    />
                    <span>
                      {airline.nameZh} ({airline.code})
                    </span>
                    <small>{airline.category === 'lcc' ? '廉航' : '傳統'}</small>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {notice && (
        <div className="notice-banner" role="status">
          {notice}
        </div>
      )}

      {/* Result Header */}
      <div className="results-meta">
        <div>
          <h2 className="section-heading">
            {origin} → {resolvedLabel}
          </h2>
          <p className="section-sub">
            {dateMode === 'flexible' ? `${flexibleMonth.replace('-', '年')}月彈性出發` : `${departDate} 出發`}
            {' · '}
            找到 <strong>{offers.length}</strong> 個航班組合
            {dataSource === 'mock' ? '（模擬票價）' : '（即時票價）'}
          </p>
        </div>
      </div>

      {/* Flight Result Cards */}
      {loading ? (
        <div className="empty-state card">正在搜尋香港出發最新航班...</div>
      ) : offers.length === 0 ? (
        <div className="empty-state card">
          <p>找不到符合目前篩選條件的航班。</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setFlightType('all');
              setAirlineCategory('all');
              setSelectedAirlines([]);
            }}
          >
            重設所有篩選條件
          </button>
        </div>
      ) : (
        <div className="flight-list">
          {offers.map((offer, index) => {
            const airline = AIRLINES[offer.airlineCode];
            const tracked = isOfferTracked(offer);
            return (
              <article key={offer.id} className="card flight-card">
                <div className="flight-card-top">
                  <div className="airline-identity">
                    <div
                      className="airline-badge"
                      style={{
                        backgroundColor: airline?.badgeBg || '#005D5B',
                        color: airline?.badgeText || '#FFFFFF'
                      }}
                    >
                      {offer.airlineCode}
                    </div>
                    <div>
                      <div className="airline-name-row">
                        <span className="airline-name">{offer.airlineNameZh}</span>
                        <span className="flight-no">{offer.flightNumber}</span>
                      </div>
                      <div className="flight-tags">
                        <span className={`tag ${offer.stops === 0 ? 'tag-direct' : 'tag-stop'}`}>
                          {offer.stops === 0 ? '直航' : `轉機 ${offer.stops} 次`}
                        </span>
                        <span
                          className={`tag ${
                            offer.airlineCategory === 'lcc' ? 'tag-lcc' : 'tag-traditional'
                          }`}
                        >
                          {offer.airlineCategory === 'lcc' ? '廉價航空' : '傳統航空'}
                        </span>
                        {offer.fareTag && <span className="tag tag-highlight">{offer.fareTag}</span>}
                        {index === 0 && <span className="tag tag-cheapest">最低價</span>}
                      </div>
                    </div>
                  </div>

                  <div className="price-col">
                    <div className="price-amount">
                      <span className="currency">HK$</span>
                      {offer.priceHkd.toLocaleString()}
                    </div>
                    <div className="price-unit">
                      {offer.tripType === 'roundtrip' ? '來回連稅參考' : '單程連稅參考'}
                    </div>
                  </div>
                </div>

                {/* Flight Schedule Row */}
                <div className="schedule-row">
                  <div className="time-block">
                    <span className="time-main">{offer.departTime}</span>
                    <span className="airport-code">{offer.origin} 香港</span>
                  </div>

                  <div className="duration-line">
                    <span className="duration-text">{formatDurationZh(offer.durationMinutes)}</span>
                    <div className="line-track">
                      <span className="line-dot" />
                      <span className="line-bar" />
                      <ArrowRight size={13} className="line-arrow" />
                    </div>
                    <span className="stopover-text">
                      {offer.stops === 0 ? `${offer.aircraft} 直飛` : offer.stopoverInfo}
                    </span>
                  </div>

                  <div className="time-block align-right">
                    <span className="time-main">
                      {offer.arriveTime}
                      {offer.nextDayArrival && <sup className="next-day">+1</sup>}
                    </span>
                    <span className="airport-code">{offer.destinationAirportZh}</span>
                  </div>
                </div>

                {/* Footer Info & Actions */}
                <div className="flight-card-footer">
                  <div className="flight-meta-notes">
                    <span className="meta-item">
                      <Calendar size={13} />
                      {offer.returnDate ? `${offer.departDate} ~ ${offer.returnDate}` : offer.departDate}
                    </span>
                    <span className="meta-item">
                      <Luggage size={13} />
                      {offer.baggageNote}
                    </span>
                  </div>

                  <div className="flight-card-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setComparingOffer(offer)}
                    >
                      <ShieldCheck size={15} />
                      比較價錢 / 購買
                      {typeof offer.trustedPlatformCount === 'number' &&
                        offer.trustedPlatformCount > 0 && (
                          <span className="btn-inline-count">{offer.trustedPlatformCount}</span>
                        )}
                    </button>

                    {tracked ? (
                      <button
                        type="button"
                        className="btn btn-tracked"
                        onClick={onJumpToWatchlist}
                      >
                        <Check size={15} /> 已追蹤
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => onTrackOffer(offer, currentParams)}
                      >
                        <BellPlus size={15} /> 加入減價追蹤
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <BookingComparisonModal
        offer={comparingOffer}
        trustedAgencies={trustedAgencies}
        onClose={() => setComparingOffer(null)}
        onOpenWhitelistSettings={onOpenSettings}
      />
    </div>
  );
};
