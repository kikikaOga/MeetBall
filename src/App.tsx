import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { onAuthStateChanged, type User } from 'firebase/auth'
import {
  collection,
  doc,
  limitToLast,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import CourtComments from './UI/app/CourtComments'
import { fetchNearbyCourts, fetchProvinceCourts, filterProvinces, type Court, type Position, type Province } from './lib/openStreetMap'
import { firebaseAuth, firestore } from './lib/firebase'
import './App.css'

const supportsGeolocation = typeof navigator !== 'undefined' && Boolean(navigator.geolocation)

type ChatRoom = {
  courtId: string
  courtName: string
  lastMessage: string
  updatedAt: Timestamp
  lastReadAt: Timestamp | null
}

type ChatMessage = {
  id: string
  authorUid: string
  authorName: string
  body: string
  createdAt: Timestamp
}

type ChatRoomsResult = { uid: string; rooms: ChatRoom[] }
type ChatMessagesResult = { key: string; messages: ChatMessage[] }
type ChatError = { key: string; message: string }
type ChatUnreadResult = { uid: string; counts: Record<string, number> }
type ChatUnreadErrors = { uid: string; errors: Record<string, string> }

const EMPTY_CHAT_ROOMS: ChatRoom[] = []

function getChatCollection(courtId: string) {
  if (!firestore) throw new Error('ยังไม่ได้ตั้งค่า Firebase Firestore')
  return collection(firestore, 'courtChats', encodeURIComponent(courtId), 'messages')
}

function getUserChatCollection(uid: string) {
  if (!firestore) throw new Error('ยังไม่ได้ตั้งค่า Firebase Firestore')
  return collection(firestore, 'users', uid, 'courtChats')
}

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
  const [user, setUser] = useState<User | null>(firebaseAuth?.currentUser ?? null)
  const [province, setProvince] = useState<Province | null>(null)
  const [provinceSearch, setProvinceSearch] = useState('')
  const [provinceListOpen, setProvinceListOpen] = useState(false)
  const [activeProvinceIndex, setActiveProvinceIndex] = useState(-1)
  const [me, setMe] = useState<Position | null>(null)
  const [locationReady, setLocationReady] = useState(!supportsGeolocation)
  const [courts, setCourts] = useState<Court[]>([])
  const [activeCourt, setActiveCourt] = useState<Pick<Court, 'id' | 'name'> | null>(null)
  const [status, setStatus] = useState(
    supportsGeolocation
      ? 'กำลังขอตำแหน่งเพื่อค้นหาสนามใกล้คุณ…'
      : 'เบราว์เซอร์นี้หาตำแหน่งไม่ได้ กำลังแสดงผลการค้นหาทั่วไปแทน',
  )
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [retry, setRetry] = useState(0)
  const [chatRoomsResult, setChatRoomsResult] = useState<ChatRoomsResult | null>(null)
  const [chatMessagesResult, setChatMessagesResult] = useState<ChatMessagesResult | null>(null)
  const [chatUnreadResult, setChatUnreadResult] = useState<ChatUnreadResult | null>(null)
  const [inboxErrorResult, setInboxErrorResult] = useState<ChatError | null>(null)
  const [messagesErrorResult, setMessagesErrorResult] = useState<ChatError | null>(null)
  const [chatUnreadErrors, setChatUnreadErrors] = useState<ChatUnreadErrors | null>(null)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [inChat, setInChat] = useState(false)
  const [inDonate, setInDonate] = useState(false)
  const [liked, setLiked] = useState<string[]>([])
  const provincePickerRef = useRef<HTMLDivElement>(null)
  const userId = user?.uid ?? null
  const activeCourtId = activeCourt?.id ?? null
  const messageKey = userId && activeCourtId ? `${userId}:${activeCourtId}` : null
  const chatRooms = userId && chatRoomsResult?.uid === userId
    ? chatRoomsResult.rooms
    : EMPTY_CHAT_ROOMS
  const hasActiveChatRoom = Boolean(
    activeCourtId && chatRooms.some((room) => room.courtId === activeCourtId),
  )
  const unreadCounts = userId && chatUnreadResult?.uid === userId ? chatUnreadResult.counts : {}
  const chatMessages = messageKey && chatMessagesResult?.key === messageKey
    ? chatMessagesResult.messages
    : []
  const inboxError = userId && inboxErrorResult?.key === userId ? inboxErrorResult.message : ''
  const messagesError = messageKey && messagesErrorResult?.key === messageKey
    ? messagesErrorResult.message
    : ''
  const unreadErrors = userId && chatUnreadErrors?.uid === userId
    ? Object.values(chatUnreadErrors.errors)
    : []
  const unreadTotal = chatRooms.reduce(
    (total, room) => total + (inChat && activeCourtId === room.courtId ? 0 : unreadCounts[room.courtId] ?? 0),
    0,
  )
  const chatLoading = Boolean(
    firestore && userId && chatRoomsResult?.uid !== userId && inboxErrorResult?.key !== userId,
  )
  const messagesLoading = Boolean(
    firestore && messageKey && chatMessagesResult?.key !== messageKey && messagesErrorResult?.key !== messageKey,
  )

  useEffect(() => {
    if (!firebaseAuth) return
    return onAuthStateChanged(firebaseAuth, (user) => {
      setAuthState(user ? 'signed-in' : 'signed-out')
      setUser(user)
    })
  }, [])

  useEffect(() => {
    if (!firestore || !userId) return
    const roomsQuery = query(getUserChatCollection(userId), orderBy('updatedAt', 'desc'))
    return onSnapshot(
      roomsQuery,
      (snapshot) => {
        try {
          const rooms = snapshot.docs.map((roomDoc) => {
            const room = roomDoc.data({ serverTimestamps: 'estimate' })
            if (
              typeof room.courtId !== 'string'
              || typeof room.courtName !== 'string'
              || typeof room.lastMessage !== 'string'
              || !(room.updatedAt instanceof Timestamp)
              || (room.lastReadAt !== undefined && !(room.lastReadAt instanceof Timestamp))
            ) {
              throw new Error('ข้อมูลห้องแชตใน Firestore ไม่ถูกต้อง')
            }
            return {
              courtId: room.courtId,
              courtName: room.courtName,
              lastMessage: room.lastMessage,
              updatedAt: room.updatedAt,
              lastReadAt: room.lastReadAt ?? null,
            }
          })
          setChatRoomsResult({ uid: userId, rooms })
          setInboxErrorResult(null)
        } catch (reason) {
          setInboxErrorResult({
            key: userId,
            message: reason instanceof Error ? reason.message : 'โหลดรายชื่อห้องแชตไม่สำเร็จ',
          })
        }
      },
      (reason) => {
        setInboxErrorResult({ key: userId, message: `โหลดรายชื่อห้องแชตไม่สำเร็จ: ${reason.message}` })
      },
    )
  }, [userId])

  useEffect(() => {
    if (!firestore || !userId) return
    const unsubscribe = chatRooms.map((room) => {
      const lastReadAt = room.lastReadAt ?? room.updatedAt
      const unreadQuery = query(
        getChatCollection(room.courtId),
        where('createdAt', '>', lastReadAt),
        orderBy('createdAt', 'asc'),
      )
      return onSnapshot(
        unreadQuery,
        (snapshot) => {
          const count = snapshot.docs.reduce((total, messageDoc) => (
            messageDoc.data().authorUid === userId ? total : total + 1
          ), 0)
          setChatUnreadResult((current) => ({
            uid: userId,
            counts: {
              ...(current?.uid === userId ? current.counts : {}),
              [room.courtId]: count,
            },
          }))
          setChatUnreadErrors((current) => {
            const errors = { ...(current?.uid === userId ? current.errors : {}) }
            delete errors[room.courtId]
            return { uid: userId, errors }
          })
        },
        (reason) => {
          setChatUnreadErrors((current) => ({
            uid: userId,
            errors: {
              ...(current?.uid === userId ? current.errors : {}),
              [room.courtId]: reason.message,
            },
          }))
        },
      )
    })
    return () => unsubscribe.forEach((stop) => stop())
  }, [chatRooms, userId])

  useEffect(() => {
    if (!firestore || !userId || !activeCourtId || !messageKey) return
    const messagesQuery = query(getChatCollection(activeCourtId), orderBy('createdAt', 'asc'), limitToLast(100))
    return onSnapshot(
      messagesQuery,
      (snapshot) => {
        try {
          const messages = snapshot.docs.map((messageDoc) => {
            const message = messageDoc.data({ serverTimestamps: 'estimate' })
            if (
              typeof message.authorUid !== 'string'
              || typeof message.authorName !== 'string'
              || typeof message.body !== 'string'
              || !(message.createdAt instanceof Timestamp)
            ) {
              throw new Error('ข้อมูลข้อความใน Firestore ไม่ถูกต้อง')
            }
            return {
              id: messageDoc.id,
              authorUid: message.authorUid,
              authorName: message.authorName,
              body: message.body,
              createdAt: message.createdAt,
            }
          })
          const receivedNewMessage = snapshot.docChanges().some((change) => (
            change.type === 'added'
            && change.doc.data({ serverTimestamps: 'estimate' }).authorUid !== userId
          ))
          if (receivedNewMessage && hasActiveChatRoom) {
            void updateDoc(
              doc(getUserChatCollection(userId), encodeURIComponent(activeCourtId)),
              { lastReadAt: serverTimestamp() },
            ).catch((reason: unknown) => {
              setMessagesErrorResult({
                key: messageKey,
                message: reason instanceof Error ? reason.message : 'อัปเดตสถานะอ่านข้อความไม่สำเร็จ',
              })
            })
          }
          setChatMessagesResult({ key: messageKey, messages })
          setMessagesErrorResult(null)
        } catch (reason) {
          setMessagesErrorResult({
            key: messageKey,
            message: reason instanceof Error ? reason.message : 'โหลดข้อความไม่สำเร็จ',
          })
        }
      },
      (reason) => {
        setMessagesErrorResult({ key: messageKey, message: `โหลดข้อความไม่สำเร็จ: ${reason.message}` })
      },
    )
  }, [activeCourtId, hasActiveChatRoom, messageKey, userId])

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

  async function send(e: FormEvent) {
    e.preventDefault()
    const body = text.trim()
    const currentUser = firebaseAuth?.currentUser
    if (!firestore || !currentUser || !activeCourt || !body || sending) return
    const authorName = currentUser.displayName?.trim()
    const key = `${currentUser.uid}:${activeCourt.id}`
    if (!authorName) {
      setMessagesErrorResult({ key, message: 'กรุณาตั้งชื่อผู้ใช้ก่อนส่งข้อความ' })
      return
    }

    setSending(true)
    setMessagesErrorResult(null)
    try {
      const batch = writeBatch(firestore)
      const messageRef = doc(getChatCollection(activeCourt.id))
      const roomRef = doc(getUserChatCollection(currentUser.uid), encodeURIComponent(activeCourt.id))
      batch.set(messageRef, {
        authorUid: currentUser.uid,
        authorName,
        body,
        createdAt: serverTimestamp(),
      })
      batch.set(roomRef, {
        courtId: activeCourt.id,
        courtName: activeCourt.name,
        lastMessage: body,
        updatedAt: serverTimestamp(),
        lastReadAt: serverTimestamp(),
      })
      await batch.commit()
      setText('')
    } catch (reason) {
      setMessagesErrorResult({
        key,
        message: reason instanceof Error ? reason.message : 'ส่งข้อความไม่สำเร็จ',
      })
    } finally {
      setSending(false)
    }
  }

  function openChat(court: Pick<Court, 'id' | 'name'>) {
    const currentUser = firebaseAuth?.currentUser
    if (firestore && currentUser && chatRooms.some((room) => room.courtId === court.id)) {
      void updateDoc(
        doc(getUserChatCollection(currentUser.uid), encodeURIComponent(court.id)),
        { lastReadAt: serverTimestamp() },
      ).catch((reason: unknown) => {
        setMessagesErrorResult({
          key: `${currentUser.uid}:${court.id}`,
          message: reason instanceof Error ? reason.message : 'อัปเดตสถานะอ่านข้อความไม่สำเร็จ',
        })
      })
    }
    setActiveCourt(court)
    setInChat(true)
    setInDonate(false)
    window.scrollTo(0, 0)
  }

  return (
    <main className="page app">
      <header className="top">
        <h1>ชู้ตไหนดี</h1>
        <Link className="btn" to="/login">
          {authState === 'signed-out' ? 'เข้าสู่ระบบ' : 'โปรไฟล์'}
        </Link>
      </header>

      {inDonate ? (
        <section className="donate">
          <span className="donate-icon" aria-hidden="true">💛</span>
          <h2>Donate ให้ MeetBall</h2>
          <p>ขอบคุณที่อยากสนับสนุนการพัฒนา MeetBall</p>
          <p className="muted">กำลังเตรียมช่องทางบริจาค ขณะนี้ยังไม่สามารถทำรายการบริจาคจากหน้านี้ได้</p>
        </section>
      ) : inChat && activeCourt ? (
        <section className="chat">
          <header className="chat-header">
            <button type="button" onClick={() => setActiveCourt(null)} aria-label="กลับไปยังรายการแชต">←</button>
            <h2>{activeCourt.name}</h2>
          </header>
          <div className="messages" aria-live="polite" aria-busy={messagesLoading}>
            {messagesLoading && <p className="muted">กำลังโหลดข้อความ…</p>}
            {!messagesLoading && chatMessages.length === 0 && !messagesError
              && <p className="muted">ยังไม่มีข้อความในห้องนี้ เริ่มทักทายสนามนี้ได้เลย</p>}
            {chatMessages.map((message) => (
              <p
                key={message.id}
                className={`bubble ${message.authorUid === user?.uid ? 'bubble-own' : 'bubble-other'}`}
              >
                <strong>{message.authorUid === user?.uid ? 'คุณ' : message.authorName}</strong>
                <br />
                {message.body}
              </p>
            ))}
          </div>
          {messagesError && <p role="alert" className="status-error">{messagesError}</p>}
          {user ? (
            <form onSubmit={(e) => void send(e)}>
              <input
                aria-label="ข้อความ"
                maxLength={1000}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="ส่งข้อความ"
              />
              <button className="btn" disabled={sending || !text.trim()}>{sending ? 'กำลังส่ง…' : 'ส่ง'}</button>
            </form>
          ) : (
            <p className="muted"><Link to="/login">เข้าสู่ระบบ</Link> เพื่ออ่านข้อความและร่วมแชต</p>
          )}
        </section>
      ) : inChat ? (
        <section className="inbox">
          <h2>แชต</h2>
          {authState === 'loading' && <p className="muted">กำลังตรวจสอบบัญชี…</p>}
          {authState === 'signed-out' && (
            <p className="muted"><Link to="/login">เข้าสู่ระบบ</Link> เพื่อดูห้องแชตและเริ่มคุยกับคนที่สนาม</p>
          )}
          {authState === 'signed-in' && (
            <>
              {chatLoading && <p className="muted">กำลังโหลดห้องแชต…</p>}
              {inboxError && <p role="alert" className="status-error">{inboxError}</p>}
              {unreadErrors.map((message, index) => (
                <p key={`${index}:${message}`} role="alert" className="status-error">
                  โหลดจำนวนข้อความที่ยังไม่อ่านไม่สำเร็จ: {message}
                </p>
              ))}
              {!chatLoading && !inboxError && chatRooms.length === 0 && (
                <p className="inbox-empty">ไม่เคยไปเล่นไหนเลย

</p>
              )}
              <div className="inbox-list">
                {chatRooms.map((room) => (
                  <button
                    className="inbox-room"
                    key={room.courtId}
                    onClick={() => openChat({ id: room.courtId, name: room.courtName })}
                  >
                    <span className="ring" aria-hidden="true">🏀</span>
                    <span className="inbox-room-copy">
                      <strong>{room.courtName}</strong>
                      <small>{room.lastMessage}</small>
                    </span>
                    {(unreadCounts[room.courtId] ?? 0) > 0 && (
                      <span className="notification-badge" aria-label={`${unreadCounts[room.courtId]} ข้อความยังไม่อ่าน`}>
                        {unreadCounts[room.courtId] > 99 ? '99+' : unreadCounts[room.courtId]}
                      </span>
                    )}
                    <time>{room.updatedAt.toDate().toLocaleDateString('th-TH')}</time>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
      ) : (
        <>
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
        <button aria-pressed={!inChat && !inDonate} onClick={() => {
          setActiveCourt(null)
          setInChat(false)
          setInDonate(false)
        }}>หน้าหลัก</button>
        <button aria-pressed={inChat} onClick={() => {
          setActiveCourt(null)
          setInDonate(false)
          setInChat(true)
        }}>
          แชต
          {unreadTotal > 0 && (
            <span className="notification-badge" aria-label={`${unreadTotal} ข้อความยังไม่อ่าน`}>
              {unreadTotal > 99 ? '99+' : unreadTotal}
            </span>
          )}
        </button>
        <button aria-pressed={inDonate} onClick={() => {
          setActiveCourt(null)
          setInChat(false)
          setInDonate(true)
        }}>Donate</button>
      </nav>
    </main>
  )
}