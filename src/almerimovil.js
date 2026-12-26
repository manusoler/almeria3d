import { letters } from './lettering.js'
import { paño, reja } from './levante-arquitectura.js'
import { M } from './mesh.js'

const ciruela=0x8a4079,morado=0x592c56,negro=0x28272c,piedra=0xc6bdb0
const aluminio=0xbbb2a5,blanco=0xf5ebdf

// Dos toldos independientes llegan a la esquina. La inscripción
// central queda a la vista entre las lonas del lado de la Rambla.
function toldo(m,x,w,y,detalle){
  const n=detalle?Math.floor(w/.176):1,d=w/n
  const p=(u,v)=>[u,y-v*1.229,.133+v*1.154]
  for(let i=0;i<n;i++){
    const u=x+i*d-w/2,v=u+d*(detalle?.82:1)
    m.quad(p(u,0),p(u,1),p(v,1),p(v,0),0xc9a288,M.cloth)
    if(detalle)m.quad(p(v,0),p(v,1),p(u+d,1),p(u+d,0),0x6a483d,M.cloth)
  }
  m.box(x,y-1.231,1.284,w,.078,.073,0x896957,M.metal)
  if(detalle)for(const s of [-1,1]){
    const a=x+s*(w/2-.138)
    m.tube([a,y-1.436,.096],p(a,1),.027,.027,aluminio,M.metal,4,false)
  }
}

function vitrina(m,x,w,base,h,detalle){
  const y=base+.958,alto=h-y-.25
  paño(m,x,y+alto/2,.055,w,alto,negro,M.metal)
  paño(m,x,y+alto/2,.074,w-.184,alto-.15,0xb1a7aa,M.grocers,[.017,.759,.986,.969])
  m.box(x,y-.176,.123,w,.349,.256,blanco,M.marble)
  paño(m,x,y-.509,.051,w-.318,.301,0x585452,M.shutter,[0,0,w,.69])
  paño(m,x,y+.159,.113,w-.16,.254,blanco,M.metal)
  if(detalle)for(let k=-2;k<=2;k++){
    const a=x+k*w*.192
    paño(m,a,y+.191,.127,w*.133,.063,k%2?0xb23337:0x68479c,M.metal)
    paño(m,a,y+.11,.132,w*.103,.034,0x6a5353,M.metal)
    m.box(a,y+alto/2,.103,.043,alto,.086,aluminio,M.metal)
  }
  if(detalle){
    const texto='SERVICIOS TELEFÓNICOS'
    paño(m,x,y+.418,.153,w-.16,.254,morado,M.metal)
    letters(m,texto,[x,y+.423,.165],[1,0],w-.437,.206,blanco)
  }
  toldo(m,x,w+.355,h-.168,detalle)
}

function bandera(m,x,y,detalle){
  m.box(x,y,.467,.11,1.21,.879,blanco,M.metal)
  for(const s of [-1,1]){
    const label=(txt,dy,h,c)=>letters(m,txt,[x+s*.078,y+dy,.467],[0,-s],.802,h,c)
    label('SERVICIOS',-.208,.142,negro)
    label('TELEFÓNICOS',-.367,.131,negro)
    if(detalle){
      m.box(x+s*.065,y+.21,.467,.031,.436,.24,morado,M.metal)
      m.box(x+s*.089,y+.24,.467,.023,.278,.175,0xe3d6c9,M.glass)
    }
  }
}

export function bajo99({m,w,nivel,y}){
  paño(m,0,(y+nivel)/2,0,w,nivel-y,ciruela,M.plaster)
  paño(m,0,y+.529,.029,w,1.058,piedra,M.marble,[0,0,w/3,.512])
  m.box(0,nivel-.092,.062,w,.182,.199,negro,M.metal)
}

export function almerimovil(m,t,w,h,detalle){
  const d=w/3
  for(const s of [-1,1])vitrina(m,d*s,d-.815,.293*s,h,detalle)
  const a=h-.837
  paño(m,0,a/2-.048,.068,d-.103,a+.096,aluminio,M.metal)
  paño(m,0,a/2,.087,d-.254,a-.114,blanco,M.grocers,[.003,.757,.994,.99])
  m.box(0,h-.447,.138,d-.062,.676,.271,0x392136,M.metal)
  letters(m,t.title,[0,h-.449,.287],[1,0],d-.485,.582,blanco,null,M.backlit)
  m.box(0,.154,.144,d-.171,.18,.314,piedra,M.marble)
  if(detalle){
    paño(m,0,1.321,.109,1.957,2.24,0x948f88,M.grocers,[.358,.775,.646,.995])
    for(const s of [-1,1]){
      m.box(.987*s,a/2,.15,.071,a,.127,aluminio,M.metal)
      m.box(.912*s,1.181,.231,.048,.719,.072,aluminio,M.chrome)
      m.box((d/2-.364)*s,1.323,.111,.516,2.129,.098,blanco,M.metal)
      for(let j=0;j<7;j++)paño(m,(d/2-.364)*s,.509+j*.259,.183,.394,.174,[0xecc662,morado,0xb64d34][j%3])
    }
    const x=w/2-.18
    m.box(x,h-.537,.369,.111,.092,.777,negro,M.metal)
    m.tube([x-.056,h-.494,.81],[x+.056,h-.494,.81],.383,.383,blanco,M.metal,16)
    m.tube([x-.072,h-.391,.81],[x+.072,h-.391,.81],.151,.151,0xc02e35,M.metal,12)
  }
  return true
}

export function vuelta99(datos){
  bajo99(datos)
  const {m,w,nivel,cota,detalle}=datos
  const x=w/2-2.438
  paño(m,1.267-w/2,(nivel+datos.y)/2,.035,2.534,nivel-datos.y,0xe6dbcf,M.marble)
  vitrina(m,x,3.713,cota(x),nivel-.122,detalle)
  bandera(m,x-2.067,nivel-.785,detalle)
}

export function puerta59(m,t,w,h,detalle){
  const a=h-.439
  paño(m,0,a/2,.069,w,a,0x2d3031,M.glass)
  reja(m,0,a/2,.097,w-.133,a,0x777671)
  for(const y of [.416,a*.437,a*.787])m.box(0,y,.126,w,.103,.087,aluminio,M.metal)
  const x=w/2+.209
  paño(m,x,2.125,.074,.339,.245,0x423e38,M.marble)
  letters(m,t.number,[x,2.125,.091],[1,0],.288,.223,blanco)
  if(detalle)m.box(-x,1.308,.099,.156,.418,.119,aluminio,M.metal)
  return true
}
