import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../Icon';
import { NoteTile, Tile } from '../ui';
import { checkQuery, norm, searchPlaces, shortRegion, type PlaceHit } from '../../utils/geocoding';
import { COUNTRIES, SEARCH_DEBOUNCE_MS, SEARCH_MIN_CHARS, UA_REGIONS } from '../../utils/config';
import type { Place } from '../../utils/weather';
import type { RecentPlace } from '../../utils/storage';

export type GeoState = 'idle' | 'busy' | 'blocked' | 'unavailable';

type Status = 'idle' | 'loading' | 'results' | 'notfound' | 'invalid' | 'network';

type Props = {
  recent: RecentPlace[];
  geo: GeoState;
  onBack?: () => void;
  onPick: (place: Place) => void;
  onUseGeo: () => void;
};

const shortDistrict = (d?: string) => d?.replace(/\s+район$/i, ' р-н');

function placeLine(p: Place, showCountry: boolean) {
  const region = norm(p.region) === norm(`Місто ${p.name}`) ? '' : shortRegion(p.region); // «Київ, м. Київ» → «Київ»
  return [shortDistrict(p.district), region, showCountry ? p.country : ''].filter(Boolean).join(', ');
}

function whenLabel(ts: number) {
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(ts).setHours(0, 0, 0, 0)) / 86_400_000);
  if (days <= 0) return 'сьогодні';
  if (days === 1) return 'вчора';
  return new Date(ts).toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' });
}

export function SearchScreen({ recent, geo, onBack, onPick, onUseGeo }: Props) {
  const [country, setCountry] = useState('UA');
  const [region, setRegion] = useState('');
  const [text, setText] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [hits, setHits] = useState<PlaceHit[]>([]);
  const [retryTick, setRetryTick] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => inputRef.current?.focus(), []);

  // Пошук: від 2 символів, через ~300 мс після останнього натискання; останній запит виграє
  useEffect(() => {
    const check = checkQuery(text, SEARCH_MIN_CHARS);
    if (check.kind === 'invalid') { setStatus('invalid'); setHits([]); return; }
    if (check.kind !== 'ok') { setStatus('idle'); setHits([]); return; }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setStatus('loading');
      try {
        const found = await searchPlaces(check.query, country, ctrl.signal, region ? 100 : 30);
        if (ctrl.signal.aborted) return;
        setHits(found);
        setStatus(found.length ? 'results' : 'notfound');
      } catch {
        if (!ctrl.signal.aborted) setStatus('network');
      }
    }, SEARCH_DEBOUNCE_MS);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [text, country, region, retryTick]);

  useEffect(() => setRegion(''), [country]);
  useEffect(() => inputRef.current?.focus(), [region]);

  // Україна — постійний список областей; інші країни — регіони зі знайдених результатів
  const regionOptions = useMemo(() => {
    if (country === 'UA') return UA_REGIONS.map((r) => ({ value: r.match, label: r.label }));
    const found = [...new Set(hits.map((h) => h.region).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'uk'));
    if (region && !found.includes(region)) found.unshift(region);
    return found.map((r) => ({ value: r, label: shortRegion(r) }));
  }, [country, hits, region]);
  const inRegion = (h: PlaceHit) => !region || (country === 'UA' ? norm(h.region).startsWith(region) : h.region === region);
  const shown = useMemo(() => {
    const seen = new Set<string>();
    return hits
      .filter(inRegion)
      .filter((h) => { const k = `${h.name}|${h.region}|${h.district}`; if (seen.has(k)) return false; seen.add(k); return true; })
      .slice(0, 6);
  }, [hits, region, country]);

  const showCountry = country !== 'UA';
  const regionLabel = country === 'UA' ? 'Область' : 'Регіон';
  const noRegionMatch = status === 'results' && shown.length === 0;

  return (
    <div className="screen">
      <div className="search-head">
        {onBack && (
          <button type="button" className="icon-btn" aria-label="Назад" onClick={onBack}><Icon name="back" size={16} /></button>
        )}
        <h1 className="h2">Обрати місто</h1>
      </div>

      <Tile className="field-tile">
        <div className="field-row">
          <label className="field">
            <span className="body-s muted">Країна</span>
            <span className="select">
              <select value={country} onChange={(e) => setCountry(e.target.value)} className="link">
                {COUNTRIES.map((c) => <option key={c.code || 'all'} value={c.code}>{c.name}</option>)}
              </select>
              <Icon name="chev" size={16} />
            </span>
          </label>
          <label className="field">
            <span className="body-s muted">{regionLabel}</span>
            <span className="select">
              <select value={region} onChange={(e) => setRegion(e.target.value)} className="link">
                <option value="">{country === 'UA' ? 'Усі області' : 'Усі регіони'}</option>
                {regionOptions.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
              <Icon name="chev" size={16} />
            </span>
          </label>
        </div>
        <label className="field">
          <span className="body-s muted">Місто, селище або село</span>
          <span className={`input ${status === 'invalid' ? 'input--error' : ''}`}>
            <Icon name="pin" size={16} />
            <input
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Наприклад, Боярка"
              aria-invalid={status === 'invalid'}
              aria-describedby="city-hint"
              className="body-l"
              autoComplete="off"
              spellCheck={false}
            />
            {text && (
              <button type="button" className="icon-btn icon-btn--flat" aria-label="Очистити" onClick={() => { setText(''); inputRef.current?.focus(); }}>
                <Icon name="x" size={16} />
              </button>
            )}
          </span>
          <span id="city-hint" className={`body-s ${status === 'invalid' ? 'error-text' : 'muted'}`}>
            {status === 'invalid'
              ? 'Можна вводити лише літери, пробіл, дефіс і апостроф'
              : 'Від 2 символів · кирилиця, латиниця, пробіл, дефіс, апостроф'}
          </span>
        </label>
      </Tile>

      {status === 'loading' && <div className="loading body-m" role="status"><span className="spinner" />Шукаємо…</div>}

      {status === 'results' && shown.length > 0 && (
        <Tile className="list-tile">
          <span className="label muted">Підказки</span>
          <ul className="list">
            {shown.map((h) => (
              <li key={h.id}>
                <button type="button" className="list__row" onClick={() => onPick(h)}>
                  <span className="list__text">
                    <span className="body-l">{h.name}</span>
                    <span className="body-s muted">{placeLine(h, showCountry || !!(h.countryCode && h.countryCode !== 'UA'))}</span>
                  </span>
                  <Icon name="arrow" size={16} />
                </button>
              </li>
            ))}
          </ul>
        </Tile>
      )}

      {(status === 'notfound' || noRegionMatch) && (
        <NoteTile icon="alert" title="Міста не знайдено">
          <span className="body-m">{noRegionMatch ? 'У вибраній області такого місця немає. Оберіть «Усі області».' : 'Перевірте назву або спробуйте латиницею.'}</span>
        </NoteTile>
      )}

      {status === 'invalid' && (
        <Tile><span className="body-m">Пошук не запускаємо, доки в полі є недопустимі символи. Пробіли на початку й у кінці обрізаємо автоматично.</span></Tile>
      )}

      {status === 'network' && (
        <NoteTile icon="cloudoff" title="Не вдалося завантажити підказки">
          <span className="body-m">Перевірте з’єднання та спробуйте ще.</span>
          <button type="button" className="btn btn--secondary btn--small link-active" onClick={() => setRetryTick((n) => n + 1)}>
            <Icon name="refresh" size={16} />Спробувати ще
          </button>
        </NoteTile>
      )}

      {showCountry && status === 'idle' && (
        <NoteTile icon="globe" title="Країну можна змінити будь-коли">
          <span className="body-m">Погода й попередження працюють для будь-якої країни. Час — місцевий для обраного місця.</span>
        </NoteTile>
      )}

      {geo === 'blocked' && (
        <NoteTile icon="lock" title="Доступ до геолокації вимкнено">
          <span className="body-m">Щоб увімкнути:</span>
          <ol className="steps body-m">
            <li>Відкрийте налаштування системи: macOS — «Конфіденційність і безпека → Служби геолокації», Windows — «Конфіденційність → Розташування».</li>
            <li>Дозвольте доступ своєму браузеру.</li>
            <li>Поверніться сюди й натисніть «Використати мою геолокацію».</li>
          </ol>
          <span className="body-m">Або введіть місто вручну вище.</span>
        </NoteTile>
      )}
      {geo === 'unavailable' && (
        <NoteTile icon="alert" title="Не вдалося визначити місце">
          <span className="body-m">Спробуйте ще раз або введіть місто вручну.</span>
        </NoteTile>
      )}

      <button type="button" className="geo-btn link" onClick={onUseGeo} disabled={geo === 'busy'}>
        <span className="geo-btn__icon"><Icon name="pin" size={16} /></span>
        {geo === 'busy' ? 'Визначаємо місце…' : 'Використати мою геолокацію'}
      </button>

      {recent.length > 0 && (
        <Tile className="list-tile">
          <span className="label muted">Нещодавно вибрані міста</span>
          <ul className="list">
            {recent.map((r) => (
              <li key={`${r.place.latitude},${r.place.longitude}`}>
                <button type="button" className="list__row" onClick={() => onPick(r.place)}>
                  <span className="list__text">
                    <span className="body-l">{r.place.name}</span>
                    <span className="body-s muted">{placeLine(r.place, !!r.place.countryCode && r.place.countryCode !== 'UA')}</span>
                  </span>
                  <span className="caption muted">{whenLabel(r.usedAt)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Tile>
      )}
    </div>
  );
}
