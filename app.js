import React, {
  createContext, useContext, useState, useEffect, useRef, useCallback
} from 'react'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import axios from 'axios'

const GlobalStyle = () => (
  <style>{`
    *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
    :root {
      --bg:        #0C0A08;
      --bg2:       #141210;
      --bg3:       #1C1916;
      --surface:   #231F1B;
      --surface2:  #2E2925;
      --border:    rgba(255,255,255,0.07);
      --border2:   rgba(255,255,255,0.12);
      --text:      #F5F0EA;
      --text2:     #A89F95;
      --text3:     #6E6660;
      --accent:    #FF6B35;
      --accent2:   #FF9A5C;
      --accent3:   #FFCBA4;
      --gold:      #F5C842;
      --green:     #5CB85C;
      --red:       #E74C3C;
      --radius:    16px;
      --radius-sm: 10px;
      --radius-lg: 24px;
      --shadow:    0 8px 32px rgba(0,0,0,0.4);
      --shadow-lg: 0 24px 64px rgba(0,0,0,0.6);
      --glow:      0 0 40px rgba(255,107,53,0.15);
    }
    [data-theme="light"] {
      --bg:        #FAF7F4;
      --bg2:       #F2EDE8;
      --bg3:       #EAE4DC;
      --surface:   #FFFFFF;
      --surface2:  #F5F0EA;
      --border:    rgba(0,0,0,0.07);
      --border2:   rgba(0,0,0,0.12);
      --text:      #1A1510;
      --text2:     #5E4E3E;
      --text3:     #9E8E7E;
      --shadow:    0 8px 32px rgba(0,0,0,0.1);
      --shadow-lg: 0 24px 64px rgba(0,0,0,0.15);
      --glow:      0 0 40px rgba(255,107,53,0.08);
    }
    html { scroll-behavior: smooth; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: 'DM Sans', sans-serif;
      font-size: 15px;
      line-height: 1.6;
      min-height: 100vh;
      overflow-x: hidden;
      transition: background 0.3s, color 0.3s;
    }
    h1,h2,h3,h4,h5 { font-family: 'Syne', sans-serif; line-height: 1.2; }
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: var(--bg2); }
    ::-webkit-scrollbar-thumb { background: var(--surface2); border-radius: 3px; }
    input, textarea, select {
      font-family: 'DM Sans', sans-serif;
      background: var(--surface);
      border: 1.5px solid var(--border2);
      color: var(--text);
      border-radius: var(--radius-sm);
      padding: 12px 16px;
      font-size: 14px;
      width: 100%;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    input:focus, textarea:focus, select:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(255,107,53,0.15);
    }
    button { font-family: 'Syne', sans-serif; cursor: pointer; border: none; outline: none; }
    a { text-decoration: none; color: inherit; }
    img { max-width: 100%; }

    .glass {
      background: rgba(255,255,255,0.05);
      backdrop-filter: blur(24px) saturate(180%);
      -webkit-backdrop-filter: blur(24px) saturate(180%);
      border: 1px solid rgba(255,255,255,0.10);
      box-shadow: 0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08);
    }
    .glass-strong {
      background: rgba(255,255,255,0.08);
      backdrop-filter: blur(40px) saturate(200%);
      -webkit-backdrop-filter: blur(40px) saturate(200%);
      border: 1px solid rgba(255,255,255,0.15);
      box-shadow: 0 16px 48px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.12);
    }
    .glass-card {
      background: linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%);
      backdrop-filter: blur(32px) saturate(180%);
      -webkit-backdrop-filter: blur(32px) saturate(180%);
      border: 1px solid rgba(255,255,255,0.12);
      box-shadow: 0 12px 40px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.10);
    }
    [data-theme="light"] .glass {
      background: rgba(255,255,255,0.60);
      border: 1px solid rgba(255,255,255,0.75);
      box-shadow: 0 8px 32px rgba(0,0,0,0.08);
    }
    [data-theme="light"] .glass-strong {
      background: rgba(255,255,255,0.78);
      border: 1px solid rgba(255,255,255,0.90);
    }
    [data-theme="light"] .glass-card {
      background: linear-gradient(135deg, rgba(255,255,255,0.80) 0%, rgba(255,255,255,0.55) 100%);
      border: 1px solid rgba(255,255,255,0.85);
    }

    .scroll-row {
      display: flex; gap: 16px; overflow-x: auto; padding-bottom: 8px;
      scrollbar-width: none;
    }
    .scroll-row::-webkit-scrollbar { display: none; }

    .toast-container {
      position: fixed; bottom: 24px; right: 24px;
      z-index: 9999; display: flex; flex-direction: column; gap: 10px;
      pointer-events: none;
    }

    @keyframes shimmer {
      0% { background-position: -400px 0; }
      100% { background-position: 400px 0; }
    }
    .skeleton {
      background: linear-gradient(90deg, var(--surface) 25%, var(--surface2) 50%, var(--surface) 75%);
      background-size: 400px 100%;
      animation: shimmer 1.4s infinite;
      border-radius: var(--radius-sm);
    }

    @keyframes spin { to { transform: rotate(360deg); } }
    .spinner {
      width: 20px; height: 20px; border: 2px solid var(--border2);
      border-top-color: var(--accent); border-radius: 50%;
      animation: spin 0.7s linear infinite; display: inline-block;
    }

    @media (max-width: 768px) {
      :root { --radius: 12px; --radius-lg: 18px; }
    }
  `}</style>
)

const API = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' }
})
API.interceptors.request.use(cfg => {
  const token = localStorage.getItem('ff_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})
API.interceptors.response.use(r => r, err => {
  console.error('API Error:', err?.response?.data || err.message)
  return Promise.reject(err)
})

const AppCtx = createContext(null)
const useApp = () => useContext(AppCtx)

function AppProvider({ children }) {
  const [user, setUser]         = useState(() => {
    try { return JSON.parse(localStorage.getItem('ff_user')) } catch { return null }
  })
  const [theme, setTheme]       = useState('dark')
  const [cart, setCart]         = useState([])
  const [toasts, setToasts]     = useState([])
  const [page, setPage]         = useState('landing')
  const [pageData, setPageData] = useState(null)
  const [cartOpen, setCartOpen] = useState(false)

  const [backendOk, setBackendOk] = React.useState(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    const check = async () => {
      try {
        await API.get('/restaurants')
        setBackendOk(true)
      } catch {
        setBackendOk(false)
      }
    }
    check()
    const interval = setInterval(check, 15000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (user) fetchCart()
  }, [user])

  const fetchCart = async () => {
    try {
      const { data } = await API.get('/cart')
      setCart(data)
    } catch {}
  }

  const toast = useCallback((msg, type = 'info') => {
    const id = Date.now()
    setToasts(p => [...p, { id, msg, type }])
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500)
  }, [])

  const login = async (email, password) => {
    const { data } = await API.post('/login', { email, password })
    localStorage.setItem('ff_token', data.token)
    localStorage.setItem('ff_user', JSON.stringify(data.user))
    setUser(data.user)
    toast('Welcome back, ' + data.user.name + '! 🎉', 'success')
    return data
  }

  const register = async (name, email, password, phone) => {
    const { data } = await API.post('/register', { name, email, password, phone })
    localStorage.setItem('ff_token', data.token)
    localStorage.setItem('ff_user', JSON.stringify(data.user))
    setUser(data.user)
    toast('Account created! Welcome 🎊', 'success')
    return data
  }

  const logout = () => {
    localStorage.removeItem('ff_token')
    localStorage.removeItem('ff_user')
    setUser(null)
    setCart([])
    navigate('landing')
    toast('Logged out successfully')
  }

  const addToCart = async (item, qty = 1) => {
    if (!user) { navigate('auth'); toast('Please login first', 'warn'); return }
    const existing = cart.find(c => c.item_id === item.id)
    const newQty = (existing ? existing.quantity : 0) + qty
    await API.post('/cart', { item_id: item.id, quantity: newQty })
    await fetchCart()
    toast(`${item.name} added to cart 🛒`, 'success')
  }

  const updateCart = async (item_id, qty) => {
    await API.post('/cart', { item_id, quantity: qty })
    if (qty === 0) setCart(p => p.filter(c => c.item_id !== item_id))
    else setCart(p => p.map(c => c.item_id === item_id ? { ...c, quantity: qty } : c))
  }

  const removeFromCart = async (item_id) => {
    await API.delete(`/cart/${item_id}`)
    setCart(p => p.filter(c => c.item_id !== item_id))
    toast('Item removed')
  }

  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0)
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0)

  const navigate = (p, data = null) => {
    setPage(p)
    setPageData(data)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <AppCtx.Provider value={{
      user, theme, cart, toasts, page, pageData,
      cartOpen, setCartOpen, cartTotal, cartCount,
      login, register, logout, addToCart, updateCart, removeFromCart,
      fetchCart, navigate, toast, setTheme: () => setTheme(t => t === 'dark' ? 'light' : 'dark')
    }}>
      {children}
    </AppCtx.Provider>
  )
}

const FoodIllustration = ({ type = 'burger', size = 120, color = '#FF6B35' }) => {
  const variants = {
    burger: (
      <svg viewBox="0 0 120 120" width={size} height={size}>
        <defs>
          <radialGradient id="bg1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={color} stopOpacity="0.15"/>
            <stop offset="100%" stopColor={color} stopOpacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="55" fill="url(#bg1)"/>

        <ellipse cx="60" cy="42" rx="32" ry="20" fill="#E8A456"/>
        <ellipse cx="60" cy="36" rx="28" ry="14" fill="#F0B96C"/>

        <ellipse cx="52" cy="34" rx="3" ry="2" fill="#C8922A" transform="rotate(-20 52 34)"/>
        <ellipse cx="62" cy="31" rx="3" ry="2" fill="#C8922A" transform="rotate(10 62 31)"/>
        <ellipse cx="70" cy="35" rx="3" ry="2" fill="#C8922A" transform="rotate(-10 70 35)"/>

        <rect x="26" y="58" width="68" height="8" rx="2" fill="#FFD700"/>
        <polygon points="26,66 24,70 30,66" fill="#FFD700"/>
        <polygon points="94,66 96,70 90,66" fill="#FFD700"/>

        <ellipse cx="60" cy="62" rx="32" ry="8" fill="#8B4513"/>
        <ellipse cx="60" cy="60" rx="30" ry="7" fill="#A0522D"/>

        <path d="M28 70 Q40 65 52 70 Q64 75 76 70 Q88 65 92 70" stroke="#5D8A3C" strokeWidth="5" fill="none" strokeLinecap="round"/>

        <ellipse cx="60" cy="76" rx="28" ry="5" fill="#E74C3C" opacity="0.9"/>

        <ellipse cx="60" cy="82" rx="32" ry="10" fill="#E8A456"/>
        <ellipse cx="60" cy="86" rx="30" ry="6" fill="#D4903C"/>
      </svg>
    ),
    pizza: (
      <svg viewBox="0 0 120 120" width={size} height={size}>
        <circle cx="60" cy="60" r="55" fill={color} opacity="0.08"/>

        <circle cx="60" cy="60" r="42" fill="#E8C88C"/>
        <circle cx="60" cy="60" r="40" fill="#F5D5A0"/>

        <circle cx="60" cy="60" r="34" fill="#E05A2B"/>

        <circle cx="50" cy="52" r="8" fill="#FFE88C"/>
        <circle cx="70" cy="50" r="10" fill="#FFE88C"/>
        <circle cx="55" cy="68" r="9" fill="#FFE88C"/>
        <circle cx="72" cy="68" r="7" fill="#FFE88C"/>

        <circle cx="54" cy="55" r="5" fill="#C0392B"/>
        <circle cx="68" cy="60" r="5" fill="#C0392B"/>
        <circle cx="58" cy="70" r="4" fill="#C0392B"/>

        <line x1="60" y1="18" x2="60" y2="102" stroke="#D4903C" strokeWidth="1.5" opacity="0.4"/>
        <line x1="18" y1="60" x2="102" y2="60" stroke="#D4903C" strokeWidth="1.5" opacity="0.4"/>
        <line x1="27" y1="27" x2="93" y2="93" stroke="#D4903C" strokeWidth="1.5" opacity="0.4"/>
        <line x1="93" y1="27" x2="27" y2="93" stroke="#D4903C" strokeWidth="1.5" opacity="0.4"/>

        <circle cx="60" cy="60" r="42" fill="none" stroke="#E8A456" strokeWidth="6"/>
      </svg>
    ),
    sushi: (
      <svg viewBox="0 0 120 120" width={size} height={size}>
        <circle cx="60" cy="60" r="55" fill={color} opacity="0.08"/>

        <ellipse cx="60" cy="75" rx="46" ry="12" fill="rgba(255,255,255,0.08)"/>

        {[20,42,64,86].map((x,i) => (
          <g key={i}>
            <ellipse cx={x} cy="65" rx="10" ry="4" fill="#1a1a1a"/>
            <rect x={x-10} y="45" width="20" height="20" rx="6" fill="#1a1a1a"/>
            <rect x={x-8} y="47" width="16" height="16" rx="5" fill="#F5D5A0"/>
            <circle cx={x} cy="55" r="6" fill={i%2===0?'#E74C3C':'#FF8C42'}/>
            {i%2===0 && <circle cx={x} cy="55" r="3" fill="#CC3333"/>}
            {i%2!==0 && <ellipse cx={x} cy="55" rx="4" ry="2" fill="#CC6B2A"/>}

            <rect x={x-10} y="45" width="20" height="3" rx="2" fill="#1a1a1a" opacity="0.7"/>
            <rect x={x-10} y="62" width="20" height="3" rx="2" fill="#1a1a1a" opacity="0.7"/>
          </g>
        ))}

        <line x1="88" y1="30" x2="108" y2="80" stroke="#C8922A" strokeWidth="3" strokeLinecap="round"/>
        <line x1="96" y1="28" x2="112" y2="75" stroke="#C8922A" strokeWidth="3" strokeLinecap="round"/>
      </svg>
    ),
    bowl: (
      <svg viewBox="0 0 120 120" width={size} height={size}>
        <circle cx="60" cy="60" r="55" fill={color} opacity="0.08"/>

        <path d="M20 55 Q20 90 60 90 Q100 90 100 55 Z" fill="#F5F0EA"/>
        <path d="M20 55 Q20 90 60 90 Q100 90 100 55 Z" fill={color} opacity="0.2"/>
        <ellipse cx="60" cy="55" rx="40" ry="12" fill="#E8E0D5"/>

        <ellipse cx="60" cy="52" rx="32" ry="8" fill="#F5EDD8"/>

        <circle cx="48" cy="48" r="7" fill="#5CB85C"/>
        <circle cx="62" cy="46" r="8" fill="#FF8C42"/>
        <circle cx="75" cy="48" r="6" fill="#E74C3C"/>
        <circle cx="55" cy="56" r="5" fill="#FFD700"/>
        <circle cx="68" cy="55" r="5" fill="#9B59B6"/>

        <path d="M40 44 Q50 38 60 42 Q70 38 80 44" stroke="#E05A2B" strokeWidth="2.5" fill="none" strokeLinecap="round"/>

        <path d="M48 36 Q50 28 48 22" stroke="rgba(255,255,255,0.3)" strokeWidth="2" fill="none" strokeLinecap="round"/>
        <path d="M60 34 Q62 26 60 20" stroke="rgba(255,255,255,0.3)" strokeWidth="2" fill="none" strokeLinecap="round"/>
        <path d="M72 36 Q74 28 72 22" stroke="rgba(255,255,255,0.3)" strokeWidth="2" fill="none" strokeLinecap="round"/>
      </svg>
    ),
  }
  return variants[type] || variants.burger
}

const ToastIcon = ({ type }) => {
  if (type === 'success') return <span>✓</span>
  if (type === 'error') return <span>✕</span>
  if (type === 'warn') return <span>⚠</span>
  return <span>ℹ</span>
}

function Toasts() {
  const { toasts } = useApp()
  return (
    <div className="toast-container">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div key={t.id}
            initial={{ opacity: 0, x: 60, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.9 }}
            transition={{ type: 'spring', damping: 20 }}
            style={{
              pointerEvents: 'auto',
              background: t.type === 'success' ? '#1A2E1A' : t.type === 'error' ? '#2E1A1A' : t.type === 'warn' ? '#2E2A1A' : 'var(--surface)',
              border: `1px solid ${t.type === 'success' ? '#5CB85C40' : t.type === 'error' ? '#E74C3C40' : t.type === 'warn' ? '#F5C84240' : 'var(--border2)'}`,
              color: t.type === 'success' ? '#5CB85C' : t.type === 'error' ? '#E74C3C' : t.type === 'warn' ? '#F5C842' : 'var(--text)',
              padding: '12px 18px', borderRadius: 12,
              display: 'flex', alignItems: 'center', gap: 10,
              fontSize: 14, fontWeight: 500,
              boxShadow: 'var(--shadow)', backdropFilter: 'blur(16px)',
              maxWidth: 320
            }}
          >
            <span style={{ fontSize: 16, fontWeight: 700 }}><ToastIcon type={t.type}/></span>
            {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

function Navbar() {
  const { user, logout, navigate, page, theme, setTheme, cartCount, setCartOpen } = useApp()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { backendOk } = useApp()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navLinks = user
    ? [
        { label: 'Home', page: 'home' },
        { label: 'Orders', page: 'orders' },
        { label: 'Profile', page: 'profile' },
      ]
    : []

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', damping: 20 }}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        padding: '0 24px', height: 64,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: scrolled ? 'rgba(12,10,8,0.75)' : 'transparent',
        backdropFilter: scrolled ? 'blur(40px) saturate(180%)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border)' : 'none',
        transition: 'all 0.3s',
      }}
    >

      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate(user ? 'home' : 'landing')}
        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
      >
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: 'linear-gradient(135deg, var(--accent), var(--gold))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, boxShadow: '0 4px 12px rgba(255,107,53,0.3)'
        }}>🍽</div>
        <span style={{
          fontFamily: 'Syne', fontWeight: 800, fontSize: 20,
          background: 'linear-gradient(135deg, var(--accent2), var(--gold))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
        }}>FeastFlow</span>
      </motion.div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {navLinks.map(l => (
          <motion.button key={l.page}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(l.page)}
            style={{
              background: page === l.page ? 'var(--surface2)' : 'transparent',
              color: page === l.page ? 'var(--accent)' : 'var(--text2)',
              border: page === l.page ? '1px solid var(--border2)' : '1px solid transparent',
              padding: '7px 16px', borderRadius: 10,
              fontSize: 14, fontWeight: 600,
              transition: 'all 0.2s', cursor: 'pointer',
            }}
          >{l.label}</motion.button>
        ))}

        {backendOk !== null && (
          <div title={backendOk ? 'Backend connected' : 'Backend offline — run uvicorn app:app --port 8000'}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 8,
              background: backendOk ? 'rgba(92,184,92,0.1)' : 'rgba(231,76,60,0.1)',
              border: `1px solid ${backendOk ? 'rgba(92,184,92,0.25)' : 'rgba(231,76,60,0.25)'}`,
              fontSize: 12, color: backendOk ? '#5CB85C' : '#E74C3C', fontWeight: 600, cursor: 'default'
            }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: backendOk ? '#5CB85C' : '#E74C3C',
              boxShadow: backendOk ? '0 0 6px #5CB85C' : '0 0 6px #E74C3C' }}/>
            {backendOk ? 'Online' : 'Offline'}
          </div>
        )}

        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
          onClick={setTheme}
          style={{
            background: 'var(--surface)', border: '1px solid var(--border2)',
            color: 'var(--text)', padding: '7px 12px', borderRadius: 10,
            fontSize: 16, cursor: 'pointer', marginLeft: 4
          }}
        >{theme === 'dark' ? '☀️' : '🌙'}</motion.button>

        {user && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setCartOpen(true)}
            style={{
              background: 'linear-gradient(135deg, var(--accent), #FF4500)',
              color: '#fff', padding: '8px 18px', borderRadius: 10,
              fontSize: 14, fontWeight: 700, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 8,
              boxShadow: '0 4px 14px rgba(255,107,53,0.35)',
              position: 'relative', marginLeft: 4
            }}
          >
            🛒
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                style={{
                  position: 'absolute', top: -8, right: -8,
                  background: 'var(--gold)', color: '#000',
                  width: 20, height: 20, borderRadius: '50%',
                  fontSize: 11, fontWeight: 800,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
              >{cartCount}</motion.span>
            )}
            Cart
          </motion.button>
        )}

        {!user && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('auth')}
            style={{
              background: 'linear-gradient(135deg, var(--accent), #FF4500)',
              color: '#fff', padding: '8px 20px', borderRadius: 10,
              fontSize: 14, fontWeight: 700, cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(255,107,53,0.35)', marginLeft: 4
            }}
          >Sign In</motion.button>
        )}

        {user && (
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={logout}
            style={{
              background: 'var(--surface)', border: '1px solid var(--border2)',
              color: 'var(--text2)', padding: '8px 14px', borderRadius: 10,
              fontSize: 13, cursor: 'pointer', marginLeft: 4
            }}
          >Logout</motion.button>
        )}
      </div>
    </motion.nav>
  )
}

function CartDrawer() {
  const { cart, cartOpen, setCartOpen, cartTotal, updateCart, removeFromCart, navigate, user } = useApp()

  const delivery = 40
  const tax = Math.round(cartTotal * 0.05)
  const grand = cartTotal + delivery + tax

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(4px)', zIndex: 1100
            }}
          />
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{
              position: 'fixed', top: 0, right: 0, bottom: 0,
              width: Math.min(440, window.innerWidth),
              background: 'rgba(18,14,12,0.88)', backdropFilter: 'blur(48px) saturate(180%)', WebkitBackdropFilter: 'blur(48px) saturate(180%)', zIndex: 1200,
              display: 'flex', flexDirection: 'column',
              borderLeft: '1px solid var(--border)',
              boxShadow: '-8px 0 40px rgba(0,0,0,0.4)'
            }}
          >

            <div style={{
              padding: '20px 24px', borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
              <div>
                <h3 style={{ fontSize: 20, fontWeight: 700 }}>Your Cart</h3>
                <p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 2 }}>
                  {cart.length} {cart.length === 1 ? 'item' : 'items'}
                </p>
              </div>
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                onClick={() => setCartOpen(false)}
                style={{
                  background: 'var(--surface)', border: '1px solid var(--border2)',
                  color: 'var(--text)', width: 36, height: 36, borderRadius: 10,
                  fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >×</motion.button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <div style={{ fontSize: 60, marginBottom: 16 }}>🛒</div>
                  <p style={{ color: 'var(--text2)', fontSize: 16 }}>Your cart is empty</p>
                  <p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 8 }}>
                    Add items from restaurants
                  </p>
                </div>
              ) : (
                <AnimatePresence>
                  {cart.map(item => (
                    <motion.div key={item.item_id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -60, height: 0 }}
                      style={{
                        background: 'var(--surface)', borderRadius: 14,
                        padding: '14px 16px', marginBottom: 12,
                        border: '1px solid var(--border)',
                        display: 'flex', gap: 14, alignItems: 'center'
                      }}
                    >

                      <div style={{
                        width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                        background: item.image_color + '22',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 18
                      }}>
                        {item.is_veg ? '🥬' : '🍖'}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 3 }}
                          className="text-truncate">{item.name}</p>
                        <p style={{ color: 'var(--text3)', fontSize: 12 }}>{item.restaurant_name}</p>
                        <p style={{ color: 'var(--accent)', fontWeight: 700, fontSize: 14, marginTop: 4 }}>
                          ₹{(item.price * item.quantity).toFixed(0)}
                        </p>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => {
                            if (item.quantity > 1) updateCart(item.item_id, item.quantity - 1)
                            else removeFromCart(item.item_id)
                          }}
                          style={{
                            width: 28, height: 28, borderRadius: 8, border: '1px solid var(--border2)',
                            background: 'var(--bg)', color: 'var(--text)', fontSize: 16,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', fontWeight: 700
                          }}
                        >−</motion.button>
                        <span style={{ fontSize: 15, fontWeight: 700, minWidth: 20, textAlign: 'center' }}>
                          {item.quantity}
                        </span>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => updateCart(item.item_id, item.quantity + 1)}
                          style={{
                            width: 28, height: 28, borderRadius: 8,
                            background: 'var(--accent)', color: '#fff', fontSize: 16,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', fontWeight: 700, border: 'none'
                          }}
                        >+</motion.button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {cart.length > 0 && (
              <div style={{
                padding: '20px 24px', borderTop: '1px solid var(--border)',
                background: 'var(--bg3)'
              }}>
                {[
                  ['Subtotal', `₹${cartTotal.toFixed(0)}`],
                  ['Delivery', `₹${delivery}`],
                  ['Taxes & Fees', `₹${tax}`],
                ].map(([l, v]) => (
                  <div key={l} style={{
                    display: 'flex', justifyContent: 'space-between',
                    marginBottom: 10, fontSize: 14, color: 'var(--text2)'
                  }}>
                    <span>{l}</span><span>{v}</span>
                  </div>
                ))}
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  fontSize: 17, fontWeight: 700, marginBottom: 18,
                  paddingTop: 12, borderTop: '1px solid var(--border)'
                }}>
                  <span>Total</span>
                  <span style={{ color: 'var(--accent)' }}>₹{grand.toFixed(0)}</span>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02, boxShadow: '0 8px 24px rgba(255,107,53,0.4)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { setCartOpen(false); navigate('checkout') }}
                  style={{
                    width: '100%', padding: '15px',
                    background: 'linear-gradient(135deg, var(--accent), #FF4500)',
                    color: '#fff', borderRadius: 14, fontSize: 16,
                    fontWeight: 700, cursor: 'pointer', border: 'none',
                    boxShadow: '0 4px 16px rgba(255,107,53,0.3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10
                  }}
                >
                  Proceed to Checkout →
                </motion.button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function RestaurantCard({ r }) {
  const { navigate } = useApp()
  const tags = r.tags ? r.tags.split(',') : []

  return (
    <motion.div
      whileHover={{ y: -8, boxShadow: '0 24px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.1)' }}
      whileTap={{ scale: 0.97 }}
      onClick={() => navigate('restaurant', r)}
      style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.03) 100%)',
        backdropFilter: 'blur(32px) saturate(180%)',
        WebkitBackdropFilter: 'blur(32px) saturate(180%)',
        borderRadius: 22, overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.10)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
        cursor: 'pointer', minWidth: 260,
        transition: 'all 0.3s cubic-bezier(0.22,1,0.36,1)'
      }}
    >

      <div style={{
        height: 160, background: `linear-gradient(135deg, ${r.image_color}33, ${r.image_color}88)`,
        position: 'relative', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <FoodIllustration
          type={['burger','pizza','sushi','bowl'][r.id % 4]}
          size={120}
          color={r.image_color}
        />
        {r.discount && (
          <div style={{
            position: 'absolute', top: 12, left: 12,
            background: 'linear-gradient(135deg, var(--accent), #FF4500)',
            color: '#fff', padding: '4px 10px', borderRadius: 8,
            fontSize: 11, fontWeight: 700
          }}>{r.discount}</div>
        )}
        {r.is_veg ? (
          <div style={{
            position: 'absolute', top: 12, right: 12,
            background: '#1A2E1A', border: '1px solid #5CB85C',
            color: '#5CB85C', padding: '4px 8px', borderRadius: 8,
            fontSize: 11, fontWeight: 700
          }}>🌿 Pure Veg</div>
        ) : null}
      </div>

      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>{r.name}</h3>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 4,
            background: r.rating >= 4.5 ? '#1A2E1A' : 'var(--surface2)',
            border: `1px solid ${r.rating >= 4.5 ? '#5CB85C40' : 'var(--border)'}`,
            padding: '3px 8px', borderRadius: 8
          }}>
            <span style={{ fontSize: 12 }}>⭐</span>
            <span style={{
              color: r.rating >= 4.5 ? '#5CB85C' : 'var(--text)',
              fontSize: 13, fontWeight: 700
            }}>{r.rating}</span>
          </div>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 10 }}>{r.cuisine}</p>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {tags.slice(0,3).map(t => (
            <span key={t} style={{
              background: 'var(--bg)', border: '1px solid var(--border)',
              color: 'var(--text3)', padding: '3px 8px',
              borderRadius: 6, fontSize: 11
            }}>{t}</span>
          ))}
        </div>
        <div style={{
          display: 'flex', gap: 14, fontSize: 12, color: 'var(--text3)',
          paddingTop: 12, borderTop: '1px solid var(--border)'
        }}>
          <span>🕒 {r.delivery_time} min</span>
          <span>₹{r.min_order} min order</span>
        </div>
      </div>
    </motion.div>
  )
}

function LandingPage() {
  const { navigate, toast } = useApp()
  const [search, setSearch] = useState('')
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(false)
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef })
  const y = useTransform(scrollYProgress, [0, 1], [0, 200])
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  useEffect(() => {
    fetchRestaurants()
  }, [])

  const fetchRestaurants = async (q = '') => {
    setLoading(true)
    try {
      const { data } = await API.get('/restaurants', { params: q ? { search: q } : {} })
      setRestaurants(data)
    } catch {
      toast('Could not fetch restaurants', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => fetchRestaurants(search), 400)
    return () => clearTimeout(timer)
  }, [search])

  const foodTypes = [
    { emoji: '🍕', label: 'Pizza' },
    { emoji: '🍔', label: 'Burgers' },
    { emoji: '🍜', label: 'Noodles' },
    { emoji: '🍱', label: 'Sushi' },
    { emoji: '🥗', label: 'Salads' },
    { emoji: '🫕', label: 'Curry' },
    { emoji: '🥩', label: 'Kebabs' },
    { emoji: '☕', label: 'Cafe' },
  ]

  return (
    <div style={{ paddingTop: 64 }}>

      <div ref={heroRef} style={{
        position: 'relative', minHeight: '90vh',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden', padding: '60px 24px'
      }}>

        <motion.div style={{
          position: 'absolute', inset: 0, zIndex: 0,
          background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255,107,53,0.12) 0%, transparent 70%)'
        }}/>
        {[
          { x: '10%', y: '20%', size: 400, color: 'rgba(255,107,53,0.06)', delay: 0 },
          { x: '75%', y: '60%', size: 300, color: 'rgba(245,200,66,0.06)', delay: 1 },
          { x: '30%', y: '75%', size: 200, color: 'rgba(255,107,53,0.04)', delay: 2 },
        ].map((b, i) => (
          <motion.div key={i}
            style={{
              position: 'absolute', left: b.x, top: b.y,
              width: b.size, height: b.size, borderRadius: '50%',
              background: b.color, filter: 'blur(80px)', zIndex: 0,
            }}
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 4 + i, delay: b.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

        <motion.div style={{ position: 'absolute', right: '8%', top: '15%', y, opacity, zIndex: 1 }}>
          <motion.div
            animate={{ rotate: [0, 8, -8, 0], y: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <FoodIllustration type="pizza" size={160} color="#FF6B35"/>
          </motion.div>
        </motion.div>
        <motion.div style={{ position: 'absolute', left: '4%', top: '25%', y, opacity, zIndex: 1 }}>
          <motion.div
            animate={{ rotate: [0, -6, 6, 0], y: [0, 8, 0] }}
            transition={{ duration: 6, delay: 1, repeat: Infinity, ease: 'easeInOut' }}
          >
            <FoodIllustration type="sushi" size={120} color="#00BCD4"/>
          </motion.div>
        </motion.div>
        <motion.div style={{ position: 'absolute', right: '20%', bottom: '15%', y, opacity, zIndex: 1 }}>
          <motion.div
            animate={{ rotate: [0, 5, -5, 0], y: [0, -8, 0] }}
            transition={{ duration: 4, delay: 0.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <FoodIllustration type="bowl" size={100} color="#4CAF50"/>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{ maxWidth: 700, textAlign: 'center', position: 'relative', zIndex: 2 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.2)',
              borderRadius: 100, padding: '6px 16px', marginBottom: 28, fontSize: 13,
              color: 'var(--accent2)'
            }}
          >
            <span style={{ fontSize: 16 }}>🚀</span>
            Fast delivery in 20–45 minutes
          </motion.div>

          <h1 style={{
            fontSize: 'clamp(40px, 7vw, 80px)',
            fontWeight: 800, lineHeight: 1.05,
            marginBottom: 24,
            letterSpacing: '-0.03em',
            color: 'var(--text)'
          }}>
            Cravings Delivered,{' '}
            <span style={{
              background: 'linear-gradient(135deg, var(--accent), var(--gold))',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
            }}>Joy Guaranteed.</span>
          </h1>

          <p style={{
            fontSize: 18, color: 'var(--text2)', marginBottom: 36,
            maxWidth: 500, margin: '0 auto 36px', lineHeight: 1.7
          }}>
            Discover 100+ restaurants, track your order live, and enjoy every bite — right at your doorstep.
          </p>

          <div style={{ position: 'relative', maxWidth: 540, margin: '0 auto 32px' }}>
            <div style={{
              position: 'absolute', left: 18, top: '50%', transform: 'translateY(-50%)',
              fontSize: 20, zIndex: 1
            }}>🔍</div>
            <input
              type="text"
              placeholder="Search restaurants or dishes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                paddingLeft: 52, paddingRight: 120, height: 58,
                borderRadius: 16, fontSize: 16,
                background: 'var(--surface)', border: '1px solid var(--border2)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
              }}
            />
            <motion.button
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => navigate('home')}
              style={{
                position: 'absolute', right: 8, top: 8, bottom: 8,
                background: 'linear-gradient(135deg, var(--accent), #FF4500)',
                color: '#fff', padding: '0 22px', borderRadius: 12,
                fontSize: 14, fontWeight: 700, cursor: 'pointer', border: 'none',
                boxShadow: '0 4px 14px rgba(255,107,53,0.35)'
              }}
            >Search</motion.button>
          </div>

          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('auth')}
              style={{
                background: 'linear-gradient(135deg, var(--accent), #FF4500)',
                color: '#fff', padding: '14px 32px', borderRadius: 14,
                fontSize: 15, fontWeight: 700, cursor: 'pointer', border: 'none',
                boxShadow: '0 6px 20px rgba(255,107,53,0.4)'
              }}
            >Order Now 🍽</motion.button>
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('home')}
              style={{
                background: 'var(--surface)', border: '1px solid var(--border2)',
                color: 'var(--text)', padding: '14px 32px', borderRadius: 14,
                fontSize: 15, fontWeight: 600, cursor: 'pointer'
              }}
            >Browse Restaurants</motion.button>
          </div>
        </motion.div>
      </div>

      <div style={{ padding: '60px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ fontSize: 28, fontWeight: 800, marginBottom: 28 }}
        >
          What's on your mind?
        </motion.h2>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          {foodTypes.map((f, i) => (
            <motion.button
              key={f.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4, boxShadow: '0 12px 28px rgba(0,0,0,0.2)' }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { setSearch(f.label); navigate('home') }}
              style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 16, padding: '16px 20px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                cursor: 'pointer', minWidth: 80,
                transition: 'box-shadow 0.3s'
              }}
            >
              <span style={{ fontSize: 28 }}>{f.emoji}</span>
              <span style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 500 }}>{f.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      <div style={{ padding: '0 24px 80px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
          <motion.h2
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            style={{ fontSize: 28, fontWeight: 800 }}
          >Popular Restaurants</motion.h2>
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => navigate('home')}
            style={{
              background: 'var(--surface)', border: '1px solid var(--border2)',
              color: 'var(--accent)', padding: '9px 18px', borderRadius: 10,
              fontSize: 13, fontWeight: 600, cursor: 'pointer'
            }}
          >See All →</motion.button>
        </div>
        {loading ? (
          <div className="scroll-row">
            {[1,2,3,4].map(i => (
              <div key={i} style={{ minWidth: 260, borderRadius: 20, overflow: 'hidden' }}>
                <div className="skeleton" style={{ height: 160 }}/>
                <div style={{ padding: 16 }}>
                  <div className="skeleton" style={{ height: 18, marginBottom: 8 }}/>
                  <div className="skeleton" style={{ height: 14, width: '60%' }}/>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="scroll-row">
            {restaurants.slice(0, 6).map((r, i) => (
              <motion.div key={r.id}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <RestaurantCard r={r}/>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        style={{
          margin: '0 24px 80px', maxWidth: 1052, marginLeft: 'auto', marginRight: 'auto',
          background: 'linear-gradient(135deg, var(--accent) 0%, #FF4500 100%)',
          borderRadius: 28, padding: '40px 24px',
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 32, textAlign: 'center'
        }}
      >
        {[
          { num: '100+', label: 'Restaurants' },
          { num: '2M+', label: 'Happy Customers' },
          { num: '30 min', label: 'Avg Delivery' },
          { num: '4.8★', label: 'App Rating' },
        ].map(s => (
          <div key={s.label}>
            <div style={{ fontSize: 36, fontWeight: 800, color: '#fff', fontFamily: 'Syne' }}>
              {s.num}
            </div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </motion.div>
    </div>
  )
}

function AuthField({ name, type, placeholder, icon, value, onChange, error }) {
  const [showPw, setShowPw] = React.useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword ? (showPw ? 'text' : 'password') : (type || 'text')
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ position: 'relative' }}>
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 18, zIndex: 1 }}>{icon}</span>
        <input
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(name, e.target.value)}
          style={{
            paddingLeft: 44,
            paddingRight: isPassword ? 44 : 16,
            background: 'rgba(255,255,255,0.06)',
            backdropFilter: 'blur(12px)',
            border: `1.5px solid ${error ? 'var(--red)' : 'rgba(255,255,255,0.12)'}`,
            borderRadius: 12, height: 52, fontSize: 15,
            boxShadow: error ? '0 0 0 3px rgba(231,76,60,0.15)' : 'inset 0 1px 0 rgba(255,255,255,0.06)',
            transition: 'all 0.2s'
          }}
        />
        {isPassword && (
          <button type="button" onClick={() => setShowPw(p => !p)}
            style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--text3)', padding: 4 }}
          >{showPw ? '🙈' : '👁'}</button>
        )}
      </div>
      {error && <p style={{ color: 'var(--red)', fontSize: 12, marginTop: 5, paddingLeft: 4 }}>⚠ {error}</p>}
    </div>
  )
}

function AuthPage() {
  const { login, register, navigate, toast } = useApp()
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [errors, setErrors] = useState({})

  const handleChange = (field, value) => {
    setForm(p => ({ ...p, [field]: value }))
  }

  const validate = () => {
    const e = {}
    if (!isLogin && !form.name.trim()) e.name = 'Name is required'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required'
    if (form.password.length < 6) e.password = 'Min 6 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      if (isLogin) {
        await login(form.email, form.password)
      } else {
        await register(form.name, form.email, form.password, form.phone)
      }
      navigate('home')
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Cannot connect to server. Is the backend running?'
      toast(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '80px 24px',
      background: 'radial-gradient(ellipse 80% 80% at 50% 0%, rgba(255,107,53,0.1) 0%, transparent 70%)'
    }}>
      <motion.div
        key={isLogin ? 'login' : 'signup'}
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -30 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        style={{
          width: '100%', maxWidth: 440,
          background: 'linear-gradient(135deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.04) 100%)',
          backdropFilter: 'blur(48px) saturate(200%)',
          WebkitBackdropFilter: 'blur(48px) saturate(200%)',
          borderRadius: 28,
          padding: '40px 36px',
          border: '1px solid rgba(255,255,255,0.13)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12)'
        }}
      >

        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: 'linear-gradient(135deg, var(--accent), var(--gold))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, margin: '0 auto 14px',
            boxShadow: '0 8px 24px rgba(255,107,53,0.35)'
          }}>🍽</div>
          <h2 style={{ fontSize: 26, fontWeight: 800 }}>
            {isLogin ? 'Welcome back' : 'Create account'}
          </h2>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 6 }}>
            {isLogin ? 'Sign in to continue your journey' : 'Join FeastFlow today'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && <AuthField name="name" placeholder="Your full name" icon="👤" value={form.name} onChange={handleChange} error={errors.name}/>}
          <AuthField name="email" type="email" placeholder="Email address" icon="📧" value={form.email} onChange={handleChange} error={errors.email}/>
          {!isLogin && <AuthField name="phone" placeholder="Phone number (optional)" icon="📱" value={form.phone} onChange={handleChange} error={errors.phone}/>}
          <AuthField name="password" type="password" placeholder="Password" icon="🔒" value={form.password} onChange={handleChange} error={errors.password}/>

          <motion.button
            type="submit"
            whileHover={{ scale: 1.02, boxShadow: '0 8px 24px rgba(255,107,53,0.4)' }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            style={{
              width: '100%', padding: '15px',
              background: 'linear-gradient(135deg, var(--accent), #FF4500)',
              color: '#fff', borderRadius: 14, fontSize: 16, fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer', border: 'none',
              opacity: loading ? 0.8 : 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              boxShadow: '0 4px 16px rgba(255,107,53,0.3)', marginBottom: 16
            }}
          >
            {loading ? <span className="spinner"/> : null}
            {isLogin ? '→ Sign In' : '→ Create Account'}
          </motion.button>
        </form>

        <div style={{ textAlign: 'center' }}>
          <span style={{ color: 'var(--text2)', fontSize: 14 }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
          </span>
          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={() => { setIsLogin(!isLogin); setErrors({}) }}
            style={{
              background: 'none', border: 'none', color: 'var(--accent)',
              fontSize: 14, fontWeight: 700, cursor: 'pointer'
            }}
          >{isLogin ? 'Sign up' : 'Sign in'}</motion.button>
        </div>

        <div style={{
          marginTop: 24, padding: '14px', borderRadius: 12,
          background: 'rgba(255,107,53,0.06)', border: '1px solid rgba(255,107,53,0.15)',
          fontSize: 13, color: 'var(--text2)', textAlign: 'center'
        }}>
          💡 Demo: use any email & password (min 6 chars) to sign up
        </div>
      </motion.div>
    </div>
  )
}

function HomePage() {
  const { navigate, toast, user } = useApp()
  const [restaurants, setRestaurants] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({ veg: false, minRating: 0, sort: 'default' })
  const [activeTab, setActiveTab] = useState('all')

  const fetchRestaurants = async (q = '', f = filters) => {
    setLoading(true)
    setError(null)
    try {
      const params = {}
      if (q) params.search = q
      if (f.veg) params.veg = true
      if (f.minRating > 0) params.min_rating = f.minRating
      const { data } = await API.get('/restaurants', { params })
      let sorted = [...data]
      if (f.sort === 'rating') sorted.sort((a, b) => b.rating - a.rating)
      else if (f.sort === 'delivery') sorted.sort((a, b) => a.delivery_time - b.delivery_time)
      else if (f.sort === 'price') sorted.sort((a, b) => a.min_order - b.min_order)
      setRestaurants(sorted)
    } catch(e) {
      console.error('Fetch error:', e)
      setError('Cannot connect to server. Make sure the backend is running on port 8000.')
      toast('Backend not reachable — run: uvicorn app:app --port 8000', 'error')
    } finally { setLoading(false) }
  }

  useEffect(() => {
    fetchRestaurants()

    if (user) {
      API.get('/orders').then(r => setRecentOrders(r.data.slice(0, 2))).catch(() => {})
    }
  }, [])
  useEffect(() => {
    const t = setTimeout(() => fetchRestaurants(search, filters), 350)
    return () => clearTimeout(t)
  }, [search, filters])

  const getDisplayRestaurants = () => {
    if (activeTab === 'toprated') return [...restaurants].sort((a,b) => b.rating - a.rating)
    if (activeTab === 'recommended') return restaurants.filter(r => r.rating >= 4.5)
    if (activeTab === 'veg') return restaurants.filter(r => r.is_veg)
    return restaurants
  }

  const FilterChip = ({ label, active, onClick }) => (
    <motion.button whileHover={{ scale: 1.05, y: -1 }} whileTap={{ scale: 0.95 }}
      onClick={onClick}
      style={{
        background: active
          ? 'linear-gradient(135deg, var(--accent), #FF4500)'
          : 'rgba(255,255,255,0.06)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: `1px solid ${active ? 'transparent' : 'rgba(255,255,255,0.12)'}`,
        boxShadow: active ? '0 4px 16px rgba(255,107,53,0.35)' : '0 2px 8px rgba(0,0,0,0.2)',
        color: active ? '#fff' : 'var(--text2)',
        padding: '8px 18px', borderRadius: 100, fontSize: 13,
        fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap',
        transition: 'all 0.2s'
      }}
    >{label}</motion.button>
  )

  return (
    <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>

      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '10%', left: '5%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,107,53,0.08) 0%, transparent 70%)', filter: 'blur(60px)' }}/>
        <div style={{ position: 'absolute', top: '50%', right: '5%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,200,66,0.06) 0%, transparent 70%)', filter: 'blur(60px)' }}/>
        <div style={{ position: 'absolute', bottom: '10%', left: '30%', width: 350, height: 350, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,107,53,0.05) 0%, transparent 70%)', filter: 'blur(60px)' }}/>
      </div>

      <div style={{ position: 'relative', zIndex: 1, padding: '80px 24px 60px', maxWidth: 1100, margin: '0 auto' }}>

      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: 32 }}
      >
        <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 6 }}>Find great food</h1>
        <p style={{ color: 'var(--text2)' }}>Order from the best restaurants near you</p>
      </motion.div>

      {error && (
        <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }}
          style={{
            marginBottom: 20, padding: '16px 20px', borderRadius: 14,
            background: 'rgba(231,76,60,0.10)',
            border: '1px solid rgba(231,76,60,0.25)',
            backdropFilter: 'blur(12px)',
            color: '#E74C3C', fontSize: 14, fontWeight: 500
          }}>
          ⚠️ {error}
          <button onClick={() => fetchRestaurants()} style={{ marginLeft: 16, background: 'rgba(231,76,60,0.15)', border: '1px solid rgba(231,76,60,0.3)', color: '#E74C3C', padding: '4px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>Retry</button>
        </motion.div>
      )}

      <div style={{ marginBottom: 20 }}>
        <div style={{ position: 'relative', maxWidth: 540, marginBottom: 16 }}>
          <span style={{ position: 'absolute', left: 18, top: '50%', transform: 'translateY(-50%)', fontSize: 18, zIndex: 1 }}>🔍</span>
          <input type="text" placeholder="Search restaurants or dishes..."
            value={search} onChange={e => setSearch(e.target.value)}
            style={{
              paddingLeft: 52, height: 54, borderRadius: 16,
              background: 'rgba(255,255,255,0.06)',
              backdropFilter: 'blur(24px)',
              border: '1px solid rgba(255,255,255,0.12)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.08)',
              fontSize: 15
            }}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text3)', fontSize: 18, cursor: 'pointer' }}>×</button>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <FilterChip label="🌿 Pure Veg" active={filters.veg}
            onClick={() => setFilters(p => ({ ...p, veg: !p.veg }))}/>
          <FilterChip label="⭐ 4.0+" active={filters.minRating === 4}
            onClick={() => setFilters(p => ({ ...p, minRating: p.minRating === 4 ? 0 : 4 }))}/>
          <FilterChip label="⭐ 4.5+" active={filters.minRating === 4.5}
            onClick={() => setFilters(p => ({ ...p, minRating: p.minRating === 4.5 ? 0 : 4.5 }))}/>
          <div style={{ height: 24, width: 1, background: 'var(--border)', margin: '0 4px' }}/>
          <span style={{ fontSize: 13, color: 'var(--text3)' }}>Sort:</span>
          {['default','rating','delivery','price'].map(s => (
            <FilterChip key={s} label={
              s === 'default' ? 'Default' : s === 'rating' ? '★ Rating' :
              s === 'delivery' ? '🕒 Fastest' : '₹ Price'
            } active={filters.sort === s}
              onClick={() => setFilters(p => ({ ...p, sort: s }))}
            />
          ))}
        </div>
      </div>

      {recentOrders.length > 0 && (
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1 }}
          style={{ marginBottom: 32 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
            <h2 style={{ fontSize:20, fontWeight:800 }}>🔄 Continue where you left off</h2>
            <button onClick={() => navigate('orders')} style={{ background:'none', border:'none', color:'var(--accent)', fontSize:13, fontWeight:700, cursor:'pointer' }}>View all →</button>
          </div>
          <div style={{ display:'flex', gap:14, flexWrap:'wrap' }}>
            {recentOrders.map(order => (
              <motion.div key={order.id} whileHover={{ y:-4, boxShadow:'0 12px 32px rgba(0,0,0,0.3)' }}
                onClick={() => navigate('orders')}
                style={{
                  flex:'1', minWidth:240, cursor:'pointer', borderRadius:18, padding:'16px 20px',
                  background:'linear-gradient(135deg, rgba(255,107,53,0.12) 0%, rgba(255,107,53,0.05) 100%)',
                  backdropFilter:'blur(24px)', WebkitBackdropFilter:'blur(24px)',
                  border:'1px solid rgba(255,107,53,0.2)',
                  boxShadow:'0 4px 16px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.08)',
                  display:'flex', alignItems:'center', gap:14, transition:'all 0.3s'
                }}>
                <div style={{ width:48, height:48, borderRadius:14, background:'linear-gradient(135deg,var(--accent),#FF4500)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>📦</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ fontWeight:700, fontSize:15 }}>Order #{order.id}</p>
                  <p style={{ color:'var(--text3)', fontSize:12, marginTop:2 }}>{order.items?.length || 0} items • ₹{order.total_price}</p>
                  <p style={{ color:'var(--accent)', fontSize:12, fontWeight:600, marginTop:2, textTransform:'capitalize' }}>{order.status}</p>
                </div>
                <span style={{ color:'var(--text3)', fontSize:20 }}>›</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      <div style={{ display:'flex', gap:8, marginBottom:24, flexWrap:'wrap' }}>
        {[
          { id:'all',         label:'🍽 All Restaurants' },
          { id:'recommended', label:'⭐ Recommended' },
          { id:'toprated',    label:'🔥 Top Rated' },
          { id:'veg',         label:'🌿 Pure Veg' },
        ].map(tab => (
          <motion.button key={tab.id} whileHover={{ scale:1.04 }} whileTap={{ scale:0.96 }}
            onClick={() => setActiveTab(tab.id)}
            style={{
              background: activeTab===tab.id ? 'linear-gradient(135deg,var(--accent),#FF4500)' : 'rgba(255,255,255,0.06)',
              backdropFilter:'blur(16px)', WebkitBackdropFilter:'blur(16px)',
              border:`1px solid ${activeTab===tab.id ? 'transparent' : 'rgba(255,255,255,0.12)'}`,
              boxShadow: activeTab===tab.id ? '0 4px 16px rgba(255,107,53,0.4)' : 'none',
              color: activeTab===tab.id ? '#fff' : 'var(--text2)',
              padding:'9px 20px', borderRadius:100, fontSize:13, fontWeight:700, cursor:'pointer'
            }}
          >{tab.label}</motion.button>
        ))}
      </div>

      <p style={{ color: 'var(--text3)', fontSize: 14, marginBottom: 20 }}>
        {loading ? '🔄 Fetching restaurants...' : error ? '' : `${getDisplayRestaurants().length} restaurants`}
      </p>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {[1,2,3,4,5,6].map(i => (
            <div key={i} style={{ borderRadius: 22, overflow: 'hidden', background:'rgba(255,255,255,0.04)', backdropFilter:'blur(16px)', border:'1px solid rgba(255,255,255,0.08)' }}>
              <div className="skeleton" style={{ height: 160 }}/>
              <div style={{ padding: 16 }}>
                <div className="skeleton" style={{ height: 18, marginBottom: 10 }}/>
                <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 8 }}/>
                <div className="skeleton" style={{ height: 14, width: '40%' }}/>
              </div>
            </div>
          ))}
        </div>
      ) : getDisplayRestaurants().length === 0 && !error ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>🔍</div>
          <h3 style={{ fontSize: 22, marginBottom: 8 }}>No restaurants found</h3>
          <p style={{ color: 'var(--text2)' }}>Try a different tab or remove filters</p>
          <button onClick={() => { setSearch(''); setFilters({ veg: false, minRating: 0, sort: 'default' }); setActiveTab('all') }}
            style={{ marginTop: 20, background: 'var(--accent)', border: 'none', color: '#fff', padding: '10px 24px', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
          >Clear All</button>
        </div>
      ) : (
        <motion.div layout style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {getDisplayRestaurants().map((r, i) => (
            <motion.div key={r.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <RestaurantCard r={r}/>
            </motion.div>
          ))}
        </motion.div>
      )}
      </div>
    </div>
  )
}

function RestaurantPage() {
  const { pageData, addToCart, cart, navigate, fetchCart } = useApp()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const r = pageData

  useEffect(() => {
    if (!r) return
    API.get(`/restaurants/${r.id}`).then(res => {
      setData(res.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [r?.id])

  if (!r) { navigate('home'); return null }

  const categories = data ? ['All', ...new Set(data.menu.map(m => m.category))] : []
  const filteredMenu = data?.menu.filter(m => selectedCategory === 'All' || m.category === selectedCategory) || []

  const getCartQty = (item_id) => {
    const c = cart.find(c => c.item_id === item_id)
    return c ? c.quantity : 0
  }

  return (
    <div style={{ minHeight: '100vh', paddingTop: 64 }}>

      <div style={{
        height: 220, position: 'relative', overflow: 'hidden',
        background: `linear-gradient(135deg, ${r.image_color}22, ${r.image_color}55)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <FoodIllustration
            type={['burger','pizza','sushi','bowl'][r.id % 4]}
            size={180} color={r.image_color}
          />
        </motion.div>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, transparent 40%, var(--bg) 100%)'
        }}/>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px 60px' }}>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 32 }}
        >
          <button
            onClick={() => navigate('home')}
            style={{
              background: 'none', border: 'none', color: 'var(--text2)',
              fontSize: 14, cursor: 'pointer', marginBottom: 16, padding: 0,
              display: 'flex', alignItems: 'center', gap: 6
            }}
          >← Back to restaurants</button>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>{r.name}</h1>
              <p style={{ color: 'var(--text2)', marginBottom: 12 }}>{r.cuisine}</p>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                {[
                  { icon: '⭐', val: r.rating },
                  { icon: '🕒', val: `${r.delivery_time} min` },
                  { icon: '₹', val: `${r.min_order} min order` },
                ].map(i => (
                  <div key={i.val} style={{
                    display: 'flex', alignItems: 'center', gap: 5,
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    padding: '6px 12px', borderRadius: 10, fontSize: 13
                  }}>
                    <span>{i.icon}</span><span>{i.val}</span>
                  </div>
                ))}
                {r.discount && (
                  <div style={{
                    background: 'rgba(255,107,53,0.1)', border: '1px solid rgba(255,107,53,0.3)',
                    color: 'var(--accent)', padding: '6px 12px', borderRadius: 10, fontSize: 13, fontWeight: 700
                  }}>🎁 {r.discount}</div>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {categories.length > 2 && (
          <div className="scroll-row" style={{ marginBottom: 28 }}>
            {categories.map(cat => (
              <motion.button key={cat}
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  background: selectedCategory === cat ? 'var(--accent)' : 'var(--surface)',
                  border: `1px solid ${selectedCategory === cat ? 'var(--accent)' : 'var(--border2)'}`,
                  color: selectedCategory === cat ? '#fff' : 'var(--text2)',
                  padding: '8px 18px', borderRadius: 100, fontSize: 13,
                  fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap'
                }}
              >{cat}</motion.button>
            ))}
          </div>
        )}

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1,2,3,4].map(i => (
              <div key={i} style={{
                display: 'flex', gap: 16, background: 'var(--surface)',
                borderRadius: 16, padding: 16, border: '1px solid var(--border)'
              }}>
                <div className="skeleton" style={{ width: 90, height: 90, borderRadius: 12, flexShrink: 0 }}/>
                <div style={{ flex: 1 }}>
                  <div className="skeleton" style={{ height: 18, marginBottom: 8, width: '50%' }}/>
                  <div className="skeleton" style={{ height: 14, marginBottom: 6, width: '80%' }}/>
                  <div className="skeleton" style={{ height: 14, width: '30%' }}/>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredMenu.map((item, i) => {
              const qty = getCartQty(item.id)
              return (
                <motion.div key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  whileHover={{ boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
                  style={{
                    background: 'var(--surface)', borderRadius: 16, padding: '16px',
                    border: '1px solid var(--border)',
                    display: 'flex', gap: 16, alignItems: 'center',
                    transition: 'box-shadow 0.3s'
                  }}
                >

                  <div style={{
                    width: 90, height: 90, borderRadius: 14, flexShrink: 0,
                    background: `linear-gradient(135deg, ${item.image_color}22, ${item.image_color}55)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    position: 'relative'
                  }}>
                    <span style={{ fontSize: 36 }}>
                      {item.is_veg ? '🥗' : '🍖'}
                    </span>
                    {item.is_bestseller && (
                      <div style={{
                        position: 'absolute', top: -6, left: -6,
                        background: 'var(--gold)', color: '#000',
                        fontSize: 9, fontWeight: 800, padding: '2px 6px',
                        borderRadius: 6
                      }}>BEST</div>
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>

                      <div style={{
                        width: 14, height: 14, borderRadius: 3, flexShrink: 0,
                        border: `2px solid ${item.is_veg ? '#5CB85C' : '#E74C3C'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        <div style={{
                          width: 6, height: 6, borderRadius: '50%',
                          background: item.is_veg ? '#5CB85C' : '#E74C3C'
                        }}/>
                      </div>
                      <h4 style={{ fontSize: 16, fontWeight: 700 }}>{item.name}</h4>
                    </div>
                    {item.description && (
                      <p style={{
                        color: 'var(--text2)', fontSize: 13, marginBottom: 8,
                        overflow: 'hidden', display: '-webkit-box',
                        WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'
                      }}>{item.description}</p>
                    )}
                    <p style={{ color: 'var(--accent)', fontWeight: 700, fontSize: 16 }}>
                      ₹{item.price}
                    </p>
                  </div>

                  <div style={{ flexShrink: 0 }}>
                    {qty === 0 ? (
                      <motion.button
                        whileHover={{ scale: 1.05, boxShadow: '0 4px 14px rgba(255,107,53,0.3)' }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => addToCart(item)}
                        style={{
                          background: 'linear-gradient(135deg, var(--accent), #FF4500)',
                          color: '#fff', padding: '9px 20px',
                          borderRadius: 12, fontSize: 14,
                          fontWeight: 700, cursor: 'pointer', border: 'none',
                          boxShadow: '0 4px 12px rgba(255,107,53,0.25)'
                        }}
                      >+ Add</motion.button>
                    ) : (
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        background: 'var(--bg)', border: '1px solid var(--border2)',
                        borderRadius: 12, padding: '6px 10px'
                      }}>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={async () => {
                            const newQty = qty - 1
                            await API.post('/cart', { item_id: item.id, quantity: newQty })
                            await fetchCart()
                          }}
                          style={{
                            width: 28, height: 28, borderRadius: 8,
                            background: 'var(--surface)', border: '1px solid var(--border2)',
                            color: 'var(--text)', fontSize: 16, cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 700
                          }}
                        >−</motion.button>
                        <span style={{ fontSize: 16, fontWeight: 700, minWidth: 24, textAlign: 'center' }}>
                          {qty}
                        </span>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => addToCart(item)}
                          style={{
                            width: 28, height: 28, borderRadius: 8,
                            background: 'var(--accent)', color: '#fff',
                            border: 'none', fontSize: 16, cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 700
                          }}
                        >+</motion.button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function CheckoutPage() {
  const { cart, cartTotal, navigate, toast, fetchCart } = useApp()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ address: '', payment: 'card' })
  const [ordered, setOrdered] = useState(false)
  const [orderId, setOrderId] = useState(null)

  const delivery = 40
  const tax = Math.round(cartTotal * 0.05)
  const grand = cartTotal + delivery + tax

  const placeOrder = async () => {
    if (!form.address.trim()) { toast('📍 Please enter your delivery address', 'warn'); return }
    if (cart.length === 0) { toast('🛒 Your cart is empty!', 'warn'); return }
    setLoading(true)
    try {
      const { data } = await API.post('/order', { address: form.address, payment_method: form.payment })
      setOrdered(true)
      setOrderId(data.order_id)
      await fetchCart()
    } catch (e) {
      const msg = e.response?.data?.detail || e.message || 'Order failed. Check backend is running.'
      toast(msg, 'error')
    } finally { setLoading(false) }
  }

  if (ordered) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 24px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>

      {['🍕','🍔','🌮','🍜','🍣','🥗','🍛','🧆','🍟','🥘'].map((emoji, i) => (
        <motion.div key={i}
          initial={{ y: 100, x: (i % 2 === 0 ? -1 : 1) * (30 + i * 40), opacity: 0, scale: 0, rotate: 0 }}
          animate={{ y: -600, opacity: [0, 1, 1, 0], scale: [0, 1.2, 1, 0.8], rotate: [0, 360 * (i % 2 === 0 ? 1 : -1)] }}
          transition={{ duration: 2.5, delay: i * 0.12, ease: 'easeOut' }}
          style={{ position: 'fixed', bottom: '20%', left: '50%', fontSize: 32, pointerEvents: 'none', zIndex: 10 }}
        >{emoji}</motion.div>
      ))}

      {[0,1,2].map(i => (
        <motion.div key={i}
          initial={{ scale: 0, opacity: 0.6 }}
          animate={{ scale: [0, 4], opacity: [0.4, 0] }}
          transition={{ duration: 1.5, delay: i * 0.3, ease: 'easeOut' }}
          style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 100, height: 100, borderRadius: '50%', border: '3px solid var(--accent)', pointerEvents: 'none', zIndex: 5 }}
        />
      ))}
      <motion.div
        initial={{ scale: 0.3, opacity: 0, y: 60 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', damping: 10, stiffness: 100 }}
        style={{ position: 'relative', zIndex: 20 }}
      >

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.3, 1] }}
          transition={{ duration: 0.6, delay: 0.2 }}
          style={{
            width: 100, height: 100, borderRadius: '50%', margin: '0 auto 24px',
            background: 'linear-gradient(135deg, var(--accent), var(--gold))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 48, boxShadow: '0 0 60px rgba(255,107,53,0.5)'
          }}
        >✓</motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          style={{ fontSize: 36, fontWeight: 800, marginBottom: 12 }}
        >Order Placed! 🎉</motion.h2>
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          style={{ color: 'var(--text2)', marginBottom: 8 }}
        >
          Order #{orderId} confirmed. Estimated delivery: 30–45 min
        </motion.p>
        <p style={{ color: 'var(--accent)', fontWeight: 700, fontSize: 18, marginBottom: 32 }}>
          Total: ₹{grand.toFixed(0)}
        </p>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => navigate('orders')}
            style={{
              background: 'linear-gradient(135deg, var(--accent), #FF4500)',
              color: '#fff', padding: '13px 28px', borderRadius: 14,
              fontSize: 15, fontWeight: 700, cursor: 'pointer', border: 'none',
              boxShadow: '0 4px 16px rgba(255,107,53,0.3)'
            }}
          >Track Order →</motion.button>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => navigate('home')}
            style={{
              background: 'var(--surface)', border: '1px solid var(--border2)',
              color: 'var(--text)', padding: '13px 28px', borderRadius: 14,
              fontSize: 15, fontWeight: 600, cursor: 'pointer'
            }}
          >Continue Ordering</motion.button>
        </div>
      </motion.div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', padding: '80px 24px 60px', maxWidth: 820, margin: '0 auto', position: 'relative' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <button onClick={() => navigate('home')}
          style={{ background: 'none', border: 'none', color: 'var(--text2)', fontSize: 14, cursor: 'pointer', marginBottom: 24, padding: 0 }}
        >← Back</button>
        <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 28 }}>Checkout</h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>

          <div>

            <div style={{
              background: 'var(--surface)', borderRadius: 20, padding: '24px',
              border: '1px solid var(--border)', marginBottom: 20
            }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>📍</span> Delivery Address
              </h3>
              <textarea
                placeholder="Enter full delivery address..."
                value={form.address}
                onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                rows={3}
                style={{ resize: 'vertical', borderRadius: 12 }}
              />
            </div>

            <div style={{
              background: 'var(--surface)', borderRadius: 20, padding: '24px',
              border: '1px solid var(--border)'
            }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>💳</span> Payment Method
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { val: 'card', icon: '💳', label: 'Credit / Debit Card' },
                  { val: 'upi', icon: '📱', label: 'UPI Payment' },
                  { val: 'cod', icon: '💵', label: 'Cash on Delivery' },
                  { val: 'wallet', icon: '👛', label: 'FeastFlow Wallet' },
                ].map(opt => (
                  <motion.div key={opt.val}
                    whileHover={{ scale: 1.01 }}
                    onClick={() => setForm(p => ({ ...p, payment: opt.val }))}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 14,
                      background: form.payment === opt.val ? 'rgba(255,107,53,0.08)' : 'var(--bg)',
                      border: `1.5px solid ${form.payment === opt.val ? 'var(--accent)' : 'var(--border)'}`,
                      borderRadius: 14, padding: '14px 16px', cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{
                      width: 20, height: 20, borderRadius: '50%',
                      border: `2px solid ${form.payment === opt.val ? 'var(--accent)' : 'var(--border2)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}>
                      {form.payment === opt.val && (
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)' }}/>
                      )}
                    </div>
                    <span style={{ fontSize: 20 }}>{opt.icon}</span>
                    <span style={{ fontWeight: 500 }}>{opt.label}</span>
                    {opt.val === 'upi' && (
                      <span style={{
                        marginLeft: 'auto', background: 'rgba(92,184,92,0.1)',
                        color: '#5CB85C', border: '1px solid rgba(92,184,92,0.2)',
                        padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700
                      }}>POPULAR</span>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div style={{
              background: 'var(--surface)', borderRadius: 20, padding: '24px',
              border: '1px solid var(--border)', position: 'sticky', top: 80
            }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Order Summary</h3>
              <div style={{ maxHeight: 260, overflowY: 'auto', marginBottom: 16 }}>
                {cart.map(item => (
                  <div key={item.item_id} style={{
                    display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', paddingBottom: 12, marginBottom: 12,
                    borderBottom: '1px solid var(--border)'
                  }}>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</p>
                      <p style={{ color: 'var(--text3)', fontSize: 12 }}>×{item.quantity}</p>
                    </div>
                    <p style={{ fontWeight: 700, color: 'var(--accent)' }}>
                      ₹{(item.price * item.quantity).toFixed(0)}
                    </p>
                  </div>
                ))}
              </div>
              {[
                ['Subtotal', `₹${cartTotal.toFixed(0)}`],
                ['Delivery Fee', `₹${delivery}`],
                ['GST (5%)', `₹${tax}`],
              ].map(([l,v]) => (
                <div key={l} style={{
                  display: 'flex', justifyContent: 'space-between',
                  fontSize: 14, color: 'var(--text2)', marginBottom: 10
                }}>
                  <span>{l}</span><span>{v}</span>
                </div>
              ))}
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                fontSize: 18, fontWeight: 800,
                paddingTop: 14, borderTop: '1px solid var(--border)', marginBottom: 20
              }}>
                <span>Grand Total</span>
                <span style={{ color: 'var(--accent)' }}>₹{grand.toFixed(0)}</span>
              </div>
              <motion.button
                whileHover={{ scale: 1.02, boxShadow: '0 8px 24px rgba(255,107,53,0.4)' }}
                whileTap={{ scale: 0.98 }}
                onClick={placeOrder}
                disabled={loading || cart.length === 0}
                style={{
                  width: '100%', padding: '15px',
                  background: 'linear-gradient(135deg, var(--accent), #FF4500)',
                  color: '#fff', borderRadius: 14, fontSize: 16, fontWeight: 700,
                  cursor: loading ? 'not-allowed' : 'pointer', border: 'none',
                  opacity: loading || cart.length === 0 ? 0.7 : 1,
                  boxShadow: '0 4px 16px rgba(255,107,53,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10
                }}
              >
                {loading && <span className="spinner"/>}
                {loading ? 'Placing Order...' : `Place Order • ₹${grand.toFixed(0)}`}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

const ORDER_STATUSES = ['placed', 'confirmed', 'preparing', 'picked_up', 'delivered']
const STATUS_LABELS = {
  placed: '📋 Placed',
  confirmed: '✅ Confirmed',
  preparing: '👨‍🍳 Preparing',
  picked_up: '🛵 On the Way',
  delivered: '🎉 Delivered'
}

function OrdersPage() {
  const { navigate } = useApp()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    API.get('/orders').then(r => { setOrders(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  const fakeStatus = (order) => {

    const idx = order.id % ORDER_STATUSES.length
    return ORDER_STATUSES[idx]
  }

  return (
    <div style={{ minHeight: '100vh', padding: '80px 24px 60px', maxWidth: 800, margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>Your Orders</h1>
        <p style={{ color: 'var(--text2)', marginBottom: 32 }}>Track and review your food orders</p>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[1,2,3].map(i => (
              <div key={i} style={{
                background: 'var(--surface)', borderRadius: 20, padding: '20px',
                border: '1px solid var(--border)'
              }}>
                <div className="skeleton" style={{ height: 20, width: '40%', marginBottom: 12 }}/>
                <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 8 }}/>
                <div className="skeleton" style={{ height: 14, width: '30%' }}/>
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ fontSize: 70, marginBottom: 20 }}>📦</div>
            <h3 style={{ fontSize: 24, marginBottom: 10 }}>No orders yet</h3>
            <p style={{ color: 'var(--text2)', marginBottom: 28 }}>
              Your order history will appear here
            </p>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => navigate('home')}
              style={{
                background: 'linear-gradient(135deg, var(--accent), #FF4500)',
                color: '#fff', padding: '13px 28px', borderRadius: 14,
                fontSize: 15, fontWeight: 700, cursor: 'pointer', border: 'none',
                boxShadow: '0 4px 16px rgba(255,107,53,0.3)'
              }}
            >Order Food Now</motion.button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {orders.map((order, i) => {
              const status = fakeStatus(order)
              const statusIdx = ORDER_STATUSES.indexOf(status)
              const isExpanded = expanded === order.id

              return (
                <motion.div key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  style={{
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.03) 100%)',
                    backdropFilter: 'blur(32px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(32px) saturate(180%)',
                    borderRadius: 20,
                    border: '1px solid rgba(255,255,255,0.10)',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.08)',
                    overflow: 'hidden'
                  }}
                >

                  <div
                    onClick={() => setExpanded(isExpanded ? null : order.id)}
                    style={{
                      padding: '20px 24px', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      gap: 16, flexWrap: 'wrap'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                        <span style={{
                          fontFamily: 'Syne', fontWeight: 800, fontSize: 15
                        }}>Order #{order.id}</span>
                        <span style={{
                          background: status === 'delivered' ? 'rgba(92,184,92,0.1)' : 'rgba(255,107,53,0.1)',
                          color: status === 'delivered' ? '#5CB85C' : 'var(--accent)',
                          border: `1px solid ${status === 'delivered' ? 'rgba(92,184,92,0.25)' : 'rgba(255,107,53,0.25)'}`,
                          padding: '3px 10px', borderRadius: 8, fontSize: 12, fontWeight: 700
                        }}>{STATUS_LABELS[status]}</span>
                      </div>
                      <p style={{ color: 'var(--text3)', fontSize: 13 }}>
                        {new Date(order.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        })}
                        {' • '}{order.items?.length || 0} items
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontWeight: 800, fontSize: 18, color: 'var(--accent)' }}>
                        ₹{order.total_price}
                      </span>
                      <motion.span
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        style={{ color: 'var(--text3)', fontSize: 18, display: 'inline-block' }}
                      >▾</motion.span>
                    </div>
                  </div>

                  {status !== 'delivered' && (
                    <div style={{ padding: '0 24px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 0, position: 'relative' }}>
                        {ORDER_STATUSES.map((s, idx) => (
                          <React.Fragment key={s}>
                            <div style={{
                              width: 28, height: 28, borderRadius: '50%', flexShrink: 0, zIndex: 1,
                              background: idx <= statusIdx ? 'var(--accent)' : 'var(--bg)',
                              border: `2px solid ${idx <= statusIdx ? 'var(--accent)' : 'var(--border2)'}`,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 12, color: idx <= statusIdx ? '#fff' : 'var(--text3)',
                              transition: 'all 0.4s'
                            }}>
                              {idx <= statusIdx ? '✓' : idx + 1}
                            </div>
                            {idx < ORDER_STATUSES.length - 1 && (
                              <div style={{
                                flex: 1, height: 3,
                                background: idx < statusIdx ? 'var(--accent)' : 'var(--border)',
                                transition: 'background 0.4s'
                              }}/>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                      <div style={{
                        display: 'flex', justifyContent: 'space-between',
                        marginTop: 6, fontSize: 10, color: 'var(--text3)'
                      }}>
                        {ORDER_STATUSES.map(s => (
                          <span key={s} style={{ textAlign: 'center', width: 28, textTransform: 'capitalize' }}>
                            {s.replace('_', ' ')}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div style={{
                          padding: '0 24px 20px',
                          borderTop: '1px solid var(--border)'
                        }}>
                          <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)', padding: '14px 0 10px' }}>
                            Items Ordered
                          </p>
                          {order.items?.map((item, idx) => (
                            <div key={idx} style={{
                              display: 'flex', justifyContent: 'space-between',
                              alignItems: 'center', padding: '8px 0',
                              borderBottom: idx < order.items.length - 1 ? '1px solid var(--border)' : 'none'
                            }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <span style={{ fontSize: 16 }}>{item.is_veg ? '🥗' : '🍖'}</span>
                                <div>
                                  <p style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</p>
                                  <p style={{ color: 'var(--text3)', fontSize: 12 }}>{item.restaurant_name}</p>
                                </div>
                              </div>
                              <div style={{ textAlign: 'right' }}>
                                <p style={{ color: 'var(--text2)', fontSize: 12 }}>×{item.quantity}</p>
                                <p style={{ fontWeight: 700, color: 'var(--accent)', fontSize: 14 }}>
                                  ₹{(item.price * item.quantity).toFixed(0)}
                                </p>
                              </div>
                            </div>
                          ))}
                          <div style={{
                            display: 'flex', justifyContent: 'space-between',
                            paddingTop: 14, marginTop: 6,
                            borderTop: '1px solid var(--border)',
                            fontWeight: 800, fontSize: 16
                          }}>
                            <span>Total Paid</span>
                            <span style={{ color: 'var(--accent)' }}>₹{order.total_price}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </div>
        )}
      </motion.div>
    </div>
  )
}

function ProfilePage() {
  const { user, logout, navigate, toast } = useApp()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', address: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    API.get('/profile').then(r => {
      setProfile(r.data)
      setForm({ name: r.data.name, phone: r.data.phone || '', address: r.data.address || '' })
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const saveProfile = async () => {
    setSaving(true)
    try {
      await API.put('/profile', form)
      setProfile(p => ({ ...p, ...form }))
      setEditing(false)
      toast('Profile updated!', 'success')
    } catch { toast('Update failed', 'error') }
    finally { setSaving(false) }
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', padding: '100px 24px', maxWidth: 600, margin: '0 auto' }}>
      {[180, 100, 80, 80].map((h, i) => (
        <div key={i} className="skeleton" style={{ height: h, borderRadius: 20, marginBottom: 16 }}/>
      ))}
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', padding: '80px 24px 60px', maxWidth: 640, margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 28 }}>Your Profile</h1>

        <div style={{
          background: 'linear-gradient(135deg, rgba(255,107,53,0.12), rgba(245,200,66,0.08))',
          border: '1px solid rgba(255,107,53,0.2)',
          borderRadius: 24, padding: '32px', marginBottom: 20, textAlign: 'center'
        }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%', margin: '0 auto 16px',
            background: 'linear-gradient(135deg, var(--accent), var(--gold))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36, fontFamily: 'Syne', fontWeight: 800, color: '#fff',
            boxShadow: '0 8px 24px rgba(255,107,53,0.35)'
          }}>
            {profile?.name?.charAt(0)?.toUpperCase()}
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>{profile?.name}</h2>
          <p style={{ color: 'var(--text2)', fontSize: 15, marginBottom: 4 }}>{profile?.email}</p>
          <p style={{ color: 'var(--text3)', fontSize: 13 }}>
            Member since {new Date(profile?.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </p>
        </div>

        <div style={{
          background: 'var(--surface)', borderRadius: 20, padding: '24px',
          border: '1px solid var(--border)', marginBottom: 20
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Personal Details</h3>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => editing ? saveProfile() : setEditing(true)}
              disabled={saving}
              style={{
                background: editing ? 'linear-gradient(135deg, var(--accent), #FF4500)' : 'var(--bg)',
                border: `1px solid ${editing ? 'var(--accent)' : 'var(--border2)'}`,
                color: editing ? '#fff' : 'var(--text)',
                padding: '7px 16px', borderRadius: 10, fontSize: 13,
                fontWeight: 600, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6
              }}
            >
              {saving && <span className="spinner" style={{ width: 14, height: 14 }}/>}
              {editing ? 'Save Changes' : '✏️ Edit'}
            </motion.button>
          </div>
          {[
            { label: 'Full Name', key: 'name', icon: '👤', type: 'text' },
            { label: 'Phone', key: 'phone', icon: '📱', type: 'tel' },
            { label: 'Default Address', key: 'address', icon: '📍', type: 'text' },
          ].map(f => (
            <div key={f.key} style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--text3)', fontWeight: 600, marginBottom: 6 }}>
                {f.icon} {f.label}
              </label>
              {editing ? (
                <input type={f.type} value={form[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  placeholder={`Enter ${f.label.toLowerCase()}`}
                />
              ) : (
                <p style={{ color: form[f.key] ? 'var(--text)' : 'var(--text3)', fontSize: 15 }}>
                  {form[f.key] || `No ${f.label.toLowerCase()} added`}
                </p>
              )}
            </div>
          ))}
        </div>

        <div style={{
          background: 'var(--surface)', borderRadius: 20, overflow: 'hidden',
          border: '1px solid var(--border)', marginBottom: 20
        }}>
          {[
            { icon: '📦', label: 'My Orders', sub: 'View all past orders', action: () => navigate('orders') },
            { icon: '📍', label: 'Saved Addresses', sub: 'Manage delivery addresses', action: () => {} },
            { icon: '💳', label: 'Payment Methods', sub: 'Cards, UPI, Wallets', action: () => {} },
            { icon: '🎁', label: 'Offers & Coupons', sub: 'Available deals for you', action: () => {} },
          ].map((item, i, arr) => (
            <motion.div key={item.label}
              whileHover={{ background: 'var(--surface2)' }}
              onClick={item.action}
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '16px 20px', cursor: 'pointer',
                borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
                transition: 'background 0.2s'
              }}
            >
              <span style={{
                width: 40, height: 40, borderRadius: 12,
                background: 'var(--bg)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0
              }}>{item.icon}</span>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, marginBottom: 2 }}>{item.label}</p>
                <p style={{ color: 'var(--text3)', fontSize: 13 }}>{item.sub}</p>
              </div>
              <span style={{ color: 'var(--text3)', fontSize: 18 }}>›</span>
            </motion.div>
          ))}
        </div>

        <motion.button
          whileHover={{ scale: 1.01, boxShadow: '0 4px 16px rgba(231,76,60,0.2)' }}
          whileTap={{ scale: 0.98 }}
          onClick={logout}
          style={{
            width: '100%', padding: '14px',
            background: 'rgba(231,76,60,0.08)', border: '1px solid rgba(231,76,60,0.2)',
            color: 'var(--red)', borderRadius: 16, fontSize: 15,
            fontWeight: 700, cursor: 'pointer'
          }}
        >🚪 Sign Out</motion.button>
      </motion.div>
    </div>
  )
}

function FloatingCart() {
  const { cart, cartTotal, cartCount, setCartOpen, user } = useApp()
  if (!user || cartCount === 0) return null

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      style={{
        position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
        zIndex: 900
      }}
    >
      <motion.button
        whileHover={{ scale: 1.04, boxShadow: '0 12px 32px rgba(255,107,53,0.5)' }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setCartOpen(true)}
        style={{
          background: 'linear-gradient(135deg, var(--accent), #FF4500)',
          color: '#fff', padding: '14px 28px', borderRadius: 100,
          fontSize: 15, fontWeight: 700, cursor: 'pointer', border: 'none',
          display: 'flex', alignItems: 'center', gap: 14,
          boxShadow: '0 8px 28px rgba(255,107,53,0.45)',
          minWidth: 260, justifyContent: 'space-between'
        }}
      >
        <span style={{
          background: 'rgba(255,255,255,0.25)', borderRadius: 8, padding: '2px 10px',
          fontSize: 14
        }}>{cartCount} items</span>
        <span>View Cart 🛒</span>
        <span style={{ fontWeight: 800 }}>₹{cartTotal.toFixed(0)}</span>
      </motion.button>
    </motion.div>
  )
}

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 }
}

function Router() {
  const { page, user } = useApp()

  const renderPage = () => {
    switch (page) {
      case 'landing':     return <LandingPage/>
      case 'auth':        return <AuthPage/>
      case 'home':        return <HomePage/>
      case 'restaurant':  return <RestaurantPage/>
      case 'checkout':    return user ? <CheckoutPage/> : <AuthPage/>
      case 'orders':      return user ? <OrdersPage/> : <AuthPage/>
      case 'profile':     return user ? <ProfilePage/> : <AuthPage/>
      default:            return <LandingPage/>
    }
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={page}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        {renderPage()}
      </motion.div>
    </AnimatePresence>
  )
}

function GlobalBackground() {
  const blobs = [
    { x: '8%',  y: '12%', size: 520, color: 'rgba(255,107,53,0.07)', dur: 7,  delay: 0   },
    { x: '70%', y: '8%',  size: 380, color: 'rgba(245,200,66,0.06)', dur: 9,  delay: 1   },
    { x: '60%', y: '55%', size: 440, color: 'rgba(255,107,53,0.05)', dur: 11, delay: 2   },
    { x: '2%',  y: '60%', size: 300, color: 'rgba(92,184,92,0.04)',  dur: 8,  delay: 3   },
    { x: '80%', y: '75%', size: 360, color: 'rgba(245,200,66,0.04)', dur: 10, delay: 1.5 },
  ]
  const floaters = [
    { type: 'burger', color: '#FF6B35', size: 110, x: '88%', y: '8%',  dur: 6, delay: 0,   rot: 10 },
    { type: 'pizza',  color: '#9C27B0', size: 90,  x: '3%',  y: '18%', dur: 7, delay: 1,   rot: 8  },
    { type: 'sushi',  color: '#00BCD4', size: 80,  x: '92%', y: '45%', dur: 8, delay: 0.5, rot: 12 },
    { type: 'bowl',   color: '#4CAF50', size: 85,  x: '5%',  y: '65%', dur: 9, delay: 2,   rot: 9  },
    { type: 'pizza',  color: '#FF9800', size: 70,  x: '75%', y: '80%', dur: 7, delay: 1.5, rot: 11 },
    { type: 'burger', color: '#E91E63', size: 75,  x: '20%', y: '88%', dur: 8, delay: 0.8, rot: 7  },
  ]
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {blobs.map((b, i) => (
        <motion.div key={i}
          style={{ position: 'absolute', left: b.x, top: b.y, width: b.size, height: b.size, borderRadius: '50%', background: b.color, filter: 'blur(80px)' }}
          animate={{ scale: [1, 1.25, 1], opacity: [0.6, 1, 0.6], x: [0, 20, 0], y: [0, -20, 0] }}
          transition={{ duration: b.dur, delay: b.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      {floaters.map((f, i) => (
        <motion.div key={i}
          style={{ position: 'absolute', left: f.x, bottom: '-10%' }}
          animate={{ y: [0, -window.innerHeight * 1.3], opacity: [0, 0.25, 0.2, 0], rotate: [-f.rot, f.rot, -f.rot] }}
          transition={{ duration: f.dur * 2.5, delay: f.delay * 2, repeat: Infinity, ease: 'linear', repeatDelay: f.delay }}
        >
          <FoodIllustration type={f.type} size={f.size} color={f.color}/>
        </motion.div>
      ))}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)', backgroundSize: '60px 60px' }}/>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 200, background: 'linear-gradient(to bottom, var(--bg) 0%, transparent 100%)' }}/>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 200, background: 'linear-gradient(to top, var(--bg) 0%, transparent 100%)' }}/>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <GlobalStyle/>
      <GlobalBackground/>
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Navbar/>
        <Router/>
      </div>
      <CartDrawer/>
      <FloatingCart/>
      <Toasts/>
    </AppProvider>
  )
}