import { Icon, type IconKey } from '../Icon';
import { Button, Footer, Header } from '../ui';

const FEATURES: { icon: IconKey; text: string }[] = [
  { icon: 'sun', text: 'Погода зараз і на найближчі години' },
  { icon: 'alert', text: 'Попередження: дощ, сильний вітер, мороз' },
  { icon: 'tag', text: 'Знижки на товари відповідно до погодних умов' },
];

type Props = { busy: boolean; onAllowGeo: () => void; onManual: () => void };

export function OnboardingScreen({ busy, onAllowGeo, onManual }: Props) {
  return (
    <div className="screen">
      <Header />
      <section className="onb-hero">
        <span className="onb-hero__bike" aria-hidden="true"><Icon name="bike" size={110} stroke={1.2} /></span>
        <span className="onb-hero__cloud" aria-hidden="true"><Icon name="cloud" size={44} stroke={1.4} /></span>
        <h1 className="h1">Погода для вашої поїздки</h1>
        <p className="body-m">Покажемо погоду, попередимо про дощ, вітер і холод та підберемо товари магазину для неї.</p>
      </section>
      <ul className="tile features">
        {FEATURES.map((f) => (
          <li key={f.text} className="features__item">
            <span className="features__icon"><Icon name={f.icon} size={18} /></span>
            <span className="body-m">{f.text}</span>
          </li>
        ))}
      </ul>
      <div className="grow" />
      <Button icon="pin" onClick={onAllowGeo}>{busy ? 'Визначаємо місце…' : 'Дозволити доступ до геолокації'}</Button>
      <Button variant="secondary" onClick={onManual}>Ввести місто вручну</Button>
      <Footer>Координати не зберігаємо — лише для прогнозу</Footer>
    </div>
  );
}
