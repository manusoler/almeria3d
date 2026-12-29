// El HTML y el servidor incluyen el mismo plano, con las calles y los
// edificios en dos listas contiguas. Decodificar solo el tramo que se va
// a leer evita otra cadena de más de 24 millones de caracteres al arrancar.
const block=896*1024
const byte=c=>c.charCodeAt(0)
const close=byte('}'),open=byte('{'),listEnd=byte(']'),comma=byte(','),colon=byte(':')

export async function readBlocks(bytes,pause){
  if(bytes.length<2*block)return
  // El prefijo solo usa ASCII. Conservar un posible BOM interno, que no
  // debe desaparecer al leer un fragmento como si fuera otro fichero.
  const decoder=new TextDecoder('utf-8',{ignoreBOM:true})
  const text=(from,to)=>decoder.decode(bytes.subarray(from,to))
  const head=/^\{"version":\d+,"source":"(?:osm|tiles)","roads":\[/.exec(text(0,80))?.[0]
  if(!head)return
  let pos=head.length
  // Cortar solo entre dos objetos completos, en «},{». JSON.parse
  // comprueba ambos fragmentos. Si el mismo texto forma parte de un nombre
  // o aparece un objeto anidado, se puede volver al lector general.
  async function rows(out,marker){
    for(let i=bytes.indexOf(close,pos);i!==-1;i=bytes.indexOf(close,i+1)){
      const end=bytes[i+1]===listEnd && text(i+1,i+1+marker.length)===marker
      if(!end && (i-pos<block || bytes[i+1]!==comma || bytes[i+2]!==open))continue
      const part=JSON.parse('['+text(pos,i+1)+']')
      for(const row of part)out.push(row)
      pos=i+2
      await pause()
      if(end)return true
    }
    return false
  }
  try{
    const tag=',"buildings":['
    let map=JSON.parse(head+']'+tag+']}')
    if(!await rows(map.roads,']'+tag))return
    pos+=tag.length
    if(!await rows(map.buildings,'],"areas":['))return
    // El relieve y las cuatro fotos del IGN pueden ocupar varios MiB
    // cada uno. En la web la ortofoto se descarga aparte, a petición.
    for(const marker of [',"heights":',',"aerial":']){
      for(let i=bytes.indexOf(colon,pos+1);i!==-1;i=bytes.indexOf(colon,i+1)){
        const start=i+1-marker.length
        if(start<=pos || bytes[start]!==comma || text(start,i+1)!==marker)continue
        map={...map,...JSON.parse('{'+text(pos+1,start)+'}')}
        pos=start
        await pause()
        break
      }
    }
    return {...map,...JSON.parse('{'+text(pos+1))}
  }catch(error){
    if(!(error instanceof SyntaxError))throw error
  }
}
