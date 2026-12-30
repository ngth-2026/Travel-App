import { NotificationSettings, TrackedRoute } from './types';

export interface AlertPreviewPayload {
  telegramText: string;
  emailSubject: string;
  emailBody: string;
}

export function formatTargetPriceAlert(route: TrackedRoute): AlertPreviewPayload {
  const dateLabel =
    route.dateMode === 'flexible'
      ? `${route.flexibleMonth} 彈性月份`
      : route.returnDate
        ? `${route.departDate} 至 ${route.returnDate}`
        : route.departDate || '指定日期';

  const diff = route.targetPriceHkd - route.currentLowestPriceHkd;
  const hit = diff >= 0;

  const telegramText = [
    hit ? '🔥 *FlyHK 減價達標通知！*' : '✈️ *FlyHK 機票價格追蹤報告*',
    '',
    `航線：*${route.origin} ✈ ${route.destination} (${route.destinationCityZh})*`,
    `日期：${dateLabel}（${route.tripType === 'roundtrip' ? '來回' : '單程'}）`,
    `目前最低價：*HK$${route.currentLowestPriceHkd.toLocaleString()}*`,
    `目標價：HK$${route.targetPriceHkd.toLocaleString()}`,
    hit
      ? `🎉 低於目標價 HK$${diff.toLocaleString()}！`
      : `距目標價仲差 HK$${Math.abs(diff).toLocaleString()}`,
    `航班：${route.lowestOfferSummary}`
  ].join('\n');

  const emailSubject = hit
    ? `🔥 已達目標價！${route.origin}→${route.destination} ${route.destinationCityZh} 低至 HK$${route.currentLowestPriceHkd.toLocaleString()}`
    : `✈️ FlyHK 價格更新：${route.origin}→${route.destination} HK$${route.currentLowestPriceHkd.toLocaleString()}`;

  const emailBody = telegramText.replace(/\*/g, '');

  return { telegramText, emailSubject, emailBody };
}

/**
 * Frontend helper to test Telegram Bot directly if user enters Bot Token + Chat ID.
 * In production, automated pushes are executed by scripts/price-check.mjs via GitHub Actions.
 */
export async function sendTelegramTest(
  settings: NotificationSettings,
  sampleText: string
): Promise<{ ok: boolean; message: string }> {
  const token = settings.telegram.botToken.trim();
  const chatId = settings.telegram.chatId.trim();

  if (!token || !chatId) {
    return {
      ok: false,
      message: '請先填寫 Telegram Bot Token 及 Chat ID。'
    };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: sampleText,
        parse_mode: 'Markdown'
      })
    });

    if (!res.ok) {
      return {
        ok: false,
        message: `Telegram API 回應錯誤 (${res.status})，請檢查 Bot Token 與 Chat ID。`
      };
    }

    return {
      ok: true,
      message: '已成功發送測試通知到你的 Telegram！'
    };
  } catch {
    return {
      ok: false,
      message: '無法從瀏覽器直接連線 Telegram API（或網路受限），建議將金鑰加入 GitHub Secrets 透過後端發送。'
    };
  }
}
