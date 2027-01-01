import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { sceneFragment, solidFragment } from '../src/shaders.js'
import { cutGroups } from '../src/frustum.js'

// Lee la cadena de selección de material del fragmento de escena como un
// árbol de condiciones, sin compilar el GLSL.
function cierre(text,open){
  let depth=0
  for(let i=open;i<text.length;i++){
    const c=text[i]
    if(c==='/' && text[i+1]==='/'){
      i=text.indexOf('\n',i)
      if(i<0)break
    }else if(c==='{')depth++
    else if(c==='}' && --depth===0)return i
  }
  return -1
}
const blanco=(text,i)=>{
  while(/\s/.test(text[i]||''))i++
  return i
}
function cadena(text,pos){
  const branches=[]
  for(;;){
    if(!text.startsWith('if',pos))return null
    let i=blanco(text,pos+2),depth=0
    if(text[i]!=='(')return null
    let j=i
    for(;j<text.length;j++){
      if(text[j]==='(')depth++
      else if(text[j]===')' && --depth===0)break
    }
    const cond=text.slice(i+1,j)
    i=blanco(text,j+1)
    if(text[i]!=='{')return null
    const end=cierre(text,i)
    if(end<0)return null
    branches.push({cond,body:text.slice(i+1,end)})
    pos=end+1
    const k=blanco(text,pos)
    if(!text.startsWith('else',k))return {branches,end:pos}
    pos=blanco(text,k+4)
    if(text[pos]==='{'){
      const e=cierre(text,pos)
      if(e<0)return null
      branches.push({cond:null,body:text.slice(pos+1,e)})
      return {branches,end:e+1}
    }
  }
}
const soloKind=cond=>cond===null || /^(?:kind|\d+|[\s=<>|&()!])+$/.test(cond)
// Un cuerpo formado solo por otra cadena sobre «kind» es un corte por rangos.
function arbol(text,pos){
  const c=cadena(text,pos)
  if(!c)return null
  for(const b of c.branches){
    const t=b.body.trimStart()
    if(!t.startsWith('if'))continue
    const sub=arbol(t,0)
    if(sub && !t.slice(sub.end).trim() && sub.branches.every(s=>soloKind(s.cond)))b.group=sub.branches
  }
  return c
}
const contar=cond=>new Function('kind','c','return '+
  (cond??'true').replace(/kind\s*(?:==|!=|>=|<=|<|>)\s*\d+/g,'(c.n++,$&)'))
// Hoja elegida para un material y comparaciones evaluadas hasta llegar.
function elegir(branches,kind,c={n:0}){
  for(const b of branches){
    if(!(b.test||(b.test=contar(b.cond)))(kind,c))continue
    return b.group?elegir(b.group,kind,c):{leaf:b,n:c.n}
  }
  return {leaf:null,n:c.n}
}
// Materiales para los que se cumplen las condiciones de la hoja y de sus
// cortes sin tener en cuenta las ramas anteriores. Solo los umbrales
// «kind<N» y el «else» final cuentan con que no se cumpla una hermana previa.
function propias(branches,dentro,out=[]){
  branches.forEach((b,i)=>{
    const umbral=b.cond===null || /^kind<\d+$/.test(b.cond)
    const cumple=kind=>contar(b.cond)(kind,{n:0}) &&
      !(umbral && branches.slice(0,i).some(s=>contar(s.cond)(kind,{n:0})))
    const aqui=kind=>dentro(kind) && cumple(kind)
    if(b.group)propias(b.group,aqui,out)
    else out.push({leaf:b,kinds:Array.from({length:256},(_,k)=>k).filter(aqui)})
  })
  return out
}
const inicio=sceneFragment.indexOf('if(kind==0){',sceneFragment.indexOf('// Selección de material.'))
const raiz=arbol(sceneFragment,inicio)

// Reparto de la cadena lineal anterior al corte por rangos, en su orden.
const reparto=[[71],[92],[126],[72],[73],[74],[70],[69],[100],[96,97,98,99],[89],[90],[66,67],[68],[65],[80],
  [81,82],[79],[57],[55,85],[130],[56],[76],[51,52,53,54],[44],[45],[107],[46],[101,102,103],[39,40,41,42],
  [1,2,3,4,5,6,7,8,9],[10,36],[11],[12,27],[94],[88],[60],[13,14,24,25,29,30,47],[16,17,18,34,35,50],[125,127],
  [124],[63],[61],[62],[64],[58,75,78],[59],[19],[111,112,113,114,120,128],[115],[116,117,118,119,121],
  [20,21,122,123],[23,83,84],[129],[110],[108],[109],[105],[106],[104],[95],[91],[87],[93],[26],[77],[28,31],
  [33],[38]]

test('La selección de material reparte cada «kind» como la cadena lineal, sin depender del orden',()=>{
  assert.ok(inicio>0 && raiz,'no se encuentra la cadena de materiales')
  assert.match(sceneFragment.slice(raiz.end),/^\s*float lambert=/,'la cadena no termina antes de la iluminación')
  const hojas=propias(raiz.branches,()=>true)
  const revisar=branches=>{
    for(const b of branches){
      assert.ok(soloKind(b.cond),`la condición «${b.cond}» no depende solo de kind`)
      if(b.group)revisar(b.group)
    }
  }
  revisar(raiz.branches)
  // Ninguna rama tapa a otra: la elegida por orden es la única posible.
  const elegidas=new Map()
  for(let kind=0;kind<256;kind++){
    const {leaf}=elegir(raiz.branches,kind)
    const posibles=hojas.filter(h=>h.kinds.includes(kind))
    assert.ok(posibles.length<=1,`el material ${kind} cumple ${posibles.length} ramas`)
    assert.equal(leaf,posibles[0]?.leaf??null,`el material ${kind} no llega a su rama`)
    if(leaf)elegidas.set(leaf,[...(elegidas.get(leaf)||[]),kind])
  }
  // El color liso tiene una rama propia y vacía.
  const liso=elegir(raiz.branches,0).leaf
  assert.equal(liso.body.trim(),'')
  elegidas.delete(liso)
  assert.equal(elegidas.size,hojas.length-1,'hay ramas a las que no llega ningún material')
  const orden=list=>list.map(s=>s.join()).sort()
  assert.deepEqual(orden([...elegidas.values()]),orden(reparto))
})

test('El color liso y las fachadas no recorren los demás materiales',()=>{
  assert.equal(elegir(raiz.branches,0).n,1)
  for(let kind=1;kind<10;kind++)assert.equal(elegir(raiz.branches,kind).n,2,`fachada ${kind}`)
  assert.equal(elegir(raiz.branches,71).n,3)
  for(let kind=0;kind<256;kind++)assert.ok(elegir(raiz.branches,kind).n<50,`material ${kind}`)
})

test('Solo descartan en la cadena los materiales de la lista de frustum.js',()=>{
  const bytes=new Uint8Array(28)
  for(let kind=0;kind<256;kind++){
    const {leaf}=elegir(raiz.branches,kind)
    if(!leaf || !/\bdiscard\b/.test(leaf.body))continue
    // En la rama de fachadas solo descartan las copas, bajo «foliage».
    if(kind<8){
      assert.match(leaf.body,/if\(foliage\)\{[^}]*discard/)
      assert.ok(!/\bdiscard\b/.test(leaf.body.replace(/if\(foliage\)\{[\s\S]*?\n    \}/,'')))
      continue
    }
    bytes[15]=kind
    assert.ok(cutGroups({indices:[0],bytes,count:1},true),`el material ${kind} descarta y no está en la lista`)
  }
})

test('El programa opaco se obtiene del de escena quitando todos los descartes',()=>{
  const descartes=sceneFragment.match(/\bdiscard;/g).length
  assert.ok(descartes>0,'la sustitución de solidFragment ya no encuentra su texto')
  assert.equal(sceneFragment.match(/\bdiscard\b/g).length,descartes,'hay un discard que la sustitución no reconoce')
  assert.ok(!solidFragment.includes('discard'))
  assert.equal(solidFragment.length,sceneFragment.length-7*descartes)
  assert.equal(solidFragment,sceneFragment.split('discard;').join(';'))
  for(const text of [sceneFragment,solidFragment]){
    for(const [a,b] of ['{}','()','[]']){
      assert.equal(text.split(a).length,text.split(b).length,`«${a}» y «${b}» no cuadran`)
    }
    assert.equal(cierre(text,text.indexOf('{',text.indexOf('void main()'))),text.lastIndexOf('}'))
  }
  // Una sustitución nueva sobre el texto de un shader debe añadir aquí su comprobación.
  const fuente=name=>readFileSync(new URL(`../src/${name}`,import.meta.url),'utf8')
  assert.deepEqual(fuente('shaders.js').match(/\.replace\(.*/g),["\.replace(/\\bdiscard;/g,';')"])
  assert.equal(fuente('render.js').match(/Fragment\.replace\(|Vertex\.replace\(/g),null)
})
