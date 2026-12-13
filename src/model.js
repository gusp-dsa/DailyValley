import {
  bundles,
  slots,
  festivals,
  dateInfo,
  cart,
  seasons,
} from './catalog.js'
import { guide, iconFor } from './guide.js'
import { scheduled } from './plan.js'

export const key = 'dailyvalley.v1'
export function fresh(demo = false) {
  const farm = {
    version: 1,
    demo,
    name: 'Fazenda Ipê',
    date: demo ? 13 : 1,
    climate: {},
    hide: false,
    alerts: true,
    tips: true,
    qty: {},
    delivered: {},
    custom: [],
  }
  if (demo) {
    farm.qty = { water13: 1, mail13: 1, 'b6-1': 1, 'b4-0': 45, 'b18-1': 1 }
    for (const b of [0, 1, 9, 13, 26, 27])
      for (const slot of bundles[b].items.slice(0, bundles[b].need)) farm.delivered[slot.id] = true
    farm.delivered['b6-0'] = true
    farm.climate[13] = 'Ensolarado'
  }
  return farm
}

const int = (v, min, max) => Number.isInteger(v) && v >= min && v <= max
export const climates = ['Não informado', 'Ensolarado', 'Chuva', 'Tempestade', 'Neve']
export function validated(f) {
  const map = (v, fn) =>
    v && typeof v === 'object' && !Array.isArray(v) && Object.entries(v).every(([k, x]) => fn(k, x))
  const label = (v, len) => typeof v === 'string' && v.trim().length > 0 && v.length <= len
  if (
    f?.version !== 1 ||
    !int(f.date, 1, 112) ||
    !label(f.name, 28) ||
    !['demo', 'hide', 'alerts', 'tips'].every((k) => typeof f[k] === 'boolean') ||
    !map(f.climate, (k, x) => int(+k, 1, 112) && climates.includes(x)) ||
    !Array.isArray(f.custom) ||
    !f.custom.every(
      (t) =>
        /^u[0-9a-f-]+$/.test(t.id) &&
        label(t.title, 80) &&
        int(t.target, 1, 99999) &&
        int(t.icon, 0, 15) &&
        int(t.scope, 0, 2) &&
        int(t.date, 1, 112) &&
        int(t.category, 0, 6) &&
        int(t.priority, 0, 2),
    ) ||
    new Set(f.custom.map((t) => t.id)).size !== f.custom.length ||
    !map(
      f.qty,
      (k, x) =>
        /^(b\d+-\d+|u[0-9a-f-]+|[a-z]+\d*)$/.test(k) &&
        int(x, 0, slots[k]?.count ?? f.custom.find((t) => t.id === k)?.target ?? 1),
    ) ||
    !map(f.delivered, (k, x) => Object.hasOwn(slots, k) && x === true && !f.qty[k]) ||
    bundles.some((b) => given(f, b) > b.need)
  )
    throw Error('Arquivo inválido ou incompatível. Sua fazenda foi mantida.')
  return f
}
export const given = (f, b) => b.items.filter((i) => f.delivered[i.id]).length
export const complete = (f, b) => given(f, b) >= b.need
export const total = (f, room) =>
  bundles.filter((b) => (room === undefined || room === b.room) && complete(f, b)).length
// Keep the catalog order and the Center's individual payment records as the source of truth.
export const vaultPayments = bundles.filter((b) => b.room === 5).flatMap((b) => b.items)
export const nextPayment = (f) => vaultPayments.find((item) => !f.delivered[item.id])

export function toggleVault(f) {
  const next = nextPayment(f)
  if (next) return changeItem(f, next.id, 'deliver')
  // A completed checkbox only undoes the most recently registered payment.
  const last = Object.keys(f.delivered).findLast((id) => vaultPayments.some((i) => i.id === id))
  changeItem(f, last, 'undo')
}

export function quantity(f, id) {
  if (id === 'vault') return total(f, 5)
  if (f.delivered[id]) return slots[id].count
  return f.qty[id] || 0
}
export function changeItem(f, id, action) {
  const slot = slots[id]
  if (!slot) return
  if (action === 'undo' && f.delivered[id]) {
    delete f.delivered[id]
    f.qty[id] = slot.count
  } else if (action === 'deliver' && !complete(f, bundles[slot.bundle])) {
    delete f.qty[id]
    f.delivered[id] = true
  } else if (!f.delivered[id] && int(action, 0, slot.count)) f.qty[id] = action
}

export function tasks(f) {
  const date = f.date,
    { season, day } = dateInfo(date)
  let result = []
  function add(scope, id, title, sub, icon, category, priority = 0, more = '', due) {
    result.push({
      scope,
      id,
      title,
      sub,
      icon,
      category,
      priority,
      more,
      due,
      target: id === 'vault' ? vaultPayments.length : slots[id]?.count || 1,
    })
  }
  const ev = festivals[date]
  if (ev)
    add(
      0,
      'fest' + date,
      'Ir ' + ([24, 56, 72, 83, 109].includes(date) ? 'à ' : 'ao ') + ev[0],
      ev[1] + '  ·  ' + ev[2],
      ev[3],
      5,
      2,
      ev[4],
    )
  if (date === 13)
    add(
      0,
      'seeds13',
      'Comprar sementes de morango',
      'Barraca do Pierre  ·  100 ouros',
      1,
      0,
      1,
      'A barraca fica na praça durante o Festival do Ovo.',
    )
  if (cart(date) || [15, 16, 17, 99, 100, 101].includes(date))
    add(
      0,
      'cart' + date,
      'Visitar o Carrinho de Viagem',
      cart(date) ? 'Floresta Cinzaseiva · 6h–20h'
        : date >= 99 ? 'Mercado Noturno · 17h–2h' : 'Festival do Deserto · 12h–2h',
      11,
      5,
      1,
      (date <= 17 && !cart(date) ? 'Requer acesso ao deserto. ' : '') +
      'O estoque muda a cada visita. Confira repolho roxo ou sementes, trufa, pé de coelho, pena de pato e frutas que faltam. A semente do repolho leva nove dias. Após 19 de verão, planeje a estufa.',
    )
  for (const [id, title, hint, detail] of scheduled(date)) {
    add(0, id, title, hint, 13, 6, ['scroll', 'wizard', 'lewis5'].includes(id) ? 0 : 1, detail)
  }
  for (const item of deadlines(f)) {
    if (item.left === 0) add(0, 'plant' + (item.bundle * 100 + item.index),
      'Plantar ' + item.label.toLowerCase(), 'Último plantio ao ar livre', iconFor(item), 0,
      1, 'Para colher até o dia 28 sem aceleradores, plante e regue hoje. Se já plantou, marque este lembrete. Registre a colheita separadamente.')
  }
  if (day === 28)
    add(
      0,
      'review' + date,
      'Revisar reservas da estação',
      'Confira as entregas no Centro',
      11,
      6,
      1,
    )
  if (season !== 3 && !['Chuva', 'Tempestade'].includes(f.climate[date]))
    add(0, 'water' + date, 'Regar as plantações', 'Antes de sair da fazenda', 15, 0, 1)
  add(0, 'mail' + date, 'Verificar a caixa de correio', 'Na entrada da fazenda', 13, 6, 2)
  for (const b of bundles) {
    if (b.room === 5) continue
    for (const item of b.items) {
      const { id, label, count } = item
      const { when, category, hint, days, weather } = guide[id]
      if (when.length && !when.includes(season)) continue
      const due = lastPlanting(id, season)
      const amount = quantity(f, id)
      const optional = b.need < b.items.length
      const title = id === 'b4-0' ? 'Juntar 99 madeiras'
        : id === 'b4-1' ? 'Madeira · 2º lote de 99'
        : id === 'b18-1' ? 'Fundir uma barra de ferro'
        : (category === 2 && b.index !== 16 ? 'Pescar ' : 'Guardar ') + label.toLowerCase()
      const info = id === 'b12-1' && season === 1 ? 'Bosque · 6h–0h · chuva'
        : id === 'b1-0' && season === 2 ? 'Cultivo · Treliça' : hint
      const sub = f.delivered[id] ? 'Já entregue'
        : amount >= count ? 'Reservado para entrega'
        : due && due >= day && due - day <= 3 ? 'Plantar até o dia ' + due
        : due && day > due ? 'Prazo de plantio encerrado' : info
      add(when.length ? 1 : 2, id, title, (count > 1 ? amount + ' de ' + count + ' · ' : '') + sub,
        iconFor(item), category, 0, '', due)
      Object.assign(result.at(-1), {
        bundle: b.index, weather, optional, days,
        spare: optional && ready(f, b) >= b.need && amount < count,
      })
    }
  }
  add(2, 'barn', 'Construir um celeiro', 'Carpintaria da Robin', 8, 3, 1,
    'Reserve 6.000 ouros, 350 madeiras e 150 pedras para o primeiro celeiro.')
  const payment = nextPayment(f)
  add(
    2,
    'vault',
    'Concluir o Cofre',
    total(f, 5) + ' de ' + vaultPayments.length +
      (payment ? ' · Pagar ' + payment.label : ' pagamentos'),
    11,
    6,
    0,
    'Cada marcação registra o menor pagamento pendente. Você pode conferir ou desfazer qualquer pagamento no Cofre.',
  )
  for (const t of f.custom)
    if (t.scope === 2 || (t.scope === 1 ? dateInfo(t.date).season === season : t.date === date))
      result.push(t)
  return result.map((t) => ({ ...t, qty: quantity(f, t.id), done: quantity(f, t.id) >= t.target }))
}

// An item reserved in full (or delivered) counts once towards a choice.
// Delivery totals stay separate until the player hands items in.
export function ready(f, b) {
  return Math.min(b.need, b.items.filter((i) => quantity(f, i.id) === i.count).length)
}

export function progress(f, list) {
  let done = 0, count = 0
  const groups = new Set()
  for (const t of list) {
    if (t.optional) groups.add(t.bundle)
    else {
      count++
      if (t.done) done++
    }
  }
  for (const index of groups) {
    const b = bundles[index]
    const visible = list.filter((t) => t.bundle === index)
    const outside = b.items.filter((i) =>
      !visible.some((t) => t.id === i.id) && quantity(f, i.id) === i.count).length
    const needed = Math.max(0, Math.min(visible.length, b.need - outside))
    count += needed
    done += Math.min(needed, visible.filter((t) => t.done).length)
  }
  return { done, count }
}

export function lastPlanting(id, season) {
  const { days, when } = guide[id]
  if (id === 'b1-0' && season === 2) return 18
  return days && season === when.at(-1) ? 28 - days : null
}
export function deadlines(f, date = f.date) {
  const { season, day } = dateInfo(date)
  return Object.values(slots).flatMap((i) => {
    const due = lastPlanting(i.id, season)
    const b = bundles[i.bundle]
    if (!due || due < day || quantity(f, i.id) >= i.count || ready(f, b) >= b.need) return []
    // A single reminder covers the ordinary crop and its gold batch.
    if (i.bundle === 9 && quantity(f, ['b6-0', 'b7-3', 'b8-2', 'b8-0'][i.index]) === 0) return []
    return [{ ...i, left: due - day }]
  }).sort((a, b) => a.left - b.left)
}
export function deadline(f, date = f.date) {
  return deadlines(f, date)[0]
}
export function reminder(f) {
  const { day, season } = dateInfo(f.date),
    t = deadline(f)
  if (t && t.left <= 3)
    return (
      (t.left === 0
        ? 'Hoje é o último dia para plantar '
        : t.left === 1
          ? 'Falta 1 dia para o último plantio de '
          : 'Faltam ' + t.left + ' dias para o último plantio de ') +
      t.label.toLowerCase() +
      '.'
    )
  if (day === 28)
    return 'Último dia de ' + seasons[season].toLowerCase() + '. Confira suas reservas.'
  if (
    ['Chuva', 'Tempestade'].includes(f.climate[f.date]) &&
    tasks(f).some((t) => t.weather === 'chuva' && !t.done)
  )
    return 'Está chovendo! Aproveite para pescar.'
  if (cart(f.date)) return 'O Carrinho de Viagem está na floresta hoje.'
  return 'Faltam ' + (28 - day) + ' dias para o fim de ' + seasons[season].toLowerCase() + '.'
}
