import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton } from './huecos-tiendas.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { amar, cinco, demode, escondite, metalAntiguo } from './masnou-locales.js'
import { farolDePub, letrero, luzDePub } from './pubs-eduardo.js'

const cal=0xffeed9,piedra=0xc6aa8a,hierro=0x343032,rosa=0xd49377

function numeroCuatro(o){
  const {m,cota,w,nivel,top,detalle}=o
  muro(o,0xb13c35,cal,0xcca883)
  const altura=(top-nivel-.313)/2
  for(let i=0;i<2;i++){
    const piso=nivel+i*altura
    for(const s of [-1,1]){
      const x=w*.361*s
      balconera(m,x,piso+.121,1.121,altura*.719,cal,detalle,false)
      vuelo(m,x,piso+.089,2.033,.392,cal,detalle)
    }
    m.box(0,piso+altura*.5,.34,4.307,altura,.623,0xb74a41,M.plaster)
    m.box(0,piso+.053,.401,4.526,.148,.872,piedra,M.marble)
    for(const x of [-1.298,0,1.298])
      paño(m,x,piso+1.768,.655,1.213,1.479,cal,M.shutter)
  }
  const b=cota(0)
  paño(m,0,(nivel+b)*.5-.16,.045,4.25,nivel-b-.244,piedra,M.marble)
  paño(m,0,(nivel+b)*.5-.226,.071,3.913,nivel-b-.667,0xaaa19b,M.shutter)
  m.box(0,nivel-.426,.146,2.097,.436,.267,0x1d6547,M.metal)
  letrero(m,'GARAJE',0,nivel-.419,.292,1.797,.279,cal,M.decal)
  for(const s of [-1,1])porton(m,s*3.436,cota(s*3.436),1.498,nivel-cota(s*3.436)-.637,detalle,hierro,s<0)
  numero(m,4.424,cota(4.424)+1.994,'4')
}

function numeroCinco(o){
  const {m,detalle,nivel,w}=o
  muro(o,0xcebdac,piedra)
  balcones(o,4,3,{persiana:0xbba68c,marco:0xf0dcbd,ancho:1.291,salida:.29})
  for(const x of [w*.356,w*.236]){
    m.box(x,nivel+.217,.291,1.044,.663,.511,cal,M.metal)
    if(detalle)m.tube([x,nivel+.217,.553],[x,nivel+.217,.584],.258,.258,hierro,M.rail,12)
  }
}

function edificioDoce(o){
  const {m,detalle,w,i,cota,nivel,top}=o
  muro(o,rosa,cal)
  const h=(top-nivel-.236)/5
  for(let n=0;n<5;n++){
    const y=nivel+h*n
    m.box(0,y-.085,.073,w,.176,.178,0xb87059,M.brick)
    if(i===8){
      balconera(m,-3.491,y+.605,1.728,1.432,piedra,detalle,false)
      balconera(m,1.938,y+.083,3.731,2.256,piedra,detalle,false)
      vuelo(m,1.988,y+.077,6.105,.752,cal,detalle)
    }else if(i===1){
      balconera(m,0,y+.254,1.557,2.011,piedra,detalle,n%2===0)
    }else{
      paño(m,0,y+.421,.013,w-.078,.787,0xc17c60,M.brick)
      paño(m,0,y+1.681,.123,w-.377,1.545,n%3?cal:0x736359,n%3?M.shutter:M.window)
      m.box(0,y+.871,.134,w-.231,.109,.266,piedra,M.marble)
    }
  }
  if(i===8){
    const y=cota(0),d=nivel-y-.479
    paño(m,0,y+d/2,.035,w,d+.532,0xf6f0de,M.plaster)
    for(const x of [-3.764,-1.408,1.246,3.591]){
      paño(m,x,y+d/2,.071,2.343,d,hierro,M.metal)
      paño(m,x,y+d/2,.082,2.211,d-.144,0xb7b5af,x<0?M.window:M.shutter)
    }
    farolDePub(m,{farol:[-.203,nivel+.791]},detalle)
  }
}

function lateral(o){
  const {m,nivel,w,cota}=o
  muro(o,0xecd7b8,cal)
  balcones(o,2,2,{persiana:0x89533b,ancho:1.181,salida:.349})
  const x=w*.318,y=cota(x)
  porton(m,x,y,1.214,nivel-y-.381,o.detalle,hierro,true)
}

export function* localesMasnou(city,bares){
  const fachada=fachadasEduardo(city),calle='Plaza Masnou'
  const antes=fachada(-181.22,251.275,12,9.72,numeroCuatro)
  const cincoSur=fachada(-191.945,250.13,8,14.58,numeroCinco)
  const fila=antes?.facades?.get(12),t=fila?.[0]
  if(cincoSur && !cincoSur.facades?.has(8) && fila?.length===1 && t.title==='Demodé Pub' && !t.modelo){
    t.anterior={p:t.wall,nombre:facadeLabel(t)}
    antes.facades.delete(12)
    ;(cincoSur.facades??=new Map()).set(8,[t])
    bares.dem=colocar(t,cincoSur,8,.096,14.484)
    t.face=offset(t.wall,-5.478,.163,Math.atan2(t.dz,t.dx))
    luzDePub(city,t,-3.751,3.387,.371)
    Object.assign(t,{kind:'door',title:'Antiguo Demodé',number:'5',street:calle,modelo:demode,
      nombres:['Demodé Pub','Demodé','Demodé Mezcal Club','Nala'],aliases:'Antiguo pub Nala'})
  }
  yield
  const rosa=fachada(-184.17,226.66,7,3.04,edificioDoce)
  if(rosa){
    for(const [i,w] of [[1,2.422],[3,3.452],[5,3.02],[8,10.82]])fachada(rosa.cx,rosa.cz,i,w,edificioDoce)
    bares.amar=alta(city,rosa,7,.013,3.003,'office','Amar Pilates Club','12',amar,calle)
    bares.metal=alta(city,rosa,5,.018,2.994,'door','Antiguo Metalmorfosis','12',metalAntiguo,calle)
    bares.escondite=alta(city,rosa,3,.019,3.423,'door','Antiguo El Escondite','12',escondite,calle)
    if(bares.amar)bares.amar.nombres=['Amar','Amar Pilates']
    if(bares.metal)bares.metal.nombres=['Metalmorfosis','Metal','El Metal']
    if(bares.escondite)bares.escondite.nombres=['El Escondite','El Escondite Pub']
  }
  // La funda redonda del 14 mira al chaflán desde la entrada
  // a la calleja. Se conserva el soportal del 15 en el otro extremo.
  const b=city.blocks.cell(-160.615,226.24).find(b=>Math.hypot(b.cx+160.615,b.cz-226.24)<.012)
  if(b?.interiorPasaje && Math.abs(frente(contorno(b),4).w-5.76)<.057 && !b.facades?.has(4)){
    b.frentesCentro[4]=lateral
    bares.cinco=alta(city,b,4,.083,3.646,'door','Antiguo 5mentario','14',cinco,calle)
    if(bares.cinco){
      const t=bares.cinco
      t.face=offset(t.wall,1.173,.704,Math.atan2(t.dz,t.dx))
      luzDePub(city,t,-.442,3.367,.243)
      t.nombres=['5mentario','Pub 5mentario','Sin comentario']
    }
  }
}
