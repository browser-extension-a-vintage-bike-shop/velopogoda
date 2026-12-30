import { useCallback, useEffect, useRef, useState } from 'react';
import { MainScreen } from '../../components/screens/MainScreen';
import { LoadingScreen } from '../../components/screens/LoadingScreen';
import { ErrorScreen } from '../../components/screens/ErrorScreen';
import { OnboardingScreen } from '../../components/screens/OnboardingScreen';
import { SearchScreen, type GeoState } from '../../components/screens/SearchScreen';
import { fetchWeatherWithRetry, type Place, type Weather } from '../../utils/weather';
import { loadCachedWeather, loadPlace, loadRecent, pushRecent, savePlace, saveWeather, type RecentPlace } from '../../utils/storage';
import { RECENT_LIMIT, REFRESH_AFTER_MS, STALE_AFTER_MS } from '../../utils/config';
import { getPosition } from '../../utils/geolocation';
import { reverseGeocode } from '../../utils/geocoding';

type State =
  | { screen: 'boot' }
  | { screen: 'onboarding' }
  | { screen: 'search'; back: (() => void) | null }
  | { screen: 'loading'; place: Place }
  | { screen: 'main'; weather: Weather; refreshing: boolean }
  | { screen: 'error'; place: Place; cached: Weather | null };

const samePlace = (a: Place, b: Place) => a.latitude === b.latitude && a.longitude === b.longitude;

export default function App() {
  const [state, setState] = useState<State>({ screen: 'boot' });
  const [geo, setGeo] = useState<GeoState>('idle');
  const [recent, setRecent] = useState<RecentPlace[]>([]);
  const inflight = useRef<AbortController | null>(null);

  /** «Останній запит виграє»: новий запит скасовує попередній. */
  const refresh = useCallback(async (place: Place, cached: Weather | null) => {
    inflight.current?.abort();
    const ctrl = new AbortController();
    inflight.current = ctrl;

    if (cached) setState({ screen: 'main', weather: cached, refreshing: true });
    else setState({ screen: 'loading', place });

    // Назва місця не визначилась (геолокація без мережі) → пробуємо ще раз
    if (place.unresolved) {
      const named = await reverseGeocode(place.latitude, place.longitude, ctrl.signal);
      if (ctrl.signal.aborted) return;
      if (!named.unresolved) {
        place = named;
        await savePlace(named);
        await pushRecent(named, RECENT_LIMIT);
      }
    }

    try {
      const fresh = await fetchWeatherWithRetry(place, ctrl.signal);
      if (ctrl.signal.aborted) return;
      await saveWeather(fresh);
      setState({ screen: 'main', weather: fresh, refreshing: false });
    } catch {
      if (ctrl.signal.aborted) return;
      // Свіжих даних немає → кеш із банером; немає нічого → екран 05
      if (cached) setState({ screen: 'main', weather: cached, refreshing: false });
      else setState({ screen: 'error', place, cached: null });
    }
  }, []);

  const choosePlace = useCallback(async (place: Place) => {
    await savePlace(place);
    await pushRecent(place, RECENT_LIMIT);
    setGeo('idle');
    const cached = await loadCachedWeather();
    const usable = cached && !place.unresolved && samePlace(cached.place, place) && Date.now() - cached.fetchedAt < REFRESH_AFTER_MS ? cached : null;
    if (usable) setState({ screen: 'main', weather: usable, refreshing: false });
    else refresh(place, null);
  }, [refresh]);

  const openSearch = useCallback(async (back: (() => void) | null) => {
    setRecent(await loadRecent());
    setState({ screen: 'search', back });
  }, []);

  /** Геолокація: успіх → місто за координатами; відмова / закрите вікно / помилка → пошук вручну (02). */
  const locateMe = useCallback(async (back: (() => void) | null) => {
    setGeo('busy');
    const res = await getPosition();
    if (res.ok) {
      const place = await reverseGeocode(res.latitude, res.longitude);
      await choosePlace(place);
      return;
    }
    setGeo(res.reason === 'unavailable' ? 'unavailable' : 'blocked');
    await openSearch(back);
  }, [choosePlace, openSearch]);

  useEffect(() => {
    (async () => {
      const place = await loadPlace();
      if (!place) { setState({ screen: 'onboarding' }); return; } // перше відкриття
      const cached = await loadCachedWeather();
      const usable = cached && samePlace(cached.place, place) ? cached : null;
      if (usable && !place.unresolved && Date.now() - usable.fetchedAt < REFRESH_AFTER_MS) {
        setState({ screen: 'main', weather: usable, refreshing: false });
      } else {
        refresh(place, usable);
      }
    })();
    return () => inflight.current?.abort(); // закрили попап → запит перериваємо
  }, [refresh]);

  switch (state.screen) {
    case 'boot':
      return null;
    case 'onboarding':
      return (
        <OnboardingScreen
          busy={geo === 'busy'}
          onAllowGeo={() => locateMe(() => setState({ screen: 'onboarding' }))}
          onManual={() => openSearch(() => setState({ screen: 'onboarding' }))}
        />
      );
    case 'search':
      return (
        <SearchScreen
          recent={recent}
          geo={geo}
          onBack={state.back ?? undefined}
          onPick={choosePlace}
          onUseGeo={() => locateMe(state.back)}
        />
      );
    case 'loading':
      return <LoadingScreen place={state.place} />;
    case 'error':
      return (
        <ErrorScreen
          place={state.place}
          onRetry={() => refresh(state.place, state.cached)}
          onChangePlace={() => openSearch(() => setState(state))}
        />
      );
    case 'main': {
      const stale = Date.now() - state.weather.fetchedAt > STALE_AFTER_MS;
      const backToMain = () => { setGeo('idle'); setState({ ...state, refreshing: false }); };
      return (
        <MainScreen
          weather={state.weather}
          stale={stale}
          refreshing={state.refreshing}
          onRefresh={() => refresh(state.weather.place, state.weather)}
          onPlaceClick={() => openSearch(backToMain)}
        />
      );
    }
  }
}
