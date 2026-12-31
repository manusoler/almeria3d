import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { luzDePub } from './pubs-eduardo.js'
import { guitarra, kutre, psychedelic, taberna } from './pubs-seneca.js'

const crema=0xffedd7,tierra=0xca9161,hierro=0x342c28,verde=0x589191

function esquina(o){
  const {m,w,nivel,i,top,detalle,cota}=o
  muro(o,0xf4bf8e,crema)
  balcones(o,i===5?3:4,1,{persiana:0xb98062,marco:verde,bronce:true,salida:.504,ancho:1.381})
  m.box(0,nivel-.125,.192,w+.117,.178,.443,0xb53232,M.plaster)
  m.box(0,top-.53,.081,w,.095,.236,crema,M.plaster)
  if(i===5){
    const y=cota(0)
    // La taberna vuelve la esquina con la misma cenefa de azulejo.
    m.at(pose(0,y,0),()=>taberna(m,null,w,nivel-y-.191,detalle))
  }
}

function mirador(o){
  const {m,w,nivel,top,cota,detalle}=o
  muro(o,tierra,crema)
  const b=nivel+.026,h=top-b-.864
  porton(m,-4.789,cota(-4.789),1.564,nivel-cota(-4.789)-.431,detalle,0x76513b)
  numero(m,-3.738,cota(-3.738)+1.88,'9')
  for(const s of [-1,1])balconera(m,w*.391*s,b+1.052,1.773,h-.577,crema,detalle,false)
  m.box(0,b+.611,.362,5.045,1.227,.825,tierra,M.plaster)
  m.box(0,b+(h+1.374)/2,.401,5.045,h-1.149,.753,0x75463b,M.brick)
  for(const v of [.064,1.211,top-b-.646])m.box(0,b+v,.416,5.29,.132,.934,crema,M.marble)
  for(const i of [-1,0,1]){
    const x=1.558*i
    paño(m,x,b+h*.5+.691,.803,1.349,h-1.026,hierro,M.window)
    if(detalle)paño(m,x,b+h-.411,.83,1.349,1.168,0x967b6a,M.shutter)
  }
}

function bajosRock(o){
  const {m,nivel,top,cota,detalle}=o
  muro(o,0xe8dace,crema,0x998e81)
  const h=(top-nivel-.21)/4
  for(let i=0;i<4;i++){
    const y=nivel+i*h
    for(const x of [-4.831,-1.778,1.522,4.582]){
      balconera(m,x,y+.51,1.536,h*.641,crema,detalle,false)
      if(i<2 || x===4.582)vuelo(m,x,y+.172,2.411,.551,crema,detalle)
    }
  }
  porton(m,-.811,cota(-.811),1.329,nivel-cota(-.811)-.211,detalle,hierro,true)
  const y=cota(-3.91)
  paño(m,-3.938,(nivel+y)*.5,.034,3.319,nivel-y,hierro,M.metal)
  const v=(nivel+y)*.5
  for(const s of [-1,1])guitarra(m,-3.925+s*.535,v,.057,s,s>0?0xd33e2d:0xf9eac9,detalle)
  for(const x of [1.451,5.206]){
    m.box(x,nivel+.172,.317,1.045,.738,.633,0xbfb8ab,M.metal)
    if(detalle)m.tube([x,nivel+.172,.637],[x,nivel+.172,.669],.296,.296,hierro,M.rail,12)
  }
}

export function* frentesSeneca(city,bares){
  const fachada=fachadasEduardo(city),calle='Calle Séneca'
  const tab=fachada(-145.555,252.985,5,8.71,esquina)
  const fila=tab?.facades?.get(5),t=fila?.[0]
  if(t?.title==='La Mala' && fila.length===1 && !t.modelo && !tab.facades?.has(0) &&
      fachada(-145.555,252.985,0,13.17,esquina)){
    t.anterior={p:t.wall,nombre:facadeLabel(t)}
    tab.facades.delete(5)
    tab.facades.set(0,[t])
    bares.buena=colocar(t,tab,0,.026,13.142)
    Object.assign(t,{title:'Taberna La Buena',kind:'cafe',street:'Calle Real',number:'69',modelo:taberna,
      nombres:['La Buena','La Mala','Tortillería La Mala'],aliases:'Esquina Séneca'})
    luzDePub(city,t,-6.221,3.246,.427)
  }
  yield
  const pub=fachada(-135.82,256.61,5,11.6,mirador)
  if(pub){
    bares.kutre=alta(city,pub,5,2.296,11.547,'pub','Kutre Pub','11',kutre,calle)
    if(bares.kutre)luzDePub(city,bares.kutre,-4.388,3.351)
  }
  const rock=fachada(-124.53,262.09,10,11.9,bajosRock)
  if(rock){
    bares.rock=alta(city,rock,10,7.011,11.471,'pub','Psychedelic Rock Bar','7',psychedelic,calle)
    if(bares.rock){
      bares.rock.nombres=['Psychedelic','Psychedelic Pub']
      luzDePub(city,bares.rock,-1.798,3.507)
    }
  }
}
