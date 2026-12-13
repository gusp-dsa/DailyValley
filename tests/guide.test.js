import test from 'node:test'
import assert from 'node:assert/strict'
import { bundles, slots } from '../src/catalog.js'
import { guide } from '../src/guide.js'
import { milestones } from '../src/plan.js'
import {
  fresh, validated, tasks, changeItem, total, ready, complete, progress, deadlines, toggleVault,
} from '../src/model.js'

test('todos os espaços têm instruções e cobertura nos 112 dias', () => {
  const seen = new Set()
  const f = fresh()
  for (let day = 1; day <= 112; day++) {
    f.date = day
    for (const t of tasks(f)) {
      seen.add(t.id)
      if (t.target === 1 && !slots[t.id]) f.qty[t.id] = 1
    }
    validated(f)
  }
  for (const [key] of milestones) f.qty[key] = 1
  validated(f)
  assert.equal(Object.keys(slots).length, 129)
  for (const [id, i] of Object.entries(slots)) {
    assert.ok(guide[id].detail && guide[id].hint, id)
    assert.ok(seen.has(i.bundle >= 26 ? 'vault' : id), id)
  }
})

test('uma rota completa de 110 entregas fecha 30 conjuntos, sem exigir extras', () => {
  const f = fresh()
  for (const b of bundles.filter((b) => b.room !== 5)) {
    for (const i of b.items.slice(-b.need)) changeItem(f, i.id, 'deliver')
    assert.ok(complete(f, b))
  }
  for (let i = 0; i < 4; i++) toggleVault(f)
  assert.equal(Object.keys(f.delivered).length, 110)
  assert.equal(total(validated(f)), 30)
  for (const date of [1, 29, 57, 85]) {
    f.date = date
    for (const scope of [1, 2]) {
      const items = tasks(f).filter((t) => t.scope === scope && t.priority === 0)
      const { done, count } = progress(f, items)
      assert.equal(done, count)
      assert.ok(items.every((t) => t.spare || t.done))
    }
    assert.deepEqual(deadlines(f), [])
  }
  changeItem(f, 'b24-2', 'undo')
  assert.equal(total(f), 29)
  assert.equal(ready(f, bundles[24]), 3)
})

test('alternativas, qualidades e reservas em conjuntos distintos', () => {
  const f = fresh()
  for (const [b, need] of [[5,5], [9,3], [10,5], [11,6], [16,5], [20,2]]) {
    assert.equal(bundles[b].need, need)
    for (const i of bundles[b].items) changeItem(f, i.id, 'deliver')
    assert.equal(ready(f, bundles[b]), need)
  }
  assert.equal(Object.keys(f.delivered).length, 26)
  assert.equal(ready(f, bundles[25]), 0)
  assert.equal(ready(f, bundles[24]), 0)
  assert.equal(ready(f, bundles[6]), 0)
  assert.equal(ready(f, bundles[21]), 0)
  const farm = fresh()
  changeItem(farm, 'b9-0', 4)
  assert.equal(ready(farm, bundles[9]), 0)
  changeItem(farm, 'b9-0', 5)
  assert.equal(ready(farm, bundles[9]), 1)
  assert.equal(total(farm), 0)
})

test('datas críticas, cultivos de duas estações e peixes com clima', () => {
  const f = fresh()
  for (const [day, id] of [[16,'b6-2'], [47,'b22-5'], [49,'b21-3'], [70,'b8-0'], [76,'b22-2'], [80,'b24-0']]) {
    assert.ok(deadlines(f, day).some((t) => t.left === 0 && t.id === id))
  }
  assert.ok(!deadlines(f, 29).some((t) => t.id === 'b8-0'))
  assert.ok(tasks({ ...f, date: 49 }).some((t) => t.id === 'recipe'))
  for (const day of [99, 100, 101]) assert.ok(tasks({ ...f, date: day }).some((t) => t.id === 'cart' + day))
  assert.equal(guide['b17-0'].weather, 'sol')
  assert.equal(guide['b15-0'].weather, 'chuva')
  assert.ok(tasks({ ...f, date: 29 }).find((t) => t.id === 'b12-1').sub.includes('Bosque'))
})
