import React, { useState } from 'react';
import {
  Bell,
  Check,
  Edit3,
  Flame,
  Plus,
  RefreshCw,
  Send,
  Settings,
  Trash2,
  TrendingDown
} from 'lucide-react';
import { formatTargetPriceAlert } from '../services/notificationService';
import { TrackedRoute } from '../services/types';
import { SparklineChart } from './SparklineChart';

interface WatchlistViewProps {
  watchlist: TrackedRoute[];
  refreshingId: string | null;
  refreshingAll: boolean;
  onRefreshRoute: (id: string) => void;
  onRefreshAll: () => void;
  onUpdateTargetPrice: (id: string, newTargetHkd: number) => void;
  onDeleteRoute: (id: string) => void;
  onOpenAddCustom: () => void;
  onOpenSettings: () => void;
}

export const WatchlistView: React.FC<WatchlistViewProps> = ({
  watchlist,
  refreshingId,
  refreshingAll,
  onRefreshRoute,
  onRefreshAll,
  onUpdateTargetPrice,
  onDeleteRoute,
  onOpenAddCustom,
  onOpenSettings
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [previewRoute, setPreviewRoute] = useState<TrackedRoute | null>(null);

  const hitCount = watchlist.filter((r) => r.currentLowestPriceHkd <= r.targetPriceHkd).length;

  const startEdit = (route: TrackedRoute) => {
    setEditingId(route.id);
    setEditValue(String(route.targetPriceHkd));
  };

  const commitEdit = (id: string) => {
    const parsed = Number(editValue);
    if (Number.isFinite(parsed) && parsed >= 300) {
      onUpdateTargetPrice(id, Math.round(parsed));
    }
    setEditingId(null);
  };

  return (
    <div className="view-stack">
      {/* Watchlist Summary Strip */}
      <section className="card watchlist-summary-card">
        <div className="summary-metrics">
          <div className="summary-stat">
            <span className="stat-label">追蹤中航線</span>
            <strong className="stat-value">{watchlist.length}</strong>
          </div>
          <div className="summary-divider" />
          <div className="summary-stat">
            <span className="stat-label">已達目標價</span>
            <strong className={`stat-value ${hitCount > 0 ? 'stat-hit' : ''}`}>
              {hitCount}
            </strong>
          </div>
        </div>

        <div className="summary-actions">
          <button
            type="button"
            id="btn-refresh-all-prices"
            className="btn btn-secondary"
            onClick={onRefreshAll}
            disabled={refreshingAll || watchlist.length === 0}
          >
            <RefreshCw size={15} className={refreshingAll ? 'spin' : ''} />
            {refreshingAll ? '檢查中...' : '全部重檢'}
          </button>
          <button
            type="button"
            id="btn-add-custom-track"
            className="btn btn-primary"
            onClick={onOpenAddCustom}
          >
            <Plus size={15} /> 新增追蹤
          </button>
        </div>
      </section>

      {/* Auto-push reminder banner */}
      <div className="automation-callout">
        <div className="callout-text">
          <Bell size={16} />
          <span>支援每日定時自動格價，達標即推 Telegram / Email 通知。</span>
        </div>
        <button type="button" className="text-link-btn" onClick={onOpenSettings}>
          <Settings size={14} /> 推送設定
        </button>
      </div>

      {watchlist.length === 0 ? (
        <div className="card empty-state">
          <TrendingDown size={32} className="empty-icon" />
          <p>暫時未有追蹤航線。</p>
          <p className="empty-sub">在機票搜尋結果按「加入減價追蹤」，或直接新增目標航線。</p>
          <button type="button" className="btn btn-primary" onClick={onOpenAddCustom}>
            <Plus size={15} /> 新增第一條追蹤航線
          </button>
        </div>
      ) : (
        <div className="watchlist-grid">
          {watchlist.map((route) => {
            const diff = route.currentLowestPriceHkd - route.targetPriceHkd;
            const isHit = diff <= 0;
            const pct = Math.round((Math.abs(diff) / Math.max(1, route.targetPriceHkd)) * 100);
            const dateLabel =
              route.dateMode === 'flexible'
                ? `${(route.flexibleMonth || '').replace('-', '年')}月（彈性）`
                : route.returnDate
                  ? `${route.departDate} ~ ${route.returnDate}`
                  : route.departDate;

            const isEditing = editingId === route.id;
            const isRefreshing = refreshingId === route.id;

            return (
              <article
                key={route.id}
                className={`card watchlist-card ${isHit ? 'watchlist-card-hit' : ''}`}
              >
                <div className="watchlist-card-head">
                  <div>
                    <div className="watchlist-route-title">
                      <span>{route.origin}</span>
                      <span className="route-plane">✈</span>
                      <span>
                        {route.destination} {route.destinationCityZh}
                      </span>
                    </div>
                    <div className="watchlist-meta-line">
                      <span>{dateLabel}</span>
                      <span>·</span>
                      <span>{route.tripType === 'roundtrip' ? '來回' : '單程'}</span>
                      {route.flightType === 'direct' && (
                        <>
                          <span>·</span>
                          <span>僅限直航</span>
                        </>
                      )}
                      {route.airlineCategory !== 'all' && (
                        <>
                          <span>·</span>
                          <span>{route.airlineCategory === 'lcc' ? '廉價航空' : '傳統航空'}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {isHit ? (
                    <span className="target-hit-badge">
                      <Flame size={14} /> 已達目標價
                    </span>
                  ) : (
                    <span className="target-wait-badge">追蹤中</span>
                  )}
                </div>

                {/* Price comparison panel */}
                <div className="price-compare-strip">
                  <div className="price-metric">
                    <span className="metric-label">目前最低價</span>
                    <div className={`metric-price ${isHit ? 'price-hit' : ''}`}>
                      HK${route.currentLowestPriceHkd.toLocaleString()}
                    </div>
                    <span className="metric-sub">{route.lowestOfferSummary}</span>
                  </div>

                  <div className="price-metric">
                    <span className="metric-label">我的目標價</span>
                    {isEditing ? (
                      <div className="inline-edit-row">
                        <input
                          type="number"
                          min={300}
                          step={50}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit(route.id);
                          }}
                          autoFocus
                        />
                        <button
                          type="button"
                          className="icon-confirm-btn"
                          aria-label="儲存目標價"
                          onClick={() => commitEdit(route.id)}
                        >
                          <Check size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="target-edit-trigger"
                        onClick={() => startEdit(route)}
                        title="點擊修改目標價"
                      >
                        <span>HK${route.targetPriceHkd.toLocaleString()}</span>
                        <Edit3 size={13} />
                      </button>
                    )}

                    <span className={`diff-pill ${isHit ? 'diff-good' : 'diff-gap'}`}>
                      {isHit
                        ? `低於目標 HK$${Math.abs(diff).toLocaleString()} (-${pct}%)`
                        : `仲差 HK$${diff.toLocaleString()} (+${pct}%)`}
                    </span>
                  </div>
                </div>

                {/* 7-Day Sparkline */}
                <SparklineChart
                  points={route.priceHistory7d}
                  targetPriceHkd={route.targetPriceHkd}
                  isHit={isHit}
                />

                {/* Card Actions */}
                <div className="watchlist-card-actions">
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => onRefreshRoute(route.id)}
                    disabled={isRefreshing}
                  >
                    <RefreshCw size={14} className={isRefreshing ? 'spin' : ''} />
                    {isRefreshing ? '更新中' : '重檢'}
                  </button>

                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setPreviewRoute(route)}
                  >
                    <Send size={14} /> 推送預覽
                  </button>

                  <button
                    type="button"
                    className="btn-ghost danger"
                    onClick={() => onDeleteRoute(route.id)}
                    aria-label="刪除追蹤航線"
                  >
                    <Trash2 size={14} /> 刪除
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Notification Alert Message Preview Modal */}
      {previewRoute && (
        <div className="modal-backdrop" onClick={() => setPreviewRoute(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>自動通知訊息預覽</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setPreviewRoute(null)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p className="modal-hint">
                當價格低於目標價時，後端排程將以下列格式推送至你的 Telegram Bot 或 Email：
              </p>
              <div className="preview-block">
                <span className="preview-label">Telegram Bot 訊息格式</span>
                <pre className="code-preview">
                  {formatTargetPriceAlert(previewRoute).telegramText}
                </pre>
              </div>
              <div className="preview-block">
                <span className="preview-label">Email 標題</span>
                <div className="email-subject-preview">
                  {formatTargetPriceAlert(previewRoute).emailSubject}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setPreviewRoute(null);
                  onOpenSettings();
                }}
              >
                前往設定 API Key
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setPreviewRoute(null)}
              >
                關閉
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
