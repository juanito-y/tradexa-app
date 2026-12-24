// Données fictives de démonstration
export const NICHES = {
  tel: { label: 'Téléphonie', icon: 'phone' },
  beaute: { label: 'Cosmétiques', icon: 'drop' },
  mode: { label: 'Prêt-à-porter', icon: 'shirt' },
  maison: { label: 'Maison', icon: 'home' },
  papeterie: { label: 'Papeterie', icon: 'pen' },
  jouets: { label: 'Jouets et bazar', icon: 'gift' },
}
export const DISTRICTS = ['Maârif', 'Derb Sultan', 'Hay Mohammadi', 'Sidi Maârouf', 'Aïn Chock', 'Sbata']
export const STATUS = ['Réservé', 'Confirmé', 'En route', 'Livré']

// Fabrique un produit à partir du prix à l'unité : trois paliers et un prix de revente conseillé
export function makeProduct(id, supplier, niche, name, solo, step, joined, weekly) {
  const round = (n) => Math.round(n * 2) / 2
  const tiers = [[step, round(solo * 0.88)], [step * 3, round(solo * 0.78)], [step * 5, round(solo * 0.72)]]
  return { id, supplier, niche, name, solo, tiers, joined, weekly, retail: Math.round(solo * 1.45) }
}

const S = (name, contact, niche, city, since, delay, rating, about) => ({ name, contact, niche, city, since, delay, rating, about })
export const SUPPLIERS = {
  atlas: S('Atlas Mobile', 'Youssef', 'tel', 'Derb Omar', 2016, '24 h', 4.8, 'Chargeurs, batteries et accessoires de charge testés avant envoi.'),
  derbtech: S('Derb Tech', 'Salma', 'tel', 'Derb Ghallef', 2019, '48 h', 4.6, 'Câbles et protections pour les modèles les plus vendus.'),
  sahel: S('Sahel Audio', 'Karim', 'tel', 'Derb Omar', 2018, '48 h', 4.5, 'Audio d\'entrée et de milieu de gamme.'),
  argania: S('Argania Pro', 'Meryem', 'beaute', 'Aïn Sebaâ', 2014, '48 h', 4.9, 'Huiles et soins à base de produits marocains.'),
  lina: S('Lina Cosmetics', 'Hind', 'beaute', 'Derb Omar', 2020, '72 h', 4.4, 'Maquillage et accessoires beauté.'),
  textile: S('Textile Anfa', 'Rachid', 'mode', 'Derb Sultan', 2011, '72 h', 4.6, 'Basiques homme et femme, tailles assorties.'),
  noor: S('Noor Hijab', 'Fatima Zahra', 'mode', 'Habous', 2017, '48 h', 4.8, 'Foulards et accessoires, coloris de saison.'),
  darna: S('Darna Maison', 'Omar', 'maison', 'Derb Omar', 2009, '48 h', 4.5, 'Ustensiles et petit équipement de cuisine.'),
  lumina: S('Lumina Déco', 'Sofia', 'maison', 'Sidi Maârouf', 2021, '72 h', 4.3, 'Éclairage LED et décoration.'),
  qalam: S('Qalam Distribution', 'Nabil', 'papeterie', 'Derb Omar', 2008, '24 h', 4.7, 'Fournitures scolaires et de bureau.'),
  bazar: S('Bazar Al Amal', 'Hassan', 'jouets', 'Derb Omar', 2012, '72 h', 4.4, 'Jouets, cadeaux et articles de fête.'),
}

const rows = `atlas|Chargeur USB-C 20 W|48|100|340|14
atlas|Batterie externe 10 000 mAh|135|50|85|4
atlas|Chargeur voiture 30 W|55|100|70|5
derbtech|Câble tressé 1 m|14|200|610|25
derbtech|Coque silicone|16|200|420|30
derbtech|Verre trempé|9|300|780|40
sahel|Écouteurs sans fil|92|50|120|6
sahel|Mini enceinte Bluetooth|110|50|60|4
argania|Huile d'argan 100 ml|55|60|140|8
argania|Savon noir 250 g|18|100|260|15
argania|Eau de rose 200 ml|16|100|190|14
lina|Rouge à lèvres mat|22|100|230|18
lina|Set de pinceaux|45|50|65|6
lina|Vernis à ongles|10|200|310|22
textile|T-shirt coton uni|38|100|270|20
textile|Chaussettes, lot de 3|19|150|400|18
textile|Sweat à capuche|105|40|55|5
noor|Foulard en viscose|32|80|210|16
noor|Bonnet sous-hijab|11|150|330|20
noor|Épingles aimantées|8|200|180|15
darna|Set de 3 poêles|165|30|45|3
darna|Boîtes hermétiques, lot de 5|42|60|130|8
darna|Théière inox|78|40|60|5
lumina|Ampoule LED 12 W|11|300|640|30
lumina|Guirlande LED 10 m|34|80|150|9
lumina|Lampe de bureau|72|40|35|4
qalam|Cahier 200 pages|9|300|820|45
qalam|Stylos, boîte de 50|48|60|90|6
qalam|Cartable enfant|115|40|70|4
bazar|Jeu de construction|65|40|80|5
bazar|Voiture télécommandée|98|30|40|3
bazar|Ballons, sachet de 100|24|80|120|8`
export const PRODUCTS = rows.split('\n').map((line, i) => {
  const [supplier, name, solo, step, joined, weekly] = line.split('|')
  return makeProduct('p' + i, supplier, SUPPLIERS[supplier].niche, name, +solo, +step, +joined, +weekly)
})

const shop = (name, shopName, district, niches) => ({ name, shop: shopName, district, niches })
export const DEMO_SHOPS = {
  nabil: shop('Nabil', 'Nabil Phone', 'Derb Sultan', ['tel']),
  imane: shop('Imane', 'Beauté Imane', 'Sbata', ['beaute', 'mode']),
  omar: shop('Omar', 'Librairie Al Fath', 'Aïn Chock', ['papeterie', 'jouets']),
  khadija: shop('Khadija', 'Maison Khadija', 'Sidi Maârouf', ['maison']),
}

export const totalFor = (p, orders) => p.joined + orders.filter((o) => o.id === p.id).reduce((s, o) => s + o.qty, 0)
export const priceFor = (p, total) => p.tiers.reduce((price, [min, v]) => (total >= min ? v : price), p.solo)
export const nextTier = (p, total) => p.tiers.find(([min]) => total < min)
export const dh = (n) => n.toLocaleString('fr-FR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })
export const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
