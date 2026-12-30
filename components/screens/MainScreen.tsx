import type {CSSProperties} from 'react'
import {Icon} from '../Icon'
import {AlertTile, Footer, Header, Tile} from '../ui'
import type {Weather} from '../../utils/weather'
import {buildAlerts} from '../../utils/alerts'
import {iconFor, THEMES, describe, pickTheme} from '../../utils/theme'
import {
	clock,
	clockAt,
	clockKyiv,
	deg,
	degC,
	hourOf,
	ms,
	percent,
	utcLabel,
} from '../../utils/format'
import {buildShopLink, openShop} from '../../utils/shopLink'
import {SHOP_INFO} from '../../shared/mock/shop'

type Props = {
	weather: Weather
	stale: boolean
	refreshing: boolean
	onRefresh: () => void
	onPlaceClick?: () => void
}

export function MainScreen({
	weather,
	stale,
	refreshing,
	onRefresh,
	onPlaceClick,
}: Props) {
	const themeId = pickTheme(weather)
	const t = THEMES[themeId]
	const alerts = buildAlerts(weather)
	const shop = buildShopLink(themeId, alerts)
	const {now, hours} = weather
	const desc =
		themeId === 'wind' && [0, 1, 2, 3].includes(now.code ?? -1)
			? 'Сильний вітер'
			: describe(now.code)
	const deco =
		themeId === 'rain'
			? 'drop'
			: themeId === 'snow'
				? 'snow'
				: themeId === 'wind'
					? 'wind'
					: null
	const fogVisibility =
		themeId === 'fog' ? (hours[0]?.visibility ?? null) : null
	const abroad =
		!!weather.place.countryCode && weather.place.countryCode !== 'UA'
	const updated = abroad
		? `Оновлено о ${clockAt(weather.fetchedAt, weather.utcOffsetSeconds ?? 0)} за місцевим часом`
		: `Оновлено о ${clock(weather.fetchedAt)}`

	const style = {
		'--bg': t.bg,
		'--hero': t.hero,
		'--hero-text': t.heroText,
		'--accent': t.accent,
		'--soft': t.soft,
	} as CSSProperties

	return (
		<div className='screen' style={style}>
			<Header place={weather.place} onPlaceClick={onPlaceClick} />

			{stale && (
				<div className='banner'>
					<Icon name='alert' size={20} />
					<div className='stack-2 grow'>
						<b className='body-l'>Дані можуть бути неактуальні</b>
						<span className='body-s'>
							Показуємо збережені о {clock(weather.fetchedAt)}
						</span>
					</div>
					<button
						type='button'
						className='pill-btn link'
						onClick={onRefresh}
						disabled={refreshing}
					>
						{refreshing ? 'Оновлюємо…' : 'Оновити'}
					</button>
				</div>
			)}

			<div
				className='bento'
				style={{
					gridTemplateColumns: `repeat(${fogVisibility !== null ? 3 : 2}, minmax(0, 1fr))`,
				}}
			>
				<div className={`hero ${themeId === 'snow' ? 'hero--outlined' : ''}`}>
					{deco && (
						<span
							className={`hero__deco hero__deco--${deco}`}
							aria-hidden='true'
						>
							<Icon name={deco} size={16} />
							<Icon name={deco} size={12} />
							<Icon name={deco} size={14} />
						</span>
					)}
					<div className='stack-2'>
						<span className='body-l'>{desc}</span>
						<h1 className='display'>{deg(now.temp)}</h1>
						<span className='body-m'>Відчувається як {degC(now.feels)}</span>
					</div>
					<Icon
						name={iconFor(now.code, themeId === 'wind' ? now.gusts : null)}
						size={56}
						stroke={1.4}
					/>
				</div>

				<Tile className='stat'>
					<span className={`body-s muted stat__label`}>
						<Icon name='wind' size={14} />
						Вітер
					</span>
					<span className='h3'>{ms(now.wind)}</span>
				</Tile>
				<Tile className='stat'>
					<span className={`body-s muted stat__label`}>
						<Icon name='drop' size={14} />
						Опади
					</span>
					<span className='h3'>{percent(hours[0]?.precipProb ?? null)}</span>
				</Tile>
				{fogVisibility !== null && (
					<Tile className='stat'>
						<span className='body-s muted stat__label'>Видимість</span>
						<span className='h3'>
							{(fogVisibility / 1000).toFixed(1).replace('.', ',')} км
						</span>
					</Tile>
				)}

				<Tile className='hourly'>
					{hours.slice(0, 4).map((h, i) => (
						<div key={h.time} className='hourly__cell'>
							<span className='caption muted'>
								{i === 0 ? 'Зараз' : hourOf(h.time)}
							</span>
							<span className='h3'>{deg(i === 0 ? now.temp : h.temp)}</span>
						</div>
					))}
				</Tile>
			</div>

			{alerts.map((a) => (
				<AlertTile key={a.title} alert={a} />
			))}

			{abroad && (
				<Tile className='stack-4'>
					<span className='caption muted'>
						Місцевий час {clockAt(Date.now(), weather.utcOffsetSeconds ?? 0)} ·{' '}
						{utcLabel(weather.utcOffsetSeconds ?? 0)} (у Києві{' '}
						{clockKyiv(Date.now())})
					</span>
					<span className='body-m'>
						{SHOP_INFO.delivery} Замовте спорядження до виїзду.
					</span>
				</Tile>
			)}

			{weather.place.countryCode === 'UA' && (
				<Tile className='stack-4'>
					<span className='caption muted'>
						Місцевий час {clockAt(Date.now(), weather.utcOffsetSeconds ?? 0)} ·{' '}
						{utcLabel(weather.utcOffsetSeconds ?? 0)} (у Києві{' '}
						{clockKyiv(Date.now())})
					</span>
					<span className='body-m'>Доставка протягом 1–3 днів</span>
				</Tile>
			)}

			<div className='grow' />
			<a
				className='btn btn--primary cta'
				href={shop.url}
				onClick={(e) => {
					e.preventDefault()
					openShop(shop.url)
				}}
			>
				{shop.label}
				<Icon name='arrow' size={16} />
			</a>
			<Footer>
				{stale ? (
					<b className='text-strong'>Дані можуть бути неактуальні</b>
				) : (
					<>{updated}</>
				)}
			</Footer>
		</div>
	)
}
