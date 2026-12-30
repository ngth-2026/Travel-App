import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BellPlus,
  BellRing,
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
import { buildSeatsAeroSearchUrl, CATHAY_REDEEM_URL } from '../services/asiaMilesService';
import { AIRLINES, DESTINATIONS } from '../services/mockFlightData';
import {
  buildGoogleFlightsJumpUrl,
  buildTripComJumpUrl,
  filterOffersForCachedRoute,
  flightService,
  resolveJumpIataCode
} from '../services/flightService';
import {
  AirlineCategoryFilter,
  CachedRouteEntry,
  DateMode,
  FlightOffer,
  FlightSearchParams,
  FlightSortBy,
  FlightTypeFilter,
  TrackedRoute,
  TripType
} from '../services/types';
import { BookingComparisonModal } from './BookingComparisonModal';
import { FreeAlertContext, FreeAwardAlertModal } from './FreeAwardAlertModal';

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

function addDaysIso(isoDate: string, days: number): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function formatDateRangeShort(depart: string, ret?: string | null): string {
  const d = depart.slice(5).replace('-', '/');
  if (!ret) return d;
  return `${d}~${ret.slice(5).replace('-', '/')}`;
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
    Array<{
      code: string;
      cityZh: string;
      departDate: string;
      returnDate?: string | null;
      tripType: 'roundtrip' | 'oneway';
    }>
  >([]);
  const [usingCachedRealData, setUsingCachedRealData] = useState(false);
  const [matchedCachedRoute, setMatchedCachedRoute] = useState<CachedRouteEntry | undefined>(
    undefined
  );
  const [otherDateCachedRoutes, setOtherDateCachedRoutes] = useState<CachedRouteEntry[]>([]);
  const [viewingOtherCachedRoute, setViewingOtherCachedRoute] =
    useState<CachedRouteEntry | null>(null);
  const [notice, setNotice] = useState<string | undefined>(undefined);
  const [resolvedLabel, setResolvedLabel] = useState('東京 (NRT/HND)');
  const [comparingOffer, setComparingOffer] = useState<FlightOffer | null>(null);

  const handleDepartDateChange = (nextDepart: string) => {
    setDepartDate(nextDepart);
    if (nextDepart && (!returnDate || returnDate < nextDepart)) {
      setReturnDate(addDaysIso(nextDepart, 4));
    }
  };

  const handleSelectCachedShortcut = (cd: {
    code: string;
    cityZh: string;
    departDate: string;
    returnDate?: string | null;
    tripType: 'roundtrip' | 'oneway';
  }) => {
    setDestinationQuery(cd.cityZh);
    setTripType(cd.tripType);
    setDateMode('specific');
    setDepartDate(cd.departDate);
    if (cd.tripType === 'roundtrip' && cd.returnDate) {
      setReturnDate(cd.returnDate);
    }
    setViewingOtherCachedRoute(null);
  };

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
    setViewingOtherCachedRoute(null);
    const runSearch = async () => {
      setLoading(true);
      const res = await flightService.searchFlights(currentParams);
      if (!cancelled) {
        setOffers(res.offers);
        setDataSource(res.source);
        setCacheUpdatedAtHkt(res.cacheUpdatedAtHkt);
        setCachedDestinations(res.cachedDestinations);
        setUsingCachedRealData(res.usingCachedRealData);
        setMatchedCachedRoute(res.matchedCachedRoute);
        setOtherDateCachedRoutes(res.otherDateCachedRoutes);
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

  const selectedDateLabel = useMemo(() => {
    if (dateMode === 'flexible') {
      return `${flexibleMonth.replace('-', '年')}月（彈性）`;
    }
    return tripType === 'roundtrip' ? `${departDate} ~ ${returnDate}` : `${departDate}（單程）`;
  }, [dateMode, flexibleMonth, tripType, departDate, returnDate]);

  const displayedOffers = useMemo(() => {
    if (viewingOtherCachedRoute) {
      return filterOffersForCachedRoute(viewingOtherCachedRoute, currentParams, trustedAgencies);
    }
    return offers;
  }, [viewingOtherCachedRoute, currentParams, trustedAgencies, offers]);

  const effectiveDataSource: 'mock' | 'serpapi' = viewingOtherCachedRoute ? 'serpapi' : dataSource;

  const displayedDateHeaderLabel = useMemo(() => {
    if (viewingOtherCachedRoute) {
      const range =
        viewingOtherCachedRoute.tripType === 'roundtrip' && viewingOtherCachedRoute.returnDate
          ? `${viewingOtherCachedRoute.departDate} ~ ${viewingOtherCachedRoute.returnDate}`
          : `${viewingOtherCachedRoute.departDate}（單程）`;
      return `${range}（其他已追蹤日期真實快取）`;
    }
    if (usingCachedRealData && matchedCachedRoute) {
      const range =
        matchedCachedRoute.tripType === 'roundtrip' && matchedCachedRoute.returnDate
          ? `${matchedCachedRoute.departDate} ~ ${matchedCachedRoute.returnDate}`
          : `${matchedCachedRoute.departDate}（單程）`;
      return `${range}（真實即時快取）`;
    }
    return selectedDateLabel;
  }, [viewingOtherCachedRoute, usingCachedRealData, matchedCachedRoute, selectedDateLabel]);

  const [alertGuideContext, setAlertGuideContext] = useState<FreeAlertContext | null>(null);

  const liveJumpUrls = useMemo(() => {
    const originCode = resolveJumpIataCode(origin, 'HKG');
    const destCode = resolveJumpIataCode(destinationQuery, 'TYO');
    const safeFlexMonth = /^\d{4}-\d{2}$/.test(flexibleMonth) ? flexibleMonth : '2027-04';
    const jumpDepart = dateMode === 'flexible' ? `${safeFlexMonth}-01` : departDate;
    const jumpReturn =
      tripType === 'roundtrip'
        ? dateMode === 'flexible'
          ? addDaysIso(`${safeFlexMonth}-01`, 5)
          : returnDate
        : undefined;

    return {
      originCode,
      destCode,
      jumpDepart,
      googleFlights: buildGoogleFlightsJumpUrl({
        origin: originCode,
        destination: destCode,
        departDate: jumpDepart,
        returnDate: jumpReturn,
        tripType
      }),
      tripCom: buildTripComJumpUrl({
        origin: originCode,
        destination: destCode,
        departDate: jumpDepart,
        returnDate: jumpReturn,
        tripType
      }),
      seatsAero: buildSeatsAeroSearchUrl({
        origin: originCode,
        destination: destCode,
        departDate: jumpDepart
      })
    };
  }, [origin, destinationQuery, dateMode, flexibleMonth, departDate, returnDate, tripType]);

  return (
    <div className="view-stack">
      {/* Real vs Mock Data Status & Last Updated Strip */}
      <div
        className={`data-status-bar ${effectiveDataSource === 'serpapi' ? 'status-real' : 'status-mock'}`}
        role="status"
      >
        <div className="status-left">
          <span
            className={`status-pill ${effectiveDataSource === 'serpapi' ? 'pill-real' : 'pill-mock'}`}
          >
            <span className="status-dot" aria-hidden="true" />
            {effectiveDataSource === 'serpapi' ? '真實數據 · Google Flights' : '模擬數據'}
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
            <span>已追蹤真實快取：</span>
            {cachedDestinations.map((cd) => (
              <button
                key={`${cd.code}-${cd.departDate}`}
                type="button"
                className="cached-route-chip"
                onClick={() => handleSelectCachedShortcut(cd)}
              >
                {cd.cityZh} {cd.code} · {formatDateRangeShort(cd.departDate, cd.returnDate)}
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
                  onChange={(e) => handleDepartDateChange(e.target.value)}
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

      {/* Missing Exact Cached Date Banner */}
      {!loading && !usingCachedRealData && (
        <div className="no-exact-cache-banner" role="status">
          <div className="no-cache-copy">
            <strong>目前暫無 {selectedDateLabel} 的已追蹤即時票價</strong>
            <p>
              {viewingOtherCachedRoute ? (
                <>
                  現正顯示其他已追蹤日期（
                  <strong>
                    {viewingOtherCachedRoute.departDate}
                    {viewingOtherCachedRoute.tripType === 'roundtrip' &&
                    viewingOtherCachedRoute.returnDate
                      ? ` ~ ${viewingOtherCachedRoute.returnDate}`
                      : '（單程）'}
                  </strong>
                  ）的真實快取票價作參考，並非你原本搜尋的 {selectedDateLabel}。
                </>
              ) : (
                <>
                  系統已嚴格比對出發及回程日期，不會誤將其他月份的快取當成本次結果；下方現顯示{' '}
                  <strong>{selectedDateLabel}</strong> 的模擬參考票價。
                </>
              )}
            </p>
          </div>

          <div className="no-cache-actions">
            <a
              id="btn-banner-google-flights"
              href={liveJumpUrls.googleFlights}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
            >
              立即在 Google Flights 查此日期 <ExternalLink size={13} />
            </a>
            <a
              id="btn-banner-trip-com"
              href={liveJumpUrls.tripCom}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              Trip.com 查此日期 <ExternalLink size={13} />
            </a>

            {otherDateCachedRoutes.length > 0 &&
              (viewingOtherCachedRoute ? (
                <button
                  type="button"
                  id="btn-exit-other-cached"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setViewingOtherCachedRoute(null)}
                >
                  返回 {selectedDateLabel} 結果
                </button>
              ) : (
                otherDateCachedRoutes.map((altRoute) => {
                  const altRange =
                    altRoute.tripType === 'roundtrip' && altRoute.returnDate
                      ? `${altRoute.departDate} ~ ${altRoute.returnDate}`
                      : `${altRoute.departDate}（單程）`;
                  return (
                    <button
                      key={altRoute.routeId}
                      type="button"
                      id={`btn-show-other-cached-${altRoute.routeId}`}
                      className="btn btn-secondary btn-sm btn-other-cached"
                      onClick={() => setViewingOtherCachedRoute(altRoute)}
                    >
                      顯示其他已追蹤日期的參考票價（{altRange}）
                    </button>
                  );
                })
              ))}
          </div>
        </div>
      )}

      {/* Result Header */}
      <div className="results-meta">
        <div>
          <h2 className="section-heading">
            {origin} → {resolvedLabel}
          </h2>
          <p className="section-sub">
            {displayedDateHeaderLabel}
            {' · '}
            找到 <strong>{displayedOffers.length}</strong> 個航班組合
            {effectiveDataSource === 'mock' ? '（模擬參考票價）' : '（真實 Google Flights 票價）'}
          </p>
        </div>
      </div>

      {/* Asia Miles Instant Award Seat Check Strip on Search Results Page */}
      <div className="search-am-strip">
        <div className="search-am-label">
          <Award size={15} />
          <span>想用 Asia Miles 換呢條線？即時查國泰獎勵機位：</span>
        </div>
        <div className="card-trio-actions">
          <a
            id="btn-search-seats-aero"
            href={liveJumpUrls.seatsAero}
            target="_blank"
            rel="noopener noreferrer"
            className="trio-link trio-seats"
          >
            查即時里數機位 (Seats.aero) <ExternalLink size={12} />
          </a>
          <a
            id="btn-search-cathay-redeem"
            href={CATHAY_REDEEM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="trio-link trio-cathay"
          >
            國泰官網直接兌換 <ExternalLink size={12} />
          </a>
          <button
            type="button"
            id="btn-search-free-alert"
            className="trio-link trio-alert"
            onClick={() =>
              setAlertGuideContext({
                originCode: liveJumpUrls.originCode,
                destCode: liveJumpUrls.destCode,
                cityZh: resolvedLabel.split(' ')[0] || liveJumpUrls.destCode,
                departDate: liveJumpUrls.jumpDepart
              })
            }
          >
            <BellRing size={12} /> 設定免費放位提醒
          </button>
        </div>
      </div>

      {/* Flight Result Cards */}
      {loading ? (
        <div className="empty-state card">正在搜尋香港出發最新航班...</div>
      ) : displayedOffers.length === 0 ? (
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
          {displayedOffers.map((offer, index) => {
            const airline = AIRLINES[offer.airlineCode];
            const tracked = isOfferTracked(offer);
            const cardDateDisplay =
              offer.tripType === 'roundtrip' && offer.returnDate
                ? `${offer.departDate} ~ ${offer.returnDate}`
                : offer.departDate;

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
                      {cardDateDisplay}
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

      <FreeAwardAlertModal
        context={alertGuideContext}
        onClose={() => setAlertGuideContext(null)}
      />
    </div>
  );
};
