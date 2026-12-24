import { totalFor, nextTier, priceFor, dh, NICHES } from '../data.js'
import { useApp } from '../context.js'
import { Icon, ProductCard } from '../ui.jsx'

export default function Home() {
  const { user, orders, products, suppliers, unitPrice, go } = useApp()
  const mine = orders.filter((o) => o.login === user.login)
  const saved = mine.reduce((s, o) => s + o.qty * (products.find((p) => p.id === o.id).solo - unitPrice(o)), 0)
  const pending = mine.filter((o) => o.status < 3).reduce((s, o) => s + o.qty, 0)
  const ratio = (p) => { const t = totalFor(p, orders); const n = nextTier(p, t); return n ? t / n[0] : 0 }
  const own = products.filter((p) => user.niches.includes(p.niche)).sort((a, b) => ratio(b) - ratio(a))
  const star = own[0]
  const sups = Object.entries(suppliers).filter(([, s]) => user.niches.includes(s.niche)).slice(0, 3)
  return (
    <>
      <header className="top">
        <div>
          <h1>Salam {user.name}</h1>
          <div className="place"><Icon name="pin" size={15} />{user.district} · {user.niches.map((n) => NICHES[n].label).join(', ')}</div>
        </div>
        <button className="ghost" onClick={() => go('advice')}><Icon name="spark" size={18} />Conseiller</button>
      </header>
      <div className="home-top">
        {star ? (
          <section className="card hero">
            <div className="dial" style={{ '--p': ratio(star) || 1 }}><div><b>{dh(priceFor(star, totalFor(star, orders)))}</b><small>DH / pièce</small></div></div>
            <div className="grow">
              <h2>Plus on est,<br /><em>moins on paie.</em></h2>
              <p className="muted">{star.name}<br />{totalFor(star, orders)} pièces réservées</p>
            </div>
            <button className="cta" onClick={() => go('lot', star.id)}>Rejoindre le lot</button>
          </section>
        ) : <section className="card pad"><p>Aucun lot dans vos niches. Modifiez-les dans votre compte.</p></section>}
        <div className="stats">
          <button className="card stat" onClick={() => go('orders')}><small><Icon name="truck" size={18} />En cours</small><b>{pending} pièces</b></button>
          <div className="card stat"><small><Icon name="wallet" size={18} />Économie prévue</small><b>{dh(saved)} DH</b></div>
        </div>
      </div>
      <div className="title"><h2>Lots dans vos niches</h2><button className="ghost" onClick={() => go('catalog')}>Tout voir</button></div>
      <div className="grid">{own.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} onClick={() => go('lot', p.id)} />)}</div>
      <div className="title"><h2>Fournisseurs suggérés</h2><button className="ghost" onClick={() => go('suppliers')}>Annuaire</button></div>
      <div className="grid three">
        {sups.map(([id, s]) => (
          <button className="card product" key={id} onClick={() => go('supplier', id)}>
            <span className="line"><span className="avatar">{s.name.slice(0, 2).toUpperCase()}</span><span className="grow"><b>{s.name}</b><small>{s.city}</small></span></span>
          </button>
        ))}
      </div>
    </>
  )
}
