import React, { useEffect, useRef, useState } from 'react'
import { Landscape, EffectSwitches } from './Effects'
import { Icon, Btn } from './views'
import { fresh } from './model'
import './welcome.css'

const headings = [
  'Boas-vindas ao Diário do Vale',
  'Cada tarefa tem seu tempo',
  'Do baú ao Centro Comunitário',
  'Configure sua fazenda',
]

function Introduction() {
  return (
    <div className="intro-copy">
      <p>
        Acompanhe os 30 conjuntos padrão do <strong>Centro Comunitário</strong>. Abra o Guia do Ano 1 para planejar cada estação.
      </p>
      <div className="calendar-note">
        <Icon i={2} size={56} />
        <div>
          <strong>Dia 1 da primavera · Ano 1</strong>
          <p>Use as setas do Diário para avançar junto com o jogo. Consulte o Calendário para ver o que vem depois.</p>
        </div>
      </div>
    </div>
  )
}

function Checklists() {
  return (
    <>
      <p>Abra os conjuntos para ver os itens. Toque no nome de uma tarefa para saber onde e quando encontrar o que falta.</p>
      <ul className="guide-scopes">
        {[
          [0, 'Hoje', 'Tem data certa, como o Festival do Ovo no dia 13.'],
          [3, 'Estação', 'Guarde a couve-flor em qualquer dia da primavera.'],
          [10, 'Ano 1', 'Junte madeira no seu ritmo. A contagem continua na próxima estação.'],
        ].map(([icon, label, description]) => (
          <li key={label}>
            <Icon i={icon} size={44} />
            <div><strong>{label}</strong><p>{description}</p></div>
          </li>
        ))}
      </ul>
    </>
  )
}

function DeliveryExample() {
  const [stage, setStage] = useState(0)
  return (
    <>
      <p>
        Marque um item no Diário para reservá-lo. Depois de entregar no jogo, registre a
        entrega no Centro para completar o conjunto.
      </p>
      <div className="practice">
        <Icon i={4} size={58} />
        <div>
          <strong>Couve-flor</strong>
          <small aria-live="polite">{['Pendente', 'Guardada', 'Entregue'][stage]}</small>
        </div>
        <Btn onClick={() => setStage((stage + 1) % 3)}>
          {['Guardar', 'Entregar', 'Repetir'][stage]}
        </Btn>
      </div>
      <small>Experimente à vontade. Este exemplo não altera sua fazenda.</small>
    </>
  )
}

function FarmSetup({ farm, setFarm, effects, toggleEffect }) {
  return (
    <>
      <div className="start-date">
        <Icon i={2} size={36} /> Dia 1 da primavera · Ano 1
      </div>
      <label className="farm-name">
        Nome da fazenda
        <input
          value={farm.name}
          maxLength={28}
          required
          pattern=".*\S.*"
          autoComplete="off"
          onFocus={(e) => e.target.select()}
          onChange={(e) => setFarm({ ...farm, name: e.target.value })}
        />
      </label>
      <div className="preferences">
        {[
          ['alerts', 'Avisar sobre prazos'],
          ['tips', 'Mostrar sugestões'],
          ['hide', 'Ocultar concluídas'],
        ].map(([key, label]) => (
          <label key={key} className="switch">
            {label}
            <input
              type="checkbox"
              role="switch"
              checked={farm[key]}
              onChange={(e) => setFarm({ ...farm, [key]: e.target.checked })}
            />
          </label>
        ))}
        <EffectSwitches effects={effects} toggleEffect={toggleEffect} />
      </div>
      <small>O progresso fica neste navegador. Em Ajustes, você pode mudar as preferências ou exportar uma cópia.</small>
    </>
  )
}

export function Welcome({ effects, toggleEffect, onStart }) {
  const [step, setStep] = useState(0)
  const [farm, setFarm] = useState(() => ({ ...fresh(), climate: { 1: 'Ensolarado' } }))
  const heading = useRef(null)
  const last = headings.length - 1
  const setup = step === last

  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current.focus({ preventScroll: true })
  }, [step])

  function submit(e) {
    e.preventDefault()
    if (setup && farm.name.trim()) onStart({ ...farm, name: farm.name.trim() })
  }

  return (
    <main className="welcome" aria-labelledby="welcome-heading">
      <Landscape enabled={effects.scenery} />
      <article className="book">
        <form className="paper" onSubmit={submit}>
          <div className="guide-progress">
            <span>Etapa {step + 1} de {headings.length}</span>
            <span className="guide-track" aria-hidden="true">
              {headings.map((title, i) => <i key={title} className={i <= step ? 'lit' : ''} />)}
            </span>
            {!setup && <button type="button" onClick={() => setStep(last)}>Pular guia</button>}
          </div>
          <div className="guide-sheet" key={step}>
            <div className="guide-emblem" aria-hidden="true">
              {step === 0 ? <img src="./broto.svg" alt="" /> : <Icon i={[0, 13, 11, 8][step]} size={60} />}
            </div>
            <h1 id="welcome-heading" ref={heading} tabIndex={-1}>{headings[step]}</h1>
            {step === 0 && <Introduction />}
            {step === 1 && <Checklists />}
            {step === 2 && <DeliveryExample />}
            {setup && <FarmSetup {...{ farm, setFarm, effects, toggleEffect }} />}
          </div>
          <div className="guide-actions">
            {step > 0 && <Btn look="plain" onClick={() => setStep(step - 1)}>Voltar</Btn>}
            {setup ? (
              <button key="start" className="btn green" disabled={!farm.name.trim()}>
                Abrir meu diário
              </button>
            ) : (
              <Btn look="green" onClick={() => setStep(step + 1)}>
                {step === last - 1 ? 'Configurar fazenda' : 'Continuar'}  ›
              </Btn>
            )}
          </div>
        </form>
      </article>
    </main>
  )
}
