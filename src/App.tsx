import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { onAuthStateChanged } from 'firebase/auth'
import CourtComments from './UI/app/CourtComments'
import { fetchNearbyCourts, fetchProvinceCourts, filterProvinces, type Court, type Position, type Province } from './lib/openStreetMap'
import { firebaseAuth } from './lib/firebase'
import './App.css'

const supportsGeolocation = typeof navigator !== 'undefined' && Boolean(navigator.geolocation)

// ระยะทางเส้นตรง (กม.)
function distance(a: Position, b: Position) {
  const r = Math.PI / 180
  const x = (b.lng - a.lng) * r * Math.cos(((a.lat + b.lat) / 2) * r)
  const y = (b.lat - a.lat) * r
  return Math.hypot(x, y) * 6371
}

export default function App() {
  const [authState, setAuthState] = useState<'loading' | 'signed-in' | 'signed-out'>(
    firebaseAuth ? 'loading' : 'signed-out',
  )
  const [province, setProvince] = useState<Province | null>(null)
  const [provinceSearch, setProvinceSearch] = useState('')
  const [provinceListOpen, setProvinceListOpen] = useState(false)
  const [activeProvinceIndex, setActiveProvinceIndex] = useState(-1)
  const [me, setMe] = useState<Position | null>(null)
  const [locationReady, setLocationReady] = useState(!supportsGeolocation)
  const [courts, setCourts] = useState<Court[]>([])
  const [activeCourt, setActiveCourt] = useState<Court | null>(null)
  const [status, setStatus] = useState(
    supportsGeolocation
      ? 'กำลังขอตำแหน่งเพื่อค้นหาสนามใกล้คุณ…'
      : 'เบราว์เซอร์นี้หาตำแหน่งไม่ได้ กำลังแสดงผลการค้นหาทั่วไปแทน',
  )
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [retry, setRetry] = useState(0)
  const [chats, setChats] = useState<Record<string, string[]>>({})
  const [text, setText] = useState('')
  const [inChat, setInChat] = useState(false)
  const [liked, setLiked] = useState<string[]>([])
  const provincePickerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!firebaseAuth) return
    return onAuthStateChanged(firebaseAuth, (user) => {
      setAuthState(user ? 'signed-in' : 'signed-out')
    })
  }, [])

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setMe({ lat: position.coords.latitude, lng: position.coords.longitude })
        setStatus('กำลังค้นหาสนามจริงใกล้คุณ…')
        setLocationReady(true)
      },
      () => {
        setStatus('เข้าถึงตำแหน่งไม่ได้ กำลังแสดงผลการค้นหาทั่วไปแทน')
        setLocationReady(true)
      },
      { enableHighAccuracy: false, maximumAge: 300000, timeout: 10000 },
    )
  }, [])

  useEffect(() => {
    if (!locationReady && province === null) return
    const controller = new AbortController()
    let current = true

    async function loadCourts() {
      setLoading(true)
      setError('')
      setCourts([])
      if (me) setStatus('')
      try {
        const found = province
          ? await fetchProvinceCourts(province, controller.signal)
          : me
            ? await fetchNearbyCourts(me, controller.signal)
            : (await Promise.all([
                fetchProvinceCourts('กรุงเทพฯ', controller.signal),
                fetchProvinceCourts('นนทบุรี', controller.signal),
              ])).flat()
        if (current) setCourts([...new Map(found.map((court) => [court.id, court])).values()])
      } catch (reason) {
        if (current && !controller.signal.aborted) {
          setError(reason instanceof Error ? reason.message : 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ')
        }
      } finally {
        if (current) setLoading(false)
      }
    }

    void loadCourts()
    return () => {
      current = false
      controller.abort()
    }
  }, [province, me, locationReady, retry])

  useEffect(() => {
    function closeProvinceList(event: PointerEvent) {
      if (event.target instanceof Node && !provincePickerRef.current?.contains(event.target)) {
        setProvinceListOpen(false)
      }
    }

    document.addEventListener('pointerdown', closeProvinceList)
    return () => document.removeEventListener('pointerdown', closeProvinceList)
  }, [])

  const sortedCourts = [...courts].sort((a, b) => me ? distance(me, a) - distance(me, b) : a.name.localeCompare(b.name, 'th'))
  const matchingProvinces = filterProvinces(provinceSearch)

  function chooseProvince(selectedProvince: Province) {
    setProvince(selectedProvince)
    setProvinceSearch('')
    setProvinceListOpen(false)
    setActiveProvinceIndex(-1)
    setStatus('')
  }

  function locate() {
    setProvince(null)
    setProvinceSearch('')
    setProvinceListOpen(false)
    if (!navigator.geolocation) {
      setStatus('เบราว์เซอร์นี้หาตำแหน่งไม่ได้ ลองเลือกจังหวัดแทน')
      return setLocationReady(true)
    }
    setStatus('กำลังหาตำแหน่ง…')
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setMe({ lat: p.coords.latitude, lng: p.coords.longitude })
        setProvince(null)
        setStatus('กำลังค้นหาสนามจริงใกล้คุณ…')
        setLocationReady(true)
      },
      () => {
        setStatus('หาตำแหน่งไม่ได้ อนุญาตการเข้าถึงตำแหน่ง หรือเลือกจังหวัดแทน')
        setLocationReady(true)
      },
      { enableHighAccuracy: false, maximumAge: 300000, timeout: 10000 },
    )
  }

  function send(e: FormEvent) {
    e.preventDefault()
    if (!text.trim() || !activeCourt) return
    setChats((current) => ({
      ...current,
      [activeCourt.id]: [...(current[activeCourt.id] ?? []), text.trim()],
    }))
    setText('')
  }

  function openChat(court: Court) {
    setActiveCourt(court)
    setInChat(true)
    window.scrollTo(0, 0)
  }

  return (
    <main className="page app">
      <header className="top">
        <h1>ชู้ตไหนดี</h1>
        {authState === 'signed-out' && <Link className="btn" to="/login">เข้าสู่ระบบ</Link>}
      </header>

      {inChat && activeCourt ? (
        <section className="chat">
          <h2>{activeCourt.name}</h2>
          <div className="messages" aria-live="polite">
            {chats[activeCourt.id]?.length
              ? chats[activeCourt.id].map((m, i) => <p key={i} className="bubble">{m}</p>)
              : <p className="muted">ยังไม่มีใครทัก ลองถามว่า “เย็นนี้มีใครไปบ้าง?”</p>}
          </div>
          <form onSubmit={send}>
            <input aria-label="ข้อความ" value={text} onChange={(e) => setText(e.target.value)} placeholder="ส่งข้อความ" />
            <button className="btn">ส่ง</button>
          </form>
        </section>
      ) : (
        <>
          <nav className="stories" aria-label="ห้องแชตสนาม">
            {sortedCourts.map((c) => (
              <button key={c.id} onClick={() => openChat(c)}>
                <span className="ring">🏀</span>
                <small title={c.name}>{c.name}</small>
              </button>
            ))}
          </nav>

          <div className="filters">
            <button className="btn" aria-pressed={province === null} onClick={locate}>ใกล้ฉัน</button>
            <div className="province-picker" ref={provincePickerRef}>
              <input
                type="search"
                role="combobox"
                aria-label="ค้นหาจังหวัด"
                aria-haspopup="listbox"
                aria-autocomplete="list"
                aria-expanded={provinceListOpen}
                aria-controls={provinceListOpen ? 'province-options' : undefined}
                aria-activedescendant={
                  provinceListOpen && matchingProvinces[activeProvinceIndex]
                    ? `province-option-${activeProvinceIndex}`
                    : undefined
                }
                placeholder={province ? `ค้นหาจังหวัด (เลือกอยู่: ${province})` : 'ค้นหาหรือเลือกจังหวัด'}
                value={provinceSearch}
                onFocus={() => {
                  setProvinceListOpen(true)
                  setActiveProvinceIndex(-1)
                }}
                onChange={(e) => {
                  setProvinceSearch(e.target.value)
                  setProvinceListOpen(true)
                  setActiveProvinceIndex(0)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' && matchingProvinces.length > 0) {
                    e.preventDefault()
                    setProvinceListOpen(true)
                    setActiveProvinceIndex((index) => Math.min(index + 1, matchingProvinces.length - 1))
                  } else if (e.key === 'ArrowUp' && matchingProvinces.length > 0) {
                    e.preventDefault()
                    setProvinceListOpen(true)
                    setActiveProvinceIndex((index) => (
                      index <= 0 ? matchingProvinces.length - 1 : index - 1
                    ))
                  } else if (e.key === 'Enter' && matchingProvinces.length > 0) {
                    e.preventDefault()
                    chooseProvince(matchingProvinces[activeProvinceIndex] ?? matchingProvinces[0])
                  } else if (e.key === 'Escape') {
                    setProvinceListOpen(false)
                  }
                }}
              />
              {provinceListOpen && (
                <div className="province-options" id="province-options" role="listbox" aria-label="จังหวัด">
                  {matchingProvinces.length > 0
                    ? matchingProvinces.map((option, index) => (
                        <button
                          key={option}
                          id={`province-option-${index}`}
                          type="button"
                          role="option"
                          aria-selected={province === option}
                          data-active={activeProvinceIndex === index}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => chooseProvince(option)}
                        >
                          {option}
                        </button>
                      ))
                    : <p className="province-empty">ไม่พบจังหวัดที่ค้นหา</p>}
                </div>
              )}
            </div>
          </div>
          <p role="status" className="muted">{status}</p>
          {loading && <p role="status" className="muted">กำลังค้นหาสนามบาสจาก OpenStreetMap…</p>}
          {error && (
            <p role="alert" className="status-error">
              โหลดข้อมูลสนามไม่สำเร็จ: {error}{' '}
              <button className="btn" onClick={() => setRetry((value) => value + 1)}>ลองอีกครั้ง</button>
            </p>
          )}

          <div className="feed">
          {sortedCourts.map((c) => (
            <article key={c.id} className="post">
              <header>
                <span className="ring">🏀</span>
                <div>
                  <strong>{c.name}</strong>
                  <small>{c.province}{me && `, ห่าง ${distance(me, c).toFixed(1)} กม.`}</small>
                </div>
              </header>
              <div className="photo" role="img" aria-label="ภาพลายเส้นสนามบาส" />
              <div className="post-actions">
                <button
                  aria-label="ถูกใจ"
                  aria-pressed={liked.includes(c.id)}
                  onClick={() => setLiked(liked.includes(c.id) ? liked.filter((i) => i !== c.id) : [...liked, c.id])}
                >
                  {liked.includes(c.id) ? '♥' : '♡'}
                </button>
                <button onClick={() => openChat(c)}>💬 เข้าห้องแชต</button>
              </div>
              <p>{c.info}</p>
              <a className="map-link" href={`https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lng}#map=18/${c.lat}/${c.lng}`} target="_blank" rel="noreferrer">
                ดูตำแหน่งบนแผนที่
              </a>
              <CourtComments courtId={c.id} />
            </article>
          ))}
          {!loading && !error && sortedCourts.length === 0 && <p className="muted">ไม่พบข้อมูลสนามบาสในพื้นที่นี้</p>}
          </div>
          <p className="attribution">
            ข้อมูลแผนที่ © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>
          </p>
        </>
      )}

      <nav className="tabs">
        <button aria-pressed={!inChat} onClick={() => setInChat(false)}>หน้าหลัก</button>
        <button aria-pressed={inChat} onClick={() => setInChat(Boolean(activeCourt))}>แชต</button>
        <Link to="/login">โปรไฟล์</Link>
      </nav>
    </main>
  )
}