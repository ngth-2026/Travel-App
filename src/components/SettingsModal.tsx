import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Database,
  Download,
  Github,
  Mail,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import { DEFAULT_TRUSTED_AGENCIES } from '../config/trustedAgencies';
import { sendTelegramTest } from '../services/notificationService';
import { storageService } from '../services/storageService';
import { NotificationSettings, TrackedRoute } from '../services/types';

interface SettingsModalProps {
  open: boolean;
  settings: NotificationSettings;
  watchlist: TrackedRoute[];
  onClose: () => void;
  onSaveSettings: (next: NotificationSettings) => void;
  onResetDemoWatchlist: () => void;
}

const CRON_PRESETS = [
  { cron: '0 */6 * * *', label: '每 6 小時檢查一次' },
  { cron: '0 0,12 * * *', label: '每日香港時間 08:00 及 20:00' },
  { cron: '0 0 * * *', label: '每日香港時間 08:00 檢查一次' }
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  watchlist,
  onClose,
  onSaveSettings,
  onResetDemoWatchlist
}) => {
  const [draft, setDraft] = useState<NotificationSettings>(settings);
  const [testStatus, setTestStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [copiedSecrets, setCopiedSecrets] = useState(false);
  const [newAgencyName, setNewAgencyName] = useState('');
  const [newAgencyDomain, setNewAgencyDomain] = useState('');

  useEffect(() => {
    if (open) {
      setDraft(settings);
      setTestStatus(null);
    }
  }, [open, settings]);

  if (!open) return null;

  const handleToggleAgency = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      trustedAgencies: prev.trustedAgencies.map((a) =>
        a.id === id ? { ...a, enabled: !a.enabled } : a
      )
    }));
  };

  const handleAddCustomAgency = () => {
    const cleanName = newAgencyName.trim();
    const cleanDomain = newAgencyDomain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0];

    if (!cleanName) return;
    const id = `custom-${Date.now()}`;
    setDraft((prev) => ({
      ...prev,
      trustedAgencies: [
        ...prev.trustedAgencies,
        {
          id,
          name: cleanName,
          displayNameZh: cleanName,
          domains: cleanDomain ? [cleanDomain] : [],
          aliases: [cleanName.toLowerCase(), ...(cleanDomain ? [cleanDomain] : [])],
          enabled: true,
          isBuiltIn: false
        }
      ]
    }));
    setNewAgencyName('');
    setNewAgencyDomain('');
  };

  const handleRemoveCustomAgency = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      trustedAgencies: prev.trustedAgencies.filter((a) => a.id !== id)
    }));
  };

  const handleResetDefaultAgencies = () => {
    setDraft((prev) => ({
      ...prev,
      trustedAgencies: DEFAULT_TRUSTED_AGENCIES.map((a) => ({ ...a }))
    }));
  };

  const handleSave = () => {
    onSaveSettings(draft);
    onClose();
  };

  const handleExportWatchlist = () => {
    const json = storageService.exportWatchlistJson(watchlist);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'watchlist.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopySecretsGuide = async () => {
    const text = [
      '# GitHub Repository Secrets 清單 (.github/workflows/flight-alert.yml)',
      `SERPAPI_KEY=${draft.serpApiKey || '<填入你的 SerpApi API Key>'}`,
      `GMAIL_USER=${draft.email.recipient || '<填入發信 Gmail 地址>'}`,
      'GMAIL_APP_PASSWORD=<填入 Gmail 16位應用程式密碼>',
      `ALERT_EMAIL=${draft.email.recipient || '<填入收件 Email>'}`,
      `TELEGRAM_BOT_TOKEN=${draft.telegram.botToken || '<選填：Telegram Bot Token>'}`,
      `TELEGRAM_CHAT_ID=${draft.telegram.chatId || '<選填：Telegram Chat ID>'}`
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSecrets(true);
      setTimeout(() => setCopiedSecrets(false), 2500);
    } catch {
      setTestStatus({ ok: false, msg: '瀏覽器不支援自動複製，請手動複製設定值。' });
    }
  };

  const handleTestTelegram = async () => {
    setTestStatus(null);
    const res = await sendTelegramTest(
      draft,
      '✈️ *FlyHK 旅伴測試通知*\nTelegram Bot 連線成功！當追蹤航線跌破目標價時，你將會收到即時推送。'
    );
    setTestStatus({ ok: res.ok, msg: res.message });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-sheet modal-sheet-lg"
        role="dialog"
        aria-modal="true"
        aria-label="通知與自動化設定"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h3>系統、白名單與通知設定</h3>
            <p className="modal-subtitle">
              管理可信購票平台白名單、SerpApi、Telegram Bot、Email 及 GitHub Actions 排程
            </p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="關閉">
            ✕
          </button>
        </div>

        <div className="modal-body settings-sections">
          {/* Section 0: Trusted Agencies Whitelist */}
          <section className="settings-group">
            <div className="settings-group-head">
              <div className="settings-group-title">
                <ShieldCheck size={16} /> 可信購票平台白名單
              </div>
              <button
                type="button"
                className="text-link-btn"
                onClick={handleResetDefaultAgencies}
              >
                重設預設
              </button>
            </div>

            <p className="whitelist-note">
              <strong>🛡️ 航空公司官網直購</strong>會自動識別並永遠優先顯示；以下可勾選或新增香港常用可信旅行社（未勾選或非白名單網站會自動過濾隱藏）：
            </p>

            <div className="whitelist-check-grid">
              {draft.trustedAgencies.map((agency) => (
                <div key={agency.id} className="whitelist-item-row">
                  <label className="whitelist-item-label">
                    <input
                      type="checkbox"
                      checked={agency.enabled}
                      onChange={() => handleToggleAgency(agency.id)}
                    />
                    <div>
                      <span className="whitelist-item-name">{agency.displayNameZh}</span>
                      {agency.domains[0] && (
                        <small className="whitelist-item-domain">{agency.domains[0]}</small>
                      )}
                    </div>
                  </label>
                  {!agency.isBuiltIn && (
                    <button
                      type="button"
                      className="btn-ghost danger"
                      onClick={() => handleRemoveCustomAgency(agency.id)}
                      aria-label={`移除 ${agency.displayNameZh}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="add-agency-form">
              <input
                id="input-custom-agency-name"
                type="text"
                value={newAgencyName}
                onChange={(e) => setNewAgencyName(e.target.value)}
                placeholder="新增旅行社名稱（例如：EGL 東瀛遊）"
              />
              <input
                id="input-custom-agency-domain"
                type="text"
                value={newAgencyDomain}
                onChange={(e) => setNewAgencyDomain(e.target.value)}
                placeholder="網域（選填，如 egltours.com）"
              />
              <button
                type="button"
                id="btn-add-custom-agency"
                className="btn btn-secondary btn-sm"
                onClick={handleAddCustomAgency}
                disabled={!newAgencyName.trim()}
              >
                <Plus size={14} /> 新增
              </button>
            </div>
          </section>

          {/* Section 1: Data Source */}
          <section className="settings-group">
            <div className="settings-group-title">
              <Database size={16} /> 機票資料來源（SerpApi 預留介面）
            </div>
            <div className="pill-switch full-width">
              <button
                type="button"
                className={`pill-switch-btn ${draft.dataSource === 'mock' ? 'active' : ''}`}
                onClick={() => setDraft({ ...draft, dataSource: 'mock' })}
              >
                香港模擬數據 (Phase 1)
              </button>
              <button
                type="button"
                className={`pill-switch-btn ${draft.dataSource === 'serpapi' ? 'active' : ''}`}
                onClick={() => setDraft({ ...draft, dataSource: 'serpapi' })}
              >
                SerpApi (Google Flights)
              </button>
            </div>

            <div className="settings-fields">
              <label className="field-box">
                <span className="field-label">SerpApi API Key</span>
                <input
                  type="password"
                  value={draft.serpApiKey}
                  onChange={(e) => setDraft({ ...draft, serpApiKey: e.target.value })}
                  placeholder="填入你的 SERPAPI_KEY（可留空使用模擬數據）"
                />
              </label>

              <label className="field-box">
                <span className="field-label">前端 CORS Proxy URL（選填，直接用 GitHub Actions 可留空）</span>
                <input
                  type="url"
                  value={draft.serpApiProxyUrl}
                  onChange={(e) => setDraft({ ...draft, serpApiProxyUrl: e.target.value })}
                  placeholder="https://your-worker.example.com/serpapi"
                />
              </label>
            </div>
          </section>

          {/* Section 2: Telegram Bot */}
          <section className="settings-group">
            <div className="settings-group-head">
              <div className="settings-group-title">
                <Send size={16} /> Telegram Bot 即時推送
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={draft.telegram.enabled}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      telegram: { ...draft.telegram, enabled: e.target.checked }
                    })
                  }
                />
                <span>啟用</span>
              </label>
            </div>

            <div className="settings-fields two-col">
              <label className="field-box">
                <span className="field-label">Bot Token (@BotFather)</span>
                <input
                  type="password"
                  value={draft.telegram.botToken}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      telegram: { ...draft.telegram, botToken: e.target.value }
                    })
                  }
                  placeholder="123456:ABC-DEF..."
                />
              </label>

              <label className="field-box">
                <span className="field-label">Chat ID</span>
                <input
                  type="text"
                  value={draft.telegram.chatId}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      telegram: { ...draft.telegram, chatId: e.target.value }
                    })
                  }
                  placeholder="例如：987654321"
                />
              </label>
            </div>

            <div className="settings-inline-actions">
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleTestTelegram}>
                發送測試訊息
              </button>
              {testStatus && (
                <span className={`inline-status ${testStatus.ok ? 'ok' : 'err'}`}>
                  {testStatus.msg}
                </span>
              )}
            </div>
          </section>

          {/* Section 3: Email */}
          <section className="settings-group">
            <div className="settings-group-head">
              <div className="settings-group-title">
                <Mail size={16} /> Email 電郵通知
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={draft.email.enabled}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      email: { ...draft.email, enabled: e.target.checked }
                    })
                  }
                />
                <span>啟用</span>
              </label>
            </div>

            <div className="settings-fields two-col">
              <label className="field-box">
                <span className="field-label">收件 Email</span>
                <input
                  type="email"
                  value={draft.email.recipient}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      email: { ...draft.email, recipient: e.target.value }
                    })
                  }
                  placeholder="you@example.com"
                />
              </label>

              <label className="field-box">
                <span className="field-label">Resend API Key / Webhook</span>
                <input
                  type="password"
                  value={draft.email.apiKey}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      email: { ...draft.email, apiKey: e.target.value }
                    })
                  }
                  placeholder="re_xxxxxxxxx"
                />
              </label>
            </div>
          </section>

          {/* Section 4: GitHub Actions */}
          <section className="settings-group">
            <div className="settings-group-head">
              <div className="settings-group-title">
                <Github size={16} /> GitHub Actions 定時自動檢查
              </div>
              <span className="workflow-badge">.github/workflows/flight-alert.yml</span>
            </div>

            <div className="settings-fields">
              <label className="field-box">
                <span className="field-label">定時檢查頻率 (Cron)</span>
                <select
                  value={draft.githubActions.scheduleCron}
                  onChange={(e) => {
                    const found = CRON_PRESETS.find((c) => c.cron === e.target.value);
                    setDraft({
                      ...draft,
                      githubActions: {
                        ...draft.githubActions,
                        scheduleCron: e.target.value,
                        scheduleLabel: found?.label || e.target.value
                      }
                    });
                  }}
                >
                  {CRON_PRESETS.map((preset) => (
                    <option key={preset.cron} value={preset.cron}>
                      {preset.label} ({preset.cron})
                    </option>
                  ))}
                </select>
              </label>

              <div className="export-actions-row">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleExportWatchlist}
                >
                  <Download size={14} /> 匯出 watchlist.json
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleCopySecretsGuide}
                >
                  {copiedSecrets ? <Check size={14} /> : <Copy size={14} />}
                  {copiedSecrets ? '已複製 Secrets 清單' : '複製 GitHub Secrets 範本'}
                </button>
              </div>
            </div>
          </section>

          {/* Reset Demo Data */}
          <div className="settings-reset-row">
            <span>所有追蹤清單與設定均儲存於瀏覽器 LocalStorage。</span>
            <button
              type="button"
              className="text-link-btn"
              onClick={() => {
                onResetDemoWatchlist();
                onClose();
              }}
            >
              <RotateCcw size={13} /> 重置示範追蹤清單
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            取消
          </button>
          <button type="button" id="btn-save-settings" className="btn btn-primary" onClick={handleSave}>
            儲存設定
          </button>
        </div>
      </div>
    </div>
  );
};
