import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import './App.css'

// ข้อมูลสมมติ ภายหลังเปลี่ยนเป็นข้อมูลจาก API
const COURTS = [
  { id: 1, name: 'สนามตัวอย่าง ริมคลอง', province: 'นนทบุรี', lat: 13.91, lng: 100.42, info: 'กลางแจ้ง เปิดไฟถึง 3 ทุ่ม' },
  { id: 2, name: 'สนามตัวอย่าง หน้าตลาด', province: 'นนทบุรี', lat: 13.86, lng: 100.51, info: 'ในร่ม มีค่าบริการ' },
  { id: 3, name: 'สนามตัวอย่าง สวนใหญ่', province: 'กรุงเทพฯ', lat: 13.81, lng: 100.55, info: 'กลางแจ้ง เล่นฟรี' },
]
type Pos = { lat: number; lng: number }

// ระยะทางเส้นตรง (กม.)
function distance(a: Pos, b: Pos) {
  const r = Math.PI / 180
  const x = (b.lng - a.lng) * r * Math.cos(((a.lat + b.lat) / 2) * r)
  const y = (b.lat - a.lat) * r
  return Math.hypot(x, y) * 6371
}

export default function App() {
  const [province, setProvince] = useState('ทั้งหมด')
  const [me, setMe] = useState<Pos | null>(null)
  const [status, setStatus] = useState('')
  const [activeId, setActiveId] = useState(1)
  const [chats, setChats] = useState<Record<number, string[]>>({})
  const [text, setText] = useState('')
  const [inChat, setInChat] = useState(false)
  const [liked, setLiked] = useState<number[]>([])

  const courts = COURTS
    .filter((c) => province === 'ทั้งหมด' || c.province === province)
    .sort((a, b) => (me ? distance(me, a) - distance(me, b) : 0))
  const active = COURTS.find((c) => c.id === activeId)!

  function locate() {
    if (!navigator.geolocation) return setStatus('เบราว์เซอร์นี้หาตำแหน่งไม่ได้ ลองเลือกจังหวัดแทน')
    setStatus('กำลังหาตำแหน่ง…')
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setMe({ lat: p.coords.latitude, lng: p.coords.longitude })
        setProvince('ทั้งหมด')
        setStatus('เรียงจากสนามที่ใกล้คุณที่สุดแล้ว')
      },
      () => setStatus('หาตำแหน่งไม่ได้ อนุญาตการเข้าถึงตำแหน่ง หรือเลือกจังหวัดแทน'),
    )
  }

  function send(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    setChats({ ...chats, [activeId]: [...(chats[activeId] ?? []), text.trim()] })
    setText('')
  }

  function openChat(id: number) {
    setActiveId(id)
    setInChat(true)
    window.scrollTo(0, 0)
  }

  return (
    <main className="page app">
      <header className="top">
        <h1>ชู้ตไหนดี</h1>
        <Link className="btn" to="/login">เข้าสู่ระบบ</Link>
      </header>

      {inChat ? (
        <section className="chat">
          <h2>{active.name}</h2>
          <div className="messages" aria-live="polite">
            {chats[activeId]?.length
              ? chats[activeId].map((m, i) => <p key={i} className="bubble">{m}</p>)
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
            {courts.map((c) => (
              <button key={c.id} onClick={() => openChat(c.id)}>
                <span className="ring">🏀</span>
                <small>{c.name.replace('สนามตัวอย่าง ', '')}</small>
              </button>
            ))}
          </nav>

          <div className="filters">
            <button className="btn" onClick={locate}>ใกล้ฉัน</button>
            <select aria-label="เลือกจังหวัด" value={province} onChange={(e) => setProvince(e.target.value)}>
              <option>ทั้งหมด</option>
              <option>นนทบุรี</option>
              <option>กรุงเทพฯ</option>
            </select>
          </div>
          <p role="status" className="muted">{status}</p>

          <div className="feed">
          {courts.map((c) => (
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
                <button onClick={() => openChat(c.id)}>💬 เข้าห้องแชต</button>
              </div>
              <p>{c.info}</p>
            </article>
          ))}
          </div>
        </>
      )}

      <nav className="tabs">
        <button aria-pressed={!inChat} onClick={() => setInChat(false)}>หน้าหลัก</button>
        <button aria-pressed={inChat} onClick={() => setInChat(true)}>แชต</button>
        <Link to="/login">โปรไฟล์</Link>
      </nav>
    </main>
  )
}