import { alturaZocalo } from './fincas.js'
import { forecourtSteps } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, paño } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { along, distance, pose } from './math.js'
import { M } from './mesh.js'
import { paving, surface } from './suelo.js'
import { cristalera, ventana } from './ventanas.js'

const cal=0xfff4df,teja=0xab392b,menta=0x789688,botella=0x375850,vidrio=0x465659
const crema=0xf5dfb9,acero=0x454345,marfil=0xd4c7b9,rosa=0xac2659

// La torre se levanta detrás del extremo norte del antiguo instituto.
// La medianera de Ronda sólo tiene el hueco horizontal de la última planta.
function torre({m,w,y,top,detalle,i}){
  paño(m,0,(y+top)*.5,0,w,top-y,0xeedbc7,M.ashlar,[0,0,w/4.165,(top-y)/2.915])
  if(i===6){
    ventana(m,-w*.22,top-2.084,.018,3.682,1.241,marfil,0x383432,detalle,1)
    if(detalle)m.box(-w*.22,top-1.463,.111,3.729,.082,.264,marfil,M.marble)
    return
  }
  for(const s of [-1,1])for(let j=0;j<6;j++){
    for(let k=0;k<4;k++){
      const x=s*(2.791+k*4.137)
      ventana(m,x,top-2.166-3.119*j,.019,3.014,1.179,marfil,vidrio,detalle,3)
    }
  }
}

function colegio({m,w,y,top,i,detalle,cota}){
  const galeria=i===1 || i===2 || i===35
  const n=Math.max(1,Math.round(w/(galeria?3.132:4.372))),d=w/n,z=(top+cota(0))/2
  paño(m,0,(top+y)/2,0,w,top-y,crema)
  paño(m,0,y+.757,.043,w,1.501,menta)
  m.box(0,top-.197,.203,w+.044,.392,.544,menta,M.metal)
  if(i===0 || i===3 || i===7 || i===10)return
  if(galeria){
    m.box(0,z-.081,.613,w,.247,1.322,menta,M.marble)
    m.box(0,top-.368,.564,w,.224,1.278,menta,M.marble)
    paño(m,0,z+.568,1.201,w,1.276,cal,M.rail,[0,0,w/.691,1])
    if(detalle)m.box(0,z+1.201,1.196,w,.08,.092,cal,M.metal)
  }
  if(w<2.367)return
  for(let k=0;k<n;k++){
    const x=(k+.5)*d-w/2
    if(i===4 && k===n-1){
      cristalera(m,x,cota(x),d-.235,3.081,menta,vidrio,detalle)
      m.box(x,z-.243,.518,d+.228,.356,1.279,teja,M.metal)
    }else{
      ventana(m,x,z-1.169,.079,d*.771,galeria?.714:1.518,cal,vidrio,detalle,4)
      paño(m,x,z-1.167,.165,d*.782,galeria?.721:1.545,botella,M.rail,[0,0,3.129,1])
    }
    ventana(m,x,z+1.66,.036,d*.78,1.583,cal,vidrio,detalle,4,true)
    if(galeria)m.post(x,z,1.003,top-z-.36,.212,teja,M.plaster,detalle?10:5)
    else m.box(x,z+2.557,.104,d*.841,.217,.437,menta,M.metal)
  }
}

// El local y las viviendas pertenecen a dos volúmenes distintos. La
// planta baja sobresale hacia la acera y el portal queda bajo la galería.
function escuela({m,w,y,top,cota,detalle}){
  const base=cota(0)
  paño(m,0,(y+top)*.5,.04,w,top-y,marfil,M.marble)
  m.box(0,top-.097,.145,w,.219,.381,cal,M.marble)
  const centro=1.27
  if(detalle)for(let k=1;k<=5;k++)paño(m,0,base+k*.612,.052,w,.082,acero)
  cristalera(m,centro-1.082,base,1.986,2.597,acero,vidrio,detalle)
  letters(m,'110',[centro-.327,base+2.871,.075],[1,0],.578,.292,acero)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const x=centro+s*(5.342+4.529*j)
      ventana(m,x,cota(x)+1.507,.076,4.104,3.011,acero,vidrio,detalle,4)
      paño(m,x,cota(x)+1.216,.143,3.909,2.335,0xd4cfbf,j?M.shutter:M.services)
    }
    const x=centro+s*2.821
    m.box(x,base+2.507,.217,1.141,.804,.393,acero,M.metal)
    paño(m,x,base+2.507,.424,1.032,.711,cal)
    letters(m,'PIVOT',[x,base+2.637,.441],[1,0],.986,.317,rosa)
    letters(m,'POINT',[x,base+2.346,.441],[1,0],.986,.317,rosa)
  }
  paño(m,centro+1.233,base+1.326,.095,2.089,2.701,cal)
  letters(m,'ALTOS PUNTOS',[centro+1.233,base+2.23,.113],[1,0],1.91,.355,rosa)
  letters(m,'ESCUELA DE ESTÉTICA',[centro+1.233,base+1.906,.113],[1,0],1.916,.191,acero)
  for(const s of [-1,1])m.ellipsoid(centro+1.233+s*.276,base+1.163,.118,.292,.298,.039,rosa,M.plain,8,4)
  paño(m,centro+1.233,base+.457,.117,2.076,.371,rosa)
}

function viviendas({m,w,y,top,plantas,detalle}){
  const h=(top-y)/plantas
  paño(m,0,(y+top)*.5,0,w,top-y,0x975050,M.brick,[0,0,w/3,(top-y)/3])
  for(let j=0;j<plantas;j++){
    const u=y+j*h
    for(const s of [-1,1]){
      for(const k of [6.114,9.318,12.422]){
        ventana(m,k*s,u+h*.531,.036,2.166,1.436,cal,vidrio,false)
        if(detalle)paño(m,k*s,u+h*.531,.073,.085,1.382,cal)
        if((k<8?j+1:j)%3)paño(m,k*s,u+h*.604,.13,2.001,1.112,0xd4cebf,M.shutter)
      }
      for(const [x,a] of [[2.107,4.107],[15.271,2.976]]){
        ventana(m,s*x,u+h*.501,.087,a,h-.19,cal,vidrio,false)
        m.box(s*x,u+.081,.324,a+.042,.136,.672,cal,M.marble)
        paño(m,s*x,u+.71,.637,a,1.172,acero,M.rail,[0,0,a/.639,1])
        if(!detalle)continue
        for(let l=-1;l<=1;l++){
          paño(m,s*x+a*.25*l,u+h*.52,.14,.079,h-.22,cal,M.metal)
          paño(m,s*x+a*.32*l,u+.733,.652,a*.224,.829,marfil,M.metal)
        }
        paño(m,s*x,u+h*.641,.152,a,.072,cal,M.metal)
        m.box(s*x,u+1.246,.639,a,.091,.092,acero,M.metal)
      }
    }
  }
}

const entrada=[[10.763,9.664],[14.644,14.347],[19.312,14.347],[24.538,9.664]]

// La puerta del colegio está retranqueada entre las dos hileras de globos.
// Dejar transitable el entrante entero hasta las dos hojas de la cancela.
function* atrio(site){
  const {m,tree,rect}=site
  const h=(u,v)=>site.h(u,8.648)-.019+(v-8.648)*.009
  const acera={...site,h,on:(u,v,z)=>[u,h(u,v)+z,v]}
  const pie=[[10.763,8.886],...entrada,[24.538,8.886]]
  paving(acera,pie,0xdfcdbd,M.paving,0,2.411,[],.866)
  surface(acera,pie,0)
  paving(acera,[[16.374,8.97],[16.374,14.381],[17.582,14.381],[17.582,8.97]],0xc77863,M.tactile,.012,.831)
  for(const [u,v,t] of [[10.385,13.314,7.812],[11.742,17.801,6.136],[23.762,13.964,5.276],[24.611,16.984,4.382]])
    tree(u,v,'tree',t)
  tree(21.316,20.194,'palm',10.649)
  yield
  const linea=[[4.576,9.664],...entrada,[31.358,9.664],[31.358,14.221]]
  for(let i=1;i<linea.length;i++){
    const a=linea[i-1],b=linea[i],w=distance(a,b),giro=Math.atan2(b[1]-a[1],b[0]-a[0])
    const [u,v]=along(a,b,.5),puerta=i===3
    rect(u,v,w+.06,puerta?.151:.339,puerta?2.206:1.955,giro)
    m.at(pose(u,h(u,v),v,giro),()=>{
      if(puerta){
        for(const s of [-1,1]){
          const x=s*(w/2-.078)
          m.box(x,1.08,0,.329,2.334,.453,marfil,M.granito)
          m.box(x,2.208,0,.413,.11,.524,cal,M.marble)
          m.box(s*.063,1.063,0,.089,2.021,.096,botella,M.metal)
          m.box(s*.165,.967,-.073,.161,.064,.073,marfil,M.chrome)
          m.ellipsoid(s*.372,.444,0,.187,.178,.076,botella,M.metal,10,5)
        }
        m.box(0,.369,.013,w-.324,.572,.063,menta,M.metal)
        m.box(0,2.076,0,w-.346,.092,.084,botella,M.metal)
        m.box(0,1.51,-.092,2.303,.412,.097,botella,M.metal)
        letters(m,'CEIP FREINET',[0,1.507,-.149],[-1,0],2.152,.316,cal)
      }else{
        m.box(0,.133,0,w,.716,.324,menta,M.plaster)
        m.box(0,.475,0,w+.022,.104,.399,cal,M.marble)
        m.box(0,1.921,0,w,.049,.061,botella,M.metal)
        for(const s of [-1,1]){
          const x=w*.266*s
          m.post(x,.491,0,1.714,.061,botella,M.metal,7)
          m.post(x,2.081,0,.077,.139,botella,M.metal,7)
          m.ellipsoid(x,2.343,0,.22,.21,.22,0xffedc3,M.lamp,8,5)
        }
      }
      const n=Math.ceil(w/.172)
      for(let j=0;j<n;j++)
        m.box(w*((j+.5)/n-.5),puerta?1.347:1.211,0,.029,puerta?1.435:1.431,.032,botella,M.metal)
    })
  }
}

// Conservar los huecos interiores de las alas y el patio de la Delegación.
export function* entornoFreinet(world,origen){
  const finca=fincasCentro(world.city)
  function frente(b,caras,dibuja){
    if(!b)return
    const n=contorno(b).length
    for(const i of caras)if(i<n)(b.frentesCentro??=[])[i]??=dibuja
  }
  frente(finca(795.345,82.48),[2,4,6],torre)
  const bajo=finca(858.29,81.38)
  if(bajo?.plinth){
    // La cota del centro de la parcela está casi dos metros por debajo
    // de Ronda. Apoyar la primera terraza sobre el dintel de la escuela.
    const {city}=world,[a,b]=contorno(bajo)
    const calle=(city.land.base(...a)+city.land.base(...b))/2
    alturaZocalo(city,bajo,calle+3.683-city.land.base(bajo.cx,bajo.cz))
    frente(bajo,[0],escuela)
  }
  frente(finca(846,82.61),[9],viviendas)
  const centro=finca(845.285,121.415)
  if(!centro || contorno(centro).length!==36)return
  frente(centro,[0,1,2,3,4,8,9,10,11,12,13,14,35],colegio)
  yield
  yield* forecourtSteps(world,origen,atrio,41,188)
}
