import { useState } from 'react'
import { STATUS, NICHES, totalFor, priceFor, makeProduct, dh } from '../data.js'
import { useApp } from '../context.js'
import { Icon, OrderCard, Progress } from '../ui.jsx'

export function Dashboard() {
  const { user, orders, products, suppliers, addProduct } = useApp()
  const s = suppliers[user.supplier]
  const mine = products.filter((p) => p.supplier === user.supplier)
  const [f, setF] = useState({ name: '', price: '', step: '50' })
  const [error, setError] = useState('')
  const add = (e) => {
    e.preventDefault()
    const price = Number(f.price), step = Number(f.step)
    if (!f.name.trim() || !(price >= 2) || !(step >= 10)) return setError('Nom, prix (2 DH minimum) et palier (10 pièces minimum) requis.')
    addProduct(makeProduct(Date.now().toString(36), user.supplier, s.niche, f.name.trim(), price, step, 0, 5))
    setF({ name: '', price: '', step: '50' }); setError('')
  }
  const value = mine.reduce((t, p) => t + totalFor(p, orders) * priceFor(p, totalFor(p, orders)), 0)
  return (
    <>
      <h1>{s.name}</h1>
      <div className="stats">
        <div className="card stat"><small>Pièces réservées</small><b>{dh(mine.reduce((t, p) => t + totalFor(p, orders), 0))}</b></div>
        <div className="card stat"><small>Valeur des lots</small><b>{dh(Math.round(value))} DH</b></div>
      </div>
      <form className="card form fields" onSubmit={add} noValidate>
        <h2 className="full">Publier un article</h2>
        <label>Nom<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label>Prix à l'unité (DH)<input inputMode="numeric" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value.replace(/\D/g, '') })} /></label>
        <label>Premier palier (pièces)<input inputMode="numeric" value={f.step} onChange={(e) => setF({ ...f, step: e.target.value.replace(/\D/g, '') })} /></label>
        <small className="full">Remises calculées automatiquement : 12 %, 22 % puis 28 %.</small>
        {error && <p className="error full" role="alert">{error}</p>}
        <button className="cta full">Publier</button>
      </form>
      <div className="grid">
        {mine.map((p) => (
          <section className="card pad" key={p.id}>
            <h2>{p.name}</h2>
            <Progress value={totalFor(p, orders)} max={p.tiers.at(-1)[0]} />
            <p className="muted">{totalFor(p, orders)} pièces · prix actuel {dh(priceFor(p, totalFor(p, orders)))} DH</p>
          </section>
        ))}
      </div>
    </>
  )
}
export function Received() {
  const { user, users, orders, products, unitPrice, advance, go } = useApp()
  const list = orders.filter((o) => products.find((p) => p.id === o.id).supplier === user.supplier)
  return (
    <>
      <h1>Commandes reçues</h1>
      {!list.length && <p className="muted">Aucune commande pour le moment.</p>}
      <div className="grid wide">
        {list.map((o) => (
          <OrderCard key={o.ref} order={o} price={unitPrice(o)}>
            <button className="ghost" onClick={() => go('client', o.login)}>{users[o.login].shop} · {users[o.login].district}</button>
            {o.status < STATUS.length - 1 && <button className="cta" onClick={() => advance(o.ref)}>Passer à « {STATUS[o.status + 1]} »</button>}
          </OrderCard>
        ))}
      </div>
    </>
  )
}
export function Clients() {
  const { user, users, suppliers, follows, orders, products, go } = useApp()
  const niche = suppliers[user.supplier].niche
  const mineOrder = (o) => products.find((p) => p.id === o.id).supplier === user.supplier
  const rank = (u) => (orders.some((o) => o.login === u.login && mineOrder(o)) ? 2 : (follows[u.login] || []).includes(user.supplier) ? 1 : 0)
  const list = Object.values(users).filter((u) => u.role === 'shop' && (rank(u) || u.niches.includes(niche))).sort((a, b) => rank(b) - rank(a))
  return (
    <>
      <h1>Commerçants</h1>
      <div className="grid">
        {list.map((u) => (
          <button className="card product" key={u.login} onClick={() => go('client', u.login)}>
            <span className="line"><span className="avatar">{u.shop.slice(0, 2).toUpperCase()}</span><span className="grow"><b>{u.shop}</b><small>{u.name} · {u.district}</small></span></span>
            <span className="tag">{['Dans votre niche', 'Vous suit', 'Client'][rank(u)]}</span>
          </button>
        ))}
      </div>
    </>
  )
}
export function ClientProfile({ id }) {
  const { user, users, orders, products, unitPrice, go } = useApp()
  const u = users[id]
  const list = orders.filter((o) => o.login === id && products.find((p) => p.id === o.id).supplier === user.supplier)
  return (
    <>
      <header className="bar"><button className="round" onClick={() => go('clients')} aria-label="Retour"><Icon name="back" /></button><h1>{u.shop}</h1></header>
      <section className="card pad">
        <div className="facts">
          <span><small>Gérant</small><b>{u.name}</b></span><span><small>Quartier</small><b>{u.district}</b></span>
          <span><small>Niches</small><b>{u.niches.map((n) => NICHES[n].label).join(', ')}</b></span><span><small>Commandes chez vous</small><b>{list.length}</b></span>
        </div>
      </section>
      <div className="grid wide">{list.map((o) => <OrderCard key={o.ref} order={o} price={unitPrice(o)} />)}</div>
    </>
  )
}
