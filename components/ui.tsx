import type { ReactNode } from 'react';
import { Icon, type IconKey } from './Icon';
import type { Place } from '../utils/weather';
import type { Alert } from '../utils/alerts';
import { shortRegion } from '../utils/geocoding';

/** Підпис під назвою місця: область, а для столиці чи закордону — країна */
function placeSubtitle(place: Place) {
  if (place.unresolved) return 'За геолокацією';
  if (place.countryCode && place.countryCode !== 'UA') return place.country;
  const region = shortRegion(place.region);
  return !region || region === `м. ${place.name}` ? place.country || 'Україна' : region;
}

export function Header({ place, onPlaceClick }: { place?: Place; onPlaceClick?: () => void }) {
  return (
    <header className="header">
      <span className="logo">Велопогода</span>
      {place && (
        <button type="button" className="place-btn" onClick={onPlaceClick} aria-label={`Змінити місце: ${[place.name, place.region, place.country].filter(Boolean).join(', ')}`}>
          <span className="place-btn__text">
            <span className="link-active">{place.name}</span>
            <span className="caption muted">{placeSubtitle(place)}</span>
          </span>
          <Icon name="chev" size={14} />
        </button>
      )}
    </header>
  );
}

export function Tile({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`tile ${className}`}>{children}</div>;
}

export function Button({
  children, onClick, variant = 'primary', icon,
}: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary'; icon?: IconKey }) {
  return (
    <button type="button" className={`btn btn--${variant} cta`} onClick={onClick}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  );
}

export function AlertTile({ alert }: { alert: Alert }) {
  return (
    <div className={`alert ${alert.kind === 'warn' ? 'alert--warn' : ''}`}>
      <Icon name={alert.kind === 'warn' ? 'alert' : 'check'} size={22} />
      <div className="stack-2">
        <b className="body-l">{alert.title}</b>
        <span className="body-s">{alert.text}</span>
      </div>
    </div>
  );
}

export function Footer({ children }: { children: ReactNode }) {
  return <div className="footer caption muted">{children}</div>;
}

export function NoteTile({ icon, title, children }: { icon: IconKey; title: string; children?: ReactNode }) {
  return (
    <div className="note" role="status">
      <Icon name={icon} size={22} />
      <div className="note__body">
        <b className="body-l">{title}</b>
        {children}
      </div>
    </div>
  );
}
