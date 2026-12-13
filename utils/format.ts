const MINUS = '−';

/** +18° / −3° / — */
export function deg(v: number | null): string {
  if (v === null) return '—';
  const n = Math.round(v);
  if (n === 0) return '0°';
  return `${n > 0 ? '+' : MINUS}${Math.abs(n)}°`;
}

/** +17 °C / −8 °C / — */
export function degC(v: number | null): string {
  if (v === null) return '—';
  const n = Math.round(v);
  if (n === 0) return '0 °C';
  return `${n > 0 ? '+' : MINUS}${Math.abs(n)} °C`;
}

export const ms = (v: number | null) => (v === null ? '—' : `${Math.round(v)} м/с`);
export const percent = (v: number | null) => (v === null ? '—' : `${Math.round(v)}%`);
export const hourOf = (isoLocal: string) => isoLocal.slice(11, 16); // "16:00"

export function clock(ts: number): string {
  return new Date(ts).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
}

/** Час «у місці» за зсувом від UTC: HH:MM */
export function clockAt(ts: number, utcOffsetSeconds: number): string {
  const d = new Date(ts + utcOffsetSeconds * 1000);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

export function clockKyiv(ts: number): string {
  return new Date(ts).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Kyiv' });
}

export function utcLabel(offsetSeconds: number): string {
  const h = offsetSeconds / 3600;
  return `UTC${h >= 0 ? '+' : '−'}${Math.abs(h)}`;
}
