import { useState } from 'react'
import { DISTRICTS } from '../data.js'
import { useApp } from '../context.js'
import { NicheChips } from '../ui.jsx'

export default function Profile() {
  const { user, suppliers, saveProfile, saveSupplier, logout, resetAll, go } = useApp()
  const shop = user.role === 'shop'
  const s = !shop && suppliers[user.supplier]
  const own = !shop && user.supplier.startsWith('u-')
  const [about, setAbout] = useState(s?.about || '')
  return (
    <>
      <h1>{user.name}</h1>
      <p className="muted">Identifiant : {user.login} · {shop ? user.shop : s.name}</p>
      <section className="card form narrow">
        {shop && <>
          <label>Quartier de livraison<select value={user.district} onChange={(e) => saveProfile({ district: e.target.value })}>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select></label>
          <span className="muted">Mes niches (au moins une)</span>
          <NicheChips value={user.niches} onChange={(v) => v.length && saveProfile({ niches: v })} />
          <button className="ghost" onClick={() => go('suppliers')}>Mes fournisseurs</button>
        </>}
        {own && <>
          <label>Présentation<textarea rows="3" value={about} onChange={(e) => setAbout(e.target.value)} onBlur={() => saveSupplier({ about })} /></label>
          <label>Délai de livraison<select value={s.delay} onChange={(e) => saveSupplier({ delay: e.target.value })}>{['24 h', '48 h', '72 h'].map((d) => <option key={d}>{d}</option>)}</select></label>
        </>}
        <button className="cta" onClick={logout}>Se déconnecter</button>
        <button className="ghost" onClick={() => window.confirm('Effacer tous les comptes créés et toutes les commandes ?') && resetAll()}>Réinitialiser la démo</button>
      </section>
    </>
  )
}
