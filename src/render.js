import { DownloadError, download, lanes } from './red.js'
import { bytesFromBase64 } from './pack.js'
import { clamp, cross, diff, dot, identity, look, mix, mul, ortho, perspective, smooth, unit } from './math.js'
import { frustum, groupBounds, cutGroups, cutLast, drawRanges } from './frustum.js'
import { compact, expand } from './compact.js'
import { STRIDE, textures } from './mesh.js'
import { PACKED, packVertices } from './vertice.js'
import { astcFormat, readAstc } from './astc.js'
import { backing, backupView } from './reverse.js'
import { mirrorViews } from './mirrors.js'
import { glyphs } from './lettering.js'
import { StreetLights } from './lights.js'
import { lampReach } from './faros.js'
import { meshVertex, depthVertex, shadowBatch, depthFragment, sceneFragment, solidFragment, castFragment, skyFragment, fullscreen, finishVertex, finishFragment, captureFragment, smokeVertex, smokeFragment } from './shaders.js'
import { iluminarHumo, PaseHumo } from './humo-gl.js'

// Each face of the reflection texture is one viewport in a 3 × 2 atlas.
const faces=[
  [[1,0,0],[0,0,1]],[[-1,0,0],[0,0,-1]],
  [[0,0,1],[-1,0,0]],[[0,0,-1],[1,0,0]],
  [[0,1,0],[1,0,0]],[[0,-1,0],[1,0,0]]
]
const every=faces.map((_,i)=>i)
// A 90° cube face only sees a box if it reaches at least as far forward
// as the nearest point of that box on each perpendicular axis.
export function inReflection(box,eye,dir){
  if(!box)return true
  const axis=dir[0]?0:dir[1]?1:2
  const depth=dir[axis]*(box[axis]-eye[axis])+box[axis+3]
  if(depth<.24)return false
  for(let i=0;i<3;i++)if(i!==axis && Math.abs(box[i]-eye[i])-box[i+3]>depth)return false
  return true
}
// Caras del reflejo de la pintura que toca rehacer en este fotograma. El
// cubo sigue los ejes del mundo y se centra en el coche: girar no envejece
// ninguna cara, solo cambia cuáles se ven más. Cada una caduca por su cuenta
// con la distancia o el tiempo de siempre y se rehacen dos por fotograma,
// primero la de delante, después los costados y el cielo, y al final la de
// atrás y el suelo. Una cara atrasada pasa delante, y si lo está mucho abre
// un turno más para que la costura con sus vecinas no crezca. Sin captura
// previa, tras un salto o en el garaje se rehacen las seis a la vez.
export function probeTurn(old,quality,car,time,hour,studio){
  if(!old || Math.abs(old.hour-hour)>.075 || time<old.time)return every
  const step=quality===1?1.09:.38,fx=Math.sin(car.yaw||0),fz=-Math.cos(car.yaw||0)
  const due=[]
  let worst=0
  for(const i of every){
    const f=old.faces?.[i]||old,dir=faces[i][0]
    const age=Math.max(Math.hypot(f.x-car.x,f.z-car.z)/step,(time-f.time)/.35)
    if(!(age<=1)){
      worst=Math.max(worst,age)
      due.push({i,score:age>3?1e3+age:age*(i<4?1+.5*(dir[0]*fx+dir[2]*fz):i===4?1:.4)})
    }
  }
  if(worst>16 || studio && due.length)return every
  return due.sort((a,b)=>b.score-a.score).slice(0,worst>8?4:worst>5?3:2).map(o=>o.i)
}
function viewAxes(forward,right,up) {
  const [x,y,z]=[right,up,forward.map(a=>-a)]
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,
    0,0,0,1])
}

// Muestras del filtro anisótropo del atlas en cada perfil.
const ANISOTROPY=[4,4,8,16]

export const presets=[
  {name:'Fluido',far:370,near:100,shadow:1024,pixels:850000},
  {name:'Equilibrado',far:545,near:146,shadow:1536,pixels:1650000},
  {name:'Alto',far:720,near:194,shadow:2048,pixels:3000000},
  {name:'Ultra',far:940,near:238,shadow:3072,pixels:5300000}
]

const shadowFocus=(camera,forward,radius)=>camera.target.map((v,i)=>v+forward[i]*(camera.aerial || i===1?0:radius*.43))
// Medio lado del mapa de sombras según la cámara y la calidad.
const shadowRadius=(camera,quality)=>camera.aerial?Math.min(149,Math.max(46,camera.radius*.61)):
  camera.studio?10:camera.room?Math.min(42,camera.room.d*1.1):quality>1?68:50
const sameArea=(kept,center,radius)=>kept.radius===radius &&
  Math.hypot(center[0]-kept.center[0],center[1]-kept.center[1],center[2]-kept.center[2])<2

// Al caminar, un punto fijo debe caer en la misma fracción de texel de la
// sombra. Ajustar los dos ejes de la luz, independientemente del rumbo del sol.
export function shadowProjection(center,dir,radius,size,back=185,near=10,far=384){
  const from=center.map((v,i)=>v+dir[i]*back)
  const matrix=mul(ortho(radius,radius,near,far),look(from,center))
  const half=size/2
  matrix[12]=Math.round(matrix[12]*half)/half
  matrix[13]=Math.round(matrix[13]*half)/half
  return matrix
}

// Segunda cascada de sombras, solo en Alto y Ultra. Un mapa de 1024 píxeles
// de lado cubre 200 m alrededor de la cámara, a 39 cm por téxel, y solo
// recoge teselas y edificios singulares: se conserva hasta que la cámara
// se aleja 8 m de su centro, el sol gira tres cuartos de grado o aparece
// dentro una malla que no estaba. Con el sol a ras de suelo, lo que cae en
// el cuadrado queda entre 137 y 703 m del origen de la luz: de 20 a 820 m
// caben con holgura y cada paso de los 16 bits mide 12 mm.
const FAR_SIZE=1024,FAR_RADIUS=200,FAR_STEP=8,FAR_TURN=Math.cos(.75*Math.PI/180)
// Fotogramas de descanso entre dos redibujos pedidos por mallas nuevas. Al
// llegar a un barrio las teselas terminan de una en una.
const FAR_REST=30
// Una caja alcanza la cascada si asoma al cuadrado con el margen de una
// sombra larga. Sin medidas se da por buena.
const farReach=(box,c)=>!box || Math.abs(box[0]-c[0])-box[3]<FAR_RADIUS+48 && Math.abs(box[2]-c[2])-box[5]<FAR_RADIUS+48

export function lighting(hour,room=null) {
  const hourAngle=(hour-7)*Math.PI/13
  const elevation=Math.sin(hourAngle)
  const night=1-smooth(-.2,.1,elevation)
  if(room && !room.openSky){
    const c=room.cos,s=room.sin,dim=room.id===15
    if(room.id===8)return {night,warm:.07,sun:unit([c*.34-s*.71,1,c*.71+s*.34]),
      ambient:[.567-.21*night,.548-.248*night,.529-.241*night],
      direct:[.289-.046*night,.256-.091*night,.218-.117*night],haze:[.286,.211,.127]}
    if(room.id===1002)return {night:0,warm:.12,sun:unit([c*.28,1,s*.28]),
      ambient:[.406,.374,.327],direct:[.264,.234,.207],haze:[.13,.124,.12]}
    if(room.id===1003)return {night:0,warm:.16,sun:unit([c*.16-s*.24,1,c*.24+s*.16]),
      ambient:[.411,.342,.314],direct:[.32,.283,.237],haze:[.135,.098,.091]}
    if(room.id===1004)return {night:0,warm:.18,sun:unit([c*.34-s*1.14,1,c*1.14+s*.34]),
      ambient:[.47,.424,.389],direct:[.483,.415,.342],haze:[.175,.113,.08]}
    if(room.id===1005)return {night:0,warm:.08,sun:unit([-c*.38-s*.72,1,c*.72-s*.38]),
      ambient:[.509,.477,.454],direct:[.319,.277,.233],haze:[.171,.122,.093]}
    if(room.id===1006)return {night:0,warm:.21,sun:unit([c*.34-s*.71,1,c*.71+s*.34]),
      ambient:[.436,.326,.25],direct:[.264,.238,.218],haze:[.128,.088,.064]}
    return {night:0,warm:0,
      sun:unit([c*.34-s*.21,1,c*.21+s*.34]),
      ambient:dim?[.355,.295,.25]:room.id===3?[.54,.477,.4]:[.784,.821,.865],
      direct:dim?[.29,.21,.17]:room.id===3?[.461,.449,.36]:[.258,.261,.246],
      haze:dim?[.19,.13,.11]:[.63,.651,.646]}
  }
  const warm=(1-smooth(.03,.79,elevation))*(1-night)
  const sun=unit([Math.cos(hourAngle),Math.max(.15,elevation*.93),.45+.25*elevation])
  const color=(day,evening,dark)=>day.map((v,i)=>mix(mix(v,evening[i],warm),dark[i],night))
  return {night,warm,sun,
    ambient:color([.361,.421,.513],[.326,.334,.423],[.069,.098,.165]),
    direct:color([.964,.883,.727],[1.19,.618,.264],[.067,.109,.166]),
    haze:color([.755,.851,.914],[.981,.674,.51],[.137,.191,.287])}
}

// Hand every program to the driver before asking for any result. Reading
// a status waits for that program, so drivers that build in the background
// can work on all of them while the textures are decoded.
function submit(gl,vs,fs) {
  const p=gl.createProgram()
  if(!p)throw new Error('No se pudo crear el programa de dibujo.')
  const shaders=[]
  try{
    for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const shader=gl.createShader(type)
      if(!shader)throw new Error('No se pudo crear el sombreado.')
      shaders.push(shader)
      gl.shaderSource(shader,src)
      gl.compileShader(shader)
      gl.attachShader(p,shader)
    }
    gl.linkProgram(p)
    return {p,shaders}
  }catch(error){
    if(!gl.isContextLost())discardShaders(gl,[{p,shaders}])
    throw error
  }
}
export function startShaders(gl) {
  gl.getExtension('KHR_parallel_shader_compile')
  const pending={}
  try{
    pending.scene=submit(gl,meshVertex,sceneFragment)
    pending.solid=submit(gl,meshVertex,solidFragment)
    pending.depth=submit(gl,depthVertex,depthFragment)
    pending.cast=submit(gl,depthVertex,castFragment)
    pending.sky=submit(gl,fullscreen,skyFragment)
    pending.finish=submit(gl,finishVertex,finishFragment)
    pending.capture=submit(gl,meshVertex,captureFragment)
    pending.smoke=submit(gl,smokeVertex,smokeFragment)
    gl.flush()
    return pending
  }catch(error){
    if(!gl.isContextLost())discardShaders(gl,pending)
    throw error
  }
}
export function discardShaders(gl,programs){
  for(const {p,shaders} of Object.values(programs)){
    for(const shader of shaders)gl.deleteShader(shader)
    gl.deleteProgram(p)
  }
}
function compile(gl,{p,shaders}) {
  if (!gl.getProgramParameter(p,gl.LINK_STATUS)) {
    const failed=shaders.find(shader=>!gl.getShaderParameter(shader,gl.COMPILE_STATUS))
    throw new Error(failed?gl.getShaderInfoLog(failed):gl.getProgramInfoLog(p))
  }
  for (const shader of shaders) gl.deleteShader(shader)
  shaders.length=0
  const locations=new Map()
  const at=name=>{
    if (!locations.has(name)) locations.set(name,gl.getUniformLocation(p,name))
    return locations.get(name)
  }
  return {
    use:()=>gl.useProgram(p),
    int:(name,x)=>gl.uniform1i(at(name),x),
    float:(name,x)=>gl.uniform1f(at(name),x),
    vec2:(name,x,y)=>gl.uniform2f(at(name),x,y),
    vec3:(name,v)=>gl.uniform3f(at(name),v[0],v[1],v[2]),
    vec4:(name,x,y,z,w)=>gl.uniform4f(at(name),x,y,z,w),
    models:(data,n)=>gl.uniformMatrix4fv(at('uModels[0]'),false,data,0,16*n),
    mat:(name,v)=>gl.uniformMatrix4fv(at(name),false,v)
  }
}

// La escena se dibuja con dos programas que comparten todos los valores.
// Anotar las llamadas una vez y repetirlas en cada uno.
function shared(){
  const calls=[]
  const note=kind=>(...args)=>{calls.push(kind,args)}
  return {int:note('int'),float:note('float'),vec2:note('vec2'),vec3:note('vec3'),vec4:note('vec4'),mat:note('mat'),
    apply(program){
      program.use()
      for(let i=0;i<calls.length;i+=2)program[calls[i]](...calls[i+1])
    }}
}

// El atlas ligero acompaña a pantallas con menos píxeles y menos memoria:
// el cielo va a media resolución y, en Estable, también los rótulos. Sus
// glifos de 31 × 49 píxeles siguen cubriendo un letrero visto a pie.
export const skyScale=size=>size<1024?.5:1
export const decalSize=size=>size<=256?512:1024
// Reducir el cielo antes de subirlo. El lienzo se devuelve al crear la
// textura. Sin lienzo se sube la imagen entera.
function fitSky(image,size){
  const scale=skyScale(size)
  if(!image || scale===1)return image
  const c=document.createElement('canvas')
  c.width=Math.round(image.width*scale)
  c.height=Math.round(image.height*scale)
  const g=c.getContext('2d',{alpha:false})
  if(!g){
    c.width=c.height=1
    return image
  }
  g.imageSmoothingQuality='high'
  g.drawImage(image,0,0,c.width,c.height)
  return c
}
const returnCanvas=image=>{if(image?.getContext)image.width=image.height=1}

export function makeDecals(size=1024) {
  const c=document.createElement('canvas')
  c.width=c.height=size
  const g=c.getContext('2d')
  if(!g){
    c.width=c.height=1
    // Las coordenadas de los rótulos y matrículas son las mismas.
    if(size===1024)return makeDecals(512)
    throw new Error('No se pudo preparar el lienzo de los rótulos.')
  }
  if(size!==1024)g.scale(size/1024,size/1024)
  const rect=(x,y,w,h,fill)=>{g.fillStyle=fill;g.fillRect(x,y,w,h)}
  const text=(s,x,y,font,color)=>{g.textAlign='center';g.textBaseline='middle';g.font=font;g.fillStyle=color;g.fillText(s,x,y)}
  rect(0,0,512,112,'#eaeaec')
  rect(0,0,59,112,'#063581')
  text('E',29,80,'bold 38px sans-serif','white')
  for(let i=0;i<12;i++) rect(27+17*Math.sin(i*Math.PI/6),27+17*Math.cos(i*Math.PI/6),4,4,'#fbeb5a')
  text('0401 ALM',281,62,'bold 87px sans-serif','#0d1720')
  rect(520,0,504,112,'#30343a')
  text('C O S T A',772,56,'bold italic 62px sans-serif','#dbdedf')
  const circle=(x,y,r,fill)=>{g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
  for (let i=0;i<3;i++) {
    const x=128+i*256
    circle(x,256,125,'#ede7d9');circle(x,256,119,'#d32b28')
    if (i===2) rect(x-79,233,158,46,'white')
    else {
      circle(x,256,91,'white')
      text(i===0?'30':'50',x,264,'bold 114px sans-serif','#171e20')
    }
  }
  rect(768,128,256,256,'white');rect(779,139,234,234,'#0e5ca1')
  text('P',896,269,'bold 201px sans-serif','white')
  glyphs(g)
  // Shopfront sign on the otherwise unused end of the last row of the atlas.
  g.clearRect(280,759,744,125)
  const blue='#063779'
  g.lineJoin='round';g.lineWidth=6.5;g.strokeStyle='#93a9bd'
  g.save()
  g.translate(360,822)
  g.beginPath()
  g.moveTo(-12,-54);g.lineTo(-67,0);g.lineTo(-12,54)
  g.bezierCurveTo(-31,27,-31,-27,-12,-54);g.fillStyle='#dd2335';g.closePath();g.stroke();g.fill()
  g.beginPath();g.moveTo(-4,-53)
  g.bezierCurveTo(22,-72,55,-11,68,0)
  g.bezierCurveTo(55,11,22,72,-4,53)
  g.bezierCurveTo(6,47,10,37,8,21)
  g.bezierCurveTo(27,30,36,9,24,0)
  g.bezierCurveTo(36,-9,27,-30,8,-21)
  g.bezierCurveTo(10,-37,6,-47,-4,-53);g.fillStyle=blue;g.closePath();g.stroke();g.fill()
  g.restore()
  g.fillStyle=blue;g.font='bold 119px Georgia, serif'
  g.textAlign='center';g.textBaseline='middle'
  g.strokeText('Carrefour',720,830,563)
  g.fillText('Carrefour',720,830,563)
  rect(0,896,1024,128,'#f5f2e8')
  text('A L M E R Í A',512,965,'bold 100px sans-serif','#315778')
  return c
}

function allocateAtlas(gl,size,count){
  const atlas=gl.createTexture()
  if(!atlas){
    gl.getError()
    throw new TargetError('No se pudo crear el atlas.')
  }
  try{
    gl.bindTexture(gl.TEXTURE_2D_ARRAY,atlas)
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1+Math.log2(size),gl.RGBA8,size,size,count)
    // Comprobar una vez antes de descargar o decodificar las capas.
    if(gl.getError()!==gl.NO_ERROR)throw new TargetError('No se pudo reservar el atlas.')
    return atlas
  }catch(error){
    if(!gl.isContextLost())gl.deleteTexture(atlas)
    throw error
  }
}
function putLayer(gl,i,size,data){
  gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,data)
}
// WebP simple contiene una imagen VP8 sin canal alfa. Los contenedores
// extendidos y sin pérdida pueden llevar transparencias.
export function opaqueWebP(bytes){
  return String.fromCharCode(...bytes.subarray(0,4))==='RIFF' &&
    String.fromCharCode(...bytes.subarray(8,16))==='WEBPVP8 '
}
const embeddedImage='data:image/webp;base64,'

// Probar una sola vez cada tipo de fuente. Algunos controladores aceptan
// los bytes de una capa, pero rechazan el lienzo o el ImageBitmap.
export function layerWriter(gl,g,size){
  const supports={}
  const direct=(i,source,kind)=>{
    if(!gl || supports[kind]===false)return false
    try{putLayer(gl,i,size,source)}
    catch(error){
      if(!(error instanceof TypeError))throw error
      supports[kind]=false
      return false
    }
    if(supports[kind]===undefined){
      const error=gl.getError()
      if(error===gl.OUT_OF_MEMORY || error===gl.CONTEXT_LOST_WEBGL)throw new Error('No hay memoria gráfica para las texturas.')
      supports[kind]=error===gl.NO_ERROR
    }
    return supports[kind]
  }
  return (i,img,opaque)=>{
    if(opaque && img.width===size && img.height===size && direct(i,img,'bitmap'))return
    // El lienzo ajusta el tamaño y elimina el color de los píxeles
    // transparentes. El filtrado de los bordes de las hojas lo necesita.
    g.clearRect(0,0,size,size)
    g.drawImage(img,0,0,size,size)
    if(direct(i,g.canvas,'canvas'))return
    const data=g.getImageData(0,0,size,size).data
    if(gl)putLayer(gl,i,size,data)
    else return data
  }
}
// Con ASTC la gráfica guarda las 37 capas tal como llegan, sin descodificar
// ni generar los niveles. Devuelve null si hay que volver a las imágenes.
async function loadCompressed(gl,files,size,progress,bytesOf,sky,current,atlasOnly,decals){
  // Cada contexto nuevo debe volver a activar la extensión.
  if(!gl.getExtension('WEBGL_compressed_texture_astc'))return null
  // Con el primer fichero se conocen el bloque y los niveles. Si falta o
  // no sirve, las imágenes siguen disponibles.
  let first
  try{first=readAstc(await bytesOf(files(textures[0])))}
  catch(error){
    if(error instanceof DownloadError && globalThis.ALMERIA_MAP_URL)throw error
    return null
  }
  if(!current())return null
  // El atlas de Estable empieza en un nivel más pequeño del mismo fichero.
  const skip=first.levels.findIndex(level=>level.size===size)
  if(skip<0)return null
  const format=astcFormat(first.block),count=first.levels.length-skip
  // Misma reserva y mismos avisos que con el atlas sin comprimir. Un
  // fallo aquí no se arregla con las imágenes, que ocupan ocho veces más.
  const atlas=gl.createTexture()
  if(!atlas)throw new TargetError('No se pudo reservar el atlas.')
  try{
    gl.bindTexture(gl.TEXTURE_2D_ARRAY,atlas)
    // Durante la partida, los errores pendientes son de quien los revisa
    // en la pausa.
    if(!atlasOnly)gl.getError()
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY,count,format,size,size,textures.length)
    if(gl.getError()!==gl.NO_ERROR)throw new TargetError('No se pudo reservar el atlas.')
  }catch(error){
    if(!gl.isContextLost())gl.deleteTexture(atlas)
    throw error
  }
  let total=0,next=0,done=0,failed=false
  async function fill(){
    while(!failed && current() && next<textures.length){
      const i=next++
      const file=i?readAstc(await bytesOf(files(textures[i]))):first
      if(failed || !current())return
      if(file.block!==first.block || file.levels.length!==first.levels.length)throw new Error('Textura comprimida de otro formato.')
      // Al cambiar de calidad puede seguir dibujándose el atlas anterior.
      gl.bindTexture(gl.TEXTURE_2D_ARRAY,atlas)
      for(let level=0;level<count;level++){
        const {size:side,data}=file.levels[skip+level]
        gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY,level,0,0,i,side,side,1,format,data)
        total+=data.length
      }
      progress(++done,textures.length)
    }
  }
  // Aquí no se descodifica nada: cada turno retiene solo su fichero, de
  // unos 155 KiB, así que puede haber tantos como descargas simultáneas.
  const pending=Array.from({length:Math.max(6,lanes)},fill)
  let error=null
  try{await Promise.all(pending)}
  catch(cause){
    failed=true
    error=cause
    await Promise.allSettled(pending)
  }
  if(!current())return null
  const state=gl.isContextLost()?gl.CONTEXT_LOST_WEBGL:gl.getError()
  if(!error && state===gl.NO_ERROR)return {size,layers:null,atlas,atlasBytes:total,decal:decals(),sky:fitSky(await sky,size)}
  if(!gl.isContextLost())gl.deleteTexture(atlas)
  if(state===gl.OUT_OF_MEMORY || state===gl.CONTEXT_LOST_WEBGL)throw new Error('No hay memoria gráfica para las texturas.')
  if(error instanceof DownloadError && globalThis.ALMERIA_MAP_URL)throw error
  return null
}

// Con `atlasOnly`, `previous` es el tamaño del atlas instalado: el cielo y
// los rótulos solo se rehacen si su medida cambia con el nuevo.
export async function loadSurfaces(asset,size=1024,progress=()=>{},gl=null,retrying,cache=null,current=()=>true,atlasOnly=false,compressed=null,previous=0) {
  const needSky=!atlasOnly || !!previous && skyScale(previous)!==skyScale(size)
  const needDecal=!atlasOnly || !!previous && decalSize(previous)!==decalSize(size)
  // El motor por software conserva los tamaños completos.
  const decals=()=>needDecal?makeDecals(gl?decalSize(size):1024):null
  const fit=image=>gl?fitSky(image,size):image
  // Para volver a subir el atlas sin conexión basta el fichero comprimido.
  // En la copia portátil ya está incluido en el HTML. La caché HTTP no
  // sirve: sin red no puede revalidar y el navegador la vacía cuando quiere.
  // Se guarda como Blob, que el navegador mantiene fuera del montón de la
  // página y puede llevar a disco. Los bytes solo viven mientras se suben.
  async function fileOf(url,reload=false){
    const kept=!reload && cache?.get(url)
    if(kept)return {blob:kept}
    const embedded=url.startsWith(embeddedImage)
    const bytes=embedded?bytesFromBase64(url.slice(embeddedImage.length)):new Uint8Array(await download(url,{reload,retrying}))
    const blob=new Blob([bytes])
    if(!embedded)cache?.set(url,blob)
    return {blob,bytes}
  }
  async function bytesOf(url){
    const {blob,bytes}=await fileOf(url)
    return bytes||new Uint8Array(await blob.arrayBuffer())
  }
  async function decoded(name){
    const {blob,bytes}=await fileOf(asset(name))
    // Para saber si lleva transparencias basta la cabecera.
    const head=bytes||new Uint8Array(await blob.slice(0,16).arrayBuffer())
    return {image:await createImageBitmap(blob),opaque:opaqueWebP(head)}
  }
  async function load(name,reload=false) {
    const img=new Image()
    if(!globalThis.ALMERIA_MAP_URL && (!cache || asset(name).startsWith(embeddedImage))){
      img.src=asset(name)
      await img.decode()
      return img
    }
    const {blob}=await fileOf(asset(name),reload)
    // Comparte los datos del Blob guardado. Solo añade el tipo.
    const url=URL.createObjectURL(blob.slice(0,blob.size,'image/webp'))
    try{
      img.src=url
      await img.decode()
    }catch(cause){
      if(!reload)return load(name,true)
      throw new DownloadError('Imagen dañada: '+name,{cause})
    }finally{URL.revokeObjectURL(url)}
    return img
  }
  // El cielo se pide una sola vez, también si hay que volver a las imágenes.
  let sky=null
  if(gl && compressed){
    sky=needSky?load('cielo'):null
    sky?.catch(()=>{})
    const result=await loadCompressed(gl,compressed,size,progress,bytesOf,sky,current,atlasOnly,decals)
    if(result || !current())return result
  }
  // Keep the number of decoded originals alive at once small. The final
  // layers are already 140 MiB at full resolution before GPU upload.
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const g=canvas.getContext('2d',{willReadFrequently:true})
  // Hardware mode uploads as each image finishes decoding, so a second
  // complete RGBA atlas never needs to live in JavaScript memory.
  let atlas=null
  try{
    if(!g)throw new TargetError('No se pudo preparar el lienzo de las texturas.')
    if(gl)atlas=allocateAtlas(gl,size,textures.length)
  }catch(error){
    canvas.width=canvas.height=1
    throw error
  }
  const layers=gl?null:new Array(textures.length)
  const write=layerWriter(gl,g,size)
  let next=0,done=0,failed=false
  async function fill(){
    while(!failed && current() && next<textures.length){
      const i=next++
      const picture=globalThis.createImageBitmap?await decoded(textures[i]).catch(err=>{
        if(err instanceof DownloadError && globalThis.ALMERIA_MAP_URL)throw err
        return null
      }):null
      const img=picture?.image||await load(textures[i])
      try{
        if(failed || !current())return
        // Al cambiar de calidad puede seguir dibujándose el atlas anterior
        // mientras se decodifica cada imagen del siguiente.
        if(atlasOnly)gl.bindTexture(gl.TEXTURE_2D_ARRAY,atlas)
        const data=write(i,img,picture?.opaque)
        if(layers)layers[i]=data
      }finally{picture?.image.close()}
      progress(++done,textures.length)
    }
  }
  // Estos turnos limitan las imágenes descodificadas a la vez, no la red:
  // no crecen con el protocolo.
  const pending=[needSky?sky||load('cielo'):null,...Array.from({length:size<1024?4:7},fill)]
  try{
    const [sky]=await Promise.all(pending)
    if(!current())return null
    if(gl && (gl.isContextLost() || gl.getError()!==gl.NO_ERROR))throw new Error('No hay memoria gráfica para las texturas.')
    // No mantener el lienzo de transferencia al pedir el de los rótulos.
    canvas.width=canvas.height=1
    return {size,layers,atlas,decal:decals(),sky:fit(sky)}
  }catch(error){
    failed=true
    // Esperar al cierre de los ImageBitmap en vuelo antes de reintentar.
    await Promise.allSettled(pending)
    if(gl && current() && !gl.isContextLost())gl.deleteTexture(atlas)
    throw error
  }finally{if(canvas.width!==1)canvas.width=canvas.height=1}
}

// Tamaño lógico RGBA8 o profundidad de 24 bits en una palabra. No incluye
// alineación del controlador, la ventana ni otras copias del compositor.
export function textureBytes(w,h,mips=false){
  let bytes=w*h*4
  if(mips)while(w>1 || h>1){
    w=Math.max(w>>1,1)
    h=Math.max(h>>1,1)
    bytes+=w*h*4
  }
  return bytes
}

// Tamaño máximo de una pieza que se agrupa y ejemplares mínimos para que
// compense activar los atributos del lote.
const BATCH_INDICES=9000,BATCH_MIN=4

// La pasada principal no tiene prepasada de profundidad: lo que se dibuja
// antes ahorra el sombreado de lo que tapa. Primero salen el coche propio
// y su cabina, que cubren buena parte de la imagen, y los vehículos que
// pasan junto a la cámara. El relieve y el mar esperan al final. El resto
// conserva el orden de la lista, también dentro de cada grupo: el reparto
// depende solo de la cámara y de las marcas de cada pieza.
const CLOSE=20
export function drawOrder(items,eye,first,rest,transparent){
  let back=0
  for(const it of items){
    if(it.blend){transparent.push(it);continue}
    if(it.backdrop){back++;continue}
    const v=it.vehicle
    if(it.ownCar || v && (v.x-eye[0])**2+(v.z-eye[2])**2<CLOSE*CLOSE)first.push(it)
    else rest.push(it)
  }
  if(back)for(const it of items)if(it.backdrop && !it.blend)rest.push(it)
}
// Milisegundos sin humo antes de devolver su imagen auxiliar.
const SMOKE_REST=5000
// Tope del borrador de subidas que se conserva entre mallas.
const DRAFT=16<<20
const targets=['shadows','buffer','probeTarget','mirrorTarget','backupTarget']
// Falló una reserva de imagen. El contexto y las mallas pueden seguir
// siendo válidos y admitir un destino más pequeño.
export class TargetError extends Error {}
export class MemoryError extends Error {}
export class MeshError extends MemoryError {}

export class Renderer {
  constructor(gl,surfaces,quality,shaders=null) {
    this.gl=gl
    this.supportProbe=true
    this.eye=identity()
    this.shadowBatches=[]
    this.ranges=[]
    this.id=identity()
    this.generation=0
    this.savedBytes=this.groupBytes=0
    this.meshCount=this.meshBytes=this.indexBytes=this.peakBytes=0
    this.drawToken=0
    this.textureSizes=new Map()
    // Sin superficies el motor ya admite mallas. Las texturas, los programas
    // y los destinos de imagen llegan después con `initialize`.
    if(surfaces)this.initialize(surfaces,quality,shaders)
  }
  // Conservar la identidad del motor. El coche, los personajes, el garaje
  // y el mundo siguen enlazados al mismo objeto durante la recuperación.
  initialize(surfaces,quality,shaders) {
    const gl=this.gl
    const {size,layers}=surfaces
    this.layerSize=size
    this.atlas=surfaces.atlas||allocateAtlas(gl,size,layers.length)
    this.textureSizes.set(this.atlas,surfaces.atlasBytes||textureBytes(size,size,true)*(layers?.length??textures.length))
    try{
      this.programs=shaders||startShaders(gl)
      for(const [name,program] of Object.entries(this.programs))this[name]=compile(gl,program)
      this.empty=gl.createVertexArray()
      if(!this.empty)throw new TargetError('No se pudo preparar la presentación de la imagen.')
      // Sin búfer, un atributo entero debe tener también un valor entero.
      gl.vertexAttribI4ui(4,0,0,0,0)
      // La matriz de cada ejemplar ocupa cuatro atributos. Fuera de los
      // dibujos por lotes vale la identidad.
      for(let i=0;i<4;i++)gl.vertexAttrib4f(5+i,i===0?1:0,i===1?1:0,i===2?1:0,i===3?1:0)
      this.instanceBuffer=gl.createBuffer()
      if(!this.instanceBuffer)throw new TargetError('No se pudo preparar el dibujo por lotes.')
      this.instanceData??=new Float32Array(16*128)
      this.drawCalls=0
      this.triangles=0
      gl.bindTexture(gl.TEXTURE_2D_ARRAY,this.atlas)
      if(layers)for(let i=0;i<layers.length;i++)putLayer(gl,i,size,layers[i])
      this.filterAtlas(!!surfaces.atlasBytes)
      try{
        this.skyTexture=this.imageTexture(surfaces.sky,true)
        this.decal=this.imageTexture(surfaces.decal,false)
      }finally{
        returnCanvas(surfaces.sky)
        returnCanvas(surfaces.decal)
      }
      for(const name of targets){
        this[name]=gl.createFramebuffer()
        if(!this[name])throw new TargetError('No se pudo reservar el destino de imagen.')
      }
      this.width=this.height=0
      this.setQuality(quality)
      this.lights=new StreetLights(this)
      this.checkMemory()
    }catch(error){
      this.release()
      throw error
    }
  }
  // bufferData puede fallar aunque createBuffer haya devuelto un objeto.
  // Evitar la sincronización de getError en cada malla o fotograma.
  checkUploads(){
    const gl=this.gl
    if(!this.uploaded || gl.isContextLost())return
    this.uploaded=false
    const code=gl.getError()
    if(code===gl.OUT_OF_MEMORY)return 'memoria'
    if(code!==gl.NO_ERROR && code!==gl.CONTEXT_LOST_WEBGL)return 'error'
  }
  checkMemory(){
    this.uploaded=false
    const gl=this.gl
    if(gl.isContextLost() || gl.getError()!==gl.NO_ERROR)throw new Error('No se pudieron reservar los recursos gráficos.')
  }
  // Las mallas con copia se reservan al dibujarlas. Una reconstrucción
  // solo está completa cuando también cabe la primera vista. Si falla,
  // devolver sus búferes y mantener las copias para el siguiente intento.
  verifyScene(draw){
    // No intentar dibujar si ya falló la preparación de la calle.
    this.checkMemory()
    const pending=this.preparing=[]
    try{
      draw()
      this.checkMemory()
    }catch(error){
      if(!this.gl.isContextLost()){
        for(const gpu of pending)if(gpu.generation===this.generation)this.deleteBuffers(gpu)
      }
      throw error
    }finally{this.preparing=null}
  }
  // Un atlas comprimido ya trae sus niveles.
  filterAtlas(compressed=false){
    const gl=this.gl
    if(!compressed)gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
    this.filterAnisotropy()
  }
  // El firme visto en rasante pierde las juntas y las marcas viales con
  // poca anisotropía. Alto y Ultra tienen margen para filtrar más muestras.
  // Se aplica a la textura enlazada, que fuera de una carga es el atlas.
  filterAnisotropy(){
    const gl=this.gl,aniso=gl.getExtension('EXT_texture_filter_anisotropic')
    if(!aniso)return
    this.maxAnisotropy??=gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)
    gl.texParameterf(gl.TEXTURE_2D_ARRAY,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(ANISOTROPY[this.quality]??4,this.maxAnisotropy))
  }
  // El cielo y los rótulos llegan solo si cambian de medida con el atlas.
  // Se sustituyen a la vez: si algo falla, sigue el juego anterior completo.
  replaceAtlas({atlas,size,atlasBytes,sky,decal}){
    const gl=this.gl
    let clouds=null,signs=null
    try{
      gl.bindTexture(gl.TEXTURE_2D_ARRAY,atlas)
      this.filterAtlas(!!atlasBytes)
      if(sky)clouds=this.imageTexture(sky,true)
      if(decal)signs=this.imageTexture(decal,false)
      this.checkMemory()
    }catch(error){
      if(!gl.isContextLost()){
        gl.deleteTexture(atlas)
        for(const texture of [clouds,signs])if(texture)this.deleteTexture(texture)
      }
      throw error
    }finally{
      returnCanvas(sky)
      returnCanvas(decal)
    }
    if(clouds){
      this.deleteTexture(this.skyTexture)
      this.skyTexture=clouds
    }
    if(signs){
      this.deleteTexture(this.decal)
      this.decal=signs
    }
    this.deleteTexture(this.atlas)
    this.atlas=atlas
    this.layerSize=size
    this.textureSizes.set(atlas,atlasBytes||textureBytes(size,size,true)*textures.length)
  }
  resources(){
    let bytes=0
    for(const size of this.textureSizes.values())bytes+=size
    const size=t=>this.textureSizes.get(t)||0
    const pair=target=>size(target?.rgb)+size(target?.depth)
    return {count:this.textureSizes.size,bytes,targets:targets.filter(name=>this[name]).length,
      screen:size(this.rgb)+size(this.zbuffer),atlas:size(this.atlas),shadow:size(this.shadow)+size(this.farShadow),
      depth:size(this.zbuffer)+size(this.shadow)+size(this.farShadow)+size(this.rear?.depth)+size(this.reverseBuffer?.depth)+size(this.probe?.depth),
      mirrors:pair(this.rear)+pair(this.reverseBuffer),probe:pair(this.probe),ortho:size(this.ortho),
      multisample:this.multi?.bytes||0,programs:Object.keys(this.programs||{}).length}
  }
  // Si el navegador ha invalidado los objetos no se pueden volver a pasar
  // a WebGL, ni siquiera para borrarlos. Si falló el montaje, sí hay que
  // devolver lo que se haya alcanzado a crear antes de reintentarlo.
  release(lost=false){
    const gl=this.gl
    if(!lost && !gl.isContextLost()){
      if(this.lights)this.free(this.lights.gpu)
      this.nube?.liberar()
      if(this.programs){
        // El programa que sigue en uso sobreviviría a deleteProgram.
        gl.useProgram(null)
        discardShaders(gl,this.programs)
      }
      if(this.empty)gl.deleteVertexArray(this.empty)
      if(this.multi){
        gl.deleteRenderbuffer(this.multi.color);gl.deleteRenderbuffer(this.multi.depth);gl.deleteFramebuffer(this.multi.fb)
      }
      if(this.instanceBuffer)gl.deleteBuffer(this.instanceBuffer)
      for(const texture of this.textureSizes.keys())gl.deleteTexture(texture)
      for(const name of targets)if(this[name])gl.deleteFramebuffer(this[name])
      if(this.farTarget)gl.deleteFramebuffer(this.farTarget)
    }
    for(const name of Object.keys(this.programs||{}))this[name]=null
    for(const name of targets)this[name]=null
    this.programs=this.empty=this.instanceBuffer=this.lights=this.nube=this.humo=this.shadow=this.atlas=this.skyTexture=this.decal=null
    this.rgb=this.zbuffer=this.probe=this.reverseBuffer=this.rear=this.ortho=this.dash=this.multi=null
    this.sinHumo=false
    this.backup=this.lastProbe=this.mirrorKept=this.keptShadow=this.draft=null
    // La textura lejana se ha borrado con las demás de textureSizes.
    this.farShadow=this.farTarget=this.farKept=null
    this.textureSizes.clear()
    this.generation++
    this.meshCount=this.meshBytes=this.indexBytes=0
  }
  deleteTexture(texture){
    this.gl.deleteTexture(texture)
    this.textureSizes.delete(texture)
  }
  imageTexture(image,wrap){
    const gl=this.gl,texture=gl.createTexture()
    if(!texture)throw new TargetError('No se pudo reservar la textura.')
    this.textureSizes.set(texture,textureBytes(image.width,image.height,true))
    gl.bindTexture(gl.TEXTURE_2D,texture)
    if(image.bytes)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,image.width,image.height,0,gl.RGBA,gl.UNSIGNED_BYTE,image.bytes)
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
    this.filterImage(wrap)
    return texture
  }
  filterImage(wrap){
    const gl=this.gl
    if(!wrap)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.generateMipmap(gl.TEXTURE_2D)
  }
  // Con el atlas ligero o en Estable la ortofoto del terreno va a media
  // resolución: solo se ve a lo lejos y con todos sus niveles pasa de
  // 32 a 8 MiB. El callejero pinta siempre las fotos originales.
  orthoSize(){
    const light=this.layerSize<=512,g=this.gl
    return [Math.min(light?1536:3072,g.getParameter(g.MAX_TEXTURE_SIZE)),light?1024:2048]
  }
  // Tras cambiar de atlas, la textura instalada puede ser de otro perfil.
  get orthoStale(){return !!this.ortho && this.orthoWidth!==this.orthoSize()[0]}
  setOrtho(tiles){
    if(this.ortho)this.deleteTexture(this.ortho)
    this.ortho=null
    if(!tiles)return
    // Las cuatro fotos del IGN ocupan cuadrantes exactos. Reutilizar el
    // mismo lienzo de 6 MiB hasta completar la imagen de 3072 × 2048, o
    // de 1536 × 1024 en los perfiles ligeros.
    const g=this.gl,target=g.TEXTURE_2D
    const [width,height]=this.orthoSize()
    // A menos de la mitad de su tamaño, el navegador puede decodificar
    // el JPEG ya reducido o reducir la foto completa según lo que tenga
    // en caché, y la textura cambiaría al rehacerla tras un corte. En los
    // perfiles ligeros cada foto se dibuja a la escala de siempre y se
    // pasa a la mitad exacta de lienzo a lienzo.
    const twice=this.layerSize<=512
    const canvas=document.createElement('canvas'),half=twice?document.createElement('canvas'):null
    const texture=g.createTexture()
    if(!texture)throw new Error('No se pudo reservar la ortofoto.')
    try{
      const w=width/2,h=height/2,scale=twice?2:1
      canvas.width=w*scale;canvas.height=h*scale
      const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:false})
      let small=null
      if(half){
        half.width=w;half.height=h
        small=half.getContext('2d',{alpha:false,willReadFrequently:false})
      }
      if(!ctx || half && !small)throw new Error('No se pudo preparar la ortofoto.')
      g.bindTexture(target,texture)
      g.texStorage2D(target,1+Math.floor(Math.log2(width)),g.RGBA8,width,height)
      for(let i=0;i<4;i++){
        ctx.drawImage(tiles[i],0,0,w*scale,h*scale)
        if(small)small.drawImage(canvas,0,0,w,h)
        g.texSubImage2D(target,0,i%2*w,(i>>1)*h,g.RGBA,g.UNSIGNED_BYTE,half||canvas)
      }
      this.filterImage(false)
      this.checkMemory()
      this.textureSizes.set(texture,textureBytes(width,height,true))
      this.ortho=texture
      this.orthoWidth=width
    }catch(error){
      if(!g.isContextLost())g.deleteTexture(texture)
      throw error
    }finally{
      canvas.width=canvas.height=1
      if(half)half.width=half.height=1
    }
  }
  texture(w,h,depth=false,compare=false) {
    const g=this.gl,t=g.createTexture(),target=g.TEXTURE_2D
    if(!t){
      g.getError()
      throw new TargetError('No se pudo reservar la imagen.')
    }
    // La sombra cubre de 10 a 384 m con proyección ortográfica: con 16 bits
    // cada paso mide 6 mm, diez veces menos que el margen de la comparación.
    // La profundidad de la escena es en perspectiva y conserva los 24.
    this.textureSizes.set(t,textureBytes(w,h)/(compare?2:1))
    g.bindTexture(target,t)
    g.texStorage2D(target,1,depth?compare?g.DEPTH_COMPONENT16:g.DEPTH_COMPONENT24:g.RGBA8,w,h)
    g.texParameteri(target,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
    g.texParameteri(target,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
    for (const p of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER]) g.texParameteri(target,p,depth&&!compare?g.NEAREST:g.LINEAR)
    if (compare) {
      g.texParameteri(target,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE)
      g.texParameteri(target,g.TEXTURE_COMPARE_FUNC,g.LEQUAL)
    }
    return t
  }
  setQuality(index) {
    const gl=this.gl
    const sharper=ANISOTROPY[index]!==ANISOTROPY[this.quality]
    this.quality=index; this.profile=presets[index]
    if(sharper && this.atlas){
      // Durante un cambio de atlas puede estar enlazado el que aún se carga.
      const bound=gl.getParameter(gl.TEXTURE_BINDING_2D_ARRAY)
      gl.bindTexture(gl.TEXTURE_2D_ARRAY,this.atlas)
      this.filterAnisotropy()
      gl.bindTexture(gl.TEXTURE_2D_ARRAY,bound)
    }
    const n=this.profile.shadow
    // Borrar cada textura con su destino enlazado la separa del búfer
    // antes de reservar la siguiente. Lo mismo al girar la pantalla.
    try{
      // Soltar la cascada lejana antes de reservar nada del perfil nuevo.
      this.setFar(false)
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.shadows)
      if(this.shadow)this.deleteTexture(this.shadow)
      this.shadow=null
      this.shadow=this.texture(n,n,true,true)
      this.keptShadow=null
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shadow,0)
      gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
      this.checkBuffer()
      this.faceSize=[48,112,176,256][index]
      this.mirrorWidth=[240,336,448,608][index]
      this.mirrorHeight=Math.round(this.mirrorWidth/4.46)
      this.probe=this.colorTarget(this.probeTarget,this.faceSize*3,this.faceSize*2,this.probe)
      this.reverseBuffer=this.colorTarget(this.backupTarget,this.mirrorWidth,this.mirrorWidth/2,this.reverseBuffer)
      this.rear=this.colorTarget(this.mirrorTarget,this.mirrorWidth,2*this.mirrorHeight,this.rear)
      this.lastProbe=this.mirrorKept=null
      // La última: si no cabe, el perfil queda completo sin ella.
      this.setFar(index>1)
      this.multisample()
    }finally{gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  }
  // Ultra dibuja la escena con cuatro muestras por píxel, o dos por encima
  // de 2,1 millones de píxeles para no pasar de unos 80 MiB, y la resuelve
  // sobre las texturas de siempre antes del humo y del acabado. Los demás
  // perfiles no reservan nada. Si la reserva falla, Ultra sigue sin ellas.
  multisample(){
    const g=this.gl,w=this.width,h=this.height,old=this.multi
    const n=this.quality===3 && w && g.renderbufferStorageMultisample?Math.min(w*h>2100000?2:4,g.getParameter(g.MAX_SAMPLES)||0):0
    if(old && old.samples===n && old.w===w && old.h===h)return
    if(old){
      g.deleteRenderbuffer(old.color);g.deleteRenderbuffer(old.depth);g.deleteFramebuffer(old.fb)
      this.multi=null
    }
    if(n<2)return
    const fb=g.createFramebuffer(),color=g.createRenderbuffer(),depth=g.createRenderbuffer()
    try{
      if(!fb || !color || !depth)throw new TargetError('No se pudo reservar el búfer de muestras.')
      g.bindRenderbuffer(g.RENDERBUFFER,color)
      g.renderbufferStorageMultisample(g.RENDERBUFFER,n,g.RGBA8,w,h)
      g.bindRenderbuffer(g.RENDERBUFFER,depth)
      g.renderbufferStorageMultisample(g.RENDERBUFFER,n,g.DEPTH_COMPONENT24,w,h)
      g.bindFramebuffer(g.FRAMEBUFFER,fb)
      g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,color)
      g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,depth)
      this.checkBuffer()
      this.multi={fb,color,depth,samples:n,w,h,bytes:w*h*n*8}
    }catch(error){
      g.deleteRenderbuffer(color);g.deleteRenderbuffer(depth);g.deleteFramebuffer(fb)
      if(!(error instanceof TargetError))throw error
    }finally{
      g.bindRenderbuffer(g.RENDERBUFFER,null)
      g.bindFramebuffer(g.FRAMEBUFFER,null)
    }
  }
  // Destino y textura de la cascada lejana. Fluido, Equilibrado y Estable
  // no reservan ninguno de los dos. Si falla la reserva se devuelve lo
  // alcanzado y el perfil sigue con una sola cascada, como antes: el
  // sombreado lee `uFarMap` a cero y no cambia ni un píxel.
  setFar(on){
    const gl=this.gl
    if(this.farShadow){
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.farTarget)
      this.deleteTexture(this.farShadow)
    }
    this.farShadow=this.farKept=null
    let texture=null
    try{
      if(on){
        this.farTarget??=gl.createFramebuffer()
        if(!this.farTarget)throw new TargetError('No se pudo reservar el destino de las sombras lejanas.')
        gl.bindFramebuffer(gl.FRAMEBUFFER,this.farTarget)
        texture=this.texture(FAR_SIZE,FAR_SIZE,true,true)
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,texture,0)
        gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
        this.checkBuffer()
        this.farShadow=texture
        return
      }
    }catch(error){
      if(!(error instanceof TargetError))throw error
      if(texture)this.deleteTexture(texture)
    }
    if(this.farTarget)gl.deleteFramebuffer(this.farTarget)
    this.farTarget=null
  }
  // La cascada lejana caduca al alejarse de su centro, al girar el sol o
  // al entrar en su cuadrado una tesela o un edificio que no se dibujó en
  // ella: recién construido, con otro detalle o que estaba a la espalda.
  // Las mallas nuevas esperan un descanso para no rehacerla en cadena.
  farDue(items,target,dir){
    const kept=this.farKept
    if(!kept)return true
    const c=kept.center
    if(Math.hypot(target[0]-c[0],target[2]-c[2])>FAR_STEP || dot(dir,kept.dir)<FAR_TURN)return true
    if(this.frame-kept.frame<FAR_REST)return false
    for(const o of items)if(o.still && o.mesh?.count && o.mesh.farStamp!==kept.stamp && farReach(o.box,c))return true
    return false
  }
  // Rehacer la cascada lejana con lo que no se mueve. Cada malla dibujada
  // lleva la marca de esta pasada: `farDue` reconoce así las que falten.
  // Se recorta con el prisma de la luz, sin tener en cuenta la cámara.
  farPass(items,target,dir,time,light){
    const g=this.gl,stamp=this.farStamp=(this.farStamp||0)+1
    const matrix=shadowProjection(target,dir,FAR_RADIUS,FAR_SIZE,420,20,820)
    const still=[]
    for(const o of items)if(o.still && o.mesh?.count){
      o.mesh.farStamp=stamp
      still.push({mesh:o.mesh,cast:true})
    }
    g.bindFramebuffer(g.FRAMEBUFFER,this.farTarget)
    g.viewport(0,0,FAR_SIZE,FAR_SIZE)
    g.clear(g.DEPTH_BUFFER_BIT)
    g.enable(g.POLYGON_OFFSET_FILL)
    // Más margen que la cercana: el téxel es seis veces mayor y se lee con
    // una sola muestra.
    g.polygonOffset(2,3)
    const cone=frustum(matrix),start=this.drawCalls
    for(const [program,pass] of [[this.cast,1],[this.depth,2]]){
      program.use()
      program.mat('uMatrix',matrix)
      program.vec4('uTime',time,light.warm,light.night,0)
      program.int('uTexture',0)
      this.draw(still,program,cone,true,pass)
    }
    g.disable(g.POLYGON_OFFSET_FILL)
    this.farCalls=this.drawCalls-start
    this.farDraws=(this.farDraws||0)+1
    this.farKept={matrix,center:[target[0],target[1],target[2]],dir,stamp,frame:this.frame,waited:0}
  }
  checkBuffer() {
    const gl=this.gl
    const status=gl.checkFramebufferStatus(gl.FRAMEBUFFER)
    if(status!==gl.FRAMEBUFFER_COMPLETE){
      // Si falló texStorage2D, recoger su error antes de reintentar.
      gl.getError()
      throw new TargetError('Búfer de imagen incompleto. Código '+status)
    }
  }
  colorTarget(fb,w,h,old){
    const g=this.gl
    g.bindFramebuffer(g.FRAMEBUFFER,fb)
    if(old?.rgb){
      this.deleteTexture(old.rgb);this.deleteTexture(old.depth)
      old.rgb=old.depth=null
    }
    let rgb,depth
    try{
      rgb=this.texture(w,h)
      depth=this.texture(w,h,true)
      g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,rgb,0)
      g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,depth,0)
      this.checkBuffer()
      return {rgb,depth}
    }catch(error){
      if(rgb)this.deleteTexture(rgb)
      if(depth)this.deleteTexture(depth)
      throw error
    }
  }
  resize(w,h) {
    if(this.width===w && this.height===h)return
    const old={rgb:this.rgb,depth:this.zbuffer}
    // Si la foto o el giro falla, permitir incluso volver al tamaño previo.
    this.width=this.height=0
    this.rgb=this.zbuffer=null
    try{
      const {rgb,depth}=this.colorTarget(this.buffer,w,h,old)
      this.rgb=rgb;this.zbuffer=depth
      this.width=w;this.height=h
      this.multisample()
    }finally{this.gl.bindFramebuffer(this.gl.FRAMEBUFFER,null)}
  }
  // Una calle, un interior o un edificio con plano se reconstruyen desde
  // World. Para el resto guardar los datos compactos con su propia malla,
  // sin una lista de referencias que impida que el recolector las suelte.
  upload(mesh,dynamic=false,transient=false) {
    const gpu={count:0,bytes:0}
    this.update(gpu,mesh,dynamic,transient)
    if(gpu.vao)this.gl.bindVertexArray(null)
    return gpu
  }
  allocate(gpu){
    const g=this.gl
    gpu.vao=g.createVertexArray()
    gpu.vb=g.createBuffer()
    gpu.ib=g.createBuffer()
    if(!gpu.vao || !gpu.vb || !gpu.ib){
      if(!g.isContextLost()){
        if(gpu.vb)g.deleteBuffer(gpu.vb)
        if(gpu.ib)g.deleteBuffer(gpu.ib)
        if(gpu.vao)g.deleteVertexArray(gpu.vao)
      }
      gpu.vb=gpu.ib=gpu.vao=null
      throw new MeshError('No se ha podido reservar memoria para la malla.')
    }
    gpu.generation=this.generation
    this.preparing?.push(gpu)
    g.bindVertexArray(gpu.vao)
    g.bindBuffer(g.ARRAY_BUFFER,gpu.vb)
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,gpu.ib)
    gpu.layout=null
    this.meshCount++
  }
  // El formato compacto sustituye los tres flotantes de la posición por
  // dos enteros. Los demás atributos se adelantan cuatro bytes.
  layout(gpu,packed){
    const g=this.gl
    gpu.layout=packed
    const stride=packed?PACKED:STRIDE,skip=packed?4:0
    if(packed){
      g.disableVertexAttribArray(0)
      g.enableVertexAttribArray(4)
      g.vertexAttribIPointer(4,2,g.UNSIGNED_INT,stride,0)
    }else{
      g.disableVertexAttribArray(4)
      g.enableVertexAttribArray(0)
      g.vertexAttribPointer(0,3,g.FLOAT,false,stride,0)
    }
    for (const [i,n,type,norm,offset] of [[1,4,g.BYTE,false,12],[2,4,g.UNSIGNED_BYTE,true,16],[3,2,g.FLOAT,false,20]]) {
      g.enableVertexAttribArray(i)
      g.vertexAttribPointer(i,n,type,norm,stride,offset-skip)
    }
  }
  // Espacio de trabajo de las subidas estáticas: índices ordenados o
  // estrechados, vértices compactos y marcas, que antes eran de dos a
  // cuatro reservas nuevas por malla a merced del recolector. Crece hasta
  // la mayor malla vista y se suelta al ocultar la página o al perder el
  // contexto. Una malla que no quepa bajo el tope usa uno propio y no lo
  // deja guardado. Nada puede retener una vista suya: cada subida escribe,
  // copia a la gráfica y termina sin ceder el hilo ni anidar otra subida.
  room(bytes){
    let d=this.draft
    if(!d || d.bytes.length<bytes){
      const keep=bytes<=DRAFT
      const size=keep?Math.max(bytes,Math.min(DRAFT,(d?.bytes.length||0)*1.5)):bytes
      const buffer=new ArrayBuffer(Math.ceil(size/65536)*65536)
      d={buffer,bytes:new Uint8Array(buffer),shorts:new Uint16Array(buffer),words:new Uint32Array(buffer)}
      if(keep)this.draft=d
    }
    this.draftIdle=0
    return d
  }
  dropDraft(){this.draft=null}
  // Con la calle ya montada nadie lo usa: tras unos cinco segundos sin
  // subidas se devuelve, y la siguiente tanda lo reserva de nuevo.
  restDraft(){if(this.draft && ++this.draftIdle>300)this.draft=null}
  transfer(gpu,vertices,indices,dynamic,count=indices.length){
    const g=this.gl
    if(gpu.generation!==this.generation)this.allocate(gpu)
    else{
      this.meshBytes-=gpu.bytes
      this.indexBytes-=gpu.indexBytes
      g.bindVertexArray(gpu.vao)
      g.bindBuffer(g.ARRAY_BUFFER,gpu.vb)
    }
    const packed=!!gpu.origin
    if(gpu.layout!==packed)this.layout(gpu,packed)
    const target=dynamic?g.DYNAMIC_DRAW:g.STATIC_DRAW
    // Los índices pueden ser la vista entera del borrador: subir solo su
    // tramo. Con longitud cero WebGL tomaría la vista hasta el final, y
    // por eso una malla vacía nunca llega aquí con el borrador.
    g.bufferData(g.ARRAY_BUFFER,vertices,target,0,vertices.length)
    g.bufferData(g.ELEMENT_ARRAY_BUFFER,indices,target,0,count)
    this.uploaded=true
    gpu.indexType=indices.BYTES_PER_ELEMENT===2?g.UNSIGNED_SHORT:g.UNSIGNED_INT
    gpu.count=count
    gpu.indexBytes=count*indices.BYTES_PER_ELEMENT
    this.indexBytes+=gpu.indexBytes
    gpu.bytes=vertices.byteLength+gpu.indexBytes
    this.meshBytes+=gpu.bytes
    this.peakBytes=Math.max(this.peakBytes,this.meshBytes)
  }
  forget(gpu){
    if(gpu.groups)this.groupBytes-=gpu.groups.byteLength+(gpu.cut?.byteLength||0)
    if(gpu.saved)this.savedBytes-=gpu.saved.vertices.byteLength+gpu.saved.indices.byteLength
    gpu.source=gpu.saved=gpu.groups=gpu.cut=null
  }
  update(gpu,mesh,dynamic=true,transient=false) {
    let {vertices,indices}=mesh.data()
    const count=indices.length
    this.forget(gpu)
    gpu.origin=null
    // Con otra geometría ya no es la que se dibujó en la cascada lejana.
    gpu.farStamp=0
    if(dynamic){
      gpu.source=mesh
      gpu.cut=cutGroups(mesh,true)
    }else{
      // WebGL 2 reserva el índice máximo para reiniciar las primitivas.
      const Type=mesh.n<=65535?Uint16Array:indices.constructor
      // En el borrador van los índices, los vértices compactos y las marcas.
      const size=Type.BYTES_PER_ELEMENT,at=count*size+3&~3,marks=at+mesh.n*PACKED
      const draft=this.room(marks+Math.ceil(count/3))
      const out=size===2?draft.shorts:draft.words
      let order=mesh
      // Ordenar y estrechar en la misma pasada.
      if(cutLast(mesh,out,draft.bytes,marks)){
        indices=out
        order={indices,floats:mesh.floats,bytes:mesh.bytes,count}
      }else if(Type!==indices.constructor){
        out.set(indices)
        indices=count?out:out.subarray(0,0)
      }
      const packed=packVertices(vertices,draft.words,at>>2)
      if(packed)({vertices,origin:gpu.origin}=packed)
      gpu.groups=groupBounds(order)
      gpu.cut=cutGroups(order)
      this.groupBytes+=gpu.groups.byteLength+(gpu.cut?.byteLength||0)
      if(!transient){
        // compact copia lo que conserva: la siguiente subida sobrescribe el borrador.
        gpu.saved={vertices:compact(vertices),indices:compact(indices===out?out.subarray(0,count):indices,true)}
        this.savedBytes+=gpu.saved.vertices.byteLength+gpu.saved.indices.byteLength
        // Hasta el primer dibujo, el respaldo ya contiene la malla.
        if(gpu.generation!==this.generation){
          gpu.generation=-1
          gpu.count=count
          gpu.indexBytes=count*size
          gpu.bytes=vertices.byteLength+gpu.indexBytes
          return
        }
      }
    }
    this.transfer(gpu,vertices,indices,dynamic,count)
  }
  // Recuperar solo lo que ha llegado a la cámara o a la pasada de sombras.
  // Los límites de los grupos permanecen en la CPU y siguen siendo válidos.
  restoreMesh(gpu){
    if(gpu.source)return this.update(gpu,gpu.source)
    const {vertices,indices}=gpu.saved
    // Expandir sobre el borrador. Un bloque sin comprimir se sube tal cual.
    const size=block=>block.Type?block.length*block.Type.BYTES_PER_ELEMENT+3&~3:0
    const at=size(indices),{buffer}=this.room(at+size(vertices))
    this.transfer(gpu,expand(vertices,vertices.Type && new Uint8Array(buffer,at,vertices.length)),
      expand(indices,indices.Type && new indices.Type(buffer,0,indices.length)),false)
  }
  updateVertices(gpu,mesh){
    if(gpu.generation!==this.generation || gpu.origin)return this.update(gpu,mesh)
    const g=this.gl
    g.bindBuffer(g.ARRAY_BUFFER,gpu.vb)
    g.bufferSubData(g.ARRAY_BUFFER,0,mesh.bytes,0,mesh.n*STRIDE)
  }
  // El garaje puede volver a mostrar un coche con su copia compacta.
  // Al perder el contexto, los identificadores antiguos ya son inválidos.
  unload(gpu){
    if(gpu?.saved && gpu.generation===this.generation)this.deleteBuffers(gpu)
  }
  deleteBuffers(gpu){
    const g=this.gl
    g.deleteVertexArray(gpu.vao)
    g.deleteBuffer(gpu.vb);g.deleteBuffer(gpu.ib)
    this.meshCount--
    this.meshBytes-=gpu.bytes
    this.indexBytes-=gpu.indexBytes
    gpu.generation=-1
    gpu.vao=gpu.vb=gpu.ib=null
  }
  free(gpu) {
    if(!gpu || gpu.generation==null)return
    if(gpu.generation===this.generation)this.deleteBuffers(gpu)
    this.forget(gpu)
    gpu.generation=gpu.vao=gpu.vb=gpu.ib=null
    gpu.count=0
  }
  bindTexture(unit,t,layered=false) {
    const g=this.gl
    g.activeTexture(g.TEXTURE0+unit)
    g.bindTexture(layered?g.TEXTURE_2D_ARRAY:g.TEXTURE_2D,t)
  }
  setNavigation(image){
    const g=this.gl,target=g.TEXTURE_2D
    const {width:w,height:h}=image
    // El mapa de la cabina se actualiza varias veces por segundo. Mantener
    // la misma reserva hasta el siguiente cambio de tamaño o contexto.
    if(this.dash && (w!==this.dashWidth || h!==this.dashHeight)){
      this.deleteTexture(this.dash)
      this.dash=null
    }
    if(!this.dash){
      if(this.dash===false)return
      const t=g.createTexture()
      if(!t){
        // El mapa se puede consultar desde el menú. El material del
        // salpicadero también se dibuja cuando no hay pantalla.
        this.dash=false
        return
      }
      this.dash=t
      this.dashWidth=w;this.dashHeight=h
      this.bindTexture(6,t)
      g.texStorage2D(target,1+Math.floor(Math.log2(Math.max(w,h))),g.RGBA8,w,h)
      this.textureSizes.set(t,textureBytes(w,h,true))
    }else this.bindTexture(6,this.dash)
    if(image.bytes)g.texSubImage2D(target,0,0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,image.bytes)
    else g.texSubImage2D(target,0,0,0,g.RGBA,g.UNSIGNED_BYTE,image)
    g.generateMipmap(target)
  }
  environment(program,time,light,zoom=1) {
    program.vec3('uAmbient',light.ambient)
    program.vec3('uDirect',light.direct)
    program.vec3('uSun',light.sun)
    program.vec3('uHaze',light.haze)
    program.vec4('uTime',time,light.warm,light.night,Math.min(.36,(zoom-1)*.088))
    program.int('uSky',1)
  }
  draw(items,program,planes,shadow=false,pass=0) {
    // Los lotes y sus listas de matrices se reutilizan de un dibujo al
    // siguiente: con la calle llena eran cientos de objetos por pasada. Cada
    // dibujo empieza por el primero y termina antes de que empiece otro.
    const g=this.gl,ranges=this.ranges,lots=this.lots??=[],token=++this.drawToken
    let mat=null, tint=null, transparent=false, far=0,used=0,open=0,origin
    const batches=this.shadowBatches
    const place=mesh=>{
      if(mesh.generation!==this.generation)this.restoreMesh(mesh)
      else g.bindVertexArray(mesh.vao)
      if(origin!==mesh.origin){
        origin=mesh.origin
        if(origin)program.vec4('uOrigin',origin[0],origin[1],origin[2],1)
        else program.vec4('uOrigin',0,0,0,0)
      }
    }
    for(let i=0;i<items.length;i++){
      const obj=items[i]
      const mesh=obj.mesh
      if (!mesh?.count || (shadow && !obj.cast) || (!shadow && obj.hidden)) continue
      const filled=drawRanges(planes,mesh,obj.model,ranges,pass)
      if(!filled)continue
      const whole=obj.model && filled===2 && !ranges[0] && ranges[1]===mesh.count
      // La sombra solo escribe profundidad. Se pueden agrupar las copias
      // completas de una malla tras comprobar la visibilidad de cada una.
      // Las caras recortadas o sin matriz siguen el camino individual.
      if(shadow && whole){
        const index=mesh.shadowSlot
        let batch=index<used && batches[index]
        if(!batch || items[batch.first].mesh!==mesh || batch.count===shadowBatch){
          mesh.shadowSlot=used
          batch=batches[used++]??={}
          batch.first=i
          batch.count=1
        }else{
          batch.data??=new Float32Array(16*shadowBatch)
          if(batch.count===1)batch.data.set(items[batch.first].model)
          batch.data.set(obj.model,16*batch.count++)
        }
        continue
      }
      // En la escena, las piezas pequeñas que se repiten (ruedas, bancos,
      // peatones lejanos) esperan al final para salir en una sola llamada.
      if(!shadow && whole && !obj.blend && mesh.count<=BATCH_INDICES){
        const reach=obj.far||this.profile.far,paint=obj.tint
        let lot=mesh.lotToken===token?mesh.lot:null
        while(lot && (lot.tint!==paint || lot.far!==reach))lot=lot.next
        if(!lot){
          lot=lots[open++]??={mesh:null,tint:null,far:0,models:[],n:0,next:null}
          lot.mesh=mesh
          lot.tint=paint
          lot.far=reach
          lot.n=0
          lot.next=mesh.lotToken===token?mesh.lot:null
          mesh.lot=lot
          mesh.lotToken=token
        }
        lot.models[lot.n++]=obj.model
        continue
      }
      if (!shadow && !!obj.blend!==transparent) {
        transparent=!transparent
        if (transparent) {
          g.enable(g.BLEND)
          g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA)
        } else g.disable(g.BLEND)
        g.depthMask(!transparent)
      }
      const m=obj.model||this.id
      if (mat!==m) {program.mat(shadow?'uModels[0]':'uModel',m);mat=m}
      if (!shadow && far!==(obj.far||this.profile.far)) {far=obj.far||this.profile.far;program.float('uFar',far)}
      if (!shadow && tint!==obj.tint) {
        tint=obj.tint
        if (tint) program.vec4('uTint',tint[0],tint[1],tint[2],tint[3]||0)
        else program.vec4('uTint',1,1,1,0)
      }
      place(mesh)
      const bytes=mesh.indexType===g.UNSIGNED_SHORT?2:4
      for(let i=0;i<filled;i+=2){
        const count=ranges[i+1]-ranges[i]
        g.drawElements(g.TRIANGLES,count,mesh.indexType,ranges[i]*bytes)
        this.drawCalls++; this.triangles+=count/3
      }
    }
    // Conservar solo índices y matrices numéricas entre dibujos. Ningún
    // lote mantiene con vida la malla, el personaje o la sala anterior.
    for(let i=0;i<used;i++){
      const {first,count,data}=batches[i],{model,mesh}=items[first]
      place(mesh)
      if(count===1){
        program.mat('uModels[0]',model)
        g.drawElements(g.TRIANGLES,mesh.count,mesh.indexType,0)
      }else{
        program.models(data,count)
        g.drawElementsInstanced(g.TRIANGLES,mesh.count,mesh.indexType,0,count)
      }
      this.drawCalls++
      this.triangles+=count*mesh.count/3
    }
    if (transparent) {g.disable(g.BLEND);g.depthMask(true)}
    if(!open)return
    // Una sola subida con las matrices de todos los lotes de esta pasada.
    // Cada malla suelta su lote al terminar.
    let total=0
    for(let i=0;i<open;i++){
      const lot=lots[i]
      lot.mesh.lot=null
      if(lot.n>=BATCH_MIN)total+=lot.n
    }
    if(total){
      if(this.instanceData.length<total*16)this.instanceData=new Float32Array(total*24)
      let k=0
      for(let i=0;i<open;i++){
        const {models,n}=lots[i]
        if(n>=BATCH_MIN)for(let j=0;j<n;j++){
          this.instanceData.set(models[j],k)
          k+=16
        }
      }
      g.bindBuffer(g.ARRAY_BUFFER,this.instanceBuffer)
      g.bufferData(g.ARRAY_BUFFER,this.instanceData.subarray(0,total*16),g.DYNAMIC_DRAW)
    }
    let first=0
    for(let i=0;i<open;i++){
      const lot=lots[i],{mesh,models,n,tint:paint,far:reach}=lot
      if(far!==reach){far=reach;program.float('uFar',far)}
      if(tint!==paint || tint===null){
        tint=paint
        if(tint)program.vec4('uTint',tint[0],tint[1],tint[2],tint[3]||0)
        else program.vec4('uTint',1,1,1,0)
      }
      place(mesh)
      if(n<BATCH_MIN){
        for(let j=0;j<n;j++){
          program.mat('uModel',models[j])
          g.drawElements(g.TRIANGLES,mesh.count,mesh.indexType,0)
        }
        mat=null
        this.drawCalls+=n
      }else{
        if(mat!==this.id){program.mat('uModel',this.id);mat=this.id}
        // Los atributos del lote solo están activos durante su dibujo. La
        // malla se puede seguir dibujando suelta en cualquier otra pasada.
        g.bindBuffer(g.ARRAY_BUFFER,this.instanceBuffer)
        for(let c=0;c<4;c++){
          g.enableVertexAttribArray(5+c)
          g.vertexAttribPointer(5+c,4,g.FLOAT,false,64,first*64+c*16)
          g.vertexAttribDivisor(5+c,1)
        }
        g.drawElementsInstanced(g.TRIANGLES,mesh.count,mesh.indexType,0,n)
        for(let c=0;c<4;c++)g.disableVertexAttribArray(5+c)
        first+=n
        this.drawCalls++
      }
      this.triangles+=n*mesh.count/3
      // El lote queda para el dibujo siguiente sin retener la malla, el
      // tinte ni las matrices de este.
      lot.mesh=lot.tint=lot.next=null
      models.fill(null,0,n)
    }
  }
  captureSurroundings(items,camera,car,time,hour,light,cabin=camera.inside) {
    const g=this.gl
    const inside=camera.inside && !camera.passenger && items.some(o=>o.ownCar && !o.hidden && !o.blend)
    // Mantener el mismo detalle de la pintura en primera persona aunque
    // el jugador esté fuera del coche y no necesite sus retrovisores.
    const mirrors=inside && cabin
    this.backup=mirrors && backing(car)?backupView(car):null
    const near=Math.hypot(car.x-camera.eye[0],car.z-camera.eye[2])<36
    const probe=near && this.neighborhood && this.quality>0 && (!inside || this.quality>=2)
    this.probeSize=probe?this.faceSize:0
    if(!mirrors && !probe)return
    let due=probe?probeTurn(this.lastProbe,this.quality,car,time,hour,camera.studio):[]
    // Se puede avanzar una calle sin volver a dibujar las caras del
    // reflejo. Actualizar también al terminar, incluso con el coche parado.
    const pending=probe && this.neighborhoodPending && !camera.studio
    if(!due.length && !mirrors && !pending)return
    const nearby=camera.studio||this.neighborhood?.(car.x,car.z)||[]
    if(pending && !this.neighborhoodPending){
      // El barrio nuevo entra por turnos: caducan todas las caras a la vez.
      const old=this.lastProbe
      if(old){
        old.faces??=faces.map(()=>({x:old.x,z:old.z,time:old.time}))
        for(const f of old.faces)f.time=Math.min(f.time,time-.351)
      }
      due=probeTurn(this.lastProbe,this.quality,car,time,hour)
    }
    // Con poco margen, o con un cristal de pocos píxeles, los espejos se
    // rehacen en fotogramas alternos. Nunca al entrar en la cabina, al meter
    // la marcha atrás ni en el garaje: el anterior tiene que ser de este coche
    // y del fotograma inmediato.
    const kept=this.mirrorKept
    const rest=mirrors && !camera.studio && kept && kept.frame===this.frame-1 && kept.car===car &&
      kept.backup===!!this.backup && time>=kept.time && time-kept.time<.1 &&
      (this.quality<2 || this.reduced || .2*this.height/Math.tan(camera.fov*.5)<150)
    const glass=mirrors && !rest
    if(!due.length && !glass)return
    const objects=nearby.concat(items.filter(o=>{
      if (!o.model || o.blend || o.hidden || o.ownCar || o.parked)return false
      const dx=o.model[12]-car.x,dz=o.model[14]-car.z
      return dx*dx+dz*dz<(o.vehicle?(inside?135:68)**2:(inside?22:13)**2)
    }))
    const shader=this.capture
    g.enable(g.DEPTH_TEST)
    g.depthFunc(g.LEQUAL)
    shader.use()
    this.environment(shader,time,light)
    shader.int('uTexture',0)
    shader.int('uDecal',2)
    if(due.length){
      const size=this.faceSize,whole=due===every,old=this.lastProbe
      const stamps=whole || !old?[]:old.faces||faces.map(()=>({x:old.x,z:old.z,time:old.time}))
      this.lastProbe={x:car.x,z:car.z,hour,time,faces:stamps}
      g.bindFramebuffer(g.FRAMEBUFFER,this.probeTarget)
      // Las demás celdas conservan su captura: borrar solo la que se rehace.
      if(whole)g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
      else g.enable(g.SCISSOR_TEST)
      const eye=[car.x,car.y+1.23,car.z]
      shader.vec3('uEye',eye)
      const projection=perspective(Math.PI/2,1,.25,211)
      for(const i of due){
        const [dir,right]=faces[i],up=cross(right,dir)
        const matrix=mul(projection,viewAxes(dir,right,up))
        g.viewport((i%3)*size,Math.floor(i/3)*size,size,size)
        if(!whole){
          g.scissor((i%3)*size,Math.floor(i/3)*size,size,size)
          g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
        }
        shader.mat('uMatrix',matrix)
        this.draw(objects.filter(o=>inReflection(o.box,eye,dir)),shader,frustum(matrix,eye))
        stamps[i]={x:car.x,z:car.z,time}
      }
      if(!whole)g.disable(g.SCISSOR_TEST)
    }
    if(glass){
      this.mirrorKept={frame:this.frame,car,backup:!!this.backup,time}
      g.bindFramebuffer(g.FRAMEBUFFER,this.mirrorTarget)
      g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
      const views=mirrorViews(car,camera,this.width/this.height)
      if(this.backup)views.push(this.backup)
      for(const view of views){
        const {side,eye,dir,fov}=view
        const reverse=view===this.backup
        const h=reverse?this.mirrorWidth/2:this.mirrorHeight,w=side?this.mirrorWidth/2:this.mirrorWidth
        if(reverse){
          g.bindFramebuffer(g.FRAMEBUFFER,this.backupTarget)
          g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
        }
        const aspect=w/h
        const right=unit(cross(dir,[0,1,0])),up=cross(right,dir)
        const matrix=mul(perspective(fov,aspect,.11,230),viewAxes(dir,right,up))
        g.viewport(side<0?w:0,side?h:0,w,h)
        shader.use()
        shader.vec3('uEye',eye)
        shader.mat('uMatrix',matrix)
        this.draw(objects,shader,frustum(matrix,eye))
        g.bindVertexArray(this.empty)
        this.sky.use()
        this.environment(this.sky,time,light)
        this.sky.vec3('uForward',dir)
        this.sky.vec3('uRight',right.map(v=>v*Math.tan(fov*.5)*aspect))
        this.sky.vec3('uUp',up.map(v=>v*Math.tan(fov*.5)))
        g.drawArrays(g.TRIANGLES,0,3)
        if(this.humo)this.nube.dibujar(this.humo,{eye,forward:dir,right:right.map(v=>v*Math.tan(fov*.5)*aspect),
          up:up.map(v=>v*Math.tan(fov*.5)),matrix,near:.11},light,time,false)
      }
    }
  }
  // El humo se reserva con el primer derrape. Mientras se forma su grano,
  // unos fotogramas, no se dibuja. La imagen auxiliar se devuelve al rato
  // de disiparse. Es un adorno: si no cabe, el juego sigue sin él.
  prepareSmoke(humo){
    const now=performance.now()
    if(!humo){
      if(this.nube?.imagen && now-this.nube.usado>SMOKE_REST)this.nube.soltar()
      return null
    }
    if(this.sinHumo)return null
    try{this.nube??=new PaseHumo(this,this.smoke)}
    catch(error){return this.dropSmoke(error)}
    this.nube.usado=now
    return this.nube.preparado()?humo:null
  }
  drawSmoke(...args){
    try{return this.nube.dibujar(...args)}
    catch(error){return this.dropSmoke(error)}
  }
  dropSmoke(error){
    if(!(error instanceof TargetError))throw error
    this.nube?.liberar()
    this.nube=null
    this.sinHumo=true
    return null
  }
  // En Fluido, reservar parte del tiempo de construcción para el fotograma
  // que puede reutilizar las sombras. Un giro rápido conserva el presupuesto
  // habitual. El dibujo sigue decidiendo si hay que actualizar la luz.
  cityBudget(camera,ms){
    if(this.quality!==0 || ms>5 || camera.aerial || camera.room || camera.studio)return ms
    const kept=this.keptShadow
    if(!kept || kept.reused)return ms*.6
    const center=shadowFocus(camera,unit(diff(camera.target,camera.eye)),50)
    return sameArea(kept,center,50)?ms*1.4:ms
  }
  // Prisma que recoge el mapa de sombras en el próximo dibujo, con los
  // dos ejes de su cuadrado como en `look`. Quien prepara figuras lo usa
  // para no marcar como lanzadoras las que quedan fuera: cada pieza
  // marcada recorre las dos pasadas de sombra.
  shadowArea(camera,hour){
    const radius=shadowRadius(camera,this.quality),dir=lighting(hour,camera.room).sun
    const center=shadowFocus(camera,unit(diff(camera.target,camera.eye)),radius)
    const right=unit(cross([0,1,0],dir))
    return {center,right,up:cross(dir,right),radius}
  }
  render(items,camera,car,time,hour,cabin) {
    this.restDraft()
    const g=this.gl, w=this.width,h=this.height, light=lighting(hour,camera.room)
    this.drawCalls=this.triangles=this.shadowCalls=this.farCalls=0
    const {eye,target,fov}=camera
    const forward=unit(diff(target,eye)), right=unit(cross(forward,[0,1,0])), up=unit(cross(right,forward))
    // At 400 m a fixed 11 cm near plane loses the depth difference
    // between a pitch and the markings drawn just above it.
    // Al mirar por el ocular interesa separar las cubiertas del ferri
    // a dos kilómetros, ya fuera del alcance de los objetos de mano.
    const near=camera.zoom?Math.min(1.39,.609*camera.zoom):camera.aerial?clamp((camera.altitude-26)*.096,.11,19.5):.11
    const matrix=mul(perspective(fov,w/h,near,14000),viewAxes(forward,right,up))
    const tan=Math.tan(fov*.5)
    const dir=light.sun, size=this.profile.shadow
    const radius=shadowRadius(camera,this.quality)
    const center=shadowFocus(camera,forward,radius)
    // «Fluido» renders the shadow map on alternate frames. The previous
    // map and its matrix stay valid while the view has barely moved.
    const kept=this.keptShadow
    const reuse=this.quality===0 && !camera.aerial && !camera.studio && !camera.room && kept && !kept.reused &&
      sameArea(kept,center,radius) &&
      dir[0]*kept.dir[0]+dir[1]*kept.dir[1]+dir[2]*kept.dir[2]>.999999
    const shadowMatrix=reuse?kept.matrix:shadowProjection(center,dir,radius,size)
    if(reuse)kept.reused=true
    else this.keptShadow={matrix:shadowMatrix,center,dir,radius,reused:false}
    this.humo=this.prepareSmoke(items.find(it=>it.humo)?.humo)
    if(this.humo)iluminarHumo(this.humo,light,this.lights.cerca,car)
    this.bindTexture(0,this.atlas,true)
    this.bindTexture(1,this.skyTexture)
    this.bindTexture(2,this.decal)
    this.bindTexture(3,null)
    this.bindTexture(4,null)
    this.bindTexture(5,null)
    this.bindTexture(8,null)
    this.frame=(this.frame||0)+1
    if(!camera.room)this.captureSurroundings(items,camera,car,time,hour,light,cabin)
    this.reflectionCalls=this.drawCalls
    g.enable(g.DEPTH_TEST)
    g.depthFunc(g.LEQUAL)
    // La cascada lejana solo existe en la calle y con sol: en los interiores,
    // el garaje y la vista aérea se dibuja como siempre. De noche se apaga
    // poco a poco y no se rehace.
    const fade=this.farShadow && !camera.aerial && !camera.studio && !camera.room?1-smooth(.8,1,light.night):0
    if(fade>0 && this.farDue(items,target,dir)){
      // Si este fotograma ya ha rehecho reflejos o espejos y hay un mapa
      // anterior, esperar al siguiente. En la cabina los espejos salen en
      // casi todos: no aplazarla más de dos veces.
      const old=this.farKept
      if(!old || !this.reflectionCalls || ++old.waited>2)this.farPass(items,target,dir,time,light)
    }
    const distant=fade>0?this.farKept:null
    if(!reuse){
      g.bindFramebuffer(g.FRAMEBUFFER,this.shadows)
      g.viewport(0,0,size,size)
      g.clear(g.DEPTH_BUFFER_BIT)
      g.enable(g.POLYGON_OFFSET_FILL)
      g.polygonOffset(1.35,2.1)
      const cone=frustum(shadowMatrix),start=this.drawCalls
      // Primero lo opaco, con un fragmento vacío, y después lo recortado.
      for(const [program,pass] of [[this.cast,1],[this.depth,2]]){
        program.use()
        program.mat('uMatrix',shadowMatrix)
        program.vec4('uTime',time,light.warm,light.night,0)
        program.int('uTexture',0)
        this.draw(items,program,cone,true,pass)
      }
      this.shadowCalls=this.drawCalls-start
      g.disable(g.POLYGON_OFFSET_FILL)
    }

    g.bindFramebuffer(g.FRAMEBUFFER,this.multi?.fb||this.buffer)
    g.viewport(0,0,w,h)
    this.bindTexture(3,this.shadow)
    // La unidad 8 es de la cascada lejana. Sin ella recibe el mapa cercano:
    // un muestreador de sombras no puede quedarse en la unidad 0, que es
    // del atlas, ni con una textura de otra clase.
    this.bindTexture(8,distant?this.farShadow:this.shadow)
    this.bindTexture(4,this.probe.rgb)
    this.bindTexture(5,this.rear.rgb)
    this.bindTexture(7,this.ortho||this.decal)
    this.bindTexture(6,this.backup?this.reverseBuffer.rgb:this.dash||this.decal)
    // Borrar también el color aunque el cielo vaya a cubrir lo que quede
    // libre. Sin borrado, una GPU por teselas tiene que recuperar de la
    // memoria el fotograma anterior antes de dibujar en cada tesela.
    g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
    const scene=shared()
    this.environment(scene,time,light,camera.zoom)
    scene.int('uTexture',0)
    scene.int('uDecal',2)
    scene.int('uShadow',3)
    scene.int('uFarShadow',8)
    scene.vec2('uFarMap',distant?FAR_SIZE:0,distant?fade:0)
    if(distant)scene.mat('uFarLight',distant.matrix)
    scene.int('uProbe',4)
    scene.int('uMirror',5)
    scene.int('uDashboard',6)
    scene.int('uOrtho',7)
    scene.int('uShowMap',this.backup?2:this.dash?1:0)
    if(this.backup)scene.vec4('uGuide',...this.backup.guide)
    scene.float('uProbeSize',camera.room?0:this.probeSize)
    // El garaje es una vista independiente. No hereda la sala ni el
    // aparcamiento que se estaba visitando al abrirlo.
    const hall=camera.studio?null:this.hall
    scene.int('uRoom',camera.studio?-2:camera.room?.id||(hall?.carPark?-1:hall?.skylight?37:0))
    scene.float('uShadowSize',size)
    scene.float('uFar',this.profile.far)
    const inner=this.profile.far
    scene.vec4('uNearTiles',target[0],target[2],inner*.94,camera.aerial?Math.min(inner+56,302):0)
    scene.mat('uMatrix',matrix)
    scene.mat('uLight',shadowMatrix)
    scene.vec3('uEye',eye)
    scene.vec4('uCar',car.x,car.z,Math.sin(car.yaw),-Math.cos(car.yaw))
    scene.vec3('uLamps',lampReach(car))
    const lamp=camera.rider
    scene.vec4('uRider',lamp?.x||0,lamp?.y||0,lamp?.z||0,lamp?(lamp.on?lamp.power??1:-1):0)
    if(lamp)scene.vec3('uRiderAxis',[lamp.dx,lamp.pitch,lamp.dz])
    scene.vec4('uEffects',car.y,car.lights?1:0,Math.tan(car.pitch||0),backing(car)||car.speed<-.12?-1:car.brake?1:0)
    if(hall){
      scene.vec4('uHall',hall.x,hall.z,hall.w,hall.d)
      scene.vec4('uInterior',hall.cos,hall.sin,hall.y,hall.h)
    }else scene.vec4('uHall',0,0,0,0)
    const transparent=[],first=[],opaque=[]
    drawOrder(items,eye,first,opaque,transparent)
    const glow=this.lights.prepare(scene,items,camera,car,light.night,right,up,time)
    if(glow)transparent.push(glow)
    const planes=frustum(matrix,eye)
    // Primero lo que nunca descarta un fragmento. Lo recortado llega con
    // la profundidad de las fachadas y los suelos ya escrita. En cada
    // programa, lo cercano sale con sus lotes antes que la ciudad.
    scene.apply(this.solid)
    if(first.length)this.draw(first,this.solid,planes,false,1)
    this.draw(opaque,this.solid,planes,false,1)
    scene.apply(this.scene)
    if(first.length)this.draw(first,this.scene,planes,false,2)
    this.draw(opaque,this.scene,planes,false,2)
    if(camera.room?.polished){
      const reflect=new Float32Array(this.id)
      reflect[5]=-1
      reflect[13]=2*camera.room.y
      this.draw(first.concat(opaque).filter(o=>!o.hidden).map(o=>({...o,model:o.model?mul(reflect,o.model):reflect})),this.scene,planes)
    }
    g.bindVertexArray(this.empty)
    this.sky.use()
    this.environment(this.sky,time,light)
    this.sky.vec3('uForward',forward)
    this.sky.vec3('uRight',right.map(v=>v*tan*w/h))
    this.sky.vec3('uUp',up.map(v=>v*tan))
    g.drawArrays(g.TRIANGLES,0,3)
    this.scene.use()
    this.draw(transparent,this.scene,planes)
    if(camera.room?.polished){
      // El suelo translúcido no deja profundidad. Sin ella, el sombreado de
      // contacto dibuja el relieve de la sala reflejada debajo.
      g.colorMask(false,false,false,false)
      this.draw(transparent.filter(o=>o.floor).map(o=>({...o,blend:false})),this.scene,planes)
      g.colorMask(true,true,true,true)
    }
    if(this.multi){
      // El humo y el acabado leen color y profundidad ya resueltos.
      g.bindFramebuffer(g.READ_FRAMEBUFFER,this.multi.fb)
      g.bindFramebuffer(g.DRAW_FRAMEBUFFER,this.buffer)
      g.blitFramebuffer(0,0,w,h,0,0,w,h,g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT,g.NEAREST)
      g.invalidateFramebuffer(g.READ_FRAMEBUFFER,[g.COLOR_ATTACHMENT0,g.DEPTH_ATTACHMENT])
      g.bindFramebuffer(g.FRAMEBUFFER,this.buffer)
    }
    g.disable(g.DEPTH_TEST)
    const humo=this.humo && this.drawSmoke(this.humo,{eye,forward,right:right.map(v=>v*tan*w/h),up:up.map(v=>v*tan),
      matrix,near,shadow:shadowMatrix},light,time,true)

    g.bindFramebuffer(g.FRAMEBUFFER,null)
    g.viewport(0,0,w,h)
    g.bindVertexArray(this.empty)
    this.bindTexture(0,this.rgb)
    this.bindTexture(1,this.zbuffer)
    this.finish.use()
    this.finish.int('uScene',0)
    this.finish.int('uDepth',1)
    this.finish.int('uHayHumo',humo?1:0)
    this.finish.int('uHumo',10)
    if(humo)this.bindTexture(10,this.nube.imagen)
    this.finish.vec2('uPixel',1/w,1/h)
    const depth=dot(forward,dir)
    this.finish.vec4('uSunScreen',.5+.5*dot(right,dir)/(depth*tan*w/h),.5+.5*dot(up,dir)/(depth*tan),depth,camera.room || camera.studio?0:1-light.night)
    this.finish.float('uNight',light.night)
    this.finish.float('uNear',near)
    this.finish.float('uQuality',this.quality)
    g.drawArrays(g.TRIANGLES,0,3)
  }
}
