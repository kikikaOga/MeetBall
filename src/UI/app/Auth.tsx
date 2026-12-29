import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = url && key ? createClient(url, key) : null

export default function Auth({ signup = false }: { signup?: boolean }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [show, setShow] = useState(false)
  const [user, setUser] = useState('')

  useEffect(() => {
    const sub = supabase?.auth.onAuthStateChange((_e, s) => setUser(s?.user.email ?? (s ? 'สมาชิก' : '')))
    return () => sub?.data.subscription.unsubscribe()
  }, [])

  const notReady = () => setMessage('ยังไม่ได้ตั้งค่า Supabase ในไฟล์ .env.local')

  async function social(provider: 'google' | 'facebook') {
    if (!supabase) return notReady()
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin } })
    if (error) setMessage(error.message)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return notReady()
    const { data, error } = signup
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password })
    if (error) setMessage(error.message)
    else setMessage(data.session ? 'เข้าสู่ระบบแล้ว' : 'เช็กอีเมลเพื่อยืนยันการสมัคร')
  }

  return (
    <main className="page auth">
      <div className="auth-card">
      <div className="orbit" aria-hidden="true">🏀</div>
      <h1>{signup ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}</h1>
      {user ? (
        <>
          <p>เข้าสู่ระบบในชื่อ {user}</p>
          <button className="btn" onClick={() => supabase?.auth.signOut()}>ออกจากระบบ</button>
        </>
      ) : (
        <>
          <form onSubmit={submit}>
            <input type="email" required aria-label="อีเมล" placeholder="อีเมล" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type={show ? 'text' : 'password'} required minLength={8} aria-label="รหัสผ่าน" placeholder="รหัสผ่านอย่างน้อย 8 ตัว" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="peek" aria-pressed={show} onClick={() => setShow(!show)}>{show ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}</button>
            <button className="btn">{signup ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}</button>
          </form>
          <p className="or">หรือ</p>
          {/* <button className="social" onClick={() => social('google')}>ดำเนินการต่อด้วย Google</button>
          <button className="social" onClick={() => social('facebook')}>ดำเนินการต่อด้วย Facebook</button> */}
          <Link className="btn" to={signup ? '/login' : '/register'}>
            {signup ? 'มีบัญชีแล้ว เข้าสู่ระบบ' : 'ยังไม่มีบัญชี สมัครสมาชิก'}
          </Link>
          <Link className="btn" to="/">กลับหน้าหลัก</Link>
        </>
      )}
      <p role="status">{message}</p>
      </div>
    </main>
  )
}