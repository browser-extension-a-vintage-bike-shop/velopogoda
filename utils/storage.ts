import { browser } from 'wxt/browser';
import type { Place, Weather } from './weather';

const KEYS = { place: 'place', weather: 'weather', recent: 'recent' } as const;

export type RecentPlace = { place: Place; usedAt: number };

export async function loadPlace(): Promise<Place | null> {
  const r = await browser.storage.local.get(KEYS.place);
  return (r[KEYS.place] as Place | undefined) ?? null;
}
export async function savePlace(p: Place) {
  await browser.storage.local.set({ [KEYS.place]: p });
}
export async function loadCachedWeather(): Promise<Weather | null> {
  const r = await browser.storage.local.get(KEYS.weather);
  return (r[KEYS.weather] as Weather | undefined) ?? null;
}
export async function saveWeather(w: Weather) {
  await browser.storage.local.set({ [KEYS.weather]: w });
}

export async function loadRecent(): Promise<RecentPlace[]> {
  const r = await browser.storage.local.get(KEYS.recent);
  const list = r[KEYS.recent];
  return Array.isArray(list) ? (list as RecentPlace[]) : [];
}
export async function pushRecent(place: Place, limit: number) {
  const list = (await loadRecent()).filter(
    (x) => !(x.place.latitude === place.latitude && x.place.longitude === place.longitude),
  );
  list.unshift({ place, usedAt: Date.now() });
  await browser.storage.local.set({ [KEYS.recent]: list.slice(0, limit) });
}
