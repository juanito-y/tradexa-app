import { useApp } from '../context.js'
import { OrderCard } from '../ui.jsx'

export default function Orders() {
  const { user, orders, unitPrice, cancel, go } = useApp()
  const mine = orders.filter((o) => o.login === user.login)
  return (
    <>
      <h1>Mes commandes</h1>
      {!mine.length && <><p className="muted">Aucune commande pour le moment.</p><button className="cta" onClick={() => go('catalog')}>Voir les lots</button></>}
      <div className="grid wide">
        {mine.map((o) => (
          <OrderCard key={o.ref} order={o} price={unitPrice(o)}>
            {o.status === 0 && <button className="ghost" onClick={() => window.confirm(`Annuler la commande ${o.ref} ?`) && cancel(o.ref)}>Annuler</button>}
          </OrderCard>
        ))}
      </div>
    </>
  )
}
