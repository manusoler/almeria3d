import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const salmon=0xe6b28f,crema=0xffedd7,blanco=0xf5f2e9,forja=0x333139
const barro=0xad7870,trama=0xa57066,hoja=0x553b39,vidrio=0x5c6268
const vuelo=1.046,radio=.683

// El balcón dobla en cuarto de círculo sólo por la izquierda. Los
// tres tubos de la baranda siguen la misma curva hasta la pared.
function balcon(m,l,r,y,detalle){
  const n=detalle?8:4
  const borde=[[l,.027]]
  for(let i=0;i<=n;i++){
    const a=i*Math.PI/(2*n)
    borde.push([l+radio*(1-Math.cos(a)),vuelo-radio*(1-Math.sin(a))])
  }
  borde.push([r,vuelo],[r,.027])
  for(let i=1;i<borde.length;i++){
    const [x,z]=borde[i-1],[u,v]=borde[i]
    const pt=t=>[x,y+t,z],fin=t=>[u,y+t,v]
    m.quad(pt(0),fin(0),fin(.679),pt(.679),salmon,M.plaster)
    m.quad(pt(.679),fin(.679),fin(.756),pt(.756),crema,M.marble)
    const centro=[(l+r)/2,y,.024]
    m.tri(centro,fin(0),pt(0),salmon,M.plaster,[0,-1,0])
    m.tri([centro[0],y+.756,.024],pt(.756),fin(.756),crema,M.marble,[0,1,0])
    for(const t of detalle?[.823,.964,1.119]:[1.096])
      m.tube(pt(t),fin(t),.02,.02,forja,M.metal,4,false)
    if(i===n+2 || i===2 || i===n+3){
      const k=Math.ceil(Math.hypot(u-x,v-z)/1.179)
      for(let j=0;j<=k;j++)
        m.box(x+(u-x)*j/k,y+.938,z+(v-z)*j/k,.031,.391,.036,forja,M.metal)
    }
  }
}

function cristal(m,x,y,z,w,h,n,detalle,rombos){
  ventana(m,x,y+h/2,z,w,h,blanco,rombos?0x9ea5a8:0x778387,detalle,n)
  if(!detalle)return
  if(!rombos){
    paño(m,x,y+h-.239,z+.097,w-.091,.481,0xe3ddd6,M.shutter)
    return
  }
  const d=(w-.117)/n,b=y+h-.378
  m.box(x,b-.247,z+.097,w,.053,.069,blanco,M.metal)
  for(let i=0;i<n;i++){
    const a=x+(i+.5-n/2)*d
    for(const s of [-1,1])for(const t of [-1,1]){
      const p=[a,b+.223*s,z+.101],q=[a+d*.431*t,b,z+.101]
      m.tube(p,q,.022,.022,blanco,M.metal,4,false)
    }
  }
}

function mirador(m,x,y,w,h,detalle,rombos){
  const d=vuelo-.077
  m.box(x,y+h/2,d/2,w,h,d,barro,M.buffBrick)
  cristal(m,x,y+.776,d+.018,w-.39,h-1.163,4,detalle,rombos)
  for(const s of [-1,1]){
    m.at(pose(x+s*w/2,0,d*.454,-s*Math.PI/2),()=>{
      cristal(m,0,y+.788,.027,d*.737,h-1.175,1,detalle,rombos)
    })
  }
  m.box(x,y+h-.218,d/2,w+.024,.416,d+.069,salmon,M.plaster)
  m.box(x,y+h-.397,d/2,w+.106,.107,d+.184,crema,M.marble)
}

function contraventana(m,x,y,w,h,detalle,abierta){
  ventana(m,x,y+h*.5,.062,w,h,blanco,vidrio,detalle,2,true)
  for(const s of [-1,1]){
    const a=x+s*(w/2+.013)
    const t=-s*(abierta?1.376:.943)
    m.at(pose(a,y,.126,t),()=>{
      const u=-s*.183
      paño(m,u,h/2,.055,.366,h,hoja,M.shutter,[0,0,.517,h])
      m.box(u,h/2,.022,.377,h,.049,hoja,M.iroko)
      if(!detalle)return
      for(const b of [.032,h*.52,h-.032])m.box(u,b,.06,.381,.054,.062,hoja,M.iroko)
      for(const j of [-1,1])m.box(u+j*.167,h/2,.061,.034,h,.046,0x483435,M.iroko)
    })
  }
}

// Dos paños casi iguales. En el cuerpo derecho las hojas bajas dejan
// paso a persianas. Arriba hay cuatro balconeras por vivienda.
export function casaLangle(m,inicio,fin,nivel,top,detalle){
  const w=(fin-inicio)*.5,h=(top-nivel-.482)/2
  for(let j=0;j<2;j++){
    const l=inicio+j*w,r=l+w
    const a=w*.677,c=l+a/2
    for(let i=0;i<2;i++){
      const y=nivel+i*h,n=i?4:2,d=a/n
      paño(m,c,y+h*.483,.027,a-.163,h-.776,trama,M.buffBrick,[0,0,a*.375,h*.365])
      m.box(c,y+h-.432,.081,a-.16,.118,.254,crema,M.marble)
      for(let k=0;k<n;k++){
        const x=l+d*(k+.5),b=y+.741,alto=h-1.227
        if(!i && j)cristal(m,x,b,.078,1.638,alto,2,detalle,false)
        else contraventana(m,x,b,i?.909:1.398,alto,detalle,i || !k)
      }
      mirador(m,r-(w-a)/2-.071,y,w-a-.071,h,detalle,i || !j)
      balcon(m,l+.069,r-.071,y,detalle)
    }
    m.box(r-.135,(nivel+top)/2,.101,.078,top-nivel,.104,0xb47f62,M.metal)
  }
  const x=(inicio+fin)/2
  m.box(x,top-.262,.081,fin-inicio,.382,.232,salmon,M.plaster)
  m.box(x,top-.416,.139,fin-inicio+.044,.101,.352,crema,M.marble)
  m.box(x,top-.047,.128,fin-inicio+.097,.121,.378,blanco,M.marble)
}
