import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { muro, numero, porton } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { luzDePub } from './pubs-eduardo.js'
import { duende, oraculo, paloSanto } from './pubs-mayorazgo.js'

const cal=0xfff2d9,marfil=0xebd2ae,tierra=0xb98664,roble=0x71442b,hierro=0x383437

// La portada de piedra y el balcón de dos vanos quiebran la simetría
// de la casa del Mayorazgo. El último cuerpo se retira bajo el alero.
function palacio(o){
  const {m,w,nivel,top,cota,detalle}=o
  muro(o,0xe7ccb0,marfil,0xc0a389)
  const huecos=[-7.837,-4.228,-.72,1.421,4.089,7.143]
  for(const [i,x] of huecos.entries()){
    if(i===2 || i===3)continue
    const base=cota(x)+.293
    const h=nivel-base-.754
    porton(m,x,base,1.458,h,detalle,roble,true)
    m.box(x,base-.077,.201,1.88,.153,.391,marfil,M.marble)
    if(detalle)m.tri([x-.673,base+h+.109,.135],[x+.673,base+h+.109,.135],
      [x,base+h+.47,.135],hierro,M.rail)
  }
  const alto=nivel+.116
  for(const x of huecos){
    const ventana=x===-7.837 || x===7.143
    const abajo=alto+(ventana?.573:0)
    balconera(m,x,abajo,ventana?.826:1.291,ventana?1.336:1.989,marfil,detalle,false)
    if(ventana){
      paño(m,x,abajo+.65,.139,.898,1.486,hierro,M.rail)
      continue
    }
    const a=abajo+2.127
    m.box(x,a,.169,2.127,.124,.321,marfil,M.marble)
    m.tri([x-1.025,a+.063,.259],[x+1.025,a+.063,.259],[x,a+.351,.259],marfil,M.marble)
    if(x<-.85 || x>2)vuelo(m,x,alto,1.874,.66,marfil,detalle)
  }
  vuelo(m,.347,alto,4.059,.774,marfil,detalle)
  for(const x of [-7.91,-4.86,-1.82,1.27,4.33,7.394]){
    paño(m,x,top-.713,.047,.427,.437,roble,M.iroko)
    if(detalle)paño(m,x,top-.713,.061,.421,.434,tierra,M.rail)
  }
  for(const h of [nivel-.531,nivel+2.779])m.box(0,h,.077,w,.097,.192,marfil,M.marble)
  m.box(0,nivel+2.828,.133,w,.077,.29,tierra,M.marble)
}

function portico(m,t,w,h,detalle){
  const c=0xad886c
  porton(m,0,.043,1.793,h-.456,detalle,roble)
  for(const s of [-1,1]){
    m.box(s*1.107,(h-.172)/2,.164,.352,h-.172,.289,c,M.ashlar)
    m.box(s*1.138,.356,.186,.451,.893,.375,marfil,M.marble)
  }
  m.box(0,h-.291,.156,w-.161,.411,.304,c,M.marble)
  m.box(0,h-.069,.187,w,.124,.417,marfil,M.marble)
  numero(m,1.503,2.113,'14')
  return true
}

function pilastras(o){
  const {m,w,nivel,top,cota,detalle}=o
  muro(o,0xf5caba,cal,0xcca787)
  const n=4,h=(top-nivel-.26)/n
  for(let i=0;i<n;i++){
    const y=nivel+i*h
    for(let k=-2;k<=2;k++)
      balconera(m,k*3.247,y+.593,1.699,1.578,cal,detalle,false)
    for(const s of [-1,1]){
      const x=s*5.294
      vuelo(m,x,y,5.718,.625,cal,detalle)
      if(detalle)paño(m,x,y+.756,.634,5.64,.286,0xead8b4,M.rail,[0,0,5.64,.286])
    }
  }
  porton(m,6.244,cota(6.244),1.622,2.552,detalle,hierro,true)
  if(detalle)for(let k=-2;k<=2;k++)m.box(3.233*k,nivel+.337,.165,.173,.929,.307,cal,M.marble)
  m.box(0,nivel+.077,.141,w,.208,.424,cal,M.marble)
}

function veinte(o){
  const {m,w,nivel,top,cota,detalle}=o
  muro(o,0xf0d4b8,marfil,0xdabba1)
  const n=7,h=(top-nivel-.251)/n
  for(let i=0;i<n;i++){
    const y=nivel+i*h
    for(let k=-2;k<=2;k++){
      const x=k*3.421
      if(k===-1 || k===0){
        paño(m,x,y+h/2,.016,3.396,h,0xb36a52,M.plaster)
        m.box(x-1.589,y+h/2,.134,.138,h,.314,marfil,M.marble)
      }
      balconera(m,x,y+.581,k>0?1.687:2.659,1.554,cal,detalle,false)
      if(k===-2 && i%3!==1)vuelo(m,x,y,3.13,.584,marfil,detalle)
    }
  }
  m.box(0,nivel+.094,.194,w,.274,.449,marfil,M.marble)
  for(const x of [-7.581,6.48])porton(m,x,cota(x),1.886,2.677,detalle,hierro,true)
}

function galeria(o){
  const {m,w,nivel,cota,detalle}=o
  muro(o,marfil,cal,0xb49274)
  porton(m,-1.314,cota(-1.314),1.585,2.766,detalle,roble)
  porton(m,1.412,cota(1.412),1.139,2.608,detalle,hierro,true)
  for(const x of [-3.351,3.375]){
    const y=cota(x),h=nivel-y-.554
    paño(m,x,y+h*.5+.11,.052,1.683,h,hierro,M.shutter,[0,0,1.64,h])
  }
  m.box(0,nivel-.097,.213,w,.196,.494,cal,M.marble)
}

export function* frentesMayorazgo(city,bares){
  const fachada=fachadasEduardo(city),calle='Calle Eduardo Pérez'
  const viejo=fachada(-178.5,206.555,10,8.29,o=>muro(o,marfil))
  const pub=viejo?.facades?.get(10)?.[0]
  if(pub?.title==='El Duende' && !pub.modelo){
    pub.anterior={p:pub.wall,nombre:facadeLabel(pub)}
    bares.duende=colocar(pub,viejo,10,.143,8.128)
    Object.assign(pub,{modelo:duende,detalleDireccion:'Recuerdo del pub'})
    fachada(-178.5,206.555,8,8.902,galeria)
  }

  const cafe=fachada(-198.98,198.8,2,17.51,pilastras)
  const bajo=cafe?.facades?.get(2)?.[0]
  if(bajo?.title==='El rincón del Vago' && !bajo.modelo){
    bajo.anterior={p:bajo.wall,nombre:facadeLabel(bajo)}
    bares.oraculo=colocar(bajo,cafe,2,.271,12.433)
    Object.assign(bajo,{modelo:oraculo,kind:'cafe',title:'El Oráculo',number:'13',
      nombres:['Oráculo','El Rincón del Vago','Rincón del Vago']})
    luzDePub(city,bajo,5.312,3.32)
  }
  yield
  const casa=fachada(-200.775,161.69,2,17.51,palacio)
  const club=fachada(-222.235,159.195,1,18.733,veinte)
  const antiguo=casa?.facades?.get(3)
  const t=antiguo?.[0]
  if(!club || club.facades?.has(1) || antiguo?.length!==1 || t.title!=='Bibelot' || t.modelo)return

  // Bibelot y Bombo Club también estuvieron en el 20. La dirección
  // anterior debe seguir llevando a la entrada desde una partida antigua.
  t.anterior={p:t.wall,nombre:facadeLabel(t)}
  casa.facades.delete(3)
  bares.club=colocar(t,club,1,4.28,13.87)
  ;(club.facades??=new Map()).set(1,[t])
  Object.assign(t,{modelo:paloSanto,title:'Palo Santo Club',kind:'pub',number:'20',
    nombres:['Palo Santo','Bibelot','Café Bibelot','Bombo Club'],aliases:'discoteca música electrónica'})
  luzDePub(city,t,4.199,3.718,.416)
  bares.casa=alta(city,casa,2,7.473,10.738,'door','Casa del Mayorazgo','14',portico,calle)
}
