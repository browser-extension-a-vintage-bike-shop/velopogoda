import { Footer, Header, Tile } from '../ui';
import type { Place } from '../../utils/weather';

export function LoadingScreen({ place }: { place: Place }) {
  return (
    <div className="screen">
      <Header />
      <Tile>
        <h1 className="h2">{place.name}</h1>
        <span className="body-s muted">{[place.region, place.country].filter(Boolean).join(', ')}</span>
      </Tile>
      <div className="bento" aria-hidden="true">
        <div className="skeleton skeleton--hero" />
        <div className="skeleton skeleton--stat" />
        <div className="skeleton skeleton--stat" />
        <div className="skeleton skeleton--wide" />
      </div>
      <div className="loading body-m" role="status">
        <span className="spinner" />Завантажуємо погоду…
      </div>
      <div className="grow" />
      <Footer>Дані Open-Meteo</Footer>
    </div>
  );
}
