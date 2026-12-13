import { AUTO_RETRIES, REQUEST_TIMEOUT_MS, RETRY_PAUSE_MS } from './config';

export type Place = {
  name: string;
  /** Область / регіон (admin1) */
  region: string;
  /** Район (admin2), якщо є */
  district?: string;
  country: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
};

export type Hour = {
  time: string; // місцевий час місця, "2026-12-12T16:00"
  temp: number | null;
  precipProb: number | null;
  precip: number | null;
  code: number | null;
  gusts: number | null;
  visibility: number | null;
};

export type Weather = {
  fetchedAt: number;
  place: Place;
  now: {
    time: string;
    temp: number | null;
    feels: number | null;
    code: number | null;
    wind: number | null;
    gusts: number | null;
    precip: number | null;
  };
  /** Поточна година + 11 наступних */
  hours: Hour[];
  /** Зсув місцевого часу місця від UTC, с */
  utcOffsetSeconds: number;
  timezone: string;
};

// Значення поза реальним діапазоном відкидаємо (показуємо «—»)
const inRange = (v: unknown, min: number, max: number): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : null;
const temp = (v: unknown) => inRange(v, -60, 60);
const speed = (v: unknown) => inRange(v, 0, 80);
const mm = (v: unknown) => inRange(v, 0, 300);
const pct = (v: unknown) => inRange(v, 0, 100);
const vis = (v: unknown) => inRange(v, 0, 100_000);
const code = (v: unknown) => inRange(v, 0, 99);

const at = (arr: unknown, i: number) => (Array.isArray(arr) ? arr[i] : undefined);

export async function fetchWeather(place: Place, signal?: AbortSignal): Promise<Weather> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,precipitation',
    hourly: 'temperature_2m,precipitation_probability,precipitation,weather_code,wind_gusts_10m,visibility',
    wind_speed_unit: 'ms',
    timezone: 'auto',
    forecast_days: '2',
  }).toString();

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
  const d = await res.json();
  const c = d.current ?? {};
  const h = d.hourly ?? {};
  const times: string[] = Array.isArray(h.time) ? h.time : [];
  const nowKey = String(c.time ?? '').slice(0, 13);
  let start = times.findIndex((t) => t.slice(0, 13) === nowKey);
  if (start < 0) start = 0;

  const hours: Hour[] = times.slice(start, start + 12).map((t, k) => {
    const i = start + k;
    return {
      time: t,
      temp: temp(at(h.temperature_2m, i)),
      precipProb: pct(at(h.precipitation_probability, i)),
      precip: mm(at(h.precipitation, i)),
      code: code(at(h.weather_code, i)),
      gusts: speed(at(h.wind_gusts_10m, i)),
      visibility: vis(at(h.visibility, i)),
    };
  });

  return {
    fetchedAt: Date.now(),
    place,
    now: {
      time: String(c.time ?? ''),
      temp: temp(c.temperature_2m),
      feels: temp(c.apparent_temperature),
      code: code(c.weather_code),
      wind: speed(c.wind_speed_10m),
      gusts: speed(c.wind_gusts_10m),
      precip: mm(c.precipitation),
    },
    hours,
    utcOffsetSeconds: typeof d.utc_offset_seconds === 'number' ? d.utc_offset_seconds : 0,
    timezone: typeof d.timezone === 'string' ? d.timezone : '',
  };
}

/** Таймаут ~10 с на спробу, потім 1–2 автоповтори з паузою. */
export async function fetchWeatherWithRetry(place: Place, outer?: AbortSignal): Promise<Weather> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= AUTO_RETRIES; attempt++) {
    if (outer?.aborted) throw new DOMException('Aborted', 'AbortError');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), REQUEST_TIMEOUT_MS);
    const onAbort = () => ctrl.abort();
    outer?.addEventListener('abort', onAbort);
    try {
      return await fetchWeather(place, ctrl.signal);
    } catch (e) {
      lastError = e;
      if (outer?.aborted) throw e; // «останній запит виграє» — скасовано ззовні
    } finally {
      clearTimeout(timer);
      outer?.removeEventListener('abort', onAbort);
    }
    if (attempt < AUTO_RETRIES) await new Promise((r) => setTimeout(r, RETRY_PAUSE_MS));
  }
  throw lastError;
}
