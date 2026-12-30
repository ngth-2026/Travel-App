import React from 'react';
import { BellRing, ExternalLink, Mail, Sparkles } from 'lucide-react';
import {
  AWARD_TRAVEL_FINDER_URL,
  buildSeatsAeroSearchUrl,
  SEATS_AERO_ALERTS_URL
} from '../services/asiaMilesService';

export interface FreeAlertContext {
  originCode: string;
  destCode: string;
  cityZh: string;
  departDate: string;
}

interface FreeAwardAlertModalProps {
  context: FreeAlertContext | null;
  onClose: () => void;
}

export const FreeAwardAlertModal: React.FC<FreeAwardAlertModalProps> = ({
  context,
  onClose
}) => {
  if (!context) return null;

  const seatsSearchUrl = buildSeatsAeroSearchUrl({
    origin: context.originCode,
    destination: context.destCode,
    departDate: context.departDate
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="設定免費放位提醒"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3>設定免費放位電郵提醒（統一發送至 Gmail）</h3>
            <p className="modal-subtitle">
              航線：{context.originCode} ✈ {context.destCode}（{context.cityZh}）· 出發日期{' '}
              {context.departDate}
            </p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="關閉">
            ✕
          </button>
        </div>

        <div className="modal-body alert-guide-body">
          <div className="alert-guide-card">
            <div className="alert-guide-head">
              <strong>1. Seats.aero 免費放位通知（最推薦）</strong>
              <span className="guide-pill">支援國泰 Asia Miles</span>
            </div>
            <p>
              使用你的 Gmail 免費註冊登入後，點選「Create Alert」輸入{' '}
              <code>
                {context.originCode} → {context.destCode}
              </code>{' '}
              及出發日期，一有國泰獎勵機位釋出即會自動發電郵到你的 Gmail。
            </p>
            <div className="alert-guide-links">
              <a
                href={SEATS_AERO_ALERTS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                前往 Seats.aero 建立電郵提醒 <ExternalLink size={13} />
              </a>
              <a
                href={seatsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                先查該日即時機位 <ExternalLink size={13} />
              </a>
            </div>
          </div>

          <div className="alert-guide-card">
            <div className="alert-guide-head">
              <strong>2. Award Travel Finder / AwardTool</strong>
              <span className="guide-pill">多日曆格即時掃描</span>
            </div>
            <p>
              適合一次過搜尋整段假期的獎勵機位並設定 Gmail 放位提醒，方便靈活調整出發日期。
            </p>
            <div className="alert-guide-links">
              <a
                href={AWARD_TRAVEL_FINDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                前往 AwardTool 設定提醒 <ExternalLink size={13} />
              </a>
            </div>
          </div>

          <div className="alert-guide-tip">
            <Mail size={16} />
            <div>
              <strong>
                <Sparkles size={13} /> 本程式亦已內置 360 日自動 Gmail 提醒
              </strong>
              <p>
                將想搶的遠期航線加入 <code>data/watchlist.json</code> 的{' '}
                <code>asia_miles_reminders</code>，GitHub Actions 會於放飛前 7 日、前 1 日及當日香港時間{' '}
                <strong>07:35</strong> 自動發送提醒電郵到你的 Gmail！
              </p>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            <BellRing size={14} /> 明白了
          </button>
        </div>
      </div>
    </div>
  );
};
