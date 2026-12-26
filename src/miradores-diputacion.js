import { letters } from './lettering.js'
import { columna, oculo } from './portadas.js'
import { arco, paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const hierro=0x262628,blanco=0xfffcf4,crema=0xeed6aa,piedra=0xc9a574

// El motivo en aspa se repite en los paños curvos del mirador, las
// balconadas rectas y las rejas de los antepechos de Navarro Rodrigo.
export function forjaLirola(m,x,y,z,w,h,detalle){
  if(!detalle){
    paño(m,x,y,z,w,h,hierro,M.rail,[0,0,w*.66,1])
    paño(m,x,y+h/2,z+.01,w,.047,hierro,M.metal)
    return
  }
  for(const s of [-1,1])paño(m,x,y+s*(h/2-.022),z,w,.047,hierro,M.metal)
  const n=Math.max(1,Math.round(w/.429)),d=w/n
  for(let i=0;i<n;i++){
    const u=x-w/2+i*d
    for(const s of [-1,1]){
      const a=s*h*.46
      m.at(pose(u+d/2,y,z,0,0,Math.atan2(2*a,d)),()=>{
        paño(m,0,0,.006,Math.hypot(d,a*2),.024,hierro,M.metal)
      })
    }
    const p=j=>[u+d*(.5+.323*Math.cos(j*Math.PI/4)),y+h*.217*Math.sin(j*Math.PI/4),z+.016]
    for(let j=0;j<8;j++){
      const a=p(j),b=p(j+1)
      const dentro=([t,v])=>[.832*t+.168*(u+d/2),.832*v+.168*y,z+.017]
      m.quad(a,b,dentro(b),dentro(a),hierro,M.metal)
    }
    paño(m,u,y,z+.014,.032,h,hierro,M.metal)
  }
  paño(m,x+w/2,y,z+.014,.032,h,hierro,M.metal)
}

function timpanillo(m){
  oculo(m,0,4.274,.154,.83,crema,blanco,true,true)
  const lema='DIPUTACION PROVINCIAL'
  for(let i=0;i<lema.length;i++){
    const a=1.441*(2*i/(lema.length-1)-1)
    m.at(pose(.701*Math.sin(a),4.274+.701*Math.cos(a),.181,0,0,-a),()=>{
      letters(m,lema[i],[0,0,0],[1,0],.089,.223,hierro)
    })
  }
  // Cruz de San Jorge, bordura del escudo y remate dorado.
  paño(m,0,4.592,.187,.404,.386,0x854939)
  paño(m,0,4.592,.193,.33,.31,0xfffcf1)
  paño(m,0,4.592,.203,.32,.057,0xa52b26)
  paño(m,0,4.592,.203,.056,.298,0xa52b26)
  for(const u of [-.137,0,.137])m.ellipsoid(u,4.81,.218,.048,.052,.026,0xd79337,M.metal,5,3)
  for(const s of [-1,1])columna(m,s*.998,1.254,.176,3.015,.113,crema,true)
}

// Remate acristalado del mirador. Los dos cuartos del abanico llevan
// listones oblicuos, mientras la franja del centro sube en espiga.
function junquillo(m,x,y,u,v,z,ancho){
  m.at(pose((x+u)/2,(y+v)/2,z,0,0,Math.atan2(v-y,u-x)),()=>{
    paño(m,0,0,0,Math.hypot(u-x,v-y)+.009,ancho,blanco)
  })
}

function arcoRebajado(m,w,y,h){
  const punto=(i,t)=>[w*Math.sin(i*Math.PI/14),y+(h+t)*Math.cos(i*Math.PI/14)+t,.064]
  for(let i=-7;i<7;i++)m.quad(punto(i,0),punto(i+1,0),punto(i+1,.014),punto(i,.014),blanco)
}

function abanico(m,w){
  const r=w*.465,y=9.696,h=.393
  arcoRebajado(m,r,y,h)
  paño(m,0,y+.199,.074,.035,h,blanco)
  for(const s of [-1,1]){
    const x=r*s
    junquillo(m,0,y,x*.691,y+h*.724,.067,.039)
    for(let i=1;i<=7;i++){
      const t=i/8
      junquillo(m,0,y+t*h*.955,x*.662*t,y+t*h*.67,.061,.014)
      const u=x*(.16+.836*t),a=Math.asin(.553*t+.062)
      junquillo(m,u,y,x*Math.sin(a),y+h*Math.sin(a),.059,.024)
    }
  }
  arco(m,0,y,.077,.081,.035,blanco,7)
}

function vidrio(m,w,j,detalle){
  const c=Math.abs(j)===2?0xa38c65:j%2?0x786f62:0x626368
  paño(m,0,8.468,-.032,w+.01,3.352,c,M.window)
  for(const v of [6.826,9.362,9.681,10.116])paño(m,0,v,.021,w+.024,.092,blanco)
  paño(m,-w/2,8.47,.043,.088,3.324,blanco)
  if(!detalle)return
  const n=j===0 || Math.abs(j)===4?4:2
  for(let i=1;i<n;i++)paño(m,(i/n-.5)*w,8.09,.028,j%2?.022:.054,2.52,blanco)
  for(let i=1;i<5;i++)paño(m,0,6.826+i*.505,.021,w,.016,blanco)
  for(const y of [6.896,9.284,9.757])paño(m,0,y,.052,w+.018,.025,blanco)
  for(const y of [6.823,9.36,9.69,10.104])paño(m,-w/2,y,.082,.129,.117,blanco)
  const k=w>1.4?2:1,d=w/k
  for(let i=0;i<k;i++){
    const x=(i+.5)*d-w*.5
    m.at(pose(x,0,0),()=>{
      if(d>.473){
        arco(m,0,9.422,.064,.071,.021,blanco,7)
        for(const s of [-1,1])paño(m,s*d*.211,9.516,.044,.024,.242,blanco)
      }
      if(!j)abanico(m,d)
      else{
        paño(m,0,9.891,.022,.035,.416,blanco)
        arcoRebajado(m,d*.476,9.928,.109)
      }
    })
  }
}

// La fila de modillones y el pretil siguen también la curva de la galería.
function alero(m,w,detalle){
  m.box(0,10.265,-.967,w+.047,.197,2.188,crema,M.marble)
  paño(m,0,10.758,-.303,w+.213,1.103,piedra,M.marble)
  m.box(0,11.021,-.977,w+.133,.215,2.192,crema,M.marble)
  paño(m,0,11.494,-.115,w+.037,.799,piedra,M.marble)
  m.box(0,11.781,-.924,w+.068,.121,1.836,crema,M.marble)
  if(!detalle)return
  const n=Math.max(1,Math.round(w/.391)),d=w/n
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*w
    m.box(x,10.779,-.106,.151,.269,.401,piedra,M.marble)
    paño(m,x,10.812,.112,.166,.089,crema)
    arco(m,x,11.326,.025,d*.311,.052,crema,6)
    for(const s of [-1,1])paño(m,x+s*(d*.311+.026),11.277,.026,.051,.121,crema)
  }
  for(const h of [11.154,11.662])paño(m,0,h,.024,w+.041,.081,crema)
}

// Envolvente circular sobre los dos chaflanes. La carpintería sigue
// las cuerdas del arco. Los tramos de los extremos vuelven a la pared.
export function miradorLirola(m,ancho,izquierda,detalle){
  if(izquierda && detalle)timpanillo(m)
  const r=3.328,altura=5.864,vuelo=ancho*.5+.186
  const p=t=>[r*Math.sin(t),vuelo-r*(1-Math.cos(t))]
  const pasos=[-.778,-.526,-.294,-.201,.201,.294,.526,.778].map(p)
  for(const s of [-1,1]){
    const [x,z]=p(.778*s)
    const v=[x+s*1.036,z-1.026]
    if(s<0)pasos.unshift(v)
    else pasos.push(v)
  }
  const centro=(pasos.length-2)*.5
  for(let i=1;i<pasos.length;i++){
    const [x,z]=pasos[i-1],[u,v]=pasos[i]
    const w=Math.hypot(u-x,v-z),j=i-1-centro
    m.at(pose((x+u)/2,0,(z+v)/2,Math.atan2(v-z,u-x)),()=>{
      m.box(0,altura-.139,-.981,w+.068,.279,2.089,crema,M.marble)
      m.box(0,altura-.247,-.081,w+.071,.091,.249,piedra,M.marble)
      paño(m,0,6.318,-.093,w+.052,.962,j%2?0x685538:0x433e36,M.window)
      forjaLirola(m,0,6.324,.043,w+.012,.942,detalle)
      vidrio(m,w,j,detalle)
      alero(m,w,detalle)
      if(Math.abs(j)===4){
        const s=Math.sign(j)
        m.at(pose(w*s/2,0,0,s*Math.PI/2),()=>{
          paño(m,-.662*s,8.47,0,1.324,3.36,0x6a6561,M.window)
          m.box(0,7.99,0,.101,4.36,.091,blanco)
          for(const y of [6.827,9.368,10.145])m.box(-.643*s,y,0,1.31,.074,.075,blanco)
        })
      }
      if(detalle && j%2===0){
        m.box(0,5.471,-.429,.297,.283,.671,piedra,M.marble)
        m.tube([0,5.09,-1.067],[0,5.596,-.245],.103,.19,crema,M.marble,7)
      }
    })
  }
}
