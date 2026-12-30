import React from 'react';
import { BedDouble, CalendarRange, CheckCircle2 } from 'lucide-react';

interface ComingSoonViewProps {
  section: 'itinerary' | 'stays';
  onReturnFlights: () => void;
}

export const ComingSoonView: React.FC<ComingSoonViewProps> = ({
  section,
  onReturnFlights
}) => {
  const isItinerary = section === 'itinerary';

  return (
    <section className="card coming-soon-card">
      <div className="coming-soon-icon">
        {isItinerary ? <CalendarRange size={30} /> : <BedDouble size={30} />}
      </div>
      <span className="coming-soon-pill">即將推出</span>
      <h2 className="section-heading">
        {isItinerary ? '行程規劃（Phase 2 預留模組）' : '住宿格價與管理（Phase 3 預留模組）'}
      </h2>
      <p className="coming-soon-desc">
        {isItinerary
          ? '此分頁已預留作個人行程時間軸、每日景點路線、航班憑證整理及離線瀏覽功能，稍後可直接無縫擴充。'
          : '此分頁已預留作酒店目標價追蹤、免費取消期限提醒、以及地點與交通時間比較功能。'}
      </p>

      <ul className="coming-soon-list">
        {isItinerary ? (
          <>
            <li>
              <CheckCircle2 size={15} /> 自動整合已追蹤航班與出發倒數
            </li>
            <li>
              <CheckCircle2 size={15} /> 每日行程卡片與景點交通時間估算
            </li>
            <li>
              <CheckCircle2 size={15} /> 支援匯出 PDF 及手機離線檢視
            </li>
          </>
        ) : (
          <>
            <li>
              <CheckCircle2 size={15} /> 酒店價格追蹤與免費取消日期提示
            </li>
            <li>
              <CheckCircle2 size={15} /> 機場快線 / 鐵路站步行距離對比
            </li>
            <li>
              <CheckCircle2 size={15} /> 會員積分與現金房價性價比分析
            </li>
          </>
        )}
      </ul>

      <button type="button" className="btn btn-primary" onClick={onReturnFlights}>
        返回機票追蹤
      </button>
    </section>
  );
};
