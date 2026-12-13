export type GeoResult =
  | { ok: true; latitude: number; longitude: number }
  | { ok: false; reason: 'denied' | 'blocked' | 'unavailable' };

/** Чи заблоковано доступ остаточно (браузер вже не покаже запит). */
async function isBlocked(): Promise<boolean> {
  try {
    const st = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
    return st.state === 'denied';
  } catch {
    return false;
  }
}

export async function getPosition(timeoutMs = 10_000): Promise<GeoResult> {
  if (!('geolocation' in navigator)) return { ok: false, reason: 'unavailable' };
  if (await isBlocked()) return { ok: false, reason: 'blocked' };
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ ok: true, latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      async (err) => {
        if (err.code === err.PERMISSION_DENIED) resolve({ ok: false, reason: (await isBlocked()) ? 'blocked' : 'denied' });
        else resolve({ ok: false, reason: 'unavailable' });
      },
      { timeout: timeoutMs, maximumAge: 10 * 60 * 1000 },
    );
  });
}
