import { createHash } from 'node:crypto'
import { mkdir, writeFile, rename } from 'node:fs/promises'
import { deflateRawSync, crc32 } from 'node:zlib'
import { bancos } from '../src/pack.js'

// A deterministic, single-volume ZIP. File names are owned by the build,
// never supplied by a map, a saved game or the contents of the project root.
export function archive(entries){
  const payload=[],index=[]
  let position=0,indexBytes=0
  for(const [name,bytes] of entries){
    if(!/^(?:index\.html|recursos\/[a-z0-9_-]+\.(?:webp|bin|js))$/.test(name))
      throw new Error('Ruta inesperada al generar el paquete web.')
    const file=Buffer.from(name)
    const compress=/\.(?:html|js)$/.test(name)
    const body=compress?deflateRawSync(bytes,{level:9}):bytes
    const local=Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50,0)
    local.writeUInt16LE(20,4)
    local.writeUInt16LE(compress?8:0,8)
    local.writeUInt16LE(0x21,12)
    local.writeUInt32LE(crc32(bytes),14)
    local.writeUInt32LE(body.length,18)
    local.writeUInt32LE(bytes.length,22)
    local.writeUInt16LE(file.length,26)
    payload.push(local,file,body)
    const central=Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50,0)
    central.writeUInt16LE(20,4)
    local.copy(central,6,4)
    central.writeUInt32LE(position,42)
    index.push(central,file)
    indexBytes+=central.length+file.length
    position+=local.length+file.length+body.length
  }
  const end=Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50,0)
  end.writeUInt16LE(entries.size,8)
  end.writeUInt16LE(entries.size,10)
  end.writeUInt32LE(indexBytes,12)
  end.writeUInt32LE(position,16)
  return Buffer.concat([...payload,...index,end])
}

export function webFiles(template,js,files,city,{light={},astc={},aerial=null,relief=null}={}){
  if(!city?.length)throw new Error('Falta el mapa de Almería para el servidor.')
  const entries=new Map()
  const asset=(name,ext,body)=>{
    const bytes=Buffer.from(body)
    const hash=createHash('sha256').update(bytes).digest('hex').slice(0,14)
    const path='recursos/'+name+'-'+hash+'.'+ext
    entries.set(path,bytes)
    return path
  }
  const resources={}
  for(const [name,uri] of Object.entries(files)){
    const bytes=Buffer.isBuffer(uri)?uri:Buffer.from(uri.slice(uri.indexOf(',')+1),'base64')
    resources[name]=asset(name,bancos.includes(name)?'bin':'webp',bytes)
  }
  const small={}
  for(const [name,bytes] of Object.entries(light))small[name]=asset('movil-'+name,'webp',bytes)
  // Algunos alojamientos solo sirven .js, .webp y .bin.
  const packed={}
  for(const [name,bytes] of Object.entries(astc))packed[name]=asset('astc-'+name,'bin',bytes)
  const ortho=aerial?asset('vista','bin',aerial):null
  const map=asset('ciudad','bin',city)
  const grid=relief?asset('relieve','bin',relief):null
  // La plantilla solo hace falta al guardar una copia del juego: va aparte
  // para que cada visita no la descargue ni la evalúe.
  const page=asset('plantilla','bin',template)
  const manifest=asset('datos','js',[
    'globalThis.ALMERIA_FILES='+JSON.stringify(resources)+';',
    'globalThis.ALMERIA_LIGHT='+JSON.stringify(small)+';',
    'globalThis.ALMERIA_ASTC='+(Object.keys(packed).length?JSON.stringify(packed):'null')+';',
    'globalThis.ALMERIA_AERIAL_URL='+JSON.stringify(ortho)+';',
    'globalThis.ALMERIA_RELIEF_URL='+JSON.stringify(grid)+';',
    'globalThis.ALMERIA_MAP_URL='+JSON.stringify(map)+';',
    'globalThis.ALMERIA_TEMPLATE_URL='+JSON.stringify(page)+';'
  ].join('\n'))
  const code=asset('juego','js',js)
  const preload=[map,grid].filter(Boolean).map(path=>
    '<link rel="preload" as="fetch" href="'+path+'" crossorigin="anonymous">').join('\n')
  const html=template.replace('</head>',preload+'\n</head>').replace('<!--game-scripts-->',()=>[
    '<script src="'+manifest+'"></script>',
    '<script id="game-code" src="'+code+'"></script>'
  ].join('\n'))
  entries.set('index.html',Buffer.from(html))
  return entries
}

export async function serverPackage(root,entries,portable){
  const zip=archive(entries)
  await mkdir(root+'para-subir',{recursive:true})
  const outputs=[['Almeria-servidor.zip',zip],['para-subir/index.html',portable]]
  for(const [path,data] of outputs){
    await writeFile(root+path+'.tmp',data)
    await rename(root+path+'.tmp',root+path)
    console.log(path+' · '+(Buffer.byteLength(data)/1048576).toFixed(1)+' MiB')
  }
}
