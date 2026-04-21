import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import './App.css'

const STATUSES = ['Submitted', 'Reviewing Receipt', 'Loading Router', 'Completed']
const METHODS = ['GCash', 'Maya', 'Bank Transfer', 'Over-the-counter']

const USER_PASSCODE = '123456'
const ADMIN = { username: 'admin', password: 'admin123' }

const LS_REQUESTS = 'converge.requests.v1'
const SS_SESSION = 'converge.session.v1'

const SEED = [
  {
    id: 'CNV-20260325-0001',
    name: 'Maria Santos',
    phone: '09171234567',
    amount: '1499',
    method: 'GCash',
    receiptName: 'sample.jpg',
    receiptDataUrl: '',
    submittedAt: '2026-03-25T09:18:00.000Z',
    status: 'Reviewing Receipt',
    notes: 'Waiting receipt check.',
    lastUpdatedAt: '2026-03-25T09:23:00.000Z',
    routerKey: '',
  },
]

function id() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const r = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `CNV-${y}${m}${day}-${r}`
}

function routerKey() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const pick = () => a[Math.floor(Math.random() * a.length)]
  return `CONV-${pick()}${pick()}${pick()}${pick()}-${pick()}${pick()}${pick()}${pick()}`
}

function parse(raw, fallback) {
  try {
    const v = JSON.parse(raw)
    return v ?? fallback
  } catch {
    return fallback
  }
}

function loadRequests() {
  const v = parse(localStorage.getItem(LS_REQUESTS), null)
  return Array.isArray(v) ? v : []
}

function saveRequests(list) {
  localStorage.setItem(LS_REQUESTS, JSON.stringify(list))
}

function loadSession() {
  const v = parse(sessionStorage.getItem(SS_SESSION), null)
  if (v && typeof v === 'object' && (v.role === 'user' || v.role === 'admin'))
    return v
  return { role: null, phone: '' }
}

function saveSession(s) {
  sessionStorage.setItem(SS_SESSION, JSON.stringify(s))
}

function readFileDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.onerror = () => reject(new Error('read'))
    r.readAsDataURL(file)
  })
}

function TopBar({ session, onSignOut }) {
  return (
    <header className="topbar">
      <div className="topbarInner">
        <Link to="/" className="brand">
          <span className="brandMark">C</span>
          <span>Converge</span>
        </Link>
        <div className="topbarRight">
          {session.role === 'user' && <span className="pill">{session.phone}</span>}
          {session.role === 'admin' && <span className="pill">Admin</span>}
          {session.role && (
            <button type="button" className="btnGhost" onClick={onSignOut}>
              Sign out
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

function Home() {
  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow"></p>
        <h1>Converge</h1>
        <p className="subtitle">
          Users submit a payment receipt. Admins verify and move the request until it is
          completed.
        </p>
      </section>
      <section className="panel portalPicker">
        <h2 className="panelTitle">Choose a portal</h2>
        <p className="muted portalLead">Sign in as a customer or as operations staff.</p>
        <div className="portalGrid">
          <Link className="portalCard portalCard--user" to="/user/login">
            <span className="portalCardIcon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </span>
            <span className="portalCardTitle">Customer</span>
            <span className="portalCardDesc">Upload receipts and track router loading.</span>
            <span className="portalCardCta">Continue</span>
          </Link>
          <Link className="portalCard portalCard--admin" to="/admin/login">
            <span className="portalCardIcon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </span>
            <span className="portalCardTitle">Admin</span>
            <span className="portalCardDesc">Verify payments and update request status.</span>
            <span className="portalCardCta">Continue</span>
          </Link>
        </div>
      </section>
    </main>
  )
}

function UserLogin({ onLogin }) {
  const nav = useNavigate()
  const [phone, setPhone] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')

  function submit(e) {
    e.preventDefault()
    const p = phone.trim()
    if (!p) return setErr('Enter mobile number.')
    if (pass !== USER_PASSCODE) return setErr('Wrong passcode.')
    setErr('')
    onLogin({ role: 'user', phone: p })
    nav('/user', { replace: true })
  }

  return (
    <main className="page narrow">
      <section className="hero">
        <p className="eyebrow">User</p>
        <h1>Log in</h1>
        <p className="subtitle">Demo passcode: {USER_PASSCODE}</p>
      </section>
      <form className="panel stack" onSubmit={submit}>
        {err && <p className="alert">{err}</p>}
        <label className="stack">
          Mobile
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09…" />
        </label>
        <label className="stack">
          Passcode
          <input
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        <button type="submit" className="btnPrimary">
          Continue
        </button>
      </form>
    </main>
  )
}

function AdminLogin({ onLogin }) {
  const nav = useNavigate()
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [err, setErr] = useState('')

  function submit(e) {
    e.preventDefault()
    if (u.trim() !== ADMIN.username || p !== ADMIN.password) {
      setErr('Invalid login.')
      return
    }
    setErr('')
    onLogin({ role: 'admin', phone: '' })
    nav('/admin', { replace: true })
  }

  return (
    <main className="page narrow">
      <section className="hero">
        <p className="eyebrow">Admin</p>
        <h1>Log in</h1>
        <p className="subtitle">
          Demo: <code>{ADMIN.username}</code> / <code>{ADMIN.password}</code>
        </p>
      </section>
      <form className="panel stack" onSubmit={submit}>
        {err && <p className="alert">{err}</p>}
        <label className="stack">
          Username
          <input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" />
        </label>
        <label className="stack">
          Password
          <input
            type="password"
            value={p}
            onChange={(e) => setP(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        <button type="submit" className="btnPrimary">
          Continue
        </button>
      </form>
    </main>
  )
}

function Guard({ role, session, children }) {
  if (session.role !== role) return <Navigate to={role === 'user' ? '/user/login' : '/admin/login'} replace />
  return children
}

function Steps({ status }) {
  const i = STATUSES.indexOf(status)
  return (
    <div className="steps">
      {STATUSES.map((s, idx) => (
        <span key={s} className={idx <= i ? 'step on' : 'step'}>
          {s}
        </span>
      ))}
    </div>
  )
}

function UserApp({ session, requests, onSubmit, onCopy }) {
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('GCash')
  const [file, setFile] = useState(null)
  const [msg, setMsg] = useState('')
  const [trackId, setTrackId] = useState('')

  const mine = useMemo(
    () => requests.filter((r) => r.phone === session.phone),
    [requests, session.phone],
  )

  const tracked = useMemo(() => {
    const q = trackId.trim().toLowerCase()
    if (!q) return null
    return mine.find((r) => r.id.toLowerCase() === q) ?? null
  }, [mine, trackId])

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    if (!name.trim() || !amount.trim() || !file) {
      setMsg('Name, amount, and receipt file are required.')
      return
    }
    if (!/^\d+$/.test(amount.trim()) || Number(amount) <= 0) {
      setMsg('Amount must be a positive whole number.')
      return
    }
    const receiptDataUrl = await readFileDataUrl(file)
    const row = {
      id: id(),
      name: name.trim(),
      phone: session.phone,
      amount: amount.trim(),
      method,
      receiptName: file.name,
      receiptDataUrl,
      submittedAt: new Date().toISOString(),
      status: 'Submitted',
      notes: 'Receipt received. Pending admin review.',
      lastUpdatedAt: new Date().toISOString(),
      routerKey: '',
    }
    onSubmit(row)
    setName('')
    setAmount('')
    setMethod('GCash')
    setFile(null)
    setMsg(`Submitted. Your request ID: ${row.id}`)
  }

  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow">User</p>
        <h1>Submit receipt</h1>
        <p className="subtitle">Logged in as {session.phone}</p>
      </section>

      {msg && <p className="alert ok">{msg}</p>}

      <form className="panel stack" onSubmit={submit}>
        <h3>New request</h3>
        <div className="grid2">
          <label className="stack">
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="stack">
            Amount (PHP)
            <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="numeric" />
          </label>
          <label className="stack">
            Method
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              {METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          <label className="stack">
            Receipt (image)
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>
        <button type="submit" className="btnPrimary">
          Submit
        </button>
      </form>

      <section className="panel stack">
        <h3>Track by ID</h3>
        <label className="stack">
          Request ID
          <input value={trackId} onChange={(e) => setTrackId(e.target.value)} placeholder="CNV-…" />
        </label>
        {tracked ? (
          <div className="card">
            <p>
              <strong>{tracked.id}</strong> · {tracked.name} · PHP {tracked.amount} ({tracked.method})
            </p>
            <p className="muted">Status: {tracked.status}</p>
            <Steps status={tracked.status} />
            {tracked.status === 'Completed' && (
              <p>
                Router key: <code>{tracked.routerKey || '—'}</code>{' '}
                <button type="button" className="btnGhost" onClick={() => onCopy(tracked.routerKey)}>
                  Copy
                </button>
              </p>
            )}
            {tracked.notes && <p className="muted">{tracked.notes}</p>}
          </div>
        ) : (
          <p className="muted">Enter an ID that belongs to your account.</p>
        )}
      </section>

      <section className="panel stack">
        <h3>My requests ({mine.length})</h3>
        {mine.length === 0 ? (
          <p className="muted">Nothing yet.</p>
        ) : (
          <ul className="list">
            {mine.map((r) => (
              <li key={r.id} className="card">
                <div className="cardHead">
                  <strong>{r.id}</strong>
                  <span className="tag">{r.status}</span>
                </div>
                <Steps status={r.status} />
                {r.status === 'Completed' && r.routerKey && (
                  <p>
                    Key: <code>{r.routerKey}</code>
                  </p>
                )}
                <button type="button" className="btnGhost" onClick={() => onCopy(r.id)}>
                  Copy ID
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

function AdminApp({ requests, onSave }) {
  const [q, setQ] = useState('')

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    if (!needle) return requests
    return requests.filter((r) =>
      [r.id, r.name, r.phone].some((x) => String(x).toLowerCase().includes(needle)),
    )
  }, [requests, q])

  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow">Admin</p>
        <h1>Queue</h1>
        <p className="subtitle">{requests.length} total · update status and notes per row</p>
      </section>

      <section className="panel stack">
        <label className="stack">
          Search
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ID, name, phone…" />
        </label>
      </section>

      <ul className="list">
        {rows.map((r) => (
          <AdminRow key={r.id} request={r} onSave={onSave} />
        ))}
      </ul>
      {rows.length === 0 && <p className="muted panel">No rows match.</p>}
    </main>
  )
}

function AdminRow({ request: r, onSave }) {
  const [status, setStatus] = useState(r.status)
  const [notes, setNotes] = useState(r.notes || '')
  const [key, setKey] = useState(r.routerKey || '')

  return (
    <li className="card stack">
      <div className="cardHead">
        <strong>{r.id}</strong>
        <span className="tag">{status}</span>
      </div>
      <p>
        {r.name} · {r.phone} · PHP {r.amount} · {r.method}
      </p>
      <p className="muted">Submitted {new Date(r.submittedAt).toLocaleString()}</p>
      {r.receiptDataUrl ? (
        <img className="thumb" src={r.receiptDataUrl} alt="Receipt" />
      ) : (
        <p className="muted">No receipt image</p>
      )}
      <Steps status={status} />
      <label className="stack">
        Status
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      {status === 'Completed' && (
        <label className="stack">
          Router key
          <div className="row">
            <input value={key} onChange={(e) => setKey(e.target.value)} />
            <button type="button" className="btnSecondary" onClick={() => setKey(routerKey())}>
              Generate
            </button>
          </div>
        </label>
      )}
      <label className="stack">
        Notes (user-visible)
        <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <button
        type="button"
        className="btnPrimary"
        onClick={() =>
          onSave(r.id, {
            status,
            notes: notes.trim(),
            routerKey: status === 'Completed' ? key.trim() || routerKey() : r.routerKey || '',
          })
        }
      >
        Save
      </button>
    </li>
  )
}

export default function App() {
  const [session, setSession] = useState(loadSession)
  const [requests, setRequests] = useState(() => {
    const x = loadRequests()
    return x.length ? x : SEED
  })

  useEffect(() => {
    if (loadRequests().length === 0) saveRequests(SEED)
  }, [])

  useEffect(() => {
    const t = setInterval(() => setRequests(loadRequests()), 2000)
    return () => clearInterval(t)
  }, [])

  function signOut() {
    sessionStorage.removeItem(SS_SESSION)
    setSession({ role: null, phone: '' })
  }

  function loginUser(s) {
    saveSession(s)
    setSession(s)
  }

  function loginAdmin(s) {
    saveSession(s)
    setSession(s)
  }

  function addRequest(row) {
    setRequests((prev) => {
      const next = [row, ...prev]
      saveRequests(next)
      return next
    })
  }

  function saveRow(id, patch) {
    const now = new Date().toISOString()
    setRequests((prev) => {
      const next = prev.map((r) => {
        if (r.id !== id) return r
        const completed = patch.status === 'Completed'
        return {
          ...r,
          status: patch.status,
          notes: patch.notes || r.notes,
          routerKey: completed ? patch.routerKey || r.routerKey || routerKey() : r.routerKey,
          lastUpdatedAt: now,
          completedAt: completed ? now : r.completedAt,
        }
      })
      saveRequests(next)
      return next
    })
  }

  function copy(t) {
    if (!t) return
    void navigator.clipboard?.writeText(String(t))
  }

  return (
    <BrowserRouter>
      <TopBar session={session} onSignOut={signOut} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/user/login" element={<UserLogin onLogin={loginUser} />} />
        <Route
          path="/user"
          element={
            <Guard role="user" session={session}>
              <UserApp session={session} requests={requests} onSubmit={addRequest} onCopy={copy} />
            </Guard>
          }
        />
        <Route path="/admin/login" element={<AdminLogin onLogin={loginAdmin} />} />
        <Route
          path="/admin"
          element={
            <Guard role="admin" session={session}>
              <AdminApp requests={requests} onSave={saveRow} />
            </Guard>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
