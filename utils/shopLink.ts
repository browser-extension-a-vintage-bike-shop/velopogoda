import { browser } from 'wxt/browser';
import { hasSaleIn, type CategoryId } from '../shared/mock/shop';
import type { Alert } from './alerts';
import type { ThemeId } from './theme';

/** Погода → підбірка товарів. Пріоритет як у тем: сніг/ожеледиця > дощ > вітер > туман > сонце. */
export function pickShopCategory(theme: ThemeId, alerts: Alert[]): CategoryId | null {
  const cold = theme === 'snow' || alerts.some((a) => /Мороз|Ожеледиця/.test(a.title));
  if (cold) return 'cold';
  if (theme === 'rain') return 'rain';
  if (theme === 'wind') return 'wind';
  if (theme === 'fog') return 'light';
  if (theme === 'sunny') return 'sun';
  return null; // хмарно / немає даних → загальний розпродаж
}

const LABEL: Record<string, string> = {
  rain: 'Товари для дощу',
  wind: 'Захист від вітру',
  cold: 'Теплі речі',
  light: 'Світло й видимість',
  sun: 'Товари для сонця',
};

export type ShopLink = { label: string; url: string };

/**
 * Куди веде кнопка:
 * 1) у категорії під погоду є знижки → «Товари для дощу зі знижкою»;
 * 2) у категорії знижок немає, але є інші → «Усі товари зі знижкою»;
 * 3) знижок немає зовсім → категорія під погоду без знижок або «Усі товари магазину».
 */
export function buildShopLink(theme: ThemeId, alerts: Alert[]): ShopLink {
  const cat = pickShopCategory(theme, alerts);
  let label: string;
  const q = new URLSearchParams();

  if (cat && hasSaleIn(cat)) {
    label = `${LABEL[cat]} зі знижкою`;
    q.set('category', cat); q.set('sale', '1');
  } else if (hasSaleIn()) {
    label = 'Усі товари зі знижкою';
    q.set('sale', '1');
  } else if (cat) {
    label = LABEL[cat]!;
    q.set('category', cat);
  } else {
    label = 'Усі товари магазину';
  }
  q.set('utm_source', 'velopogoda');
  q.set('utm_medium', 'extension');
  q.set('utm_campaign', cat ?? 'all');

  // Демо-магазин вбудований у розширення. Для справжнього магазину тут буде його адреса.
  return { label, url: `${browser.runtime.getURL('/shop.html')}?${q}` };
}

export async function openShop(url: string) {
  await browser.tabs.create({ url });
  window.close(); // закриваємо попап
}
