import { sha256 } from './sha256.js'
import { DEMO_SHOPS } from './data.js'

const KEY = 'tradexa:v3'
export const account = (login, password, info) => {
  const salt = Math.random().toString(36).slice(2)
  return { login, salt, hash: sha256(salt + password), ...info }
}
const seed = () => ({
  session: null, orders: [], follows: {}, suppliers: {}, products: [],
  users: {
    hamza: account('hamza', 'demo1234', { role: 'shop', name: 'Hamza', shop: 'Hamza Store', district: 'Maârif', niches: ['tel'] }),
    atlas: account('atlas', 'demo1234', { role: 'supplier', name: 'Youssef', supplier: 'atlas' }),
    ...Object.fromEntries(Object.entries(DEMO_SHOPS).map(([k, v]) => [k, { login: k, role: 'shop', ...v }])),
  },
})
export const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || seed() } catch { return seed() }
}
export const save = (state) => {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* stockage indisponible */ }
}
export const reset = seed
export const checkLogin = (users, login, password) => {
  const u = Object.hasOwn(users, login) ? users[login] : null
  return u?.hash && u.hash === sha256(u.salt + password) ? u : null
}
