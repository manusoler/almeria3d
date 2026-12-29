import { maquina } from './alzados-escorpio.js'
import { pisosSobre, replantear, sobreZocalo } from './fincas.js'
import { forecourtSteps } from './forecourt.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { portalPicos } from './locales-picos.js'
import { complementos, discosFanzine, telefoniaLabra } from './tiendas-artes.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { arcoVicario } from './soportal-vicario.js'
import { paving, surface } from './suelo.js'
import { ventana } from './ventanas.js'

const calle='Calle José Artés de Arcos',pilar=.468,fondo=3.24
const sillar=0xf5dbc3,ladrillo=0xc08060,cal=0xfaf2e4,vidrio=0x586371

function viviendas({m,w,i,base,top,plantas,detalle}){
  const n=i===3?10:8,d=w/n,h=(top-base-.22)/plantas
  paño(m,0,(base+top)/2,0,w,top-base,ladrillo,M.brick,[0,0,w/3,(top-base)/3])
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*d,mirador=j===0 || j===n-1
    if(mirador)m.box(x,base+(top-base)/2,.322,d-.035,top-base,.649,0xd18c69,M.brick)
    const z=mirador?.666:.025
    for(let k=0;k<plantas;k++){
      const y=base+h*k,semilla=(j*7+k*19)%13
      const u=mirador?d-.392:d*.474
      ventana(m,x,y+h*.626,z,u,h*.419,cal,vidrio,detalle,mirador?4:2)
      const persiana=semilla<5?h*.351:semilla<8?h*.131:0
      if(persiana)paño(m,x,y+h*.801-persiana/2,z+.078,u-.096,persiana,0xe9ddc9,M.shutter)
      m.box(x,y+.519,z+.057,u+.247,.956,.143,sillar,M.plaster)
      if(detalle && !mirador && semilla%5===1)maquina(m,x+d*.387,y+h*.461)
    }
  }
  m.box(0,top-.096,.445,w+.053,.201,1.04,sillar,M.plaster)
}

function bajos({m,w,y,top,i,filas,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,sillar,M.marble,[0,0,w/3,1])
  if(i===4){
    // El escaparate de Diló vuelve a la calle Isla de Mallorca.
    m.at(pose(-w/2+1.481,y+.542,0),()=>complementos(m,null,2.952,top-y-.617,detalle))
    for(let j=0;j<4;j++){
      const x=-w/2+5.643+j*4.316
      paño(m,x,y+1.819,.044,3.966,3.297,0x645752,M.shutter)
    }
    return
  }
  if(!filas)return
  const l=filas[1].r-w/2,r=filas[2].l-w/2,d=top-y
  paño(m,(l+r)/2,y+d*.464,.058,r-l-.058,d*.919,0x724537,M.shutter)
  paño(m,(l+r)/2,top-.648,.086,r-l-.183,.462,0x403839,M.rail)
}

export function soportales(site,techo,n,w,isla,pares=false){
  const {m,y,h,p,a,rect,city}=site
  const alto=techo-y,t=(w-pilar)/n,r=(t-pilar)/2
  const suelo=[[-w/2,0],[w/2,0],[w/2,-fondo],[-w/2,-fondo]]
  paving(site,suelo,0xca8160,M.tile,.064,2.157)
  surface(site,suelo,.064)
  city.addCeiling(...p(0,-fondo/2),w,fondo,a,techo-.09,true)
  m.box(0,alto-.042,-fondo/2,w,.079,fondo,0xf6e8d7,M.plaster)
  for(let j=0;j<=n;j++){
    const u=(j-n/2)*t,b=h(u,0)-.383
    if(!isla || j>0){
      m.box(u,(alto+b)/2,-pilar/2,pilar,alto-b,pilar,sillar,M.plaster)
      rect(u,-pilar/2,pilar,pilar,alto-b)
      if(!isla && !pares && (j===3 || j===4)){
        for(let k=0;k<3;k++)m.box(u,b+1.014+.506*k,-pilar/2,pilar+.014,.239,pilar+.02,0xad3830,M.plaster)
      }
    }
    if(j===n)break
    arcoVicario(m,u+t/2,0,r,alto,1.328,sillar,true)
    if(j%2===0){
      const x=u+t/2
      m.post(x,alto-.221,-1.757,.454,.037,0x433e37,M.metal,6)
      m.post(x,alto-.531,-1.757,.257,.152,0xffe6af,M.lamp,6,.097)
      city.fixture(p(x,-1.757),techo-.547,.138)
    }
  }
}

// Los pisos siguen en el borde de la parcela. Sólo se retranquea el
// bajo para liberar el paseo de dos frentes que gira en la esquina.
export function* lonjaArtes(world,finca){
  const {city}=world,b=finca(455.225,360.69),tiendas=b?.facades?.get(3)
  if(!b || b.minHeight || tiendas?.length!==3 || tiendas[1].title!=='Fanzine')return
  const c=contorno(b)
  if(c.length!==5 || b.facades.size!==1)return
  const f=frente(c,3),g=frente(c,4)
  const p=(u,v)=>offset(c[3],u,v,f.yaw),q=(u,v)=>offset(c[4],u,v,g.yaw)
  const altura=b.height,plantas=b.levels || 9,aticos=sobreZocalo(city,b)
  b.height=3.882
  b.levels=1
  replantear(city,b,[q(g.w-.437,-fondo),c[1],c[2],p(1.81,-fondo),p(f.w-3.205,-fondo)])
  const torre=pisosSobre(city,b,c,plantas-1,altura-b.height)
  torre.frentesCentro=[,,,viviendas,viviendas]
  if(aticos.length){
    torre.plinth=true
    for(const t of aticos)t.datum=[torre.cx,torre.cz]
  }
  b.frentesCentro=[,,,bajos,bajos]
  const [labra,discos,dilo]=tiendas
  // Las partidas anteriores guardaron las fachadas a ras de la calle.
  for(const t of tiendas)t.anterior={nombre:t.title,p:t.wall}
  colocar(labra,b,3,.134,6.263)
  colocar(discos,b,3,14.999,23.285)
  colocar(dilo,b,3,23.404,frente(contorno(b),3).w-.018)
  for(const [t,modelo] of [[labra,telefoniaLabra],[discos,discosFanzine],[dilo,complementos]]){
    Object.assign(t,{modelo,number:'1'})
  }
  discos.nombres=['Discos Fanzine','Tienda de vinilos']
  dilo.nombres=['Diló Complementos']
  const portal=alta(city,b,3,6.386,9.968,'door','','1',portalPicos,calle)
  yield
  const techo=city.land.base(b.cx,b.cz)+b.height
  yield* forecourtSteps(world,[f.x,f.z,f.yaw],s=>soportales(s,techo,8,f.w,false),22,154)
  yield
  yield* forecourtSteps(world,[g.x,g.z,g.yaw],s=>soportales(s,techo,6,g.w,true),19,154)
  return {labra,discos,dilo,portal,p,q}
}
