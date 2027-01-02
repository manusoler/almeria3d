import test from 'node:test'
import assert from 'node:assert/strict'
import { Tutorial } from '../src/tutorial.js'

function guide(today){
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
    today,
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

test('La destacada se consulta en el último paso y al volver se mantienen el plan y el foco',()=>{
  let actual='¿Me lleva?'
  const {events,tutorial,get,open,click,focus}=guide(()=>actual)
  open([{name:'La noria',icon:'wheel'}],true)
  click('introNext')
  click('introNext')
  assert.equal(get('introMission').textContent,actual)
  actual='¿Me lleva? ✓'
  tutorial.resume()
  assert.equal(get('introMission').textContent,actual)
  assert.equal(focus(),'introToday')
  assert.equal(get('introSkip').textContent,'Volver a Pausa')
  assert.equal(get('introName').textContent,'La noria')
  assert.deepEqual(events,['lista'])
})

test('Otra idea cambia el plan, Atrás lo conserva y sólo Probar este plan lo pone en marcha',()=>{
  const {events,tutorial,get,open,click,focus}=guide()
  const items=[{name:'Tocar el piano',icon:'piano'},{name:'Subir a la noria',icon:'wheel'}]
  open(items)
  const last=()=>{click('introNext');click('introNext')}
  last()
  const other=items.find(a=>a.name!==get('introName').textContent)
  assert.equal(focus(),'introMap')
  // El primer tutorial termina por el botón principal, sin otro enlace de salida.
  assert.deepEqual([get('introHere').hidden,get('introNext').hidden,get('introSkip').hidden],[false,true,true])
  get('introShuffle').onclick()
  assert.equal(get('introName').textContent,other.name)
  click('introPrev')
  assert.deepEqual([get('introHere').hidden,get('introPlay').hidden,get('introSkip').hidden],[true,true,false])
  click('introNext')
  assert.equal(get('introName').textContent,other.name)
  click('introMap')
  assert.deepEqual(events,['lista',['mapa',other]])
  tutorial.close()
  open([items[0]],true)
  last()
  assert.ok(get('introShuffle').hidden)
  assert.deepEqual([get('introHere').hidden,get('introSkip').hidden,get('introSkip').textContent],[false,false,'Volver a Pausa'])
  assert.deepEqual(events.at(-1),'lista')
  click('introPlay')
  assert.deepEqual(events.at(-1),['jugar',items[0]])
  tutorial.close()
  open([],true)
  last()
  assert.ok(get('introMap').hidden && get('introPlay').hidden)
  assert.equal(get('introHere').hidden,false)
  assert.equal(focus(),'introAll')
})

test('El botón principal del último paso deja jugar donde se está y el plan sugerido es secundario',async()=>{
  const {readFile}=await import('node:fs/promises')
  const page=await readFile(new URL('../index.html',import.meta.url),'utf8')
  const card=page.slice(page.indexOf('<section id="tutorial"'),page.indexOf('</section>',page.indexOf('<section id="tutorial"')))
  const foot=card.slice(card.lastIndexOf('<footer>'))
  const tags=[...foot.matchAll(/<button id="(\w+)"([^>]*)>(.*)<\/button>/g)].map(m=>[m[1],/class="primary"/.test(m[2]),m[3].replace(/<[^>]+>/g,'')])
  assert.deepEqual(tags,[['introPrev',false,'Atrás'],['introNext',true,'Siguiente'],['introPlay',false,'Probar este plan'],['introHere',true,'Jugar aquí']])
  // Seguir la partida es la misma acción que cerrar un panel: no traslada a nadie.
  assert.match(foot,/<button id="introHere" class="primary" data-action="resume" hidden>/)
  assert.match(card,/<b>Probar este plan<\/b> te lleva al instante/)
  // La ficha del plan sigue a mano, junto a «Otra idea», con nombre accesible.
  assert.match(card,/<button id="introMap" aria-label="Ver en el mapa"[^>]*>.*<button id="introShuffle">/)
})
