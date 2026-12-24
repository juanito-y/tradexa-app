import { useState } from 'react'
import { totalFor, priceFor, nextTier, dh } from '../data.js'
import { Icon, Progress } from '../ui.jsx'
import { useApp } from '../context.js'

export default function Lot({ p, initial, onBack, onBook }) {
  const { orders, suppliers, go } = useApp()
  const [text, setText] = useState(String(initial || 40))
  const qty = Math.min(5000, Math.max(0, parseInt(text, 10) || 0))
  const booked = totalFor(p, orders)
  const total = booked + qty
  const price = priceFor(p, total)
  const next = nextTier(p, total)
  const valid = qty >= 10
  const s = suppliers[p.supplier]
  return (
    <>
      <header className="bar">
        <button className="round" onClick={onBack} aria-label="Retour"><Icon name="back" /></button>
        <h1>{p.name}</h1>
      </header>
      <button className="ghost start" onClick={() => go('supplier', p.supplier)}><Icon name="store" size={18} />{s.name}, {s.city} · livraison {s.delay}</button>
      <div className="cols">
        <div className="stack">
          <div className="big"><b>{dh(price)}</b> DH / pièce</div>
          <Progress value={total} max={p.tiers.at(-1)[0]} />
          <p>{booked} déjà réservées + vos {qty} = <b>{total} pièces</b></p>
          <div className="tiers">
            {p.tiers.map(([min, v]) => (
              <div key={min} className={v === price ? 'on' : total >= min ? 'done' : ''}>
                <small>dès {min} pièces</small><b>{dh(v)} DH</b>
                <small>{v === price ? 'Votre prix' : total >= min ? 'Dépassé' : `encore ${min - total}`}</small>
              </div>
            ))}
          </div>
          {next
            ? <button className="ghost unlock" onClick={() => setText(String(qty + next[0] - total))}>Ajouter {next[0] - total} pièces pour débloquer {dh(next[1])} DH</button>
            : <p className="accent">Meilleur palier atteint.</p>}
        </div>
        <div className="stack">
          <div className="stepper">
            <button onClick={() => setText(String(Math.max(10, qty - 10)))} aria-label="Retirer 10 pièces">−</button>
            <label><input inputMode="numeric" aria-label="Quantité" value={text} onChange={(e) => setText(e.target.value.replace(/\D/g, ''))} /> pièces</label>
            <button onClick={() => setText(String(qty + 10))} aria-label="Ajouter 10 pièces">+</button>
          </div>
          {!valid && <p className="error">Minimum 10 pièces.</p>}
          <section className="card lines">
            <div><span>Total estimé</span><b>{dh(qty * price)} DH</b></div>
            <div><span>Économie par rapport à l'achat seul</span><b className="accent">{dh(qty * (p.solo - price))} DH</b></div>
            <div><span>Paiement</span><b>À la livraison</b></div>
            <div><span>Revente conseillée</span><b>{dh(p.retail)} DH / pièce</b></div>
          </section>
          <button className="cta" disabled={!valid} onClick={() => onBook(p.id, qty)}>Réserver {qty} pièces</button>
          <small>Le prix peut encore baisser tant que le grossiste n'a pas confirmé. Annulation possible jusque-là.</small>
        </div>
      </div>
    </>
  )
}
