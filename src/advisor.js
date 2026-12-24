// Conseiller simulé : règles de calcul transparentes, sans modèle d'IA ni données de marché réelles
import { NICHES, totalFor, priceFor } from './data.js'

export const PROJECTS = {
  ouvrir: { label: 'Ouvrir une boutique', stock: 0.55, tip: 'Gardez de quoi payer le loyer et l\'aménagement avant d\'élargir le stock.' },
  developper: { label: 'Développer ma boutique', stock: 0.75, tip: 'Comparez avec vos ventes actuelles et remplacez les références qui dorment.' },
  ligne: { label: 'Vendre en ligne', stock: 0.6, tip: 'Prévoyez photos, emballage et livraison dans votre prix de vente.' },
  stand: { label: 'Stand ou souk', stock: 0.7, tip: 'Privilégiez les petits articles faciles à transporter.' },
}
export const GOALS = { rotation: 'Vendre vite', marge: 'Gagner plus par pièce', prudence: 'Limiter le risque' }

export function advise({ budget, niches, project, goal, weeks, experience }, products, orders) {
  const p = PROJECTS[project]
  const safety = goal === 'prudence' || experience === 'debutant' ? 0.1 : 0
  const stockBudget = Math.round(budget * (p.stock - safety))
  const share = stockBudget / niches.length
  const score = (x, price) => {
    const margin = (x.retail - price) / price
    const speed = x.weekly / 45
    return goal === 'rotation' ? speed * 2 + margin : goal === 'marge' ? margin * 3 + speed : speed * 2 - price / 100
  }
  let spent = 0
  const basket = []
  for (const niche of niches) {
    const picks = products.filter((x) => x.niche === niche)
      .map((x) => ({ x, price: priceFor(x, totalFor(x, orders)) }))
      .sort((a, b) => score(b.x, b.price) - score(a.x, a.price)).slice(0, 3)
    let left = share
    picks.forEach(({ x }, i) => {
      const total = totalFor(x, orders)
      const aim = left / (picks.length - i)
      // Quantité limitée par le budget et par ce qui se vend sur la durée choisie
      const demand = Math.max(10, Math.floor((x.weekly || 5) * weeks / 10) * 10)
      let qty = Math.min(demand, Math.floor(aim / priceFor(x, total) / 10) * 10)
      if (qty < 10) return
      const price = priceFor(x, total + qty)
      const cost = qty * price
      left -= cost
      spent += cost
      basket.push({ product: x, qty, price, cost, revenue: qty * x.retail, weeks: Math.ceil(qty / (x.weekly || 5)) })
    })
  }
  const revenue = basket.reduce((s, b) => s + b.revenue, 0)
  const warnings = []
  if (!basket.length) warnings.push('Budget trop faible pour le minimum de 10 pièces par article. Augmentez-le ou choisissez une seule niche.')
  if (niches.length > 2 && budget < 10000) warnings.push('Trois niches ou plus avec ce budget dispersent le stock : commencez par une ou deux.')
  if (basket.length && stockBudget - spent > stockBudget * 0.25) warnings.push('Une partie du budget stock reste libre : la demande estimée sur la période ne justifie pas plus.')
  const names = niches.map((n) => NICHES[n].label.toLowerCase()).join(' et ')
  return {
    basket, spent, revenue, margin: revenue - spent, warnings,
    split: [['Stock conseillé', spent], ['Frais (transport, loyer, communication)', Math.round(budget * 0.2)], ['Réserve disponible', Math.max(0, budget - spent - Math.round(budget * 0.2))]],
    plan: [
      `Semaine 1 : réservez les 2 premiers articles et contactez leurs fournisseurs (${names}).`,
      'Semaine 2 : à la livraison, contrôlez la qualité et notez le prix de vente accepté par vos clients.',
      'Semaine 3 : comptez les ventes de chaque article et comparez avec l\'estimation.',
      `Semaine 4 : recommandez ce qui part vite, arrêtez le reste. ${p.tip}`,
    ],
  }
}
