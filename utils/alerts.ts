import type {Weather} from './weather'
import {degC, hourOf} from './format'

export type Alert = {kind: 'ok' | 'warn'; title: string; text: string}

const WINDOW = 8 // поточна година + 7 наступних («до вечора»)
const max = (xs: (number | null)[]) =>
	Math.max(...xs.filter((x): x is number => x !== null), -Infinity)
const min = (xs: (number | null)[]) =>
	Math.min(...xs.filter((x): x is number => x !== null), Infinity)
const nextHour = (t: string) =>
	`${String((Number(t.slice(11, 13)) + 1) % 24).padStart(2, '0')}:00`
const RAIN = [51, 53, 55, 61, 63, 65, 80, 81, 82]
/** Пороги з заметки на холсті. Порядок: сніг/ожеледиця > дощ > вітер > видимість > спека. */
export function buildAlerts(w: Weather): Alert[] {
	const hrs = w.hours.slice(0, WINDOW)
	if (hrs.length === 0) return []
	const out: Alert[] = []

	// Мороз і ожеледиця
	const tMin = min(hrs.map((h) => h.temp))
	const frost = tMin <= 0 && tMin !== Infinity
	const ice = hrs.some(
		(h) =>
			h.temp !== null && h.temp >= -2 && h.temp <= 2 && (h.precip ?? 0) > 0,
	)
	if (frost && ice)
		out.push({
			kind: 'warn',
			title: `Мороз ${degC(tMin)} | ожеледиця`,
			text: '2 попередження. Слизько на дорогах',
		})
	else if (ice)
		out.push({
			kind: 'warn',
			title: 'Ожеледиця',
			text: 'Слизько на дорогах і мостах',
		})
	else if (frost)
		out.push({
			kind: 'warn',
			title: `Мороз до ${degC(tMin)}`,
			text: 'Одягніться тепліше',
		})

	// Дощ: ≥ 0,5 мм/год або ймовірність ≥ 60 %
	const rainy = hrs.map(
		(h) =>
			h.code !== null &&
			RAIN.includes(h.code) &&
			((h.precip ?? 0) >= 0.5 || (h.precipProb ?? 0) >= 60),
	)

	const first = rainy.indexOf(true)

	if (first >= 0) {
		let last = first

		while (last + 1 < rainy.length && rainy[last + 1]) last++

		const from = first === 0 ? '' : `з ${hourOf(hrs[first]!.time)} `
		const peak = max(hrs.slice(first, last + 1).map((h) => h.precip))

		out.push({
			kind: 'warn',
			title: `Дощ ${from}до ${nextHour(hrs[last]!.time)}`,
			text:
				peak >= 0.5
					? `До ${Math.ceil(peak)} мм/год. Візьміть дощовик`
					: 'Візьміть дощовик',
		})
	}

	const freezingRain = hrs.map(
		(h) => h.code !== null && [56, 57, 66, 67].includes(h.code),
	)

	const firstFreezing = freezingRain.indexOf(true)

	if (firstFreezing >= 0) {
		let last = firstFreezing

		while (last + 1 < freezingRain.length && freezingRain[last + 1]) {
			last++
		}

		const from =
			firstFreezing === 0 ? '' : `з ${hourOf(hrs[firstFreezing]!.time)} `

		out.push({
			kind: 'warn',
			title: `Крижаний дощ ${from}до ${nextHour(hrs[last]!.time)}`,
			text: 'Можлива ожеледиця. Будьте обережні на дорогах',
		})
	}

	// Вітер: пориви ≥ 12 м/с
	const gust = max([w.now.gusts, ...hrs.map((h) => h.gusts)])
	if (gust >= 12)
		out.push({
			kind: 'warn',
			title: `Пориви вітру до ${Math.round(gust)} м/с`,
			text: 'Обережно на мостах і відкритих ділянках',
		})

	// Туман: видимість < 1 км
	const foggy = hrs.map((h) => h.visibility !== null && h.visibility < 1000)
	const fogStart = foggy.indexOf(true)

	if (fogStart >= 0) {
		let fogEnd = fogStart
		while (fogEnd + 1 < foggy.length && foggy[fogEnd + 1]) fogEnd++

		const from = fogStart === 0 ? '' : `з ${hourOf(hrs[fogStart]!.time)} `

		out.push({
			kind: 'warn',
			title: 'Погана видимість, увімкніть фари',
			text: `Видимість менше 1 км ${from}до ${nextHour(hrs[fogEnd]!.time)}`,
		})
	}

	// Спека: ≥ 30 °C
	const tMax = max(hrs.map((h) => h.temp))
	if (tMax >= 30)
		out.push({
			kind: 'warn',
			title: `Спека до ${degC(tMax)}`,
			text: 'Візьміть воду й робіть паузи в тіні',
		})

	if (out.length === 0) {
		out.push({
			kind: 'ok',
			title: 'Гарний день для поїздки',
			text: 'Без опадів до вечора',
		})
	}
	return out
}
