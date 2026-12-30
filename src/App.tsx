import React, { useEffect, useState } from 'react';
import {
  Award,
  BedDouble,
  Bell,
  CalendarRange,
  Flame,
  Plane,
  Search,
  Settings
} from 'lucide-react';
import { AsiaMilesView } from './components/AsiaMilesView';
import { ComingSoonView } from './components/ComingSoonView';
import { FlightSearchView } from './components/FlightSearchView';
import { SettingsModal } from './components/SettingsModal';
import { TrackModalDraft, TrackRouteModal } from './components/TrackRouteModal';
import { WatchlistView } from './components/WatchlistView';
import { flightService } from './services/flightService';
import { storageService } from './services/storageService';
import {
  AppTab,
  FlightOffer,
  FlightSearchParams,
  FlightsSubTab,
  NotificationSettings,
  SavedMilesReminder,
  TrackedRoute
} from './services/types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('flights');
  const [flightsSubTab, setFlightsSubTab] = useState<FlightsSubTab>('search');

  const [watchlist, setWatchlist] = useState<TrackedRoute[]>(() => storageService.getWatchlist());
  const [settings, setSettings] = useState<NotificationSettings>(() =>
    storageService.getSettings()
  );
  const [milesReminders, setMilesReminders] = useState<SavedMilesReminder[]>(() =>
    storageService.getMilesReminders()
  );

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [trackModalOpen, setTrackModalOpen] = useState(false);
  const [trackDraft, setTrackDraft] = useState<TrackModalDraft | null>(null);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [refreshingAll, setRefreshingAll] = useState(false);
  const [bannerToast, setBannerToast] = useState<string | null>(null);

  useEffect(() => {
    storageService.saveWatchlist(watchlist);
  }, [watchlist]);

  useEffect(() => {
    storageService.saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    storageService.saveMilesReminders(milesReminders);
  }, [milesReminders]);

  const showToast = (msg: string) => {
    setBannerToast(msg);
    window.setTimeout(() => setBannerToast(null), 3000);
  };

  const hitCount = watchlist.filter((r) => r.currentLowestPriceHkd <= r.targetPriceHkd).length;

  const handleOpenTrackFromOffer = (offer: FlightOffer, searchContext: FlightSearchParams) => {
    setTrackDraft({ offer, searchContext });
    setTrackModalOpen(true);
  };

  const handleOpenAddCustomTrack = () => {
    setTrackDraft(null);
    setTrackModalOpen(true);
  };

  const handleAddTrackedRoute = (newRoute: TrackedRoute) => {
    setWatchlist((prev) => [newRoute, ...prev]);
    setFlightsSubTab('watchlist');
    showToast(`已加入追蹤：${newRoute.origin} ✈ ${newRoute.destination}（目標 HK$${newRoute.targetPriceHkd.toLocaleString()}）`);
  };

  const handleUpdateTargetPrice = (id: string, newTargetHkd: number) => {
    setWatchlist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, targetPriceHkd: newTargetHkd } : item))
    );
    showToast(`已更新目標價為 HK$${newTargetHkd.toLocaleString()}`);
  };

  const handleDeleteRoute = (id: string) => {
    setWatchlist((prev) => prev.filter((item) => item.id !== id));
    showToast('已移除追蹤航線');
  };

  const handleRefreshSingleRoute = async (id: string) => {
    const target = watchlist.find((r) => r.id === id);
    if (!target) return;
    setRefreshingId(id);
    try {
      const updated = await flightService.refreshTrackedRoutePrice(target);
      const today = new Date();
      const todayLabel = `${today.getMonth() + 1}/${today.getDate()}`;
      const todayIso = today.toISOString().slice(0, 10);

      setWatchlist((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextHistory = [...item.priceHistory7d];
          if (nextHistory.length > 0) {
            nextHistory[nextHistory.length - 1] = {
              date: todayLabel,
              fullDate: todayIso,
              priceHkd: updated.priceHkd
            };
          }
          return {
            ...item,
            currentLowestPriceHkd: updated.priceHkd,
            lowestOfferSummary: updated.summary,
            priceHistory7d: nextHistory,
            lastCheckedAt: new Date().toISOString()
          };
        })
      );
      showToast(`已更新 ${target.origin}→${target.destination} 最新最低價：HK$${updated.priceHkd.toLocaleString()}`);
    } finally {
      setRefreshingId(null);
    }
  };

  const handleRefreshAllRoutes = async () => {
    if (watchlist.length === 0) return;
    setRefreshingAll(true);
    try {
      const today = new Date();
      const todayLabel = `${today.getMonth() + 1}/${today.getDate()}`;
      const todayIso = today.toISOString().slice(0, 10);

      const updates = await Promise.all(
        watchlist.map(async (item) => {
          const updated = await flightService.refreshTrackedRoutePrice(item);
          const nextHistory = [...item.priceHistory7d];
          if (nextHistory.length > 0) {
            nextHistory[nextHistory.length - 1] = {
              date: todayLabel,
              fullDate: todayIso,
              priceHkd: updated.priceHkd
            };
          }
          return {
            ...item,
            currentLowestPriceHkd: updated.priceHkd,
            lowestOfferSummary: updated.summary,
            priceHistory7d: nextHistory,
            lastCheckedAt: new Date().toISOString()
          };
        })
      );
      setWatchlist(updates);
      showToast(`已完成全部 ${updates.length} 條航線價格檢查`);
    } finally {
      setRefreshingAll(false);
    }
  };

  const handleSaveSettings = (next: NotificationSettings) => {
    setSettings(next);
    showToast('已儲存通知與資料來源設定');
  };

  const handleResetDemo = () => {
    const reset = storageService.resetWatchlistDemo();
    setWatchlist(reset);
    showToast('已重置香港示範追蹤清單');
  };

  const handleSaveMilesReminder = (item: SavedMilesReminder) => {
    setMilesReminders((prev) => [item, ...prev]);
  };

  const handleDeleteMilesReminder = (id: string) => {
    setMilesReminders((prev) => prev.filter((i) => i.id !== id));
  };

  return (
    <div className="app-shell">
      {/* Top Sticky App Bar */}
      <header className="top-bar">
        <div className="top-bar-inner">
          <div className="brand-group">
            <img src="./icons/icon.svg" alt="" className="brand-icon" width={34} height={34} />
            <div>
              <h1 className="brand-title">FlyHK 旅伴</h1>
              <p className="brand-subtitle">香港出發機票與里數助手</p>
            </div>
          </div>

          <div className="top-bar-actions">
            {hitCount > 0 && (
              <button
                type="button"
                className="top-alert-pill"
                onClick={() => {
                  setActiveTab('flights');
                  setFlightsSubTab('watchlist');
                }}
                title="查看已達目標價航線"
              >
                <Flame size={14} /> {hitCount} 條達標
              </button>
            )}
            <button
              type="button"
              id="btn-open-settings"
              className="icon-action-btn"
              onClick={() => setSettingsOpen(true)}
              aria-label="開啟通知與 API 設定"
              title="通知與 API 設定"
            >
              <Settings size={19} />
            </button>
          </div>
        </div>

        {/* Sub-navigation for Flights Tab */}
        {activeTab === 'flights' && (
          <div className="subtab-bar">
            <div className="subtab-segmented" role="tablist" aria-label="機票功能分頁">
              <button
                type="button"
                role="tab"
                id="subtab-flight-search"
                aria-selected={flightsSubTab === 'search'}
                className={`subtab-btn ${flightsSubTab === 'search' ? 'active' : ''}`}
                onClick={() => setFlightsSubTab('search')}
              >
                <Search size={15} /> 機票搜尋與篩選
              </button>
              <button
                type="button"
                role="tab"
                id="subtab-watchlist"
                aria-selected={flightsSubTab === 'watchlist'}
                className={`subtab-btn ${flightsSubTab === 'watchlist' ? 'active' : ''}`}
                onClick={() => setFlightsSubTab('watchlist')}
              >
                <Bell size={15} /> 減價追蹤清單
                <span className={`subtab-badge ${hitCount > 0 ? 'badge-fire' : ''}`}>
                  {watchlist.length}
                </span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Floating Toast */}
      {bannerToast && (
        <div className="floating-toast" role="status">
          {bannerToast}
        </div>
      )}

      {/* Main Content Container */}
      <main className="main-content">
        {activeTab === 'flights' && flightsSubTab === 'search' && (
          <FlightSearchView
            watchlist={watchlist}
            trustedAgencies={settings.trustedAgencies}
            onTrackOffer={handleOpenTrackFromOffer}
            onJumpToWatchlist={() => setFlightsSubTab('watchlist')}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {activeTab === 'flights' && flightsSubTab === 'watchlist' && (
          <WatchlistView
            watchlist={watchlist}
            refreshingId={refreshingId}
            refreshingAll={refreshingAll}
            onRefreshRoute={handleRefreshSingleRoute}
            onRefreshAll={handleRefreshAllRoutes}
            onUpdateTargetPrice={handleUpdateTargetPrice}
            onDeleteRoute={handleDeleteRoute}
            onOpenAddCustom={handleOpenAddCustomTrack}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {activeTab === 'asiamiles' && (
          <AsiaMilesView
            savedReminders={milesReminders}
            onSaveReminder={handleSaveMilesReminder}
            onDeleteReminder={handleDeleteMilesReminder}
          />
        )}

        {(activeTab === 'itinerary' || activeTab === 'stays') && (
          <ComingSoonView
            section={activeTab}
            onReturnFlights={() => setActiveTab('flights')}
          />
        )}
      </main>

      {/* Bottom Tab Navigation Bar (iPhone Safari Safe-Area Ready) */}
      <nav className="bottom-nav" aria-label="主導覽列">
        <div className="bottom-nav-inner">
          <button
            type="button"
            id="nav-flights"
            className={`nav-item ${activeTab === 'flights' ? 'active' : ''}`}
            onClick={() => setActiveTab('flights')}
          >
            <span className="nav-icon-wrap">
              <Plane size={20} />
              {hitCount > 0 && <span className="nav-dot" aria-hidden="true" />}
            </span>
            <span className="nav-label">機票追蹤</span>
          </button>

          <button
            type="button"
            id="nav-asiamiles"
            className={`nav-item ${activeTab === 'asiamiles' ? 'active' : ''}`}
            onClick={() => setActiveTab('asiamiles')}
          >
            <span className="nav-icon-wrap">
              <Award size={20} />
            </span>
            <span className="nav-label">Asia Miles</span>
          </button>

          <button
            type="button"
            id="nav-itinerary"
            className={`nav-item nav-item-soon ${activeTab === 'itinerary' ? 'active' : ''}`}
            onClick={() => setActiveTab('itinerary')}
          >
            <span className="nav-icon-wrap">
              <CalendarRange size={20} />
              <span className="soon-mini-tag">快將</span>
            </span>
            <span className="nav-label">行程</span>
          </button>

          <button
            type="button"
            id="nav-stays"
            className={`nav-item nav-item-soon ${activeTab === 'stays' ? 'active' : ''}`}
            onClick={() => setActiveTab('stays')}
          >
            <span className="nav-icon-wrap">
              <BedDouble size={20} />
              <span className="soon-mini-tag">快將</span>
            </span>
            <span className="nav-label">住宿</span>
          </button>
        </div>
      </nav>

      {/* Modals */}
      <TrackRouteModal
        open={trackModalOpen}
        draft={trackDraft}
        onClose={() => setTrackModalOpen(false)}
        onConfirm={handleAddTrackedRoute}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        watchlist={watchlist}
        onClose={() => setSettingsOpen(false)}
        onSaveSettings={handleSaveSettings}
        onResetDemoWatchlist={handleResetDemo}
      />
    </div>
  );
};
export default App;
