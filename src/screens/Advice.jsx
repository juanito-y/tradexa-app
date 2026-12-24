import { useState } from 'react'
import { dh, NICHES } from '../data.js'
import { advise, PROJECTS, GOALS } from '../advisor.js'
import { useApp } from '../context.js'
import { NicheChips } from '../ui.jsx'

export default function Advice() {
  const { user, products, orders, suppliers, saveProfile, go } = useApp()
  const [f, setF] = useState(user.advice || { budget: '8000', project: 'developper', niches: user.niches, goal: 'rotation', weeks: 4, experience: 'debutant' })
  const [step, setStep] = useState('form')
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const set = (k, v) => { setF({ ...f, [k]: v }); setStep('form'); setError('') }
  const submit = (e) => {
    e.preventDefault()
    const budget = Number(f.budget)
    if (!(budget >= 500 && budget <= 1000000)) return setError('Indiquez un budget entre 500 et 1 000 000 DH.')
    if (!f.niches.length) return setError('Choisissez au moins une niche.')
    setStep('loading')
    setTimeout(() => { setResult(advise({ ...f, budget, weeks: Number(f.weeks) }, products, orders)); setStep('done'); saveProfile({ advice: f }) }, 900)
  }
  const select = (label, key, options) => (
    <label>{label}<select value={f[key]} onChange={(e) => set(key, e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
  )
  return (
    <>
      <h1>Conseiller de lancement</h1>
      <p className="muted">Simulation : les résultats viennent de règles de calcul et de ventes fictives, pas d'une étude de marché.</p>
      <form className="card form fields" onSubmit={submit} noValidate>
        <label>Budget total (DH)<input inputMode="numeric" value={f.budget} onChange={(e) => set('budget', e.target.value.replace(/\D/g, ''))} /></label>
        {select('Type de projet', 'project', Object.entries(PROJECTS).map(([k, v]) => [k, v.label]))}
        {select('Priorité', 'goal', Object.entries(GOALS))}
        {select('Écouler le stock en', 'weeks', [[2, '2 semaines'], [4, '1 mois'], [8, '2 mois']])}
        {select('Expérience', 'experience', [['debutant', 'Je débute'], ['confirme', 'Je vends déjà']])}
        <div className="full"><span className="muted">Niches visées</span><NicheChips value={f.niches} onChange={(v) => set('niches', v)} /></div>
        {error && <p className="error full" role="alert">{error}</p>}
        <button className="cta full" disabled={step === 'loading'}>{step === 'loading' ? 'Analyse en cours…' : 'Analyser mon projet'}</button>
      </form>
      {step === 'done' && result && <div className="stack" aria-live="polite">
        {result.warnings.map((w) => <p key={w} className="card pad warn">{w}</p>)}
        <div className="stats four">
          <div className="card stat"><small>Stock à acheter</small><b>{dh(result.spent)} DH</b></div>
          <div className="card stat"><small>Ventes si tout part</small><b>{dh(result.revenue)} DH</b></div>
          <div className="card stat"><small>Marge brute estimée</small><b className="accent">{dh(result.margin)} DH</b></div>
          <div className="card stat"><small>Rendement du stock</small><b>{result.spent ? Math.round(result.margin / result.spent * 100) : 0} %</b></div>
        </div>
        <div className="cols">
          <section className="card lines"><h2>Répartition du budget</h2>{result.split.map(([l, v]) => <div key={l}><span>{l}</span><b>{dh(v)} DH</b></div>)}</section>
          <section className="card pad"><h2>Plan sur 4 semaines</h2><ol className="plan">{result.plan.map((x) => <li key={x}>{x}</li>)}</ol></section>
        </div>
        {result.basket.length > 0 && <h2>Panier conseillé</h2>}
        <div className="grid">
          {result.basket.map((b) => (
            <section className="card pad" key={b.product.id}>
              <h2>{b.qty} × {b.product.name}</h2>
              <p className="muted">{NICHES[b.product.niche].label} · {suppliers[b.product.supplier].name}</p>
              <p>{dh(b.cost)} DH à l'achat, {dh(b.revenue)} DH à la revente. Écoulé en environ {b.weeks} semaine{b.weeks > 1 ? 's' : ''}.</p>
              <button className="ghost" onClick={() => go('lot', b.product.id, b.qty)}>Réserver ce lot</button>
            </section>
          ))}
        </div>
      </div>}
    </>
  )
}
