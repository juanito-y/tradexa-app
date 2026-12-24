import { useState } from 'react'
import { NICHES, norm } from '../data.js'
import { useApp } from '../context.js'
import { Icon, NicheChips, SearchBox, ProductCard } from '../ui.jsx'

export default function Suppliers() {
  const { user, suppliers, products, follows, go } = useApp()
  const [query, setQuery] = useState('')
  const [niches, setNiches] = useState([])
  const followed = follows[user.login] || []
  const q = norm(query.trim())
  const list = Object.entries(suppliers).filter(([id, s]) =>
    (!niches.length || niches.includes(s.niche)) &&
    norm(`${s.name} ${s.city} ${NICHES[s.niche].label} ${products.filter((p) => p.supplier === id).map((p) => p.name).join(' ')}`).includes(q))
  // Suggestions d'abord : suivis, puis mes niches, puis la note
  const rank = ([id, s]) => (followed.includes(id) ? 20 : 0) + (user.niches.includes(s.niche) ? 10 : 0) + (s.rating || 0)
  list.sort((a, b) => rank(b) - rank(a))
  return (
    <>
      <h1>Fournisseurs</h1>
      <SearchBox value={query} onChange={setQuery} placeholder="Nom, article ou quartier" onPick={(id) => go('supplier', id)}
        suggestions={list.map(([id, s]) => ({ id, title: s.name, sub: `${NICHES[s.niche].label} · ${s.city}` }))} />
      <NicheChips value={niches} onChange={setNiches} />
      <div className="grid">
        {list.map(([id, s]) => (
          <button className="card product" key={id} onClick={() => go('supplier', id)}>
            <span className="line">
              <span className="avatar">{s.name.slice(0, 2).toUpperCase()}</span>
              <span className="grow"><b>{s.name}</b><small>{NICHES[s.niche].label} · {s.city}</small></span>
              <small>{s.rating ? `${s.rating} / 5` : 'Nouveau'}</small>
            </span>
            <small>{s.about}</small>
            {(followed.includes(id) || user.niches.includes(s.niche)) && <span className="tag">{followed.includes(id) ? 'Suivi' : 'Suggéré pour vous'}</span>}
          </button>
        ))}
      </div>
      {!list.length && <p className="muted">Aucun fournisseur trouvé.</p>}
    </>
  )
}
export function SupplierProfile({ id }) {
  const { user, suppliers, products, follows, toggleFollow, go } = useApp()
  const s = suppliers[id]
  const followed = (follows[user.login] || []).includes(id)
  const list = products.filter((p) => p.supplier === id)
  return (
    <>
      <header className="bar"><button className="round" onClick={() => go('suppliers')} aria-label="Retour"><Icon name="back" /></button><h1>{s.name}</h1></header>
      <section className="card pad">
        <p>{s.about}</p>
        <div className="facts">
          <span><small>Contact</small><b>{s.contact}</b></span><span><small>Quartier</small><b>{s.city}</b></span>
          <span><small>Depuis</small><b>{s.since}</b></span><span><small>Livraison</small><b>{s.delay}</b></span>
          <span><small>Note (démo)</small><b>{s.rating ? `${s.rating} / 5` : 'Aucune'}</b></span><span><small>Niche</small><b>{NICHES[s.niche].label}</b></span>
        </div>
        <button className={followed ? 'ghost' : 'cta'} onClick={() => toggleFollow(id)}>{followed ? 'Ne plus suivre' : 'Suivre ce fournisseur'}</button>
      </section>
      <h2>Catalogue ({list.length})</h2>
      <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} onClick={() => go('lot', p.id)} />)}</div>
      {!list.length && <p className="muted">Pas encore d'article en ligne.</p>}
    </>
  )
}
