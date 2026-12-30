import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { FirebaseError } from 'firebase/app'
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { firebaseAuth } from '../../lib/firebase'

export default function Auth({ signup = false }: { signup?: boolean }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [show, setShow] = useState(false)
  const [user, setUser] = useState('')

  useEffect(() => {
    if (!firebaseAuth) return
    return onAuthStateChanged(firebaseAuth, (currentUser) => {
      setUser(currentUser?.email ?? currentUser?.displayName ?? '')
    })
  }, [])

  const notReady = () => setMessage('ยังไม่ได้ตั้งค่า Firebase Web App ในไฟล์ .env.local')

  function authErrorMessage(error: unknown) {
    if (error instanceof FirebaseError) {
      if (error.code === 'auth/email-already-in-use') return 'อีเมลนี้มีบัญชีแล้ว'
      if (error.code === 'auth/invalid-email') return 'รูปแบบอีเมลไม่ถูกต้อง'
      if (error.code === 'auth/invalid-credential') return 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'
      if (error.code === 'auth/weak-password') return 'รหัสผ่านไม่ปลอดภัยพอ'
      if (error.code === 'auth/operation-not-allowed') return 'ยังไม่ได้เปิด Email/Password ใน Firebase Authentication'
    }
    return error instanceof Error ? error.message : 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ'
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!firebaseAuth) return notReady()
    setMessage('')
    try {
      if (signup) {
        await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password)
      } else {
        await signInWithEmailAndPassword(firebaseAuth, email.trim(), password)
      }
      navigate('/', { replace: true })
    } catch (error) {
      setMessage(authErrorMessage(error))
    }
  }

  async function logout() {
    if (!firebaseAuth) return
    try {
      await signOut(firebaseAuth)
    } catch (error) {
      setMessage(authErrorMessage(error))
    }
  }

  return (
    <main className="page auth">
      <div className="auth-card">
      <div className="orbit" aria-hidden="true">🏀</div>
      <h1>{signup ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}</h1>
      {user ? (
        <>
          <p>เข้าสู่ระบบในชื่อ {user}</p>
          <button className="btn" onClick={() => void logout()}>ออกจากระบบ</button>
          <Link className="btn" to="/">กลับหน้าหลัก</Link>
        </>
      ) : (
        <>
          <form onSubmit={submit}>
            <input type="email" required aria-label="อีเมล" placeholder="อีเมล" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input type={show ? 'text' : 'password'} required minLength={8} aria-label="รหัสผ่าน" placeholder="รหัสผ่านอย่างน้อย 8 ตัว" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="peek" aria-pressed={show} onClick={() => setShow(!show)}>{show ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}</button>
            <button className="btn">{signup ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}</button>
          </form>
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