import { letters } from './lettering.js'
import { contorno, frente, paño, reja, volumen } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { offset, pose } from './math.js'
import { brasero, medrano } from './meson-altamira.js'
import { M } from './mesh.js'
import { apoyar } from './pares-altamira.js'

const cal=0xfff0d7,arena=0xefd1a5,gris=0x413837,marfil=0xdebe97
const calle='Calle Altamira',nombre='El Brasero de Juan',peluqueria='Medrano Peluqueros'

function ventana(m,x,y,hueco,detalle){
  paño(m,x,y,.032,hueco+.183,1.71,marfil)
  paño(m,x,y,.056,hueco,1.494,gris,M.iroko)
  paño(m,x,y,.075,hueco-.124,1.365,0x514b44,M.window)
  if(!detalle)return
  m.box(x,y-.819,.091,hueco+.374,.102,.231,cal,M.marble)
  m.box(x,y,.117,.059,1.455,.083,gris,M.iroko)
  paño(m,x,y+.556,.166,hueco-.008,.342,marfil,M.shutter)
}

function mirador(m,w,low,top,detalle,vuelo){
  m.box(0,top-.073,.112,w+.093,.148,.207,cal,M.marble)
  const n=Math.max(1,Math.floor(w/4.516))
  for(let i=0;i<n;i++)ventana(m,(i-(n-1)*.5)*w/n,low+1.691,Math.min(w/n*.57,vuelo?1.993:1.324),detalle)
  if(vuelo)for(const s of [-1,1])m.box(s*(w/2-.133),(top+low)/2,.097,.241,top-low,.187,cal,M.plaster)
  if(detalle && !vuelo)reja(m,0,top+.474,.068,w,.947,marfil)
}

function pisos(m,b,city,detalle){
  return volumen(m,b,city,arena,({wall,w,low})=>{
    wall()
    if(w>2.33)mirador(m,w,low,b.height,detalle,w<3.632)
  })
}

function portal(m,d){
  paño(m,0,1.445,.029,2.565,3.291,marfil)
  paño(m,0,1.283,.072,1.951,2.628,gris,M.iroko)
  for(const s of [-1,1])paño(m,.466*s,1.399,.092,.843,2.147,0x3e4648,M.window)
  letters(m,'18',[0,2.841,.117],[1,0],.575,.346,gris)
  if(d){
    m.box(0,2.992,.216,2.806,.15,.46,cal,M.marble)
    reja(m,0,1.141,.135,1.945,1.931,gris)
    m.box(1.038,1.368,.116,.174,.293,.059,gris,M.metal)
  }
}

function bajos(m,b,city,detalle,h,i){
  return volumen(m,b,city,arena,lado=>{
    const {w,base,wall}=lado
    wall()
    const principal=lado.i===i,lateral=lado.i===i+1
    if(!principal && !lateral)return
    const nivel=principal?h-3.417:base+.025
    m.at(pose(0,nivel,0),()=>{
      if(principal){
        medrano(m,w/2-11.56,3.417,detalle)
        m.at(pose(w/2,0,0),()=>brasero(m,9.32,3.417,detalle))
        for(const x of [-w/2+.781,w/2-14.339]){
          paño(m,x,1.267,.034,.687,2.762,0x725942,M.iroko)
          reja(m,x,1.149,.058,.644,2.287,gris)
        }
      }else{
        m.at(pose(-w/2,0,0),()=>brasero(m,3.182,h-nivel,detalle,true))
        if(city.survey)portal(m,detalle)
        else for(const s of [-1,1])ventana(m,2.752*s,1.671,1.748,detalle)
      }
    })
    m.box(0,h-.096,.124,w,.162,.26,marfil,M.plaster)
    if(detalle)for(const k of [0,1,2])
      m.box(0,h-.163-.041*k,.234,w,.033,.036,gris,M.metal)
    if(!city.survey)for(let k=0;k<3;k++)mirador(m,w,h+3.082*k,h+3.082*(k+1),detalle,false)
  })
}

// En el plano el rótulo de la peluquería cae dos portales más al sur.
// Conservar su ficha y el punto anterior de las partidas guardadas.
function trasladar(city,b,finca,i,w){
  if(!city.survey)return alta(city,b,i,w-13.77,w-9.36,'studio',peluqueria,'35',null,calle)
  const anterior=finca(563.13,21.235),fila=anterior?.facades?.get(6)
  const t=fila?.find(v=>v.title===peluqueria)
  if(!t)return
  t.anterior={p:t.wall,nombre:t.title}
  t.number='35'
  anterior.facades.set(6,fila.filter(v=>v!==t))
  colocar(t,b,i,w-13.77,w-9.36)
  b.facades.set(i,[t])
  return t
}

export function casaMeson(city){
  const finca=fincasCentro(city),real=city.survey
  const b=real?finca(577.17,10.66):finca(518.353,-.901)
  if(!b || b.minHeight || b.holes)return
  const i=real?0:2,{w,x,z,yaw}=frente(contorno(b),i)
  if(w<15.21 || b.facades?.has(i))return
  const p=(u,v)=>offset([x,z],u+w/2,v,yaw)
  const h=city.land.base(...p(-4.326,.72))-city.land.base(b.cx,b.cz)+3.486
  const local=trasladar(city,b,finca,i,w)
  const bar=alta(city,b,i,w-9.32,w,'pub',nombre,'',null,calle)
  if(!bar)return
  Object.assign(bar,{nombres:['Bar El Brasero de Juan','El Mesón','El Brasero de Juan Altamira'],
    aliases:'bar tapas terraza esquina Doctor Giménez Canga Argüelles'})
  if(real){
    const piso=apoyar(city,b,h)
    for(const [x,z] of [[579.07,10.66],[578.12,8.18]]){
      const t=piso(x,z,[])
      if(t)t.modelo=pisos
    }
  }else{
    b.height=h+9.246
    b.levels=4
  }
  b.modelo=(m,b,city,d)=>bajos(m,b,city,d,h,i)
  return {p,yaw,bar,local,portal:b.facades.get(1)?.[0]}
}
