import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { jumpLabel } from '../src/map.js'

const read=name=>readFile(new URL('../'+name,import.meta.url),'utf8')

test('Los botones que trasladan al instante lo dicen en el rótulo y en su descripción',async()=>{
  const nodes={}
  const doc={getElementById:id=>nodes[id]??={lastChild:{textContent:''},title:'',removeAttribute(){this.title=''}}}
  jumpLabel('goFoot','Aparecer a pie',doc)
  jumpLabel('goCar','Aparecer en coche',doc)
  assert.equal(nodes.goFoot.lastChild.textContent,'Aparecer a pie')
  assert.match(nodes.goFoot.title,/^Viaje instantáneo: .*a pie/)
  assert.match(nodes.goCar.title,/^Viaje instantáneo: .*coche/)
  // Empezar un plan, subir al coche aparcado o ver una ruta no heredan el aviso.
  jumpLabel('goFoot','Empezar',doc)
  jumpLabel('goCar','Subir al coche',doc)
  assert.deepEqual([nodes.goFoot.title,nodes.goCar.title],['',''])
  // La ficha recién abierta y la pista del túnel de lavado nombran el mismo botón.
  const page=await read('index.html')
  for(const id of ['goFoot','goCar']){
    jumpLabel(id,id==='goFoot'?'Aparecer a pie':'Aparecer en coche',doc)
    assert.ok(page.includes('<button id="'+id+'" title="'+nodes[id].title+'">'))
    assert.ok(page.includes('</span>'+nodes[id].lastChild.textContent+'</button>'))
  }
  assert.ok((await read('src/search.js')).includes("'Elige Aparecer en coche y avanza"))
  assert.doesNotMatch(page.slice(page.indexOf('id="selection"'),page.indexOf('id="stopRoute"')),/Ir a pie|Ir en coche/)
})
