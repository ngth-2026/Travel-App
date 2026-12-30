import React, { useEffect, useState } from 'react';
import {
  Calendar,
  ExternalLink,
  Luggage,
  Settings,
  ShieldCheck
} from 'lucide-react';
import { TrustedAgencyItem } from '../config/trustedAgencies';
import { flightService } from '../services/flightService';
import { BookingComparisonResult, FlightOffer } from '../services/types';

interface BookingComparisonModalProps {
  offer: FlightOffer | null;
  trustedAgencies: TrustedAgencyItem[];
  onClose: () => void;
  onOpenWhitelistSettings: () => void;
}

export const BookingComparisonModal: React.FC<BookingComparisonModalProps> = ({
  offer,
  trustedAgencies,
  onClose,
  onOpenWhitelistSettings
}) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BookingComparisonResult | null>(null);

  useEffect(() => {
    if (!offer) {
      setResult(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    flightService.getBookingOptions(offer, trustedAgencies).then((res) => {
      if (!cancelled) {
        setResult(res);
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [offer, trustedAgencies]);

  if (!offer) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-sheet modal-sheet-lg"
        role="dialog"
        aria-modal="true"
        aria-label="比較可信購票平台"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3>比較購票平台（僅限可信網站）</h3>
            <p className="modal-subtitle">
              {offer.airlineNameZh} {offer.flightNumber} · {offer.origin} → {offer.destination}（
              {offer.destinationCityZh}）
            </p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="關閉">
            ✕
          </button>
        </div>

        <div className="modal-body compare-modal-body">
          {/* Compact Flight Summary */}
          <div className="compare-flight-banner">
            <div className="compare-route-times">
              <strong>
                {offer.departTime} {offer.origin}
              </strong>
              <span className="compare-arrow">→</span>
              <strong>
                {offer.arriveTime}
                {offer.nextDayArrival ? '+1' : ''} {offer.destination}
              </strong>
              <span className="compare-stops-chip">
                {offer.stops === 0 ? '直航' : `轉機 ${offer.stops} 次`}
              </span>
            </div>
            <div className="compare-route-dates">
              <Calendar size={13} />
              <span>
                {offer.returnDate ? `${offer.departDate} ~ ${offer.returnDate}` : offer.departDate}
                {' · '}
                {offer.tripType === 'roundtrip' ? '來回' : '單程'}
              </span>
            </div>
          </div>

          {result?.notice && (
            <div className="notice-banner" role="status">
              {result.notice}
            </div>
          )}

          {/* Platform Quotes List */}
          {loading ? (
            <div className="compare-loading">正在讀取並驗證可信平台報價...</div>
          ) : !result || result.offers.length === 0 ? (
            <div className="empty-state">
              <p>目前沒有符合你白名單設定的購票平台。</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  onClose();
                  onOpenWhitelistSettings();
                }}
              >
                前往開啟可信代理白名單
              </button>
            </div>
          ) : (
            <div className="booking-options-list">
              {result.offers.map((opt) => (
                <div
                  key={opt.id}
                  className={`booking-option-row ${opt.isCheapest ? 'is-cheapest' : ''} ${
                    opt.trustType === 'official' ? 'is-official' : ''
                  }`}
                >
                  <div className="booking-option-info">
                    <div className="booking-provider-head">
                      <span className="booking-provider-name">{opt.displayProviderName}</span>
                      <span
                        className={`trust-badge ${
                          opt.trustType === 'official'
                            ? 'trust-badge-official'
                            : 'trust-badge-ota'
                        }`}
                      >
                        {opt.trustBadgeLabel}
                      </span>
                      {opt.isCheapest && <span className="cheapest-pill">最抵</span>}
                    </div>

                    <div className="booking-option-meta">
                      {opt.baggageNote && (
                        <span className="booking-meta-tag">
                          <Luggage size={13} /> {opt.baggageNote}
                        </span>
                      )}
                      {opt.fareClassNote && (
                        <span className="booking-fare-note">{opt.fareClassNote}</span>
                      )}
                    </div>
                  </div>

                  <div className="booking-option-cta">
                    <div className="booking-price-wrap">
                      <span className="booking-price">
                        <small>HK$</small>
                        {opt.priceHkd.toLocaleString()}
                      </span>
                    </div>
                    <a
                      href={opt.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`btn btn-sm ${
                        opt.isCheapest ? 'btn-primary' : 'btn-secondary'
                      } booking-jump-btn`}
                    >
                      前往預訂 <ExternalLink size={13} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Whitelist Security Verification Notice */}
          {result && (
            <div className="whitelist-shield-bar">
              <div className="shield-text">
                <ShieldCheck size={16} />
                <span>
                  嚴格白名單保護：
                  {result.filteredOutCount > 0
                    ? `已自動過濾 ${result.filteredOutCount} 個未驗證第三方網站，`
                    : ''}
                  僅顯示航空公司官網及你信任的香港代理平台。
                </span>
              </div>
              <button
                type="button"
                className="text-link-btn"
                onClick={() => {
                  onClose();
                  onOpenWhitelistSettings();
                }}
              >
                <Settings size={13} /> 管理白名單
              </button>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            關閉
          </button>
        </div>
      </div>
    </div>
  );
};
