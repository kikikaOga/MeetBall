export type Province = 'กรุงเทพฯ' | 'นนทบุรี'

export type Court = {
  id: string
  name: string
  province: string
  lat: number
  lng: number
  info: string
}

export type Position = { lat: number; lng: number }

type OverpassElement = {
  type: string
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

type OverpassResponse = { elements?: OverpassElement[] }

const OVERPASS_URLS = [
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]
const PROVINCE_NAMES: Record<Province, string> = {
  'กรุงเทพฯ': 'กรุงเทพมหานคร|Bangkok',
  นนทบุรี: 'นนทบุรี|Nonthaburi',
}

function parseElements(elements: OverpassElement[], province: string): Court[] {
  return elements.flatMap((element) => {
    const lat = element.lat ?? element.center?.lat
    const lng = element.lon ?? element.center?.lon
    if (typeof lat !== 'number' || typeof lng !== 'number') return []

    const tags = element.tags ?? {}
    const address = tags['addr:full']
      ?? [tags['addr:street'], tags['addr:suburb']].filter(Boolean).join(' ')

    return [{
      id: `${element.type}/${element.id}`,
      name: tags.name ?? tags['name:th'] ?? tags['name:en'] ?? `สนามบาส OSM ${element.id}`,
      province: province || tags['addr:province'] || tags['addr:state'] || 'จังหวัดไม่ระบุ',
      lat,
      lng,
      info: address || 'พิกัดสนามจาก OpenStreetMap',
    }]
  })
}

async function queryOverpass(query: string, signal: AbortSignal): Promise<Court[]> {
  const failures: string[] = []
  for (const url of OVERPASS_URLS) {
    const host = new URL(url).host
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: new URLSearchParams({ data: query }),
        signal,
      })

      if (!response.ok) {
        failures.push(`${host}: HTTP ${response.status}`)
        continue
      }

      const result = await response.json() as OverpassResponse
      if (!Array.isArray(result.elements)) {
        failures.push(`${host}: ข้อมูลสนามไม่ถูกต้อง`)
        continue
      }
      return parseElements(result.elements, '')
    } catch (reason) {
      if (signal.aborted) throw reason
      failures.push(`${host}: ${reason instanceof Error ? reason.message : 'network error'}`)
    }
  }

  throw new Error(`โหลดข้อมูลสนามจาก OpenStreetMap ไม่สำเร็จ (${failures.join('; ')})`)
}

export async function fetchProvinceCourts(province: Province, signal: AbortSignal): Promise<Court[]> {
  const areaName = PROVINCE_NAMES[province]
  const query = `
    [out:json][timeout:25];
    area["admin_level"="4"]["name"~"^(${areaName})$"]->.province;
    (
      nwr["sport"~"(^|;)basketball(;|$)"](area.province);
      nwr["basketball"~"^(yes|hoop)$"](area.province);
    );
    out center tags;
  `
  const courts = await queryOverpass(query, signal)
  return courts.map((court) => ({
    ...court,
    province,
  }))
}

export async function fetchNearbyCourts(position: Position, signal: AbortSignal): Promise<Court[]> {
  const radiusKm = 20
  const latOffset = radiusKm / 111
  const lngOffset = radiusKm / (111 * Math.cos(position.lat * Math.PI / 180))
  const south = position.lat - latOffset
  const north = position.lat + latOffset
  const west = position.lng - lngOffset
  const east = position.lng + lngOffset
  const bounds = `${south},${west},${north},${east}`
  const query = `
    [out:json][timeout:25];
    (
      nwr["sport"~"(^|;)basketball(;|$)"](${bounds});
      nwr["basketball"~"^(yes|hoop)$"](${bounds});
    );
    out center tags;
  `
  return queryOverpass(query, signal)
}
