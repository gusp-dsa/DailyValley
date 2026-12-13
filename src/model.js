import {
  bundles,
  slots,
  festivals,
  dateInfo,
  cart,
  plantDays,
  itemIcon,
  seasons,
} from './catalog.js'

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
  if (cart(date))
    add(
      0,
      'cart' + date,
      'Visitar o Carrinho de Viagem',
      'Floresta Cinzaseiva  ·  6h às 20h',
      11,
      5,
      1,
      'Procure repolho roxo ou sementes dele. O estoque varia a cada visita.',
    )
  if (date === 5)
    add(
      0,
      'lewis5',
      'Visitar a vila pela parada de ônibus',
      'Dia de sol  ·  8h às 11h50',
      8,
      5,
      1,
      'Se chover, tente novamente na próxima manhã ensolarada. Leia o pergaminho e aguarde a carta do Feiticeiro.',
    )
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
  const crops = bundles[season === 3 ? 3 : 6 + season]
  for (const item of crops.items) {
    const due = season === 3 ? null : 28 - plantDays[season][item.index]
    const sub = f.delivered[item.id]
      ? 'Já entregue'
      : f.qty[item.id]
        ? 'Reservada'
        : due && day <= due && due - day <= 3
          ? 'Plantar até o dia ' + due
          : crops.name
    add(
      1,
      item.id,
      'Guardar ' + item.label.toLowerCase(),
      (season === 3 ? 'Artesanato' : 'Copa') + '  ·  ' + sub,
      itemIcon(item),
      season === 3 ? 1 : 0,
      0,
      '',
      due,
    )
  }
  if (season === 0 || season === 2)
    add(
      1,
      'b12-1',
      'Pescar um bagre',
      'Rio  ·  Em dia de chuva',
      12,
      2,
      0,
      'Aproveite a chuva na primavera ou no outono. Pesque no rio da vila ou da floresta.',
    )
  if (season === 1) add(1, 'b14-2', 'Pescar uma cioba', 'Oceano  ·  Em dia de chuva', 12, 2)
  if (season === 3) add(1, 'b13-3', 'Pescar um esturjão', 'Lago da montanha  ·  6h às 19h', 12, 2)
  add(
    2,
    'b4-0',
    'Juntar 99 madeiras',
    'Sala de Artesanato  ·  ' + quantity(f, 'b4-0') + ' de 99',
    10,
    3,
    0,
    'Este é o primeiro dos dois lotes de 99 madeiras. Registre o segundo no conjunto Construção.',
  )
  add(
    2,
    'barn',
    'Construir um celeiro',
    'Carpintaria da Robin',
    8,
    3,
    1,
    'Reserve 6.000 ouros, 350 madeiras e 150 pedras para o primeiro celeiro.',
  )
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
  add(
    2,
    'b18-1',
    'Fundir uma barra de ferro',
    'Sala da Caldeira',
    9,
    4,
    0,
    'Use cinco minérios de ferro e um carvão na fornalha.',
  )
  for (const t of f.custom)
    if (t.scope === 2 || (t.scope === 1 ? dateInfo(t.date).season === season : t.date === date))
      result.push(t)
  return result.map((t) => ({ ...t, qty: quantity(f, t.id), done: quantity(f, t.id) >= t.target }))
}
export function deadline(f, date = f.date) {
  const { season, day } = dateInfo(date)
  if (season === 3) return null
  const candidates = bundles[6 + season].items.map((i) => ({
    ...i,
    left: 28 - plantDays[season][i.index] - day,
  }))
  return candidates
    .filter((i) => i.left >= 0 && !quantity(f, i.id))
    .sort((a, b) => a.left - b.left)[0]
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
    tasks(f).some((t) => t.category === 2 && !t.done && t.sub?.includes('chuva'))
  )
    return 'Está chovendo! Aproveite para pescar.'
  if (cart(f.date)) return 'O Carrinho de Viagem está na floresta hoje.'
  return 'Faltam ' + (28 - day) + ' dias para o fim de ' + seasons[season].toLowerCase() + '.'
}
