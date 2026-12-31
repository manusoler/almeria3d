import { masonry } from './architecture.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose, TAU } from './math.js'
import { M } from './mesh.js'
import { arcoPiedra, arena, bronce, caliza, clara } from './catedral-piedra.js'

const piedra=0xfff8ec,borde=7.425,fondo=1.394,radio=.918,centro=24.995
const metal=0x81745c,madera=0x794329

function campana(m,x,y,z,r){
  const h=y+2.077*r
  m.box(x,h,z,r*2.634,.111,.117,bronce,M.metal)
  m.box(x,h+.19*r,z,r*.839,r*.921,r*.558,madera,M.iroko)
  m.box(x,h-.087,z,.992*r,.442*r,r*.574,bronce,M.metal)
  const perfil=[[0,.987],[.11,1],[.216,.905],[.53,.68],[1.23,.54],[1.49,.427],[1.596,.198]]
  m.loft(perfil.map(([v,u])=>[y+r*v,r*u,r*u,x,z]),metal,M.metal,14)
  m.post(x,y+.131*r,z,.071*r,r*.996,0xc0a466,M.metal,14,.983*r)
  m.post(x,y-.354*r,z,.563*r,.061,bronce,M.metal,6)
  m.ellipsoid(x,y-.359*r,z,r*.171,r*.189,r*.171,bronce,M.metal,8,4)
}

function reloj(m){
  for(const [z,r,c,mat] of [[.042,1.091,arena,M.marble],[.097,.988,bronce,M.metal],[.145,radio,0xf6f1df,M.lamp]]){
    m.tube([0,centro,borde+z-.095],[0,centro,borde+z],r,r,c,mat,32)
  }
  for(const [i,n] of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].entries()){
    const a=TAU*i/12,x=Math.sin(a),y=Math.cos(a)
    paño(m,.863*x,centro+.863*y,borde+.153,.059,.053,bronce)
    letters(m,n,[x*.689,centro+y*.689,borde+.161],[1,0],.334,.238,0x231e21)
  }
}

// Dos campanas horarias en una espadaña con volutas, remate curvo,
// cruz y veleta sobre el lienzo que da a la plaza.
function espadaña(m){
  for(const s of [-1,1]){
    const x=s*1.666
    masonry(m,x,27.063,0,1.264,4.323,1.348,piedra,M.ashlar,4)
    for(const [y,h,w] of [[27.456,.961,1.798],[31.24,.283,1.523],[31.451,.158,1.625]])
      m.box(x,y,.031,w,h,1.656,caliza,M.marble)
    const p=(j,d)=>[s*(2.125+1.245*Math.cos(j*Math.PI/14)**2),28.283+2.324*j/7,d]
    for(let i=0;i<7;i++){
      const a=p(i,.54),b=p(i+1,.54)
      m.quad([s*2.061,a[1],.54],a,b,[s*2.061,b[1],.54],clara,M.marble,undefined,[0,0,1])
      m.quad(a,p(i,-.54),p(i+1,-.54),b,arena,M.marble)
    }
    m.tube([s*3.108,28.511,-.52],[s*3.108,28.511,.59],.644,.638,caliza,M.marble,14)
    m.tube([s*3.108,28.511,.522],[s*3.108,28.511,.671],.318,.239,arena,M.marble,12)
    m.box(s*3.048,27.472,0,1.364,.885,1.115,clara,M.marble)
    m.box(x,29.656,.699,.374,2.77,.116,clara,M.marble)
    m.box(x,32.029,.008,1.204,1.054,1.365,arena,M.marble)
  }
  arcoPiedra(m,0,31.277,-.663,1.032,1.046,1.362,caliza)
  for(const r of [1.046,1.882,2.218])arcoPiedra(m,0,31.277,.638,r,.135,.188,clara)
  m.box(0,33.716,0,1.297,.483,1.132,caliza,M.marble)
  m.post(0,33.893,0,.371,.48,clara,M.marble,8,.28)
  m.post(0,34.232,0,2.462,.061,bronce,M.metal,6)
  m.box(0,36.211,0,1.695,.071,.061,bronce,M.metal)
  m.tri([-.767,35.713,0],[-.767,35.115,0],[.419,35.367,0],bronce,M.metal)
  m.box(0,35.392,0,2.198,.064,.063,bronce,M.metal)
  campana(m,0,28.028,0,.716)
  campana(m,0,30.553,0,.461)
}

// Ocho vanos, tres hacia el este y otros tres hacia el norte.
// El del centro es más alto y arranca del alféizar inferior.
function cuerpo(m,cara){
  const triple=cara===2 || cara===3,d=borde-fondo/2
  let l=-borde
  for(const x of triple?[-3.074,0,3.074]:[0]){
    const r=triple?x?.646:.849:.645,h=triple?x?22.341:23.011:22.265
    const base=triple?x?18.997:18.721:18.728
    masonry(m,(l+x-r)/2,18.066,d,x-r-l,8.253,fondo,piedra,M.ashlar,4.791)
    masonry(m,x,18.066,d,2*r,base-18.066,fondo,piedra,M.ashlar,4.791)
    if(triple){
      const p=i=>[x+Math.cos(i*Math.PI/12)*r,h+Math.sin(i*Math.PI/12)*r,borde]
      for(let j=0;j<12;j++){
        const a=p(j),b=p(j+1)
        m.quad(b,a,[a[0],26.331,borde],[b[0],26.331,borde],piedra,M.ashlar,
          [a[0]/4.79,0,b[0]/4.79,(26.331-a[1])/4.79])
        m.quad(a,[a[0],a[1],borde-fondo],[b[0],b[1],borde-fondo],b,arena,M.marble)
      }
    }else masonry(m,x,h,d,r*2,26.332-h,fondo,piedra,M.ashlar,4.791)
    // Seis litúrgicas. La pequeña de Oliveros va bajo la Gorda.
    if(cara===3 || cara===2 && x)campana(m,x,x?20.331:20.844,d,x?.478:.712)
    if(cara===3 && !x)campana(m,0,19.173,d,.321)
    paño(m,x,(h+base)/2,borde-fondo+.03,r*2,h-base,bronce,M.rail,[0,0,2,2])
    for(const s of [-1,1])m.box(x+s*(r+.256),22.433,borde,.494,.124,.23,caliza,M.marble)
    l=x+r
  }
  masonry(m,(l+borde)/2,18.066,d,borde-l,8.253,fondo,piedra,M.ashlar,4.791)
  if(cara!==3)return
  reloj(m)
  m.at(pose(0,0,borde-.773),()=>espadaña(m))
}

// Torre maciza de sillería con la cámara de campanas realmente calada.
export function torreCatedral(m){
  masonry(m,0,-1.451,0,borde*2,19.71,borde*2,piedra,M.ashlar,4.791)
  for(const [y,h,w] of [[.65,.23,.093],[17.497,.216,.127],[17.773,.281,.274],
    [18.049,.198,.364],[18.237,.19,.175],[26.229,.254,.187],[26.467,.216,.304],[26.686,.221,.43]]){
    const d=(borde+w)*2
    m.box(0,y,0,d,h,d,caliza,M.marble)
  }
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
    cuerpo(m,i)
    for(const [y,w,h] of [[6.51,.419,1.243],[11.252,.924,1.358]]){
      paño(m,0,y,borde+.023,w+.119,h+.167,arena,M.marble)
      paño(m,0,y,borde+.042,w,h,bronce,M.window)
      m.box(0,y-h*.5,borde+.035,w+.126,.091,.114,arena,M.marble)
    }
    if(i===3){
      for(const s of [-1,1])masonry(m,s*(borde+1.453)/2,26.714,borde-.182,borde-1.446,1.223,.43,piedra,M.ashlar,4.5)
      paño(m,0,27.327,borde+.142,2.913,1.215,bronce,M.rail,[0,0,3,1])
    }else masonry(m,0,26.714,borde-.182,borde*2,1.223,.43,piedra,M.ashlar,4.5)
    m.box(borde-.282,28.086,borde-.282,.691,.416,.691,clara,M.marble)
    m.ellipsoid(borde-.282,28.507,borde-.282,.276,.314,.276,caliza,M.marble,8,4)
  })
}

export function agujasCatedral(world,[x,z],y,yaw,escala){
  return world.clock(x,y+escala*centro,z,escala*(borde+.197),yaw-Math.PI/2,escala*radio)
}
