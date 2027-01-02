import test from 'node:test'
import assert from 'node:assert/strict'
import { padByMode, padActions, firstPad } from '../src/input.js'
import { readFileSync } from 'node:fs'

test('los botones que se mantienen pulsados no cambian de modo', () => {
  const used=padActions.map(([button])=>button)
  // 4 corre, 5 mira atrás y 6 y 7 son los gatillos de freno y acelerador.
  for(const held of [4,5,6,7])assert.ok(!used.includes(held),'botón '+held)
  assert.equal(new Set(used).size,used.length)
  for(const name of ['enter','view','map','pause','service','assist','scooter','horn'])
    assert.ok(padActions.some(([,action])=>action===name),name)
})

test('se usa el primer mando conectado, con preferencia por el estándar', () => {
  const other={connected:true,mapping:''},standard={connected:true,mapping:'standard'}
  assert.equal(firstPad([null,standard]),standard)
  assert.equal(firstPad([other,standard]),standard)
  assert.equal(firstPad([{connected:false,mapping:'standard'},other]),other)
  assert.equal(firstPad([null,null]),undefined)
  assert.equal(firstPad(undefined),undefined)
})

test('en las actividades A hace la acción principal y B sale, y la página lo rotula igual', () => {
  for(const modo of ['rayuela','monopatin','cometa','agility','crossfit','escalada']){
    assert.equal(padByMode[modo].enter,'jump',modo)
    assert.equal(padByMode[modo].jump,'enter',modo)
  }
  assert.equal(padByMode.agility.scooter,'parkWalk')
  // La faluca frena con B, como al conducir: conserva A para volver a tierra.
  assert.equal(padByMode.faluca,undefined)
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  const boton=texto=>html.split('\n').find(l=>l.includes(texto))
  for(const salir of ['Salir de la rayuela','Salir y bajar del monopatín','Salir y recoger la cometa','Salir del circuito'])
    assert.match(boton(salir),/data-action="enter".*padCap">B</,salir)
  assert.match(boton('id="hopAction"'),/data-action="jump".*padCap">A</)
  assert.match(boton('>Saltar<'),/data-action="jump".*padCap">A</)
  assert.match(boton('Volver a tierra'),/padCap">A</)
})

test('la cámara aérea ofrece con el mando bajar a pie o en coche y lo explica', () => {
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  const ayuda=html.split('\n').find(l=>l.includes('id="airHelp"'))
  assert.match(ayuda,/class="pickHelp">WASD/)
  assert.match(ayuda,/class="padHelp">[^<]*← Ir a pie · → Ir en coche/)
  const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8')
  assert.match(main,/service:'Foot',assist:'Car'/)
  assert.match(html,/id="airFoot"/);assert.match(html,/id="airCar"/)
})

test('la salida de todas las actividades lleva la misma flecha y el mismo texto', () => {
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  const salidas=html.split('\n').filter(l=>/data-action="(enter|salir[A-Za-z]*)"/.test(l) && /(Salir|Volver)</.test(l))
  assert.ok(salidas.length>=14)
  for(const l of salidas)assert.match(l,/<span data-icon="back"><\/span>(<b>)?Salir</,l.trim().slice(0,90))
})
