import { useEffect, useState } from 'react'
import { PRODUCTS, SUPPLIERS, totalFor, priceFor } from './data.js'
import { load, save, reset } from './store.js'
import { AppContext } from './context.js'
import { Icon } from './ui.jsx'
import Auth from './screens/Auth.jsx'
import Home from './screens/Home.jsx'
import Catalog from './screens/Catalog.jsx'
import Suppliers, { SupplierProfile } from './screens/Suppliers.jsx'
import Lot from './screens/Lot.jsx'
import Orders from './screens/Orders.jsx'
import Advice from './screens/Advice.jsx'
import Profile from './screens/Profile.jsx'
import { Dashboard, Received, Clients, ClientProfile } from './screens/Supplier.jsx'

const TABS = {
  shop: [['home', 'Accueil', 'home'], ['catalog', 'Catalogue', 'grid'], ['suppliers', 'Grossistes', 'store'], ['advice', 'Conseil', 'spark'], ['orders', 'Commandes', 'box'], ['profile', 'Compte', 'user']],
  supplier: [['home', 'Mes lots', 'grid'], ['orders', 'Commandes', 'box'], ['clients', 'Clients', 'store'], ['profile', 'Compte', 'user']],
}

export default function App() {
  const [state, setState] = useState(load)
  const [route, setRoute] = useState({ view: 'home' })
  useEffect(() => { save(state) }, [state])
  useEffect(() => { window.scrollTo(0, 0) }, [route])

  const { users, orders, session, follows } = state
  const user = session && users[session]
  const go = (view, id, qty) => setRoute({ view, id, qty })

  if (!user) return (
    <Auth users={users}
      onLogin={(login) => { go('home'); setState((s) => ({ ...s, session: login })) }}
      onRegister={(u, supplier) => {
        go('home')
        setState((s) => ({ ...s, session: u.login, users: { ...s.users, [u.login]: u }, suppliers: supplier ? { ...s.suppliers, [u.supplier]: supplier } : s.suppliers }))
      }} />
  )

  const products = [...PRODUCTS, ...state.products]
  const suppliers = { ...SUPPLIERS, ...state.suppliers }
  const find = (id) => products.find((p) => p.id === id)
  const unitPrice = (o) => o.price ?? priceFor(find(o.id), totalFor(find(o.id), orders))

  const app = {
    user, users, orders, follows, products, suppliers, unitPrice, go,
    logout: () => setState((s) => ({ ...s, session: null })),
    resetAll: () => setState(reset()),
    saveProfile: (p) => setState((s) => ({ ...s, users: { ...s.users, [user.login]: { ...s.users[user.login], ...p } } })),
    saveSupplier: (p) => setState((s) => ({ ...s, suppliers: { ...s.suppliers, [user.supplier]: { ...s.suppliers[user.supplier], ...p } } })),
    addProduct: (p) => setState((s) => ({ ...s, products: [p, ...s.products] })),
    toggleFollow: (id) => setState((s) => {
      const list = s.follows[user.login] || []
      return { ...s, follows: { ...s.follows, [user.login]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] } }
    }),
    cancel: (ref) => setState((s) => ({ ...s, orders: s.orders.filter((o) => o.ref !== ref) })),
    advance: (ref) => setState((s) => ({ ...s, orders: s.orders.map((o) => (o.ref === ref ? { ...o, status: o.status + 1, price: unitPrice(o) } : o)) })),
  }
  const book = (id, qty) => {
    const ref = 'CMD-' + Date.now().toString(36).slice(-5).toUpperCase()
    setState((s) => ({ ...s, orders: [{ ref, login: user.login, id, qty, status: 0, date: new Date().toLocaleDateString('fr-FR') }, ...s.orders] }))
    go('orders')
  }

  const { view, id, qty } = route
  const screens = user.role === 'supplier'
    ? { home: <Dashboard />, orders: <Received />, clients: <Clients />, client: <ClientProfile id={id} />, profile: <Profile /> }
    : {
      home: <Home />, catalog: <Catalog />, suppliers: <Suppliers />, supplier: <SupplierProfile id={id} />,
      lot: view === 'lot' && <Lot key={id} p={find(id)} initial={qty} onBack={() => go('catalog')} onBook={book} />,
      orders: <Orders />, advice: <Advice />, profile: <Profile />,
    }
  const active = view === 'supplier' ? 'suppliers' : view === 'client' ? 'clients' : view === 'lot' ? 'catalog' : view
  return (
    <AppContext.Provider value={app}>
      <div className="shell">
        <nav>
          <div className="logo">TRADEXA</div>
          {TABS[user.role].map(([key, label, icon]) => (
            <button key={key} className={active === key ? 'on' : ''} aria-current={active === key ? 'page' : undefined} onClick={() => go(key)}><Icon name={icon} size={22} />{label}</button>
          ))}
        </nav>
        <main className="page">{screens[view] || screens.home}</main>
      </div>
    </AppContext.Provider>
  )
}
