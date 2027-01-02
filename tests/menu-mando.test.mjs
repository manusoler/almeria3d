import test from 'node:test'
import assert from 'node:assert/strict'
import { nearest, PadMenu, searchOnOpen } from '../src/pad-menu.js'

const box=(x,y,width=100,height=30)=>({x,y,width,height})

test('la cruceta salta al control más cercano en esa dirección', () => {
  // Dos columnas de tres botones y un cierre arriba a la derecha.
  const grid=[box(0,0),box(0,40),box(0,80),box(200,0),box(200,40),box(200,80),box(320,-40,30,30)]
  assert.equal(nearest(grid,grid[0],0,1),1)
  assert.equal(nearest(grid,grid[1],0,1),2)
  assert.equal(nearest(grid,grid[2],0,1),-1)
  assert.equal(nearest(grid,grid[1],0,-1),0)
  assert.equal(nearest(grid,grid[1],1,0),4)
  assert.equal(nearest(grid,grid[4],-1,0),1)
  assert.equal(nearest(grid,grid[3],0,-1),6)
  assert.equal(nearest(grid,grid[0],-1,0),-1)
})

test('una lista larga se recorre en orden aunque haya botones al lado', () => {
  const list=Array.from({length:8},(_,i)=>box(0,i*34,260,30))
  const side=[box(300,20,80,30),box(300,120,80,30)]
  const all=[...list,...side]
  let at=0
  for(let i=1;i<8;i++){at=nearest(all,all[at],0,1);assert.equal(at,i)}
  assert.equal(nearest(all,all[3],1,0),9)
  assert.equal(nearest(all,all[8],-1,0),0)
})

test('el filtro con cruceta salta las opciones ocultas o inactivas en ambos sentidos',()=>{
  const menu=new PadMenu(),changes=[]
  const filter={matches:s=>s==='select',selectedIndex:0,
    options:[{},{hidden:true},{disabled:true},{},{hidden:true}],
    dispatchEvent:e=>changes.push([e.type,e.bubbles,filter.selectedIndex])}
  for(const dx of [-1,1,1,-1,-1])assert.ok(menu.adjust(filter,dx))
  assert.deepEqual(changes,[['change',true,3],['change',true,0]])
})

test('A abre la lista, la cruceta cruza su borde y A confirma solo una acción visible',()=>{
  const menu=new PadMenu(),calls=[]
  const doc={body:{classList:{add(){}}}}
  const list={hasAttribute:key=>key==='data-pad-list'}
  const control=(name,dataset={},parentElement=null)=>({
    name,dataset,parentElement,ownerDocument:doc,tabIndex:0,
    getClientRects:()=>[box(0,0)],closest:()=>null,
    focus(){doc.activeElement=this},
    scrollIntoView(){calls.push('ver '+name)},
    click(){calls.push('pulsar '+name)}
  })
  const first=control('primero',{},list),last=control('último',{},list)
  first.nextElementSibling=last
  last.previousElementSibling=first
  const go=control('ir')
  const root={ownerDocument:doc,contains:()=>true,querySelector:s=>({'#lista button':first,'#ir':go})[s]}
  control('filtro',{padFocus:'#lista button'}).focus()
  menu.press(root)
  for(const y of [1,-1])menu.move({buttons:[],axes:[0,y]},root,0)
  assert.equal(doc.activeElement,first)
  control('vistas',{padConfirm:'#ir'}).focus()
  menu.press(root)
  go.getClientRects=()=>[]
  menu.press(root)
  assert.deepEqual(calls,['ver primero','ver último','ver primero','pulsar ir'])
})

test('La cruceta atraviesa el borde del álbum por la misma columna de postales',()=>{
  const menu=new PadMenu(),doc={body:{classList:{add(){}}}}
  const grid={hasAttribute:key=>key==='data-pad-list' || key==='data-pad-grid'}
  const fotos=Array.from({length:6},(_,i)=>({
    ownerDocument:doc,offsetLeft:i%3*200,parentElement:grid,tabIndex:0,
    getClientRects:()=>[box(0,0)],closest:()=>null,focus(){doc.activeElement=this}
  }))
  fotos.forEach((foto,i)=>{
    foto.previousElementSibling=fotos[i-1]
    foto.nextElementSibling=fotos[i+1]
  })
  const root={ownerDocument:doc,contains:()=>true}
  fotos[1].focus()
  menu.move({buttons:[],axes:[0,1]},root,0)
  assert.equal(doc.activeElement,fotos[4])
  menu.move({buttons:[],axes:[0,-1]},root,0)
  assert.equal(doc.activeElement,fotos[1])
})

test('A en la propuesta del tutorial entrega el foco a la ficha aunque la cruceta siga quieta',()=>{
  const classes=new Set()
  const doc={body:{classList:classes}}
  let pressed=false
  doc.activeElement={tabIndex:0,dataset:{},getClientRects:()=>[box(0,0)],closest:()=>null,
    click(){pressed=true;assert.ok(classes.has('padNav'))}}
  new PadMenu().press({ownerDocument:doc,contains:()=>true})
  assert.ok(pressed)
})

test('cada ayuda de teclado tiene su botón de mando', async () => {
  const { padGlyphs, labelKeys }=await import('../src/pad-menu.js')
  const key=text=>({textContent:text,dataset:{}})
  const keys=[key('F'),key('WASD'),key('S'),key('K')]
  const root={querySelectorAll:()=>keys}
  labelKeys(root,true)
  assert.deepEqual(keys.map(k=>k.dataset.pad),['A','L','',undefined])
  labelKeys(root,false)
  assert.ok(keys.every(k=>!('pad' in k.dataset)))
  for(const name of ['F','R','V','M','G','B','Y','U','L','Espacio','Esc'])assert.ok(padGlyphs[name],name)
})

test('el mando vibra más cuanto más fuerte es el golpe', async () => {
  const { rumbleFor }=await import('../src/input.js')
  const soft=rumbleFor('bump',2),hard=rumbleFor('bump',20)
  assert.ok(soft.strong<hard.strong && hard.strong<=1 && hard.weak<=1)
  assert.ok(soft.ms<hard.ms && hard.ms<=300)
  assert.ok(rumbleFor('bump',{speed:-8}).strong>soft.strong)
  assert.ok(rumbleFor('bump',{}).strong>0)
  assert.equal(rumbleFor('land',.9),null)
  assert.ok(rumbleFor('land',1.4).strong>0)
  assert.equal(rumbleFor('arrived').strong,0)
  assert.equal(rumbleFor('door'),null)
})

test('al abrir el mapa el buscador recibe el foco solo con teclado físico y sin mando',()=>{
  const doc=(...clases)=>({body:{classList:{contains:c=>clases.includes(c)}}})
  const medio=tactil=>consulta=>{
    assert.equal(consulta,'(pointer:coarse)')
    return {matches:tactil}
  }
  assert.equal(searchOnOpen(doc(),medio(false)),true)
  assert.equal(searchOnOpen(doc('keyNav'),medio(false)),true)
  // En táctil se abriría el teclado en pantalla.
  assert.equal(searchOnOpen(doc(),medio(true)),false)
  // Con el mando el foco recorre los controles del panel.
  assert.equal(searchOnOpen(doc('padInput'),medio(false)),false)
  assert.equal(searchOnOpen(doc('padInput','padNav'),medio(true)),false)
  // Sin matchMedia no hay señal de pantalla táctil.
  assert.equal(searchOnOpen(doc(),undefined),true)
})
