import { Icon } from '../Icon';
import { Button, Footer, Header } from '../ui';
import type { Place } from '../../utils/weather';

export function ErrorScreen({ place, onRetry, onChangePlace }: { place: Place; onRetry: () => void; onChangePlace?: () => void }) {
  return (
    <div className="screen">
      <Header place={place} onPlaceClick={onChangePlace} />
      <div className="error-card grow">
        <div className="error-card__icon"><Icon name="cloudoff" size={34} /></div>
        <h1 className="h1">Не вдалося завантажити погоду</h1>
        <p className="body-m">Перевірте з’єднання з інтернетом. Ми вже двічі спробували автоматично.</p>
      </div>
      <Button icon="refresh" onClick={onRetry}>Спробувати ще</Button>
      {onChangePlace && <Button variant="secondary" onClick={onChangePlace}>Змінити місто</Button>}
      <Footer>Дані Open-Meteo</Footer>
    </div>
  );
}
