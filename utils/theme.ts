import type {Weather} from './weather'

export type ThemeId =
	| 'sunny'
	| 'cloudy'
	| 'fog'
	| 'rain'
	| 'wind'
	| 'snow'
	| 'default'

/** Кольори з заметки «Теми» на холсті */
export const THEMES: Record<
	ThemeId,
	{bg: string; hero: string; heroText: string; accent: string; soft: string}
> = {
	sunny: {
		bg: '#F4EFE6',
		hero: '#FFB547',
		heroText: '#2A1600',
		accent: '#2A1600',
		soft: '#FFE3B3',
	},
	cloudy: {
		bg: '#ECEEF1',
		hero: '#A9B3C1',
		heroText: '#141A22',
		accent: '#1E2632',
		soft: '#DDE2E8',
	},
	fog: {
		bg: '#EFEDEA',
		hero: '#CFC8BE',
		heroText: '#2A2622',
		accent: '#2E2A26',
		soft: '#E4DFD8',
	},
	rain: {
		bg: '#E9EEF5',
		hero: '#3D6FE0',
		heroText: '#FFFFFF',
		accent: '#0E1B3D',
		soft: '#D6E2FB',
	},
	wind: {
		bg: '#E7F2F2',
		hero: '#177E84',
		heroText: '#FFFFFF',
		accent: '#0A3A3E',
		soft: '#CDEDEE',
	},
	snow: {
		bg: '#F2F6FB',
		hero: '#DCE9F7',
		heroText: '#13304F',
		accent: '#13304F',
		soft: '#E3EEF9',
	},
	default: {
		bg: '#F1EFEA',
		hero: '#FFB547',
		heroText: '#2A1600',
		accent: '#1A1A1A',
		soft: '#E7E3DC',
	},
}

export type IconName = 'sun' | 'cloud' | 'fog' | 'rain' | 'snow' | 'wind'

const SNOW = [71, 73, 75, 77, 85, 86]
const FREEZING = [56, 57, 66, 67]
const RAIN = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99]
const FOG = [45, 48]

export function describe(code: number | null, isDay = true): string {
	if (code === null) return '—'
	if (code === 0) return isDay ? 'Сонячно' : 'Ясно'
	if (code === 1) return 'Переважно ясно'
	if (code === 2) return 'Мінлива хмарність'
	if (code === 3) return 'Хмарно'
	if (FOG.includes(code)) return 'Туман'
	if ([51, 53, 55].includes(code)) return 'Мряка'
	if (FREEZING.includes(code)) return 'Крижаний дощ'
	if (code === 65) return 'Сильний дощ'
	if ([61, 63].includes(code)) return 'Дощ'
	if ([80, 81, 82].includes(code)) return 'Злива'
	if (SNOW.includes(code)) return 'Сніг'
	if (code >= 95) return 'Гроза'
	return '—'
}

/** Тема за головною умовою: сніг/ожеледиця > дощ > вітер > туман > хмарно > сонце */
export function pickTheme(w: Weather): ThemeId {
	const {code, temp, precip, gusts} = w.now
	const h = w.hours[0]
	if (code === null && temp === null) return 'default'
	const wet = (precip ?? 0) > 0
	const precipProb = h?.precipProb ?? 0

	if (
		(code !== null && (SNOW.includes(code) || FREEZING.includes(code))) ||
		(temp !== null && temp < 0 && (wet || precipProb >= 60)) ||
		(temp !== null && temp >= -2 && temp <= 2 && wet)
	)
		return 'snow'
	if ((code !== null && RAIN.includes(code)) || (precip ?? 0) >= 0.5)
		return 'rain'
	if ((gusts ?? 0) >= 12) return 'wind'
	if (
		(code !== null && FOG.includes(code)) 
	)
		return 'fog'
	if (code === 2 || code === 3) return 'cloudy'
	return 'sunny'
}

/** Іконка за тим самим кодом, що й назва в describe() */
export function iconFor(
	code: number | null,
	gusts: number | null = null,
): IconName {
	if (code === null) return 'cloud'
	if (SNOW.includes(code) || FREEZING.includes(code)) return 'snow'
	if (RAIN.includes(code)) return 'rain'
	if (FOG.includes(code)) return 'fog'
	if ((gusts ?? 0) >= 12) return 'wind'
	return code <= 1 ? 'sun' : 'cloud'
}
