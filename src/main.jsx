import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/jersey-10/latin-400.css'
import '@fontsource-variable/nunito'
import './style.css'
import { Landscape, useEffects } from './Effects'
import { Welcome } from './Welcome'
import { Plan, Finder, ItemNotes } from './Handbook'
import { Diary, Calendar, Center, Settings, Icon, Btn } from './views'
import {
  dateInfo,
  types,
  icons,
  seasons,
  rooms,
  categories,
  slots,
  bundles,
  itemIcon,
} from './catalog'
import {
  key,
  fresh,
  validated,
  changeItem,
  quantity,
  climates,
  complete,
  toggleVault,
  vaultPayments,
  nextPayment,
} from './model'

const pages = ['Diário', 'Calendário', 'Centro Comunitário', 'Ajustes']
const hashes = ['diario', 'calendario', 'centro', 'ajustes']
const route = () => Math.max(0, hashes.indexOf(location.hash.slice(1)))
const emptyFilters = { category: -1, only: false }
function load() {
  try {
    const data = localStorage.getItem(key)
    return data ? validated(JSON.parse(data)) : null
  } catch {
    return null
  }
}
function App() {
  const [f, setFarm] = useState(load),
    [page, setPage] = useState(route),
    [tab, setTab] = useState(0)
  const [modal, setModal] = useState(null),
    [bid, setBid] = useState(6),
    [filters, setFilters] = useState(emptyFilters)
  const [warning, warn] = useState('')
  const open = (name, data) => setModal({ name, data })
  const close = () => setModal(null)
  function update(fn) {
    const next = structuredClone(f)
    fn(next)
    save(next)
  }
  function save(next) {
    validated(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      warn('')
    } catch {
      warn('Sem espaço para salvar. Exporte uma cópia em Ajustes.')
    }
    setFarm(next)
  }
  function go(to) {
    close()
    setPage(to)
    // A search result opens its item sheet in the same operation. A second
    // hashchange callback would immediately close that sheet.
    const hash = '#' + hashes[to]
    if (location.hash !== hash) history.pushState(null, '', hash)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    const sync = () => {
      setPage(route())
      close()
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  function changeDate(date) {
    update((s) => {
      s.date = date
    })
    setTab(0)
    go(0)
  }
  function record(id, action) {
    update((s) => changeItem(s, id, action))
    close()
  }
  function toggle(t) {
    if (t.id === 'vault') return update(toggleVault)
    if (f.delivered[t.id]) return open('task', t)
    if (slots[t.id]) record(t.id, t.done ? 0 : t.target)
    else
      update((s) => {
        s.qty[t.id] = t.done ? 0 : t.target
      })
  }
  function replace(farm) {
    save(farm)
    setTab(0)
    setFilters(emptyFilters)
    setBid(6)
    go(0)
  }
  const { effects, toggleEffect } = useEffects()
  if (!f) {
    // A saved farm doubles as the completion marker, including older saves.
    // Recheck it on submit in case another tab finished the guide first.
    return (
      <Welcome
        effects={effects}
        toggleEffect={toggleEffect}
        onStart={(farm) => replace(load() ?? farm)}
      />
    )
  }
  const shared = {
    effects,
    toggleEffect,
    f,
    open,
    close,
    update,
    record,
    toggle,
    go,
    tab,
    setTab,
    changeDate,
    filters,
    setFilters,
    setBid,
    bid,
    replace,
  }
  return (
    <>
      <Landscape enabled={effects.scenery} />
      <header className="mast">
        <div className="mastInner">
          <button className="brand" onClick={() => go(0)}>
            <img src="./broto.svg" alt="" width="49" height="49" />
            Diário do Vale
          </button>
          <nav>
            {pages.map((p, i) => (
              <a
                key={p}
                href={'#' + hashes[i]}
                aria-current={page === i ? 'page' : undefined}
                onClick={() => setPage(i)}
              >
                <Icon i={[13, 3, 8, 15][i]} size={37} />
                <span>
                  {i === 2 ? (
                    <>
                      Centro<span className="desktop"> Comunitário</span>
                    </>
                  ) : (
                    p
                  )}
                </span>
              </a>
            ))}
          </nav>
          <button
            className="farm"
            aria-label="Menu da fazenda"
            title={f.demo ? 'Fazenda de exemplo · Começar do zero' : f.name}
            onClick={() => open('farm')}
          >
            <span className="desktop">
              <Icon i={8} />
              {f.name}{' '}
              <span>
                <i className="down" />
              </span>
            </span>
            <span className="mobile">Ano 1</span>
          </button>
        </div>
      </header>
      {warning && <p role="alert">{warning}</p>}
      <main className={'book ' + hashes[page]}>
        <div className="paper">
          {React.createElement([Diary, Calendar, Center, Settings][page], shared)}
        </div>
      </main>
      <footer className="desktop">
        <button onClick={() => open('farm')}>Diário do Vale    /    Ano 1</button>
        <button onClick={() => go(3)}>{warning || 'Progresso salvo neste navegador'}</button>
      </footer>
      {modal && <Modal key={modal.name} {...shared} {...modal} />}
    </>
  )
}

function Modal(props) {
  const { name, data, close, open, f, go, replace, setBid, bid, filters, setFilters, update } =
    props
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  const menu = (title, choices) => (
    <>
      <h2>{title}</h2>
      <div className="options">
        {choices.map(([label, action]) => (
          <Btn
            key={label}
            onClick={() => {
              close()
              action()
            }}
          >
            {label}
          </Btn>
        ))}
      </div>
    </>
  )
  const [filter, set] = useState(filters)
  let body
  if (name === 'plan') body = <Plan {...props} />
  if (name === 'find') body = <Finder {...props} />
  if (['task', 'item'].includes(name)) body = <Details {...props} />
  if (['new', 'edit'].includes(name)) body = <Editor {...props} />
  if (name === 'weather')
    body = menu(
      'Clima de hoje',
      climates.map((c) => [
        c,
        () =>
          update((s) => {
            s.climate[f.date] = c
          }),
      ]),
    )
  if (name === 'rooms')
    body = menu(
      'Salas',
      rooms.map((v, i) => [v, () => setBid(bundles.find((b) => b.room === i).index)]),
    )
  if (name === 'bundles')
    body = menu(
      'Conjuntos',
      bundles
        .filter((b) => b.room === bundles[bid].room)
        .map((b) => [b.name + (complete(f, b) ? '  ✓' : ''), () => setBid(b.index)]),
    )
  if (name === 'farm')
    body = (
      <>
        {menu(f.name, [
          ['Ajustes da fazenda', () => go(3)],
          ['Filtros do diário', () => open('filters')],
          ['Começar do zero', () => open('reset')],
        ])}
        <p>
          {f.demo
            ? 'Você está na fazenda de exemplo do dia 13. Comece do zero para registrar a sua partida desde o dia 1.'
            : 'Suas marcações ficam neste navegador.'}
        </p>
      </>
    )
  if (name === 'reset' || name === 'import')
    body = (
      <>
        <h2>{name === 'reset' ? 'Começar do zero?' : 'Restaurar cópia?'}</h2>
        <p>
          As marcações de {f.name} serão substituídas{' '}
          {name === 'import' ? 'pelos dados de ' + data.name : 'por um diário vazio no dia 1'}.
          Exporte uma cópia antes de continuar se quiser mantê-las.
        </p>
        <div className="end">
          <Btn onClick={close}>Cancelar</Btn>
          <Btn
            look="red"
            onClick={() => replace(name === 'import' ? data : { ...fresh(), name: f.name })}
          >
            Confirmar
          </Btn>
        </div>
      </>
    )
  if (name === 'error')
    body = (
      <>
        <h2>Arquivo inválido</h2>
        <p>Escolha uma cópia JSON do Diário do Vale. Nenhum dado foi alterado.</p>
      </>
    )
  if (name === 'filters')
    body = (
      <>
        <h2>Filtros</h2>
        <label>
          Categoria
          <select
            value={filter.category}
            onChange={(e) => set({ ...filter, category: +e.target.value })}
          >
            <option value="-1">Todas</option>
            {categories.map((v, i) => (
              <option key={v} value={i}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="switch">
          Somente essenciais
          <input
            type="checkbox"
            checked={filter.only}
            onChange={(e) => set({ ...filter, only: e.target.checked })}
          />
        </label>
        <label className="switch">
          Ocultar concluídas
          <input
            type="checkbox"
            checked={f.hide}
            onChange={() =>
              update((s) => {
                s.hide = !s.hide
              })
            }
          />
        </label>
        <div className="end">
          <Btn
            onClick={() => {
              setFilters(emptyFilters)
              update((s) => {
                s.hide = false
              })
              close()
            }}
          >
            Limpar
          </Btn>
          <Btn
            look="green"
            onClick={() => {
              setFilters(filter)
              go(0)
            }}
          >
            Aplicar filtros
          </Btn>
        </div>
      </>
    )
  return (
    <dialog
      ref={ref}
      aria-label="Ficha do diário"
      className={'book ' + name}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="paper">
        <Btn look="close" aria-label="Fechar" onClick={close}>
          ×
        </Btn>
        {body}
      </div>
    </dialog>
  )
}

function Details({ name, data, f, record, open, close, update, setBid, go, toggle }) {
  const vault = data.id === 'vault'
  const payment = vault && nextPayment(f)
  const slot = slots[data.id],
    bundle = slot && bundles[slot.bundle],
    custom = data.id.startsWith('u')
  const isPayment = bundle?.room === 5
  const count = slot?.count || data.target
  const value = quantity(f, data.id),
    done = value === count
  const [q, setQ] = useState(value)
  const delivered = f.delivered[data.id]
  const place = slot
    ? rooms[bundle.room] + '  /  ' + bundle.name
    : data.sub || categories[data.category]
  const season = seasons[dateInfo(f.date).season]
  const editQty = count > 1 && !vault && !delivered
  const toBundle = () => {
    setBid(slot ? bundle.index : vaultPayments[0].bundle)
    go(2)
  }
  const save = () => {
    if (slot) record(data.id, +q)
    else {
      update((s) => {
        s.qty[data.id] = +q
      })
      close()
    }
  }
  return (
    <section className="details">
      <header>
        {<Icon i={data.icon ?? itemIcon(slot)} size={94} />}
        <div>
          <h2>{data.title || data.label}</h2>
          <small>{place}</small>
        </div>
      </header>
      <div className="tags">
        <span className="tag sage">
          {name === 'item' ? rooms[bundle.room] : ['Hoje', season, 'Ano 1'][data.scope]}
        </span>
        <span className="tag gold">
          {bundle && bundle.need < bundle.items.length
            ? 'Uma das opções' : ['Essencial', 'Recomendada', 'Opcional'][data.priority || 0]}
        </span>
      </div>
      {slot && !isPayment ? (
        <ItemNotes slot={slot} f={f} />
      ) : (
        <p>{isPayment ? 'Recompensa do conjunto · ' + bundle.reward : data.more || place}</p>
      )}
      <div className="reserve">
        <div>
          <b>
            {isPayment
              ? delivered ? 'Pago' : 'Reserva'
              : slot ? (delivered ? 'Entregue' : 'Reservada para o conjunto') : 'Progresso'}
          </b>
          <small>
            {isPayment ? slot.label : slot ? (slot.bundle === 9 ? 'Ouro ou superior' : 'Qualquer qualidade') : data.title}
          </small>
        </div>
        {editQty ? (
          <input
            aria-label="Quantidade atual"
            type="number"
            min="0"
            max={count}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        ) : null}
        <h2>
          {editQty ? '' : value} / {count}
        </h2>
      </div>
      {slot && name === 'task' && (
        <button className="link" onClick={toBundle}>
          Ver conjunto · {rooms[bundle.room]}  ›
        </button>
      )}
      {vault && (
        <button className="link" onClick={toBundle}>
          Ver pagamentos no Cofre  ›
        </button>
      )}
      {custom && (
        <div className="actions">
          <Btn onClick={() => open('edit', data)}>Editar</Btn>
          <Btn
            onClick={() => {
              if (confirm('Excluir esta tarefa?')) {
                update((s) => {
                  s.custom = s.custom.filter((t) => t.id !== data.id)
                  delete s.qty[data.id]
                })
                close()
              }
            }}
          >
            Excluir
          </Btn>
        </div>
      )}
      <div className="end">
        <Btn look="plain" onClick={close}>
          Voltar
        </Btn>
        {vault ? (
          <Btn
            look={payment ? 'green' : ''}
            onClick={() => {
              toggle(data)
              close()
            }}
          >
            {payment ? 'Registrar ' + payment.label : 'Desfazer último pagamento'}
          </Btn>
        ) : delivered ? (
          <Btn onClick={() => record(data.id, 'undo')}>
            {isPayment ? 'Desfazer pagamento' : 'Desfazer entrega'}
          </Btn>
        ) : editQty ? (
          <Btn
            look="green"
            disabled={q === '' || !Number.isInteger(+q) || q < 0 || q > count}
            onClick={save}
          >
            Salvar quantidade
          </Btn>
        ) : (
          <Btn
            look="green"
            onClick={() => {
              if (slot) record(slot.id, done ? 0 : 1)
              else toggle(data)
              close()
            }}
          >
            {slot
              ? done
                ? 'Retirar reserva'
                : isPayment ? 'Reservar ouro' : 'Marcar como guardada'
              : done
                ? 'Reabrir tarefa'
                : 'Concluir tarefa'}
          </Btn>
        )}
        {slot && !delivered && !complete(f, bundle) && name === 'item' && (
          <Btn onClick={() => record(slot.id, 'deliver')}>{isPayment ? 'Já paguei' : 'Já entreguei'}</Btn>
        )}
      </div>
    </section>
  )
}
function Editor({ data, name, f, update, close, setTab, setFilters }) {
  const edit = name === 'edit'
  const [scope, choose] = useState(edit ? data.scope : data),
    [date, pick] = useState(edit ? data.date : f.date)
  const { season, day } = dateInfo(date)
  function save(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const title = form.get('title').trim()
    if (!title) return
    const category = +form.get('category')
    const t = {
      title,
      scope,
      date,
      category,
      id: edit
        ? data.id
        : 'u' +
          Array.from(crypto.getRandomValues(new Uint32Array(4)), (x) => x.toString(16)).join('-'),
      priority: +form.get('priority'),
      target: +form.get('target'),
      icon: icons[category],
    }
    update((s) => {
      if (edit) {
        s.custom = s.custom.map((i) => (i.id === data.id ? t : i))
        s.qty[t.id] = Math.min(s.qty[t.id] || 0, t.target)
      } else s.custom.push(t)
      if (t.priority === 2) s.tips = true
    })
    setTab(scope)
    setFilters(emptyFilters)
    close()
  }
  return (
    <form className="editor" onSubmit={save}>
      <h2>{edit ? 'Editar tarefa' : 'Nova tarefa'}</h2>
      <label>
        O que você quer fazer?
        <input
          name="title"
          required
          pattern=".*\S.*"
          maxLength="80"
          defaultValue={data.title}
          placeholder="Juntar madeira para o celeiro"
        />
      </label>
      <div>
        <b>Quando?</b>
        <div className="scope">
          {['Dia específico', ...types.slice(1)].map((v, i) => (
            <Btn key={i} look={scope === i ? 'green' : ''} onClick={() => choose(i)}>
              {v}
            </Btn>
          ))}
        </div>
        {scope === 2 ? (
          <p>Você pode marcar a tarefa em qualquer dia do Ano 1.</p>
        ) : (
          <div className="fields">
            <select
              aria-label="Estação"
              value={season}
              onChange={(e) => pick(+e.target.value * 28 + day)}
            >
              {seasons.map((s, i) => (
                <option key={s} value={i}>
                  {s}
                </option>
              ))}
            </select>
            {scope === 0 && (
              <select
                aria-label="Dia"
                value={day}
                onChange={(e) => pick(season * 28 + Number(e.target.value))}
              >
                {Array.from({ length: 28 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    Dia {i + 1}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>
      <div className="fields">
        <label>
          Categoria
          <select name="category" defaultValue={data.category ?? 3}>
            {categories.map((s, i) => (
              <option value={i} key={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label>
          Quantidade
          <input
            type="number"
            name="target"
            min="1"
            max="99999"
            required
            defaultValue={data.target || 1}
          />
        </label>
      </div>
      <label>
        Prioridade
        <select name="priority" defaultValue={data.priority ?? 1}>
          {['Essencial', 'Recomendada', 'Opcional'].map((s, i) => (
            <option value={i} key={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <div className="end">
        <Btn look="plain" onClick={close}>
          Cancelar
        </Btn>
        <button className="btn green">{edit ? 'Salvar' : 'Criar tarefa'}</button>
      </div>
    </form>
  )
}
createRoot(document.getElementById('root')).render(<App />)
