const PROVINCE_NAMES = {
  'กรุงเทพฯ': 'กรุงเทพมหานคร|Bangkok',
  กระบี่: 'กระบี่|Krabi',
  กาญจนบุรี: 'กาญจนบุรี|Kanchanaburi',
  กาฬสินธุ์: 'กาฬสินธุ์|Kalasin',
  กำแพงเพชร: 'กำแพงเพชร|Kamphaeng Phet',
  ขอนแก่น: 'ขอนแก่น|Khon Kaen',
  จันทบุรี: 'จันทบุรี|Chanthaburi',
  ฉะเชิงเทรา: 'ฉะเชิงเทรา|Chachoengsao',
  ชลบุรี: 'ชลบุรี|Chon Buri|Chonburi',
  ชัยนาท: 'ชัยนาท|Chai Nat',
  ชัยภูมิ: 'ชัยภูมิ|Chaiyaphum',
  ชุมพร: 'ชุมพร|Chumphon',
  เชียงราย: 'เชียงราย|Chiang Rai',
  เชียงใหม่: 'เชียงใหม่|Chiang Mai',
  ตรัง: 'ตรัง|Trang',
  ตราด: 'ตราด|Trat',
  ตาก: 'ตาก|Tak',
  นครนายก: 'นครนายก|Nakhon Nayok',
  นครปฐม: 'นครปฐม|Nakhon Pathom',
  นครพนม: 'นครพนม|Nakhon Phanom',
  นครราชสีมา: 'นครราชสีมา|Nakhon Ratchasima|Korat',
  นครศรีธรรมราช: 'นครศรีธรรมราช|Nakhon Si Thammarat',
  นครสวรรค์: 'นครสวรรค์|Nakhon Sawan',
  นนทบุรี: 'นนทบุรี|Nonthaburi',
  นราธิวาส: 'นราธิวาส|Narathiwat',
  น่าน: 'น่าน|Nan',
  บึงกาฬ: 'บึงกาฬ|Bueng Kan',
  บุรีรัมย์: 'บุรีรัมย์|Buri Ram|Buriram',
  ปทุมธานี: 'ปทุมธานี|Pathum Thani',
  ประจวบคีรีขันธ์: 'ประจวบคีรีขันธ์|Prachuap Khiri Khan',
  ปราจีนบุรี: 'ปราจีนบุรี|Prachin Buri',
  ปัตตานี: 'ปัตตานี|Pattani',
  พระนครศรีอยุธยา: 'พระนครศรีอยุธยา|Phra Nakhon Si Ayutthaya|Ayutthaya',
  พะเยา: 'พะเยา|Phayao',
  พังงา: 'พังงา|Phang Nga',
  พัทลุง: 'พัทลุง|Phatthalung',
  พิจิตร: 'พิจิตร|Phichit',
  พิษณุโลก: 'พิษณุโลก|Phitsanulok',
  เพชรบุรี: 'เพชรบุรี|Phetchaburi',
  เพชรบูรณ์: 'เพชรบูรณ์|Phetchabun',
  แพร่: 'แพร่|Phrae',
  ภูเก็ต: 'ภูเก็ต|Phuket',
  มหาสารคาม: 'มหาสารคาม|Maha Sarakham',
  มุกดาหาร: 'มุกดาหาร|Mukdahan',
  แม่ฮ่องสอน: 'แม่ฮ่องสอน|Mae Hong Son',
  ยโสธร: 'ยโสธร|Yasothon',
  ยะลา: 'ยะลา|Yala',
  ร้อยเอ็ด: 'ร้อยเอ็ด|Roi Et',
  ระนอง: 'ระนอง|Ranong',
  ระยอง: 'ระยอง|Rayong',
  ราชบุรี: 'ราชบุรี|Ratchaburi',
  ลพบุรี: 'ลพบุรี|Lop Buri|Lopburi',
  ลำปาง: 'ลำปาง|Lampang',
  ลำพูน: 'ลำพูน|Lamphun',
  เลย: 'เลย|Loei',
  ศรีสะเกษ: 'ศรีสะเกษ|Si Sa Ket|Sisaket',
  สกลนคร: 'สกลนคร|Sakon Nakhon',
  สงขลา: 'สงขลา|Songkhla',
  สตูล: 'สตูล|Satun',
  สมุทรปราการ: 'สมุทรปราการ|Samut Prakan',
  สมุทรสงคราม: 'สมุทรสงคราม|Samut Songkhram',
  สมุทรสาคร: 'สมุทรสาคร|Samut Sakhon',
  สระแก้ว: 'สระแก้ว|Sa Kaeo',
  สระบุรี: 'สระบุรี|Saraburi',
  สิงห์บุรี: 'สิงห์บุรี|Sing Buri',
  สุโขทัย: 'สุโขทัย|Sukhothai',
  สุพรรณบุรี: 'สุพรรณบุรี|Suphan Buri',
  สุราษฎร์ธานี: 'สุราษฎร์ธานี|Surat Thani',
  สุรินทร์: 'สุรินทร์|Surin',
  หนองคาย: 'หนองคาย|Nong Khai',
  หนองบัวลำภู: 'หนองบัวลำภู|Nong Bua Lam Phu',
  อ่างทอง: 'อ่างทอง|Ang Thong',
  อุดรธานี: 'อุดรธานี|Udon Thani',
  อุทัยธานี: 'อุทัยธานี|Uthai Thani',
  อุตรดิตถ์: 'อุตรดิตถ์|Uttaradit',
  อุบลราชธานี: 'อุบลราชธานี|Ubon Ratchathani',
  อำนาจเจริญ: 'อำนาจเจริญ|Amnat Charoen',
} as const

export type Province = keyof typeof PROVINCE_NAMES
export const PROVINCES = Object.keys(PROVINCE_NAMES) as Province[]

export function filterProvinces(search: string): Province[] {
  const normalizedSearch = search.trim().toLocaleLowerCase()
  if (!normalizedSearch) return PROVINCES
  return PROVINCES.filter((province) => (
    `${province} ${PROVINCE_NAMES[province]}`.toLocaleLowerCase().includes(normalizedSearch)
  ))
}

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
  'https://overpass.openstreetmap.fr/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]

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
    (
      area["admin_level"="4"]["name"~"(${areaName})",i];
      area["admin_level"="4"]["name:th"~"(${areaName})",i];
      area["admin_level"="4"]["name:en"~"(${areaName})",i];
    )->.province;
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
