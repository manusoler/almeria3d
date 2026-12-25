import { readOSM } from './geo.js'

const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}
const failure=()=>new Error('El archivo XML de OpenStreetMap está incompleto o tiene un formato no compatible.')
function decode(value){
  return value.replace(/&([^;\s&]{1,14});/g,(_,name)=>{
    if(Object.hasOwn(entities,name))return entities[name]
    if(!/^#(?:x[0-9a-f]+|[0-9]+)$/i.test(name))throw failure()
    const n=name[1]==='x'?parseInt(name.slice(2),16):Number(name.slice(1))
    if(!Number.isInteger(n) || n<1 || n>0x10ffff)throw failure()
    return String.fromCodePoint(n)
  })
}
function attributes(content){
  const out=Object.create(null)
  const attr=/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g
  let token
  while((token=attr.exec(content)))out[token[1]]=decode(token[2]??token[3])
  return out
}

// Tokenise nodes, ways and relations in an OSM .osm export. Skipping DOM
// construction also makes large XML files usable in the offline CLI.
export function readXML(xml){
  if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw failure()
  const token=/<(?:(!--)|\?[^?]*\?>|((?:[^>"'<]|"[^"]*"|'[^']*')+)>)/g
  let found,element,root=false,closed=false
  const elements=[],stack=[]
  while((found=token.exec(xml))){
    if(found[1]){
      const end=xml.indexOf('-->',token.lastIndex)
      if(end<0)throw failure()
      token.lastIndex=end+3
      continue
    }
    if(!found[2])continue
    const raw=found[2].trim()
    const close=raw.startsWith('/'),empty=raw.endsWith('/')
    const name=raw.match(/^\/?([\w:.-]+)/)?.[1]
    if(!name || closed)throw failure()
    if(close){
      if(stack.pop()!==name)throw failure()
      if(stack.length===1 && element?.type===name)element=null
      if(!stack.length)closed=true
      continue
    }
    const parent=stack.at(-1)
    if(!parent){
      if(name!=='osm' || root)throw failure()
      root=true
    }else if(parent==='osm' && (name==='node' || name==='way' || name==='relation')){
      const attrs=attributes(raw)
      const id=Number(attrs.id)
      if(!Number.isSafeInteger(id))throw failure()
      element={type:name,id}
      if(name==='node'){
        element.lat=Number(attrs.lat);element.lon=Number(attrs.lon)
        if(!Number.isFinite(element.lat) || !Number.isFinite(element.lon))throw failure()
      }else if(name==='way')element.nodes=[]
      else element.members=[]
      elements.push(element)
      if(empty)element=null
    }else if(element && parent===element.type && (name==='nd'||name==='tag'||name==='member')){
      const a=attributes(raw)
      if(name==='nd')element.nodes?.push(Number(a.ref))
      else if(name==='member')element.members?.push({type:a.type,ref:Number(a.ref),role:a.role})
      else if(a.k && a.v!=null)(element.tags??=Object.create(null))[a.k]=a.v
    }
    if(!empty)stack.push(name)
  }
  if(!closed || !root || stack.length)throw failure()
  return readOSM({elements})
}
