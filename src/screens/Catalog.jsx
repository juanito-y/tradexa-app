import { useState } from 'react'
import { NICHES, priceFor, totalFor, norm } from '../data.js'
import { useApp } from '../context.js'
import { ProductCard, NicheChips, SearchBox } from '../ui.jsx'

export default function Catalog() {
  const { user, orders, products, suppliers, go } = useApp()
  const [query, setQuery] = useState('')
  const [niches, setNiches] = useState(user.niches)
  const [sort, setSort] = useState('popular')
  const price = (p) => priceFor(p, totalFor(p, orders))
  const q = norm(query.trim())
  const match = (p) => norm(`${p.name} ${suppliers[p.supplier].name} ${NICHES[p.niche].label}`).includes(q)
  // Une recherche porte sur toutes les niches
  const list = products.filter((p) => (q ? match(p) : !niches.length || niches.includes(p.niche)))
    .sort((a, b) => sort === 'price' ? price(a) - price(b) : sort === 'saving' ? price(a) / a.solo - price(b) / b.solo : totalFor(b, orders) - totalFor(a, orders))
  return (
    <>
      <h1>Catalogue</h1>
      <SearchBox value={query} onChange={setQuery} placeholder="Article, fournisseur ou niche" />
      <div className="title">
        <NicheChips value={niches} onChange={setNiches} />
        <select aria-label="Trier" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="popular">Les plus réservés</option><option value="saving">Meilleure remise</option><option value="price">Prix croissant</option>
        </select>
      </div>
      <p className="muted">{list.length} articles</p>
      <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} onClick={() => go('lot', p.id)} />)}</div>
    </>
  )
}
