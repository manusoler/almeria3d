import { beths } from './beths.js'
import { entradaModa, exposicion, vitrina } from './escaparate-moda.js'
import { balconera, vuelo } from './escaparates-centro.js'
import { pisosSobre } from './fincas.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { along, pose } from './math.js'
import { M } from './mesh.js'

const crema=0xfff0d7,cal=0xf5ebd9,piedra=0xcab397,gris=0x5b5751

function balcones(m,x,y,w,h,detalle){
  const n=Math.max(1,Math.round(w/3.342)),alto=h-.997
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    balconera(m,u,y+.105,1.336,alto,piedra,detalle,i%3!==1)
    vuelo(m,u,y+.104,1.98,.431,crema,detalle)
    if(detalle){
      m.box(u,y+alto+.435,.081,1.771,.126,.284,crema,M.marble)
      for(const s of [-1,1])m.box(u+s*.731,y-.017,.153,.118,.374,.416,piedra,M.marble)
    }
  }
}

function segunda({m,w,y,top,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,cal)
  balcones(m,0,y,w,top-y,detalle)
  m.box(0,top-.096,.083,w+.048,.208,.414,crema,M.marble)
  m.box(0,top-.238,.047,w,.089,.273,piedra,M.marble)
}

// Tramo de Navarro Rodrigo frente a la Diputación. Las vitrinas del
// chaflán siguen por la calle, con montantes de piedra entre locales.
function escaparate(m,x,d,y,nivel,detalle,k){
  const h=nivel-y-.647
  paño(m,x,y+h/2,.016,d+.143,h+.087,gris)
  m.box(x,nivel-.355,.086,d+.175,.617,.292,cal,M.marble)
  if(k%2===0){
    paño(m,x,y+h/2,.061,d,h,0xf5f2e7,M.showcase,[.071,.256,.936,.491])
  }else if(detalle){
    const base=0x675545
    paño(m,x,y+h/2,.058,d,h,base,M.window)
    for(const s of [-1,1])m.box(x+s*d*.246,y+1.336,.193,.038,.744,.077,crema,M.chrome)
  }else paño(m,x,y+h/2,.061,d,h,0x645855,M.window)
  vitrina(m,x,y,d,h,detalle)
}

function bajos({m,w,i,y,cota,top,detalle,filas,nivel}){
  paño(m,0,(y+top)/2,0,w,top-y,cal)
  m.box(0,nivel+.02,.102,w+.047,.178,.349,piedra,M.marble)
  m.box(0,nivel-.137,.081,w,.095,.266,crema,M.marble)
  const l=filas?.[0]?.r??0,r=w-l
  const n=Math.max(1,Math.round(r/3.286))
  for(let k=0;k<n;k++){
    const x=l+(k+.5)*r/n-w/2
    escaparate(m,x,r/n-.339,cota(x),nivel,detalle,k)
  }
  balcones(m,0,nivel+.071,w,top-nivel-.163,detalle)
  m.box(0,top-.116,.091,w+.039,.209,.379,crema,M.marble)
}

function boutique({m,w,y,top,filas,nivel,detalle,cota}){
  paño(m,0,(top+y)/2,0,w,top-y,cal,M.marble,[0,0,w/3,(top-y)/3])
  const d=filas[0].l/3
  for(let i=0;i<3;i++){
    const x=(i+.5)*d-w/2,t=cota(x),h=nivel-t-.44
    m.at(pose(x,t,0),()=>exposicion(m,0,d-.262,h,3+i,detalle))
    vitrina(m,x,t,d-.262,h,detalle)
  }
  m.box(0,nivel-.031,.106,w,.166,.381,piedra,M.marble)
  balcones(m,0,nivel+.071,w,top-nivel-.163,detalle)
  m.box(0,top-.139,.075,w,.21,.367,crema,M.marble)
}

export function imparesNavarro(city,finca){
  const b=finca(144.45,51.35)
  if(b && contorno(b).length===5 && !b.facades){
    const p=contorno(b),d=frente(p,2)
    if(d.w<19.76)return
    b.levels=2
    b.height=8.129
    b.frentesCentro=[bajos,bajos,bajos]
    const t=alta(city,b,2,.297,6.642,'store','BETH·S','9',beths)
    t.aliases='Beths Hair cosmética'
    // El volumen de 1920 sólo tiene tercera planta en esta esquina.
    const perfil=[along(p[0],p[1],.604),p[1],p[2],along(p[2],p[3],.66),
      [146.645,54.914],[145.41,44.383],[141.922,44.892]]
    const alto=pisosSobre(city,b,perfil,1,3.575)
    alto.frentesCentro=[segunda,segunda,segunda]
  }
  const vecino=finca(160.39,49.12)
  const fila=vecino?.facades?.get(0)
  if(fila?.length===2 && fila[1].title==='Nieves Pérez'){
    Object.assign(fila[1],{number:'16',modelo:entradaModa})
    vecino.frentesCentro=[boutique]
  }
}
