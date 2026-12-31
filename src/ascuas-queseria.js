import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton, toldo, vitrina } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { farolDePub, letrero, luzDePub } from './pubs-eduardo.js'

const cal=0xffeed9,piedra=0xc6a681,azafran=0xd79c54,crema=0xeed6aa,grana=0x9c3025
const oliva=0x667454,madera=0x77452c,negro=0x252327,oro=0xffdc55
const lados=[-1,1]

function frenteAscuas(o){
  const {m,i,w,y,nivel,top,detalle,cota}=o
  const torre=i===1
  muro(o,azafran,cal)
  const alto=(top-nivel-.465)/2,h=Math.min(2.493,alto-.402)
  for(const s of lados){
    const x=s*w*.234
    if(torre){
      if(s>0)m.box(0,nivel+alto/2,.287,w-.193,alto,.617,piedra,M.plaster)
      paño(m,x,nivel+h*.649,.609,w*.429,h*.75,madera)
      paño(m,x,nivel+h*.649,.614,w*.388,h*.67,0x434342,M.window)
      if(detalle)for(const k of [-1,0,1])paño(m,x+k*w*.094,nivel+h*.649,.619,.056,h*.709,madera)
      paño(m,x,nivel+.694,.669,w*.426,.29,negro,M.rail)
    }else{
      balconera(m,x,nivel+.228,1.426,h,crema,detalle,false)
      vuelo(m,x,nivel+.15,1.916,.474,piedra,detalle)
      const z=cota(x)
      porton(m,x,z,1.551,nivel-z-.668,detalle,negro,x<0)
    }
    balconera(m,x,nivel+alto+.236,1.286,h,crema,detalle,false)
  }
  for(const s of lados)if(torre || s>0)for(let k=0;k<12;k++){
    const a=(top-y-.172)/12
    m.box(s*(w/2-.155),y+(k+.5)*a,.041,k%2?.395:.554,a-.012,.116,cal,M.marble)
  }
  if(!torre){
    placaCalle(m,w/2-.846,nivel-.532,'LA UNIÓN')
    if(detalle)m.box(0,nivel+.054,.029,w,.136,.227,cal,M.marble)
  }
}

function juntoAscuas(o){
  const {m,w,nivel,top,detalle,cota}=o
  muro(o,cal,crema)
  const h=(top-nivel-.342)/2
  for(const s of lados){
    const x=s*w*.242
    balconera(m,x,nivel+.294,1.229,h-.631,crema,detalle)
    vuelo(m,x,nivel+.176,1.473,.293,piedra,detalle)
    balconera(m,x,nivel+h+.434,1.058,h-1.153,cal,detalle,false)
    if(detalle){
      m.box(x-.998,nivel+h*.637,.209,.676,.48,.437,0xcac6b5,M.metal)
      paño(m,x-.998,nivel+h*.637,.434,.532,.356,0x746e6b,M.briseSoleil)
    }
    const y=cota(x)
    porton(m,x,y,1.618,nivel-y-.677,detalle,madera)
  }
  m.box(0,nivel-.468,.068,w-.236,.543,.222,grana,M.iroko)
  letrero(m,'A DOS ASCUAS',0,nivel-.468,.184,w*.673,.309,cal,M.decal)
}

function ascuas(m,t,w,h,detalle){
  farolDePub(m,t,detalle)
  const k=h-.555
  vitrina(m,1.192,.016,1.308,k-.072,detalle,negro,M.grocers,0,.898,true)
  const x=-1.047
  vitrina(m,x,.39,1.644,k-.457,detalle,madera,M.grocers,0,.349)
  paño(m,x,k*.5+.171,.157,1.661,k-.335,negro,M.rail,[0,0,1.672,k-.335])
  numero(m,2.127,2.219,'6')
  toldo(m,0,h-.136,w-.037,.588,grana)
  letrero(m,'A DOS',-1.533,h-.449,.608,.979,.219,cal)
  letrero(m,'ASCUAS',-.073,h-.449,.608,1.56,.202,oro)
  letrero(m,'BRASERÍA',1.609,h-.449,.608,1.36,.196,cal)
  return true
}

function siete(o){
  const {m,w,nivel,detalle,cota}=o
  muro(o,0x7d7774,0xaea698)
  balcones(o,2,7,{ancho:2.41,corrido:true,persiana:0x57595b,salida:.437,marco:0xc2b6ab})
  const piso=cota(0)
  paño(m,0,.5*(nivel+piso),.007,w,nivel-piso+.204,oliva)
  const x=2.541
  porton(m,x,cota(x),1.676,nivel-cota(x)-.317,detalle,negro,true)
  numero(m,3.669,piso+2.406,'7')
}

// Tubo continuo de luz para el rótulo manuscrito de la entrada.
// El punto de cada i y la barra de la t se leen desde las dos terrazas.
function firma(m,x,h,detalle){
  const trazos=[
    [[0,.85],[.08,.96],[.17,.92],[.141,.507],[.213,.406],[.361,.428],[.683,.889],[.521,.18],[.395,-.198],[.278,-.247],[.25,-.087],[.449,.102],[.756,.263]],
    [[.94,.527],[.794,.49],[.722,.306],[.767,.117],[.911,.109],[1.034,.243],[1.04,.483],[.94,.527],[.99,.364],[1.178,.32],[1.318,.383]],
    [[1.429,.204],[1.668,.341],[1.884,.623],[1.783,.699],[1.665,.436],[1.827,.149],[1.727,.051],[1.517,.121],[2.013,.32]],
    [[2.093,.568],[1.992,.216],[2.014,.102],[2.173,.167],[2.386,.558],[2.231,.117],[2.523,.49],[2.671,.557],[2.677,.421],[2.604,.179],[2.664,.117],[2.87,.289]],
    [[3.496,1.065],[3.233,.297],[3.255,.093],[3.412,.123],[3.611,.429],[3.579,.6],[3.522,.172],[3.598,.079],[3.846,.254]],
    [[2.991,.694],[3.778,.842]]
  ]
  if(!detalle)return letrero(m,'YO SIN TI',x,h,.184,1.335,.332,cal)
  const p=([u,v])=>[x+(u-1.924)*.37,h+(v-.41)*.392,.183]
  for(const trazo of trazos)for(let j=1;j<trazo.length;j++){
    const a=p(trazo[j-1]),b=p(trazo[j]),dx=b[0]-a[0],dy=b[1]-a[1],k=.015/Math.hypot(dx,dy)
    const q=([x,y,z],s,v)=>[x+k*(s*dy+v*dx),y+k*(v*dy-s*dx),z]
    m.quad(q(a,1,-.64),q(b,1,.64),q(b,-1,.64),q(a,-1,-.64),0xfff89e,M.lamp)
  }
  for(const u of [2.148,3.673])paño(m,...p([u,.73]),.041,.051,0xfff89e,M.lamp)
}

function queseria(m,t,w,h,detalle){
  const cartel=-.714
  vitrina(m,1.458,.012,1.694,h-.563,detalle,negro,M.grocers,0,.603,true)
  paño(m,cartel,2.339,.113,1.706,1.403,madera,M.iroko)
  letrero(m,'QUESERÍA',cartel,2.594,.181,1.316,.223,cal)
  firma(m,cartel,2.221,detalle)
  paño(m,-2.131,2.21,.074,.87,1.407,negro,M.paint)
  letrero(m,'TABLAS',-2.131,2.687,.099,.694,.177,cal)
  if(detalle){
    for(let i=0;i<4;i++){
      const c=[cal,oro,crema,0xd18a33][i]
      m.post(-2.362,2.36-i*.226,.114,.081,.099,c,M.plaster,12)
      paño(m,-2.051,2.393-i*.226,.096,.32,.034,cal)
    }
    for(let i=-6;i<=6;i++){
      const x=i*.378,y=h-.193-.097*Math.cos(i*.72)
      m.post(x,y,.193,h-y+.038,.008,negro,M.metal)
      m.ellipsoid(x,y,.193,.085,.131,.086,[cal,grana,0x81a15b][(i+6)%3],M.lamp,8,6)
    }
  }
  return true
}

function blanco(o){
  const {m,w,nivel,cota,detalle}=o
  muro(o,0xf6f1e3,cal)
  balcones(o,2,4,{corrido:true,salida:.701,ancho:3.214,persiana:0xb8a897})
  for(const s of lados){
    const x=s*w*.246,y=cota(x)
    porton(m,x,y,2.481,nivel-y-.623,detalle,madera,s<0)
    if(s<0)numero(m,x+1.714,y+2.142,'5')
  }
}

export function* bajosAlfonsoTorres(city){
  const fachada=fachadasEduardo(city)
  const seis=fachada(-33.695,72.715,1,5.806,frenteAscuas)
  if(!seis || seis.facades?.has(1))return
  fachada(-33.695,72.715,0,7.295,frenteAscuas)
  fachada(-32.51,66.76,0,6.632,juntoAscuas)
  const calle='Calle Padre Alfonso Torres'
  const brasas=alta(city,seis,1,.364,5.448,'food','A Dos Ascuas','6',ascuas,calle)
  luzDePub(city,brasas,-2.262,2.511,.38)
  yield
  const finca=fachada(-19.61,89.415,8,7.799,siete)
  const fila=finca?.facades?.get(8),t=fila?.[0]
  if(fila?.length!==1 || t.title!=='El Ajolí')return
  t.anterior={p:t.wall,nombre:facadeLabel(t)}
  colocar(t,finca,8,.112,5.481)
  Object.assign(t,{modelo:queseria,title:'Quesería Yo Sin Ti',number:'7',kind:'food',street:calle,
    nombres:['Quesería Yo Sin Ti','Qué sería yo sin ti','Yo Sin Ti','El Ajolí','Bodega El Ajolí']})
  fachada(-19.12,81.265,7,10.287,blanco)
  city.fixture(t.face,city.land.base(...t.wall)+2.723,.389)
  yield
  return {brasas,queso:t}
}
