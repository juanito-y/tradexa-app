import { NICHES, STATUS, priceFor, totalFor, nextTier, dh } from './data.js'
import { useApp } from './context.js'

const PATHS = {
  drop: 'M12 3s6 7 6 11a6 6 0 01-12 0c0-4 6-11 6-11z',
  shirt: 'M8 4l-5 4 3 3 2-1v10h8V10l2 1 3-3-5-4c-1 3-7 3-8 0z',
  pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  gift: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C8 7 7 3 9 3s3 4 3 4 1-4 3-4 1 4-3 4',
  store: 'M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5',
  spark: 'M12 3l2 6 6 2-6 2-2 8-2-8-6-2 6-2z',
  pin: 'M12 21s7-6 7-11a7 7 0 00-14 0c0 5 7 11 7 11zM12 8v4M10 10h4',
  search: 'M4 11a7 7 0 1014 0 7 7 0 10-14 0M20 20l-4-4',
  plug: 'M9 3v5M15 3v5M6 8h12v4a6 6 0 01-12 0zM12 18v3',
  cable: 'M7 3v5M4 8h6v4a3 3 0 006 0V9a3 3 0 016 0v12',
  head: 'M4 17v-4a8 8 0 0116 0v4M3 15h4v5H3zM17 15h4v5h-4z',
  battery: 'M7 6h10v15H7zM10 3h4v3M12 10l-2 4h4l-2 4',
  phone: 'M7 3h10v18H7zM11 18h2',
  truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M6 18h2M16 18h2',
  wallet: 'M4 7h15v12H4zM4 7l11-3v3M15 13h4',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  box: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9',
  user: 'M8 8a4 4 0 108 0 4 4 0 10-8 0M4 21a8 8 0 0116 0',
  back: 'M15 5l-7 7 7 7',
}
export const Icon = ({ name, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
)
export const Progress = ({ value, max }) => (
  <div className="progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
    <i style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
  </div>
)
export function ProductCard({ p, onClick }) {
  const { orders, suppliers } = useApp()
  const total = totalFor(p, orders)
  const next = nextTier(p, total)
  const price = priceFor(p, total)
  return (
    <button className="card product" onClick={onClick}>
      <span className="line">
        <span className="tile-icon"><Icon name={NICHES[p.niche].icon} /></span>
        <span className="grow"><b>{p.name}</b><small>{suppliers[p.supplier].name}</small></span>
        <span className="price"><b>{dh(price)} DH</b>{price < p.solo && <s>{dh(p.solo)}</s>}</span>
      </span>
      <Progress value={total} max={(next || p.tiers.at(-1))[0]} />
      <small>{next ? `${total} / ${next[0]} pièces, puis ${dh(next[1])} DH` : `${total} pièces, meilleur prix atteint`}</small>
    </button>
  )
}
export function OrderCard({ order, price, children }) {
  const { products } = useApp()
  const p = products.find((x) => x.id === order.id)
  return (
    <article className="card order">
      <div className="line">
        <span className="tile-icon"><Icon name={NICHES[p.niche].icon} /></span>
        <span className="grow"><b>{order.qty} × {p.name}</b><small>{order.ref} · {order.date}</small></span>
        <span className="price"><b>{dh(order.qty * price)} DH</b><small>{dh(price)} / pièce</small></span>
      </div>
      <ol className="steps">{STATUS.map((s, i) => <li key={s} className={i <= order.status ? 'on' : ''}>{s}</li>)}</ol>
      {children}
    </article>
  )
}
export function NicheChips({ value, onChange }) {
  return (
    <div className="chips">
      {Object.entries(NICHES).map(([k, n]) => (
        <button type="button" key={k} className={value.includes(k) ? 'on' : ''} aria-pressed={value.includes(k)}
          onClick={() => onChange(value.includes(k) ? value.filter((x) => x !== k) : [...value, k])}>{n.label}</button>
      ))}
    </div>
  )
}
export function SearchBox({ value, onChange, placeholder, suggestions = [], onPick }) {
  return (
    <div className="searchbox">
      <label className="search"><Icon name="search" /><input aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} /></label>
      {value.trim() && suggestions.length > 0 && (
        <ul className="card suggest">
          {suggestions.slice(0, 5).map((s) => <li key={s.id}><button onClick={() => onPick(s.id)}><b>{s.title}</b><small>{s.sub}</small></button></li>)}
        </ul>
      )}
    </div>
  )
}
