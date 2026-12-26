import { exposicion, maniqui } from './escaparate-moda.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M, UP } from './mesh.js'

const gris=0x9ca39e,negro=0x302d2e,cal=0xf9f4e3,acero=0xb3ada3
const turquesa=0x23bdbd,oliva=0x2d5948

function banderola(m,x,y,nombre,color,boutique){
  m.box(x,y,.489,.093,.494,.63,boutique?cal:color,M.metal)
  for(const s of [-1,1]){
    const texto=(t,h)=>letters(m,t,[x+s*.054,y+h,.489],[0,-s],.596,.165,
      boutique?negro:cal,null,boutique?M.decal:M.backlit)
    if(boutique){
      texto('BOUTIQUE',.072)
      texto('LABELLA',-.072)
    }else texto(nombre,0)
    m.box(x,y+s*.247,.479,.128,.029,.708,acero,M.metal)
  }
}

function vestido(m,x,y,color){
  m.tube([x,y,.179],[x,y+.136,.179],.012,.013,acero,M.metal,5)
  m.quad([x-.238,y-1.339,.227],[x+.239,y-1.339,.227],[x+.156,y-.495,.227],[x-.155,y-.495,.227],color,M.cloth)
  for(const s of [-1,1]){
    m.quad([x,y-.498,.23],[x+s*.15,y-.523,.23],[x+s*.234,y-.086,.23],[x,y,.23],color,M.cloth)
    m.quad([x+s*.188,y-.341,.229],[x+s*.31,y-.228,.229],[x+s*.234,y-.086,.229],[x+s*.156,y-.116,.229],color,M.cloth)
  }
  m.tri([x-.127,y-.037,.24],[x,y-.353,.24],[x+.125,y-.037,.24],negro)
  m.box(x,y-.497,.229,.327,.055,.037,0x6a462e,M.leather)
}

// El pasillo conserva bajos sin abrir. Cada escaparate lleva su cerco,
// no hay obstáculos en el eje y las banderolas quedan sobre el paso.
function local(m,w,k,detalle){
  const entre=k===7,boutique=k===22,cerrado=k%4===0 || k===21 || k===6
  const d=w-.116,alto=2.408
  paño(m,0,1.228,.009,w,3.376,negro,M.metal)
  if(cerrado){
    paño(m,0,1.096,.037,d,2.553,k%3?0xb7ada2:0xbfc4bd,M.shutter,[0,0,d*.473,2.63])
    if(detalle)m.box(0,.224,.056,d,.084,.085,gris,M.metal)
  }else if(entre || boutique){
    exposicion(m,0,d,alto,entre?2:1,false)
    if(detalle){
      if(entre){
        maniqui(m,-.967,3,0xe6c7a8,0x423a31)
        paño(m,.934,1.017,.055,1.075,2.321,cal)
        for(let i=0;i<3;i++)vestido(m,.591+i*.323,1.871+i*.026,[0x412d22,0xc09864,0xbf523b][i])
        m.box(.916,2.036,.208,1.311,.038,.061,acero,M.chrome)
      }else{
        m.box(0,2.088,.18,2.798,.046,.048,acero,M.metal)
        for(let j=0;j<5;j++)vestido(m,(j-2)*.516,1.962,[0xc69447,0x667454,0xfa7a20,0xffdbb7,0x683524][j])
      }
    }
  }else{
    const fotos=k===10,fila=(k*7%4)*.25
    paño(m,0,1.101,.023,d,2.561,0xe7d5bb,fotos?M.services:M.showcase,[.168,fila+.006,.83,fila+.246])
    if(detalle && k%5===1)maniqui(m,-.918,k)
    if(fotos){
      m.box(-.65,1.197,.092,1.846,2.516,.109,oliva,M.metal)
      letters(m,'FOTOS',[-.65,1.637,.153],[1,0],1.496,.413,cal)
      letters(m,'CARNET',[-.65,1.257,.153],[1,0],1.569,.388,cal)
    }
  }
  for(const s of [-1,1])m.box(s*(w-.081)/2,1.209,.067,.088,3.252,.146,negro,M.metal)
  m.box(0,2.587,.063,w,.372,.16,negro,M.metal)
  m.box(0,.021,.074,w,.298,.164,acero,M.metal)
  if(!cerrado && detalle){
    for(const s of [-1,1])m.box(s*.594,1.142,.092,.057,2.541,.149,negro,M.metal)
    m.box(-.482,1.137,.186,.035,.555,.102,acero,M.chrome)
    m.box(0,2.399,.121,d-.084,.038,.108,cal,M.light)
  }
  if(entre || boutique || k===10 || k===18){
    const nombre=entre?'ENTREPITAS':boutique?'BOUTIQUE LABELLA':k===18?'MODA':'CARNET'
    const color=entre?turquesa:boutique?0x574356:oliva
    letters(m,nombre,[0,2.563,.163],[1,0],w-.437,.364,entre?turquesa:cal,null,M.backlit)
    if(detalle)banderola(m,(boutique?1:-1)*w*.428,2.406,nombre,color,boutique)
    if(entre)letters(m,nombre,[-1.344,.731,.251],[1,0],1.211,.222,turquesa,null,M.backlit)
  }
}

function indicar(m,u,y){
  m.box(u,y,.012,.123,.366,2.152,oliva,M.metal)
  for(const s of [-1,1]){
    const calle=s>0?'PASEO DE ALMERÍA':'REYES CATÓLICOS'
    letters(m,calle,[u+s*.073,y,0],[0,-s],1.984,.246,cal,null,M.backlit)
  }
}

export function interiorAvenida(m,{a,d,giro,radio,pie,alto,inicio,fin},detalle){
  m.at(pose(a[0],0,a[1],giro),()=>{
    const n=15
    for(const s of [-1,1]){
      const z=radio*s,u=inicio*z,w=(d+fin*z-u)/n
      for(let j=0;j<n;j++){
        const x=u+(j+.5)*w
        m.at(pose(x,pie(x),z,s<0?0:Math.PI),()=>local(m,w,j+(s>0?n:0),detalle))
      }
    }
    const punto=(x,z,h)=>[x+z*(x===0?inicio:x===d?fin:0),pie(x)+h,z]
    const baldosas=detalle?68:18
    for(let i=0;i<baldosas;i++){
      const l=i*d/baldosas,r=(i+1)*d/baldosas,centro=(l+r)/2
      const banda=(a,b,h,color,mat,techo=false)=>{
        const [u,v]=techo?[b,a]:[a,b]
        m.quad(punto(l,v,h),punto(r,v,h),punto(r,u,h),punto(l,u,h),color,mat,
          [l/2,u/2,r/2,v/2],techo?[0,-1,0]:UP)
      }
      banda(-radio,radio,0,i%2?0xd4d8cb:0xd9dbd2,M.marble)
      banda(-radio,radio,alto,0xe4e1d3,M.plaster,true)
      if(!detalle)continue
      for(const s of [-1,1]){
        banda(s*1.347,s*1.357,.006,gris,M.metal)
        banda(s*.39,s*.407,alto-.009,gris,M.metal,true)
      }
      m.box(centro,pie(centro)+alto-.021,0,.026,.025,radio*2,gris,M.metal)
      if(i%2===0){
        const z=i%4?.751:-.751
        m.box(centro,pie(centro)+alto-.039,z,.675,.075,.688,acero,M.metal)
        m.box(centro,pie(centro)+alto-.082,z,.568,.021,.581,cal,M.light)
      }
    }
    for(const u of [1.12,d-1.42])indicar(m,u,pie(u)+alto-.203)
  })
}
