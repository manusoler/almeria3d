import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('En las listas del mapa solo la pestaña abierta va en dorado',async()=>{
  const css=await readFile(new URL('../src/style.css',import.meta.url),'utf8')
  const rules=[...css.matchAll(/(#mapTabs button[^{,]*)\{([^}]*)\}/g)].map(m=>[m[1].trim(),m[2]])
  const gold=/(?:^|;)color:#ff[c-e][0-9a-f]{3}\b/
  const golden=rules.filter(([,body])=>gold.test(body)).map(([selector])=>selector)
  assert.deepEqual(golden,['#mapTabs button[aria-pressed=true]'])
  // La abierta lleva además un fondo propio y un borde, no solo otro color de letra.
  const open=rules.find(([selector])=>selector===golden[0])[1]
  assert.match(open,/background:#ffcb55[0-9a-f]{2}/)
  assert.match(open,/box-shadow:inset/)
  // «Qué hacer» conserva un color distinto mientras no está abierta.
  const plans=rules.find(([selector])=>selector.includes('[data-tab="activities"]'))
  assert.match(plans[0],/\[aria-pressed=false\]/)
  assert.match(plans[1],/color:#a1e9d5/)
})
