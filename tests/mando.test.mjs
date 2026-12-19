import test from 'node:test'
import assert from 'node:assert/strict'
import { padActions, firstPad } from '../src/input.js'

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
