import type {Place} from './weather'

export type PlaceHit = Place & {id: number; population?: number}

// Кирилиця, латиниця, пробіл, дефіс, апостроф (', ’, ʼ)
const ALLOWED = /^[\p{Script=Cyrillic}\p{Script=Latin}\s'’ʼ-]*$/u
const SEARCH_ALIASES: Record<string, string[]> = {
	кишинів: ['Chisinau', 'Chișinău'],
}

export type QueryCheck =
	| {kind: 'empty'}
	| {kind: 'short'}
	| {kind: 'invalid'}
	| {kind: 'ok'; query: string}

export function checkQuery(raw: string, minChars: number): QueryCheck {
	const q = raw.trim().replace(/\s+/g, ' ')
	if (!ALLOWED.test(q)) return {kind: 'invalid'}
	if (q.length === 0) return {kind: 'empty'}
	if (q.length < minChars) return {kind: 'short'}
	return {kind: 'ok', query: q}
}

/** Пошук місць через Open-Meteo Geocoding (назви українською). */
export async function searchPlaces(
	query: string,
	countryCode: string,
	signal?: AbortSignal,
	count = 30,
): Promise<PlaceHit[]> {
	const normalized = norm(query)

	// Ищем альтернативные названия даже по частичному совпадению
	const aliases = Object.entries(SEARCH_ALIASES)
		.filter(([name]) => name.startsWith(normalized))
		.flatMap(([, values]) => values)

	const queries = [...new Set([query, ...aliases])]

	const allResults = await Promise.all(
		queries.map(async (searchQuery) => {
			const url = new URL('https://geocoding-api.open-meteo.com/v1/search')

			const params: Record<string, string> = {
				name: searchQuery,
				count: String(count),
				language: 'uk',
				format: 'json',
			}

			if (countryCode) params.countryCode = countryCode

			url.search = new URLSearchParams(params).toString()

			const res = await fetch(url, {signal})

			if (!res.ok) throw new Error(`Geocoding ${res.status}`)

			const d = await res.json()
			return Array.isArray(d.results) ? d.results : []
		}),
	)

	const seen = new Set<string>()

	return allResults
		.flat()
		.filter((r) => {
			if (
				typeof r.latitude !== 'number' ||
				typeof r.longitude !== 'number' ||
				!r.name
			)
				return false

			const key = `${r.latitude},${r.longitude}`

			if (seen.has(key)) return false

			seen.add(key)
			return true
		})
		.map((r) => ({
			id: Number(r.id),
			name: String(r.name),
			region: r.admin1 ? String(r.admin1) : '',
			district: r.admin2 ? String(r.admin2) : undefined,
			country: r.country ? String(r.country) : '',
			countryCode: r.country_code || undefined,
			latitude: r.latitude,
			longitude: r.longitude,
			population: typeof r.population === 'number' ? r.population : undefined,
		}))
		.slice(0, count)
}

/** Скорочення для шапки: «Київська область» → «Київська обл.» */
export function shortRegion(region: string): string {
	return region.replace(/\s+область$/i, ' обл.').replace(/^Місто\s+/i, 'м. ')
}

/** Нормалізація для порівняння назв регіонів */
export const norm = (s: string) =>
	s.toLowerCase().replace(/[’ʼ`]/g, "'").replace(/\s+/g, ' ').trim()

/**
 * Назва місця за координатами (для геолокації).
 * BigDataCloud client-side API: безкоштовний для запитів з браузера з координатами пристрою.
 */
export async function reverseGeocode(
	latitude: number,
	longitude: number,
	signal?: AbortSignal,
): Promise<Place> {
	const fallback: Place = {
		name: 'Моє місце',
		region: '',
		country: '',
		latitude,
		longitude,
		unresolved: true,
	}
	try {
		const url = new URL(
			'https://api.bigdatacloud.net/data/reverse-geocode-client',
		)
		url.search = new URLSearchParams({
			latitude: String(latitude),
			longitude: String(longitude),
			localityLanguage: 'uk',
		}).toString()
		const res = await fetch(url, {signal})
		if (!res.ok) return fallback
		const d = await res.json()
		return {
			name: d.city || d.locality || fallback.name,
			region: d.principalSubdivision || '',
			country: d.countryName || '',
			countryCode: d.countryCode || undefined,
			latitude,
			longitude,
		}
	} catch {
		return fallback
	}
}
