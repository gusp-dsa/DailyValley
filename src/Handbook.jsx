import React, { useState } from 'react'
import { bundles, dateInfo, rooms, seasons } from './catalog'
import { benefits, guide, seasonLabel, unlock } from './guide'
import { plan } from './plan'
import { complete, given, quantity, ready, total } from './model'
import './handbook.css'

export function Tools({ f, open }) {
  return (
    <div className="handbook">
      <button onClick={() => open('plan')}>Guia do Ano 1  ›</button>
      <span className="desktop">{total(f)} de {bundles.length} conjuntos</span>
      <button onClick={() => open('find')}>
        <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <circle cx="8" cy="8" r="6" /><path d="m12 12 6 6" />
        </svg>
        Buscar item
      </button>
    </div>
  )
}

export function Plan({ f, update, open }) {
  const cleared = total(f)
  const current = [0, 3, 4, 4][dateInfo(f.date).season]
  return (
    <section className="planner">
      <h2>Guia do Ano 1</h2>
      <p>{cleared === bundles.length
        ? 'Centro restaurado! Durma e entre na vila em um dia de sol sem festival para a reinauguração.'
        : 'Roteiro sugerido para os conjuntos padrão. Se você já conseguiu o item de outra forma, pode pular o preparo. Só as entregas contam para restaurar o Centro.'}</p>
      <button className="guide-total" onClick={() => open('find')}>
        <b>Centro Comunitário</b><span>{cleared} de {bundles.length}  ›</span>
      </button>
      {plan.map(([heading, steps], index) => (
        <details className="chapter" key={heading} open={current === index}>
          <summary>{heading}<small>{steps.filter(([id]) => f.qty[id]).length}/{steps.length}</small></summary>
          {steps.map(([id, title, timing, detail]) => (
            <label key={id} className="plan-step">
              <input type="checkbox" checked={!!f.qty[id]} aria-label={title}
                onChange={() => update((s) => { s.qty[id] = s.qty[id] ? 0 : 1 })} />
              <span><b>{title}</b><small>{timing}</small><span>{detail}</span></span>
            </label>
          ))}
        </details>
      ))}
      <p className="references">Fontes da Stardew Valley Wiki · <a href="https://pt.stardewvalleywiki.com/Conjuntos" target="_blank" rel="noreferrer">Conjuntos</a> · <a href="https://stardewvalleywiki.com/Community_Center" target="_blank" rel="noreferrer">Centro</a> · <a href="https://stardewvalleywiki.com/Red_Cabbage_Seeds" target="_blank" rel="noreferrer">Repolho roxo</a></p>
    </section>
  )
}

const normalize = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[-.]/g, '')
export function Finder({ f, go, setBid, open }) {
  const [text, setText] = useState('')
  const [mode, setMode] = useState('Todos')
  const term = normalize(text.trim())
  const matches = bundles.flatMap((b) => {
    if (mode !== 'Todos' && complete(f, b)) return []
    const items = b.items.filter((item) => {
      if (mode !== 'Todos' && f.delivered[item.id]) return false
      if (mode === 'Guardados' && quantity(f, item.id) < item.count) return false
      return normalize([rooms[b.room], b.name, item.label, seasonLabel(item.id), guide[item.id].hint].join(' ')).includes(term)
    })
    return items.length ? [{ b, items }] : []
  })
  function visit(b, item) {
    setBid(b.index)
    go(2)
    if (item) open('item', item)
  }
  return (
    <section className="finder">
      <h2>Buscar item</h2>
      <input type="search" value={text} onChange={(e) => setText(e.target.value)}
        aria-label="Buscar por item ou conjunto" placeholder="Item, conjunto, sala ou estação" />
      <div className="finder-modes">
        {['Todos', 'Pendentes', 'Guardados'].map((v) => (
          <button key={v} aria-pressed={mode === v} onClick={() => setMode(v)}>{v}</button>
        ))}
      </div>
      <small aria-live="polite">{matches.length} de {bundles.length} conjuntos · {total(f)} concluídos</small>
      {!matches.length && <p>{mode === 'Guardados' ? 'Nenhuma reserva pronta para entregar nesta busca.' : 'Nenhum conjunto encontrado com este filtro.'}</p>}
      {rooms.map((room, index) => {
        const group = matches.filter(({ b }) => b.room === index)
        if (!group.length) return null
        return (
          <section key={room}>
            <h3>{room} <small>{unlock[index]} · {benefits[index]}</small></h3>
            {group.map(({ b, items }) => (
              <div key={b.index}>
                <button className="find-bundle" onClick={() => visit(b)}>
                  <b>{b.name}</b><span>{given(f, b)} / {b.need}  ›</span>
                </button>
                {(term || mode === 'Guardados') && items.map((i) => (
                  <button className="find-item" key={i.id} onClick={() => visit(b, i)}>
                    <span>{i.label}{i.count > 1 ? ' × ' + i.count : ''}</span>
                    <small>{f.delivered[i.id] ? 'Entregue' : complete(f, b) ? 'Opcional' :
                      quantity(f, i.id) >= i.count ? 'Guardado' : guide[i.id].hint}  ›</small>
                  </button>
                ))}
              </div>
            ))}
          </section>
        )
      })}
    </section>
  )
}

export function ItemNotes({ slot, f }) {
  const item = guide[slot.id], b = bundles[slot.bundle]
  const choice = b.need < b.items.length
  const last = item.days && item.when.at(-1)
  return (
    <div className="notes">
      <h3>{seasonLabel(slot.id)}</h3>
      <strong>{item.hint}</strong>
      <p>{item.detail}</p>
      {item.days && <small>Último plantio ao ar livre no dia {28 - item.days} de {seasons[last].toLowerCase()}, com rega diária e sem aceleradores.</small>}
      {choice && <small>Escolha {b.need} de {b.items.length} tipos. Você já separou {ready(f, b)} de {b.need}, contando as entregas.</small>}
      {slot.count > 1 && <small>Quantidade necessária · {slot.count} unidades</small>}
    </div>
  )
}

// Keep familiar quick actions at the top. Fold the rest by bundle, with shared
// progress even when some of a bundle's items only show up in another season.
export function TaskGroups({ list, f, render, expanded }) {
  const quick = [], groups = new Map()
  const season = dateInfo(f.date).season
  const featured = season === 3 ? 3 : 6 + season
  for (const t of list) {
    if (t.bundle === undefined || t.bundle === featured || ['b4-0', 'b18-1'].includes(t.id)) {
      quick.push(t)
    } else {
      if (!groups.has(t.bundle)) groups.set(t.bundle, [])
      groups.get(t.bundle).push(t)
    }
  }
  return (
    <>
      {quick.map(render)}
      {Array.from(groups, ([index, rows]) => {
        const b = bundles[index], count = ready(f, b)
        const choice = b.need < b.items.length
        const urgent = rows.some((t) => !t.done && !t.spare && (
          (t.weather === 'chuva' && ['Chuva', 'Tempestade'].includes(f.climate[f.date])) ||
          (t.due && t.due - dateInfo(f.date).day >= 0 && t.due - dateInfo(f.date).day <= 3)))
        return (
          <details key={index} className={'chapter' + (count === b.need ? ' packed' : '')}
            open={expanded || urgent}>
            <summary>
              <span>{b.name}
                {choice && <small>Escolha {b.need} de {b.items.length} tipos</small>}
              </span>
              <small aria-label="Itens separados no conjunto">{count}/{b.need}</small>
            </summary>
            {rows.map(render)}
          </details>
        )
      })}
    </>
  )
}
