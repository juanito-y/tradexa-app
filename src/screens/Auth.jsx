import { useState } from 'react'
import { DISTRICTS, NICHES } from '../data.js'
import { account, checkLogin } from '../store.js'
import { NicheChips } from '../ui.jsx'

export default function Auth({ users, onLogin, onRegister }) {
  const [mode, setMode] = useState('login')
  const [role, setRole] = useState('shop')
  const [niches, setNiches] = useState([])
  const [f, setF] = useState({ login: '', password: '', name: '', shop: '', district: DISTRICTS[0] })
  const [error, setError] = useState('')
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setError('') }
  const submit = (e) => {
    e.preventDefault()
    const login = f.login.trim().toLowerCase()
    if (mode === 'login') return checkLogin(users, login, f.password) ? onLogin(login) : setError('Identifiant ou mot de passe incorrect.')
    if (!/^[a-z0-9_.-]{3,}$/.test(login)) return setError('Identifiant : 3 caractères minimum, sans espace.')
    if (Object.hasOwn(users, login)) return setError('Cet identifiant est déjà pris.')
    if (f.password.length < 8) return setError('Mot de passe : 8 caractères minimum.')
    if (!f.name.trim() || !f.shop.trim()) return setError('Indiquez votre prénom et le nom de votre activité.')
    if (!niches.length) return setError('Choisissez au moins une niche.')
    if (role === 'supplier' && niches.length > 1) return setError('Un fournisseur choisit une seule niche principale.')
    const info = role === 'shop'
      ? { role, name: f.name.trim(), shop: f.shop.trim(), district: f.district, niches }
      : { role, name: f.name.trim(), supplier: 'u-' + login }
    const supplier = role === 'supplier' && { name: f.shop.trim(), contact: f.name.trim(), niche: niches[0], city: f.district, since: new Date().getFullYear(), delay: '72 h', rating: null, about: 'Nouveau fournisseur sur Tradexa.' }
    onRegister(account(login, f.password, info), supplier)
  }
  const tab = (m) => () => { setMode(m); setError('') }
  return (
    <div className="auth">
      <div className="pitch">
        <div className="logo">TRADEXA</div>
        <h1>Achetez ensemble,<br /><em>payez le prix du gros.</em></h1>
        <p className="muted">{Object.values(NICHES).map((n) => n.label).join(' · ')}</p>
      </div>
      <form className="card form" onSubmit={submit} noValidate>
        <div className="chips">
          <button type="button" className={mode === 'login' ? 'on' : ''} onClick={tab('login')}>Se connecter</button>
          <button type="button" className={mode === 'register' ? 'on' : ''} onClick={tab('register')}>Créer un compte</button>
        </div>
        {mode === 'register' && <label>Je suis<select value={role} onChange={(e) => { setRole(e.target.value); setNiches([]) }}><option value="shop">Commerçant</option><option value="supplier">Fournisseur</option></select></label>}
        <label>Identifiant<input autoComplete="username" autoCapitalize="none" value={f.login} onChange={set('login')} /></label>
        <label>Mot de passe<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={f.password} onChange={set('password')} /></label>
        {mode === 'register' && <>
          <label>Prénom<input value={f.name} onChange={set('name')} /></label>
          <label>{role === 'shop' ? 'Nom de la boutique' : 'Nom de l\'entreprise'}<input value={f.shop} onChange={set('shop')} /></label>
          <label>Quartier<select value={f.district} onChange={set('district')}>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select></label>
          <span className="muted">{role === 'shop' ? 'Vos niches' : 'Votre niche'}</span>
          <NicheChips value={niches} onChange={(v) => { setNiches(v); setError('') }} />
        </>}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="cta">{mode === 'login' ? 'Se connecter' : 'Créer mon compte'}</button>
      </form>
    </div>
  )
}
