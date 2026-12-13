import React, { useEffect, useState } from 'react'
import { connectButtons, playPop } from './sound'
import './effects.css'

function preference(key) {
  const storageKey = 'dailyvalley.effects.' + key
  try {
    return localStorage.getItem(storageKey) !== 'off'
  } catch {
    return true
  }
}

export function useEffects() {
  const [effects, set] = useState(() => ({
    sound: preference('sound'),
    scenery: preference('scenery'),
  }))

  useEffect(() => {
    if (effects.sound) return connectButtons()
  }, [effects.sound])

  function toggleEffect(key, enabled) {
    set((previous) => ({ ...previous, [key]: enabled }))
    if (key === 'sound' && enabled) playPop()
    try {
      localStorage.setItem('dailyvalley.effects.' + key, enabled ? 'on' : 'off')
    } catch {
      // Keep the preference in memory when storage is unavailable.
    }
  }
  return { effects, toggleEffect }
}

export function EffectSwitches({ effects, toggleEffect }) {
  return (
    <>
      {[
        ['sound', 'Som dos botões', 'Tocar um som curto ao pressionar ou marcar.'],
        ['scenery', 'Animações da paisagem', 'Mostrar pétalas, pássaros e fumaça na chaminé.'],
      ].map(([key, title, description]) => (
        <label className="switch" key={key}>
          <span>
            <b>{title}</b>
            <small className="desktop">{description}</small>
          </span>
          <input
            type="checkbox"
            role="switch"
            aria-label={title}
            data-sound-toggle={key === 'sound' ? '' : undefined}
            checked={effects[key]}
            onChange={(event) => toggleEffect(key, event.target.checked)}
          />
        </label>
      ))}
    </>
  )
}

// Staggered negative delays keep the scene in motion between page changes.
const petals = [
  [7, 10, -5], [15, 13, -10], [20, 9, -1], [28, 16, -8],
  [64, 13, -4], [77, 11, -7], [85, 15, -2], [94, 12, -10],
]

export function Landscape({ enabled }) {
  return (
    <div className="landscape" aria-hidden="true">
      {enabled && (
        <div className="breeze">
          {petals.map(([x, speed, delay]) => (
            <i key={x} className="petal"
              style={{ left: x + '%', animationDuration: speed + 's', animationDelay: delay + 's' }}
            />
          ))}
          <div className="swallows"><i /><i /></div>
          <div className="chimney"><i /><i /><i /></div>
        </div>
      )}
    </div>
  )
}
