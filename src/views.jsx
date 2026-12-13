import React, { useState } from 'react'
import { EffectSwitches } from './Effects'
import { Tools, TaskGroups } from './Handbook'
import { benefits, unlock } from './guide'
import { scheduled } from './plan'
import {
  bundles,
  rooms,
  roomIcons,
  festivals,
  seasons,
  dateInfo,
  weekdays,
  cart,
  itemIcon,
  categories,
} from './catalog'
import {
  tasks,
  progress,
  ready,
  deadlines,
  vaultPayments,
  nextPayment,
  total,
  quantity,
  complete,
  given,
  climates,
  deadline,
  reminder,
  validated,
} from './model'

export function Icon({ i, size = 42 }) {
  return (
    <span
      aria-hidden="true"
      className="sprite"
      style={{
        width: size,
        height: size,
        backgroundPosition: ((i % 4) * 100) / 3 + '% ' + (Math.floor(i / 4) * 100) / 3 + '%',
      }}
    />
  )
}
export function Btn({ look = '', children, ...props }) {
  return (
    <button type="button" className={'btn ' + look} {...props}>
      {children}
    </button>
  )
}
export function Arrows({ value, min = 1, max = 112, change, unit = 'dia' }) {
  return (
    <div className="arrows">
      <Btn
        aria-label={unit + ' anterior'}
        disabled={value <= min}
        onClick={() => change(value - 1)}
      >
        ‹
      </Btn>
      <Btn aria-label={'Próximo ' + unit} disabled={value >= max} onClick={() => change(value + 1)}>
        ›
      </Btn>
    </div>
  )
}
function Heading({ icon, title, sub, children }) {
  return (
    <header className="heading">
      <Icon i={icon} size={60} />
      <div>
        <h1>{title}</h1>
        <div className="subtitle">{sub}</div>
      </div>
      {children}
    </header>
  )
}

export function Diary({ f, tab, setTab, go, open, changeDate, filters, toggle }) {
  const { day, week, season } = dateInfo(f.date)
  const all = tasks(f)
  const names = ['Hoje', seasons[season], 'Ano 1']
  const rain = ['Chuva', 'Tempestade'].includes(f.climate[f.date])
  const controls = (
    <>
      <Btn onClick={() => open('filters')}>
        Filtros {filters.category !== -1 || filters.only ? '•' : <i className="down" />}
      </Btn>
      <Btn look="green" onClick={() => open('new', tab)}>
        +  Nova tarefa
      </Btn>
    </>
  )
  return (
    <>
      <Heading
        title={day + ' de ' + seasons[season].toLowerCase()}
        icon={rain ? 15 : 2}
        sub={
          <button aria-label="Alterar clima" onClick={() => open('weather')}>
            {week} <span className="desktop">  ·   Ano 1</span>   ·   {f.climate[f.date] || 'Clima'}
          </button>
        }
      >
        <Arrows value={f.date} change={changeDate} />
        <div className="actions desktop">{controls}</div>
      </Heading>
      <Tools f={f} open={open} />
      <div className="scope mobile">
        {names.map((n, i) => (
          <Btn
            key={n}
            look={tab === i ? 'green' : ''}
            aria-pressed={tab === i}
            onClick={() => setTab(i)}
          >
            {n}
          </Btn>
        ))}
      </div>
      <div className="columns">
        {names.map((name, k) => {
          const list = all.filter((t) => t.scope === k && (f.tips || t.priority !== 2))
          const { done, count } = progress(f, list)
          const shown = list
            .filter(
              (t) =>
                (!f.hide || (!t.done && !t.spare)) &&
                (!filters.only || t.priority === 0) &&
                (filters.category === -1 || t.category === filters.category),
            )
            .sort(
              (a, b) =>
                Number(a.done) - Number(b.done) ||
                (rain ? Number(b.weather === 'chuva') - Number(a.weather === 'chuva') : 0),
            )
          return (
            <section
              key={k}
              className={'group group' + k + (tab === k ? ' selected' : '')}
              aria-label={name}
            >
              <div className="taskCard">
                <div className="groupTitle desktop">
                  <div>
                    <Icon i={[0, 3, 11][k]} />
                    <h2>{name}</h2>
                    <strong>
                      {done} / {count}
                    </strong>
                  </div>
                  <div className="segments">
                    {Array.from({ length: count }, (_, i) => (
                      <i key={i} className={i < done ? 'filled' : ''} />
                    ))}
                  </div>
                </div>
                <div className="rows" key={f.date} tabIndex={0} aria-label={'Tarefas de ' + name}>
                  <TaskGroups f={f} list={shown} expanded={filters.category !== -1}
                    render={(t) => (
                    <div className={'task ' + (t.done ? 'done' : '')} key={t.id}>
                      <input
                        type="checkbox"
                        checked={t.done}
                        aria-label={t.title}
                        aria-describedby={t.id === 'vault' ? 'vault-progress' : undefined}
                        onChange={() => toggle(t)}
                      />
                      <button className="taskOpen" onClick={() => open('task', t)}>
                        <Icon i={t.icon} />
                        <span className="copy">
                          <b className={t.title.length > 26 ? 'long' : ''}>{t.title}</b>
                          <small
                            id={t.id === 'vault' ? 'vault-progress' : undefined}
                            aria-live={t.id === 'vault' ? 'polite' : undefined}
                            className={!t.done && t.due >= day && t.due - day <= 3 ? 'warn' : ''}
                          >
                            {t.spare ? 'Opção extra · Cota atingida' : t.sub ||
                              categories[t.category] +
                                (t.target > 1 ? ' · ' + t.qty + ' de ' + t.target : '')}
                          </small>
                        </span>
                        <span className="arrow">›</span>
                      </button>
                    </div>
                  )} />
                  {!shown.length && (
                    <div className="empty">
                      {count === done ? 'Tudo em dia!' : 'Nenhuma tarefa nesse filtro.'}
                      <button onClick={() => open('filters')}>Ver filtros</button>
                    </div>
                  )}
                  {shown.length < 5 && (
                    <button className="add desktop" onClick={() => open('new', k)}>
                      +  Adicionar para {['hoje', 'a estação', 'o ano'][k]}
                    </button>
                  )}
                  {shown.length < 5 && (
                    <button
                      className="context mobile"
                      onClick={() => (k === 0 ? go(1) : open('filters'))}
                    >
                      <Icon i={k === 0 ? (festivals[f.date]?.[3] ?? 13) : k === 1 ? 3 : 11} />
                      <span>
                        <b>
                          {k === 0
                            ? festivals[f.date]?.[0] || 'Calendário'
                            : k === 1
                              ? 'Meta da estação'
                              : 'Meta anual'}
                        </b>
                        <small>
                          {k === 0
                            ? festivals[f.date]
                              ? 'Hoje, das ' + festivals[f.date][2]
                              : 'Consultar datas'
                            : k === 1
                              ? 'Até o dia 28 de ' + name.toLowerCase()
                              : 'Até o dia 28 do inverno'}
                        </small>
                      </span>
                    </button>
                  )}
                </div>
              </div>
              <div className="mobile groupFoot">
                <button onClick={() => open('filters')} aria-label="Filtros e progresso">
                  {done} de {count} concluídas
                  <meter min={0} max={count || 1} value={done} />
                </button>
                <Btn look="green" onClick={() => open('new', k)}>
                  +  Nova tarefa
                </Btn>
              </div>
            </section>
          )
        })}
      </div>
      <div className="reminder desktop">
        {f.alerts && (
          <>
            <Icon i={3} size={34} />
            <span>{reminder(f)}</span>
          </>
        )}
        <button onClick={() => go(1)}>Ver calendário  ›</button>
      </div>
    </>
  )
}

export function Calendar({ f, changeDate }) {
  const [peek, setPeek] = useState(f.date)
  const { season, day, week } = dateInfo(peek)
  const ev = festivals[peek]
  const upcoming = deadlines(f, peek)
  const agenda = scheduled(peek)
  const weather = f.climate[peek]
  const next = tasks({ ...f, date: peek }).filter((t) => t.scope === 0 && t.id.startsWith('u'))
  const detail =
    ev ||
    (cart(peek)
      ? [
          'Carrinho de Viagem',
          'Floresta Cinzaseiva',
          '6h às 20h',
          11,
          'Confira os produtos da mercadora ao sul da fazenda. Procure sementes de repolho roxo.',
        ]
      : [
          'Diário da fazenda',
          seasons[season],
          weather || 'Ano 1',
          13,
          'Confira as tarefas deste dia ou avance nos objetivos da estação.',
        ])
  return (
    <>
      <Heading icon={3} title={seasons[season]} sub="Ano 1   ·   28 dias">
        <div className="actions desktop">
          {seasons.map((s, i) => (
            <Btn key={s} look={i === season ? 'green' : ''} onClick={() => setPeek(i * 28 + day)}>
              {s}
            </Btn>
          ))}
        </div>
        <Arrows
          value={season}
          unit="período"
          min={0}
          max={3}
          change={(v) => setPeek(v * 28 + day)}
        />
      </Heading>
      <div className="split calendar">
        <div className="month panel">
          {weekdays.map((w) => (
            <b key={w}>
              {w.slice(0, 1)}
              <span className="desktop">{w.slice(1, 3)}</span>
            </b>
          ))}
          {Array.from({ length: 28 }, (_, j) => {
            const d = season * 28 + j + 1,
              event = festivals[d],
              due = deadline(f, d)?.left === 0,
              note = scheduled(d).length > 0
            const icon =
              event?.[3] ??
              (due
                ? itemIcon(deadline(f, d))
                : cart(d)
                  ? 11
                  : note || f.custom.some((t) => t.scope === 0 && t.date === d)
                    ? 13
                    : null)
            const caption =
              event?.[0] ||
              (due ? 'Último plantio' : cart(d) ? 'Carrinho' : note ? 'Guia' : icon === 13 ? 'Tarefa' : '')
            const daily = tasks({ ...f, date: d }).filter(
              (t) => t.scope === 0 && (f.tips || t.priority !== 2),
            )
            return (
              <button
                key={d}
                className={(d < f.date ? 'past ' : '') + (d === peek ? 'picked' : '')}
                onClick={() => setPeek(d)}
                aria-label={'Dia ' + (j + 1) + ' ' + caption}
              >
                <strong>{j + 1}</strong>
                {d === f.date && <span className="today desktop">Hoje</span>}
                {icon !== null ? (
                  <>
                    <Icon i={icon} size={46} />
                    <small className={'desktop ' + (due ? 'warn' : '')}>{caption}</small>
                  </>
                ) : (
                  daily.length > 0 &&
                  daily.every((t) => t.done) && <span className="tick" aria-label="Concluído" />
                )}
              </button>
            )
          })}
        </div>
        <aside className="sand">
          <div className="desktop">
            <h2>
              {week}, {day}
            </h2>
            <small>{seasons[season]}  ·  Ano 1</small>
          </div>
          <div className="event">
            <Icon i={detail[3]} size={64} />
            <div>
              <b>{detail[0]}</b>
              <small>
                <span className="mobile">
                  {week}, {day} ·{' '}
                </span>
                {detail[2]}
              </small>
            </div>
          </div>
          <p>{detail[4]}</p>
          {next.map((t) => (
            <b key={t.id}>{t.title}</b>
          ))}
          {agenda.map(([id, title]) => (
            <small className="calendar-note-row" key={id}>{f.qty[id] ? '✓ ' : '• '}{title}</small>
          ))}
          {upcoming.length > 0 && (
            <div className="upcoming">
              <b>Último plantio ao ar livre</b>
              <div className="event">
                <Icon i={itemIcon(upcoming[0])} size={47} />
                <div>
                  <strong>
                    Dia {day + upcoming[0].left}  ·  {upcoming.filter((item) => item.left === upcoming[0].left).map((i) => i.label).join(', ')}
                  </strong>

                </div>
              </div>
            </div>
          )}
          <Btn look="green" onClick={() => changeDate(peek)}>
            {peek === f.date ? 'Ver tarefas de hoje' : 'Usar esta data'}
          </Btn>
        </aside>
      </div>
    </>
  )
}

export function Center({ f, bid, setBid, open, record }) {
  const b = bundles[bid],
    room = b.room
  const vault = room === 5
  const items = vault ? vaultPayments : b.items
  const next = vault && nextPayment(f)
  function switchRoom(i) {
    setBid(bundles.find((x) => x.room === i).index)
  }
  return (
    <>
      <Heading title="Centro Comunitário" icon={8} sub="Conjuntos padrão   ·   Ano 1">
        <div className="summary">
          <div>
            <span>Conjuntos entregues</span>
            <strong>{total(f)} / 30</strong>
          </div>
          <small className="mobile">{total(f)} de 30 conjuntos entregues</small>
          <meter value={total(f)} max="30" />
        </div>
      </Heading>
      <Tools f={f} open={open} />
      {total(f) === bundles.length && (
        <p className="restored" role="status">Centro restaurado! Durma e entre na vila em um dia de sol sem festival para assistir à reinauguração.</p>
      )}
      <div className="split center">
        <aside className="sand desktop">
          <h2>Salas</h2>
          {rooms.map((r, i) => (
            <button className={room === i ? 'active' : ''} key={r} onClick={() => switchRoom(i)}>
              <Icon i={roomIcons[i]} size={46} />
              {r}
              <small>
                {total(f, i)} / {bundles.filter((x) => x.room === i).length}
              </small>
            </button>
          ))}
        </aside>
        <section className="panel bundle">
          <div className="bundleTop">
            <Icon i={roomIcons[room]} size={60} />
            <div>
              <h2>{vault ? 'Pagamentos do Cofre' : b.name}</h2>
              {vault ? (
                <small aria-live="polite">{total(f, room)} de {items.length} pagamentos</small>
              ) : (
                <small>
                  <span className="desktop">{rooms[room]}   /   </span>
                  {given(f, b)} de {b.need} {b.need === 1 ? 'item entregue' : 'itens entregues'}
                </small>
              )}
            </div>
            <div className="actions">
              <Btn look="mobile" onClick={() => open('rooms')}>
                {rooms[room]}  <i className="down" />
              </Btn>
              {!vault && (
                <Btn onClick={() => open('bundles')}>
                  Trocar conjunto  <i className="down" />
                </Btn>
              )}
            </div>
          </div>
          <div className="room-guide">
            <span>{unlock[room]} · {benefits[room]}</span>
            {b.need < b.items.length && <strong>Escolha {b.need} de {b.items.length} tipos</strong>}
            {!vault && ready(f, b) > given(f, b) && (
              <span>{ready(f, b) - given(f, b)} por entregar</span>
            )}
          </div>
          {items.map((i) => {
            const delivered = f.delivered[i.id],
              qty = quantity(f, i.id),
              reserved = qty >= i.count
            const optional = complete(f, bundles[i.bundle]) && !delivered
            const status = delivered
              ? vault ? 'Pago' : 'Entregue'
              : optional
                ? 'Opcional'
                : reserved
                  ? vault ? 'Reservado' : 'Guardad' + (/a$/.test(i.label) ? 'a' : 'o')
                  : qty
                    ? qty + ' de ' + i.count
                    : 'Pendente'
            const action = vault ? 'Pagar' : reserved ? 'Entregar' : 'Guardar'
            return (
              <div className="slot" key={i.id}>
                <button onClick={() => open('item', i)}>
                  <Icon i={itemIcon(i)} size={60} />
                  <span>
                    <b>{i.label}</b>
                    <small className="desktop">
                      {vault
                        ? bundles[i.bundle].reward
                        : i.count + (i.count === 1 ? ' unidade' : ' unidades')}
                    </small>
                    <small className="mobile">{status}</small>
                  </span>
                </button>
                <span className={'tag desktop ' + (delivered ? 'sage' : reserved ? 'sky' : '')}>
                  {status}
                </span>
                <Btn
                  look={(vault ? next === i : !delivered && reserved) ? 'green' : ''}
                  aria-label={vault ? (delivered ? 'Desfazer ' : 'Pagar ') + i.label : undefined}
                  disabled={optional}
                  onClick={() => record(i.id, delivered ? 'undo' : vault || reserved ? 'deliver' : i.count)}
                >
                  {delivered ? (
                    <>
                      <span>Desfazer</span>
                      {!vault && <span className="desktop"> entrega</span>}
                    </>
                  ) : (
                    action
                  )}
                </Btn>
              </div>
            )
          })}
          {!vault && (
            <div className="reward desktop">
              <Icon i={11} size={45} />
              Recompensa do conjunto <b>{b.reward}</b>
            </div>
          )}
        </section>
      </div>
    </>
  )
}

export function Settings({ f, update, open, go, effects, toggleEffect }) {
  const [form, set] = useState({ ...f })
  function save(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    update((x) => Object.assign(x, { ...form, name: form.name.trim() }))
    go(0)
  }
  function backup() {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(f, null, 2)], { type: 'application/json' }),
    )
    link.download = 'diario-do-vale.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  async function restore(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      if (file.size > 2000000) throw Error()
      open('import', validated(JSON.parse(await file.text())))
    } catch {
      open('error')
    }
  }
  return (
    <>
      <Heading title="Ajustes" sub={f.name + '   ·   Ano 1'} icon={15} />
      <form className="split settings" onSubmit={save}>
        <section className="panel">
          <h2 className="desktop">Minha fazenda</h2>
          <div className="fields">
            <label>
              Nome da fazenda
              <input
                maxLength="28"
                value={form.name}
                required
                pattern=".*\S.*"
                onChange={(e) => set({ ...form, name: e.target.value })}
              />
            </label>
            <label>
              Clima de hoje
              <select
                value={form.climate[f.date] || climates[0]}
                onChange={(e) =>
                  set({ ...form, climate: { ...form.climate, [f.date]: e.target.value } })
                }
              >
                {climates.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          {[
            ['hide', 'Ocultar concluídas', 'Exibir apenas o que ainda falta fazer.'],
            ['alerts', 'Avisar sobre prazos', 'Lembrar dos últimos três dias para cada tarefa.'],
            ['tips', 'Mostrar sugestões', 'Incluir tarefas opcionais no diário.'],
          ].map(([k, t, info]) => (
            <label className="switch" key={k}>
              <span>
                <b>{t}</b>
                <small className="desktop">{info}</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={form[k]}
                onChange={(e) => set({ ...form, [k]: e.target.checked })}
              />
            </label>
          ))}
          <EffectSwitches effects={effects} toggleEffect={toggleEffect} />
          <button className="btn green desktop">Salvar alterações</button>
        </section>
        <section className="sand">
          <h2>Dados da partida</h2>
          <Icon i={11} size={62} />
          <p className="desktop">
            Seu progresso fica neste navegador. Para jogar em outro aparelho, exporte uma cópia e
            depois importe o arquivo no novo dispositivo.
          </p>
          <small className="mobile">Progresso salvo neste navegador.</small>
          <div className="fields">
            <Btn onClick={backup}>
              Exportar<span className="desktop"> cópia</span>
            </Btn>
            <Btn onClick={() => document.getElementById('restore').click()}>
              Importar<span className="desktop"> arquivo</span>
            </Btn>
            <input id="restore" type="file" accept=".json" hidden onChange={restore} />
          </div>
          <div className="reset">
            <b className="desktop">{f.demo ? 'Fazenda de exemplo' : 'Reiniciar diário'}</b>
            <p className="desktop">
              {f.demo
                ? 'Comece no dia 1 com o diário em branco.'
                : 'Apaga as tarefas e entregas de ' +
                  f.name +
                  '. Você poderá confirmar antes de apagar.'}
            </p>
            <button className="btn green mobile">Salvar alterações</button>
            <Btn look="red" onClick={() => open('reset')}>
              {f.demo ? 'Começar do zero' : 'Reiniciar progresso'}
            </Btn>
          </div>
        </section>
      </form>
    </>
  )
}
