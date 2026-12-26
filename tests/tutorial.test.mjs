import test from 'node:test'
import assert from 'node:assert/strict'
import { Tutorial } from '../src/tutorial.js'

function guide(){
  const nodes=new Map(),events=[]
  let focus,items
  const get=id=>{
    if(!nodes.has(id))nodes.set(id,{
      id,classList:{toggle(){}},setAttribute(){},blur(){},focus(){focus=id}
    })
    return nodes.get(id)
  }
  const pages=['introWalk','introUse','introPlans'].map(get)
  const root={
    querySelector:key=>get(key.slice(1)),
    querySelectorAll:key=>key==='.lesson'?pages:['uno','dos','tres'].map(get),
    addEventListener(){}
  }
  const tutorial=new Tutorial(root,{
    plans:()=>{events.push('lista');return items},
    openMap:item=>events.push(['mapa',item]),
    play:item=>events.push(['jugar',item])
  })
  const click=id=>{
    assert.equal(get(id).hidden,false)
    get(id).onclick()
  }
  return {events,tutorial,get,focus:()=>focus,click,open:(list,replay=false)=>{
    items=list
    tutorial.open(replay)
  }}
}

test('El tutorial se puede saltar antes de consultar los planes y repetir sin volver a Carrefour',()=>{
  const {events,tutorial,get,open,click,focus}=guide()
  open([])
  assert.equal(get('introSkip').textContent,'Saltar tutorial')
  assert.equal(get('firstParking').hidden,false)
  assert.equal(focus(),'introNext')
  click('introNext')
  assert.equal(get('introUse').hidden,false)
  tutorial.close()
  assert.deepEqual(events,[])
  open([],true)
  assert.equal(get('introSkip').textContent,'Volver a Pausa')
  assert.equal(get('firstParking').hidden,true)
  assert.equal(get('introWalk').hidden,false)
})

test('Otra idea cambia el plan, Atrás lo conserva y sólo Empezar lo pone en marcha',()=>{
  const {events,tutorial,get,open,click,focus}=guide()
  const items=[{name:'Tocar el piano',icon:'piano'},{name:'Subir a la noria',icon:'wheel'}]
  open(items)
  const last=()=>{click('introNext');click('introNext')}
  last()
  const other=items.find(a=>a.name!==get('introName').textContent)
  assert.equal(focus(),'introMap')
  get('introShuffle').onclick()
  assert.equal(get('introName').textContent,other.name)
  click('introPrev')
  click('introNext')
  assert.equal(get('introName').textContent,other.name)
  click('introMap')
  assert.deepEqual(events,['lista',['mapa',other]])
  tutorial.close()
  open([items[0]],true)
  last()
  assert.ok(get('introShuffle').hidden)
  click('introPlay')
  assert.deepEqual(events.at(-1),['jugar',items[0]])
  tutorial.close()
  open([],true)
  last()
  assert.ok(get('introMap').hidden && get('introPlay').hidden)
  assert.equal(focus(),'introAll')
})
