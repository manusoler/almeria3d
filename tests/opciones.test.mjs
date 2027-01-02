import test from 'node:test'
import assert from 'node:assert/strict'
import { stopChoices, choiceTitle, touchNotice, padNotice } from '../src/choices.js'

const walker=boarding=>({car:{},boarding})

test('Junto a una puerta o al coche se puede recuperar la bicicleta aparcada',()=>{
  const bike={},s={...walker(),parkedBike:bike,bikePickup:bike,doorway:{label:'Carrefour'}}
  assert.deepEqual(stopChoices(s),[
    {id:'board',key:'F',label:'Entrar · Carrefour'},
    {id:'bike',key:'B',label:'Volver a la bici'}
  ])
  delete s.doorway
  assert.deepEqual(stopChoices(s),[])
  s.nearCar=true
  assert.deepEqual(stopChoices(s).map(o=>o.label),['Subir al vehículo','Volver a la bici'])
  s.bikeTarget=0
  assert.deepEqual(stopChoices(s),[])
})

test('una parada con varias opciones las ofrece en una lista', () => {
  const stop={name:'Carrefour'},departure={line:3}
  const list=stopChoices(walker({stop,departure,label:'Subir · L3',index:0,count:2}))
  assert.deepEqual(list.map(o=>o.id),['board','drive','line'])
  assert.deepEqual(list.map(o=>o.key),['F','Y','B'])
  assert.equal(list[0].label,'Subir · L3')
  assert.equal(list[2].label,'Otra línea · 1 de 2')
  assert.equal(choiceTitle(walker({stop,departure})),'Parada · Carrefour')
})

test('la fila de taxis ofrece viajar o conducir', () => {
  const sim=walker({taxi:{},label:'Taxi · Elegir destino'})
  assert.deepEqual(stopChoices(sim).map(o=>o.id),['board','drive'])
  assert.equal(choiceTitle(sim),'Parada de taxis')
})

test('a pie y lejos de todo ofrece coche, patinete y mapa', () => {
  const sim={...walker(null),toCar:1240,walker:{}}
  assert.deepEqual(stopChoices(sim).map(o=>o.key),['R','G','M'])
  assert.equal(stopChoices(sim)[0].label,'Traer el coche · Está a 1,2 km')
  assert.equal(choiceTitle(sim),'A pie')
  for(const near of ['nearCar','canBoard','canLeaveDeck','nearbyRide'])assert.deepEqual(stopChoices({...sim,[near]:true}),[])
  assert.deepEqual(stopChoices({...sim,walker:{onDeck:true}}),[])
})

test('sin alternativas la tecla actúa directamente', () => {
  assert.deepEqual(stopChoices(walker({stop:{},label:'Subir · L3',index:0,count:1})),[])
  const offer={stop:{},departure:{line:3},label:'Subir · L3',index:0,count:2}
  assert.deepEqual(stopChoices({...walker(offer),drive:true}),[])
  assert.deepEqual(stopChoices({drive:true,car:{bus:true,line:3,speed:6,work:{path:{}}}}),[])
  assert.deepEqual(stopChoices({...walker(offer),doorway:{label:'Tienda'}}),[])
  assert.deepEqual(stopChoices({...walker(offer),car:{bus:true},nearCar:true}),[])
})

test('los avisos en táctil omiten las teclas', () => {
  assert.equal(touchNotice('Patinete eléctrico · B timbre · F bajar'),'Patinete eléctrico')
  assert.equal(touchNotice('Coche a 13 m · R para recuperarlo'),'Coche a 13 m')
  assert.equal(touchNotice('Fin del carril bici · Gira o pulsa U para continuar'),'Fin del carril bici')
  assert.equal(touchNotice('Maniobra con A y D · R para volver a la parada'),'Maniobra con la palanca')
  assert.equal(touchNotice('F para subir · L3 a Torrecárdenas'),'Toca el botón para subir · L3 a Torrecárdenas')
  assert.equal(touchNotice('Pulsa F para elegir destino en taxi'),'Toca el botón para elegir destino en taxi')
  assert.equal(touchNotice('Noria · V para cambiar de vista · F para bajar'),'Noria')
  // Sin teclas no cambia nada, tampoco con líneas, números o siglas.
  for(const text of ['Carrefour Almería · 1 de 79','Siguiente parada · Parque del Generalife','L3 · Torrecárdenas','Coche aparcado a 13 m','Garajes D y E · Calle Manuel Azaña'])
    assert.equal(touchNotice(text),text)
})

test('al volante de un Surbus o un taxi parado reúne las teclas de servicio', () => {
  const bus={drive:true,serviceHint:'Abrir puertas',car:{bus:true,line:3,speed:0,work:{path:{},assist:true}}}
  assert.deepEqual(stopChoices(bus).map(o=>o.key),['F','Y','U','R'])
  assert.equal(stopChoices(bus)[2].label,'Pasar a dirección manual')
  assert.equal(choiceTitle(bus),'Surbus · L3')
  const taxi={drive:true,serviceHint:null,car:{speed:0,work:{kind:'taxi'}}}
  assert.deepEqual(stopChoices(taxi).map(o=>o.id),['board','recover'])
  assert.equal(choiceTitle(taxi),'Taxi')
  assert.deepEqual(stopChoices({...taxi,car:{speed:0,work:{kind:'taxi',exchange:true}}}),[])
})

test('con mando los avisos nombran sus botones', () => {
  assert.equal(padNotice('Noria · V para cambiar de vista · F para bajar'),'Noria · Y para cambiar de vista · A para bajar')
  assert.equal(padNotice('Dirección manual · U para volver a la línea'),'Dirección manual · ✚→ para volver a la línea')
  assert.equal(padNotice('Pulsa F para elegir destino en taxi'),'Pulsa A para elegir destino en taxi')
  assert.equal(padNotice('F junto a la puerta para volver al volante'),'A junto a la puerta para volver al volante')
  assert.equal(padNotice('Detén el taxi · Y para dejar al pasajero'),'Detén el taxi · ✚← para dejar al pasajero')
  assert.equal(padNotice('Patinete eléctrico · B timbre · F bajar'),'Patinete eléctrico · ✚↓ timbre · A bajar')
  assert.equal(padNotice('Fin del recorrido · R vuelve al inicio'),'Fin del recorrido · X vuelve al inicio')
  assert.equal(padNotice('Carrefour Almería · 1 de 79'),'Carrefour Almería · 1 de 79')
  assert.equal(padNotice('Sigues donde lo dejaste · Avenida del Mediterráneo'),'Sigues donde lo dejaste · Avenida del Mediterráneo')
})

test('la lista táctil se cierra con una fila que no cuenta como opción', async () => {
  const {readFile}=await import('node:fs/promises')
  const page=await readFile(new URL('../index.html',import.meta.url),'utf8')
  const css=await readFile(new URL('../src/style.css',import.meta.url),'utf8')
  const panel=page.slice(page.indexOf('<section id="choices"'),page.indexOf('<section id="garage"'))
  // Fuera de #choiceList: las teclas W, S y F recorren solo las opciones.
  assert.match(panel,/<div id="choiceList"[^>]*><\/div>\s*<p>.*<\/p>\s*<button id="choiceCancel" data-action="resume">Cancelar<\/button>/)
  // Oculta salvo en táctil sin mando, donde ocupa al menos 44 px.
  assert.match(css,/\n#choiceCancel \{display:none\}/)
  const touch=css.match(/body:not\(\.padInput\) #choiceCancel \{([^}]*)\}/)
  assert.ok(touch && /display:flex/.test(touch[1]) && /min-height:44px/.test(touch[1]))
  const before=css.lastIndexOf('@media',touch.index)
  assert.match(css.slice(before,touch.index),/^@media \(hover:none\) and \(pointer:coarse\) \{/)
})
