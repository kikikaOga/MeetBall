import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { onAuthStateChanged } from 'firebase/auth'
import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { firebaseAuth, firestore } from '../../lib/firebase'

type CourtComment = {
  id: string
  courtId: string
  parentId: string | null
  authorName: string
  body: string
  createdAt: string
}

function getCourtCommentsCollection(courtId: string) {
  if (!firestore) throw new Error('ยังไม่ได้ตั้งค่า Firebase Firestore')
  return collection(firestore, 'courts', encodeURIComponent(courtId), 'comments')
}

async function fetchCourtComments(courtId: string) {
  const commentsQuery = query(
    getCourtCommentsCollection(courtId),
    orderBy('createdAt', 'desc'),
    limit(500),
  )
  const snapshot = await getDocs(commentsQuery)
  return snapshot.docs.map((document) => {
    const comment = document.data()
    if (
      typeof comment.body !== 'string'
      || !(comment.createdAt instanceof Timestamp)
      || !(comment.parentId === null || typeof comment.parentId === 'string')
      || typeof comment.authorUid !== 'string'
      || (comment.authorName !== undefined && typeof comment.authorName !== 'string')
    ) {
      throw new Error('ข้อมูลคอมเมนต์ใน Firestore ไม่ถูกต้อง')
    }
    return {
      id: document.id,
      courtId,
      parentId: comment.parentId,
      authorName: comment.authorName ?? 'สมาชิก',
      body: comment.body,
      createdAt: comment.createdAt.toDate().toISOString(),
    }
  })
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' })
}

function CommentItem({
  comment,
  comments,
  canReply,
  onReply,
}: {
  comment: CourtComment
  comments: CourtComment[]
  canReply: boolean
  onReply: (comment: CourtComment) => void
}) {
  const replies = comments
    .filter((item) => item.parentId === comment.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))

  return (
    <article className={comment.parentId ? 'comment comment-reply' : 'comment'}>
      <header>
        <strong>{comment.authorName}</strong>
        <time dateTime={comment.createdAt}>{formatDate(comment.createdAt)}</time>
      </header>
      <p>{comment.body}</p>
      {canReply
        ? <button className="reply-button" onClick={() => onReply(comment)}>ตอบกลับ</button>
        : <Link className="reply-button" to="/login">เข้าสู่ระบบเพื่อตอบกลับ</Link>}
      {replies.map((reply) => (
        <CommentItem
          key={reply.id}
          comment={reply}
          comments={comments}
          canReply={canReply}
          onReply={onReply}
        />
      ))}
    </article>
  )
}

export default function CourtComments({ courtId }: { courtId: string }) {
  const [open, setOpen] = useState(false)

  return (
    <section className="court-comments">
      <button
        className="comments-toggle"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        💬 ถาม-ตอบเกี่ยวกับสนาม
      </button>
      {open && <CommentsPanel courtId={courtId} />}
    </section>
  )
}

function CommentsPanel({ courtId }: { courtId: string }) {
  const [comments, setComments] = useState<CourtComment[]>([])
  const [userId, setUserId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [replyTo, setReplyTo] = useState<CourtComment | null>(null)
  const [loading, setLoading] = useState(Boolean(firestore))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void fetchCourtComments(courtId).then((results) => {
      if (active) setComments(results)
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : 'โหลดคอมเมนต์ไม่สำเร็จ')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => {
      active = false
    }
  }, [courtId])

  useEffect(() => {
    if (!firebaseAuth) return
    return onAuthStateChanged(firebaseAuth, (currentUser) => setUserId(currentUser?.uid ?? null))
  }, [])

  async function submit(e: FormEvent) {
    e.preventDefault()
    const body = draft.trim()
    if (!firestore || !userId || !body) return
    const authorName = firebaseAuth?.currentUser?.displayName?.trim()
    if (!authorName) {
      setError('กรุณาตั้งชื่อผู้ใช้ก่อนคอมเมนต์')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const parentId = replyTo?.id ?? null
      const newComment = await addDoc(
        getCourtCommentsCollection(courtId),
        {
          authorUid: userId,
          authorName,
          body,
          parentId,
          createdAt: serverTimestamp(),
        },
      )
      const comment: CourtComment = {
        id: newComment.id,
        courtId,
        parentId,
        authorName,
        body,
        createdAt: new Date().toISOString(),
      }
      setComments((current) => [comment, ...current])
      setDraft('')
      setReplyTo(null)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'ส่งคอมเมนต์ไม่สำเร็จ')
    } finally {
      setSubmitting(false)
    }
  }

  const rootComments = comments
    .filter((comment) => !comment.parentId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <div className="comments-panel">
      {!firestore && <p role="alert" className="status-error">ยังไม่ได้ตั้งค่า Firebase Firestore</p>}
      {error && <p role="alert" className="status-error">{error}</p>}
      {loading ? (
        <p className="muted">กำลังโหลดคอมเมนต์…</p>
      ) : (
        <>
          {rootComments.length === 0 && <p className="muted">ยังไม่มีคำถามหรือความคิดเห็น เป็นคนแรกที่ถามได้เลย</p>}
          <div className="comment-list">
            {rootComments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                comments={comments}
                canReply={Boolean(userId)}
                onReply={setReplyTo}
              />
            ))}
          </div>
          {userId ? (
            firebaseAuth?.currentUser?.displayName?.trim() ? (
              <form className="comments-form" onSubmit={submit}>
                {replyTo && (
                  <p className="replying-to">
                    กำลังตอบกลับ {replyTo.authorName}
                    <button type="button" onClick={() => setReplyTo(null)}>ยกเลิก</button>
                  </p>
                )}
                <textarea
                  aria-label="เขียนคอมเมนต์หรือคำตอบ"
                  placeholder="ถามหรือแชร์ข้อมูล เช่น สนามเปิดกี่โมง มีค่าเข้าหรือไม่"
                  maxLength={1000}
                  required
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
                <button className="btn" disabled={submitting || !draft.trim()}>
                  {submitting ? 'กำลังส่ง…' : replyTo ? 'ส่งคำตอบ' : 'ส่งคอมเมนต์'}
                </button>
              </form>
            ) : (
              <p className="muted">
                ตั้งชื่อผู้ใช้ก่อนคอมเมนต์ได้ที่ <Link to="/login">หน้าโปรไฟล์</Link>
              </p>
            )
          ) : (
            <p className="muted">ต้อง <Link to="/login">เข้าสู่ระบบ</Link> ก่อนจึงจะคอมเมนต์หรือตอบกลับได้</p>
          )}
        </>
      )}
    </div>
  )
}
