import { useState, type FormEvent } from 'react'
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

function Ball() {
  return (
    <svg className="ball" viewBox="0 0 120 120" aria-hidden="true">
      <path className="fill" d="M62 9c29 1 50 24 49 53-2 30-24 49-52 49C30 110 9 89 10 59 11 31 33 8 62 9Z" />
      <path d="M60 10c-4 30 3 70-1 100M11 62c30-5 66 3 99-2M26 24c22 18 24 54 1 73M95 23c-23 17-25 55-2 75" />
    </svg>
  )
}

export default function App() {
  const [province, setProvince] = useState('ทั้งหมด')
  const [me, setMe] = useState<Pos | null>(null)
  const [status, setStatus] = useState('')
  const [activeId, setActiveId] = useState(1)
  const [chats, setChats] = useState<Record<number, string[]>>({})
  const [text, setText] = useState('')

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

  return (
    <main className="page">
      <header className="hero">
        <div>
          <h1>วันนี้ไปชู้ตที่ไหนดี?</h1>
          <p>หาสนามบาสใกล้คุณ แล้วทักเพื่อนร่วมสนามก่อนออกจากบ้าน</p>
          <div className="actions">
            <button className="btn" onClick={locate}>หาสนามใกล้ฉัน</button>
            <select aria-label="เลือกจังหวัด" value={province} onChange={(e) => setProvince(e.target.value)}>
              <option>ทั้งหมด</option>
              <option>นนทบุรี</option>
              <option>กรุงเทพฯ</option>
            </select>
          </div>
          <p role="status">{status}</p>
        </div>
        <Ball />
      </header>

      <div className="columns">
        <section>
          <h2>สนามบาส</h2>
          {courts.map((c) => (
            <button key={c.id} className="court" aria-pressed={c.id === activeId} onClick={() => setActiveId(c.id)}>
              <strong>{c.name}</strong>
              <span>{c.province}, {c.info}</span>
              {me && <span>ห่างประมาณ {distance(me, c).toFixed(1)} กม.</span>}
            </button>
          ))}
        </section>

        <section className="chat">
          <h2>ห้องแชต {active.name}</h2>
          <div className="messages" aria-live="polite">
            {chats[activeId]?.length
              ? chats[activeId].map((m, i) => <p key={i} className="bubble">{m}</p>)
              : <p>ยังไม่มีใครทัก ลองถามว่า “เย็นนี้มีใครไปบ้าง?”</p>}
          </div>
          <form onSubmit={send}>
            <input aria-label="ข้อความ" value={text} onChange={(e) => setText(e.target.value)} placeholder="พิมพ์ข้อความ" />
            <button className="btn">ส่ง</button>
          </form>
        </section>
      </div>
    </main>
  )
}