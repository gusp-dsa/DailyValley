import test from 'node:test'
import assert from 'node:assert/strict'
import { bundles, dateInfo, slots } from '../src/catalog.js'
import {
  fresh,
  validated,
  tasks,
  changeItem,
  quantity,
  complete,
  total,
  deadline,
  nextPayment,
  toggleVault,
} from '../src/model.js'

test('112 dias e 30 conjuntos padrão', () => {
  const f = fresh()
  assert.equal(bundles.length, 30)
  for (let i = 1; i <= 112; i++) {
    f.date = i
    const t = tasks(f)
    for (const scope of [0, 1, 2]) assert.ok(t.some((x) => x.scope === scope))
    assert.equal(t.length, new Set(t.map((x) => x.id)).size)
    for (const item of t.filter((x) => /^b\d/.test(x.id))) assert.ok(slots[item.id])
  }
  assert.equal(dateInfo(112).day, 28)
  assert.equal(total(fresh(true)), 6)
})
test('os três prazos têm chaves independentes', () => {
  const f = fresh()
  f.qty.water1 = 1
  f.qty.barn = 1
  f.qty['b6-1'] = 1
  f.date = 2
  assert.ok(tasks(f).some((t) => t.id === 'b6-1' && t.done))
  assert.equal(tasks(f).find((t) => t.id === 'water2').done, false)
  f.date = 29
  assert.ok(!tasks(f).some((t) => t.id === 'b6-1'))
  assert.ok(tasks(f).some((t) => t.id === 'barn' && t.done))
  assert.equal(f.qty['b6-1'], 1)
})
test('guardar, entregar, desfazer e restaurar', () => {
  const f = fresh(true),
    id = 'b6-2'
  assert.equal(deadline(f).left, 3)
  changeItem(f, id, 1)
  assert.equal(deadline(f).label, 'Vagem')
  assert.equal(f.delivered[id], undefined)
  changeItem(f, id, 'deliver')
  assert.equal(quantity(f, id), 1)
  assert.equal(f.qty[id], undefined)
  changeItem(f, id, 'undo')
  assert.equal(f.qty[id], 1)
  assert.deepEqual(validated(JSON.parse(JSON.stringify(f))), f)
})
test('alternativas e lotes iguais não contam em dobro', () => {
  const f = fresh()
  for (const item of bundles[9].items) changeItem(f, item.id, 'deliver')
  assert.equal(total(f), 1)
  assert.equal(Object.keys(f.delivered).length, 3)
  changeItem(f, 'b9-0', 'undo')
  assert.ok(!complete(f, bundles[9]))
  changeItem(f, 'b4-0', 99)
  assert.equal(quantity(f, 'b4-1'), 0)
})
test('não substitui a fazenda por um arquivo inválido', () => {
  for (const patch of [
    { date: 113 },
    { delivered: { fake: true } },
    { qty: { 'b6-1': 2 } },
    { custom: [{}] },
    { climate: { 1: 'incorreto' } },
  ])
    assert.throws(() => validated({ ...fresh(), ...patch }))
})


test('o Cofre avança pelos quatro pagamentos e só conclui no último', () => {
  const f = fresh()
  const vault = () => tasks(f).find((t) => t.id === 'vault')
  for (const [index, cost] of ['2.500', '5.000', '10.000', '25.000'].entries()) {
    assert.equal(nextPayment(f).label, cost + ' ouros')
    assert.equal(vault().qty, index)
    assert.equal(vault().done, false)
    toggleVault(f)
    assert.equal(total(f), index + 1)
    assert.equal(f.delivered['b' + (26 + index) + '-0'], true)
    validated(f)
  }
  assert.equal(vault().done, true)
  toggleVault(f)
  assert.equal(vault().qty, 3)
  assert.equal(nextPayment(f).label, '25.000 ouros')
  assert.equal(vault().done, false)
})

test('o Cofre preserva pagamentos fora de ordem, aceita reservas e ignora outras entregas', () => {
  const f = fresh()
  changeItem(f, 'b29-0', 'deliver')
  changeItem(f, 'b26-0', 1)
  toggleVault(f)
  assert.equal(f.qty['b26-0'], undefined)
  assert.equal(nextPayment(f).id, 'b27-0')
  toggleVault(f)
  toggleVault(f)
  changeItem(f, 'b6-0', 'deliver')
  const restored = validated(JSON.parse(JSON.stringify(f)))
  toggleVault(restored)
  assert.equal(nextPayment(restored).id, 'b28-0')
  assert.equal(restored.delivered['b29-0'], true)
  assert.equal(restored.delivered['b6-0'], true)
  assert.equal(total(restored, 5), 3)
})
