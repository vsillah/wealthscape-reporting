import React from 'react'
import { GROUPS } from './data.js'
import { Info } from './ui.jsx'

export default function WorkPatternHelp() {
  return <Info label="Compare work patterns">
    <ul className="work-pattern-help-list">
      {GROUPS.map((item) => <li key={item.id}><b>{item.name}</b><span>{item.optionDescription}</span></li>)}
    </ul>
  </Info>
}
