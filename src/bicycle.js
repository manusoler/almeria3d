import { M } from './mesh.js'
import { mul, pose, TAU } from './math.js'
import { biela, corona as base, delantera, eje, faro, manillar, pedal, piñon, plato,
  potencia as stem, rueda, separacion, trasera } from './pedaleo.js'

const alloy=0xb9c0c3,tyre=0x292c2e,dark=0x242931,cream=0xece7cc,amber=0xff9318
const seat=[0,.818,.209]
const rod=(m,a,b,c,r=.021,n=6,caps=false)=>m.tube(a,b,r,r,c,M.metal,n,caps)

// Neumático y llanta comparten la circunferencia de rodadura. Los radios
// se cruzan desde las dos alas del buje hasta la garganta de la llanta.
export function ring(m,r,grosor,color,mat,n,k,x=0){
  const first=m.n
  for(let i=0;i<n;i++){
    const a=TAU*i/n,y=Math.cos(a),z=Math.sin(a)
    for(let j=0;j<k;j++){
      const b=TAU*j/k,c=Math.cos(b),s=Math.sin(b),d=r+c*grosor
      m.vertex([x+s*grosor,y*d,z*d],[s,y*c,z*c],color,mat)
    }
  }
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){
    const p=first+i*k,q=first+(i+1)%n*k,h=(j+1)%k
    m.index(p+j,q+j,q+h)
    m.index(p+j,q+h,p+h)
  }
}

export function bikeWheel(m,detail){
  const n=detail?40:20
  ring(m,rueda-.026,.026,tyre,M.rubber,n,detail?10:6)
  ring(m,rueda-.058,.012,alloy,M.metal,n,detail?6:4)
  const spokes=detail?28:10
  for(let i=0;i<spokes;i++){
    const a=TAU*i/spokes,b=a+(i%4<2?1:-1)*.84
    rod(m,[i%2?.039:-.039,.021*Math.cos(b),.021*Math.sin(b)],
      [0,.284*Math.cos(a),.284*Math.sin(a)],alloy,detail?.002:.004,3)
  }
  rod(m,[-.068,0,0],[.068,0,0],dark,.027,detail?12:6,true)
  for(const s of [-1,1]){
    m.box(0,s*.227,0,.026,.031,.067,amber,M.metal)
    if(detail){
      ring(m,.318,.0017,cream,M.rubber,n,4,s*.025)
      rod(m,[s*.04,0,0],[s*.035,0,0],alloy,.038,16,true)
    }
  }
}

export function bikeFrame(m,finish,detail){
  for(const [a,b] of [[eje,seat],[seat,stem],[stem,base],[base,eje]])rod(m,a,b,finish,.024)
  for(const s of [-1,1]){
    const axle=[s*.061,rueda,trasera]
    rod(m,eje,axle,finish,.014)
    rod(m,seat,axle,finish,.015)
    rod(m,[.079,eje[1]+s*plato,eje[2]],[.079,rueda+s*piñon,trasera],dark,.005,4)
  }
  rod(m,[-.092,eje[1],eje[2]],[.092,eje[1],eje[2]],dark,.037,10,true)
  rod(m,[.073,rueda,trasera],[.083,rueda,trasera],dark,piñon,12,true)
  rod(m,seat,[0,.983,.252],alloy,.018)
  m.ellipsoid(0,.978,.254,.086,.035,.147,tyre,M.rubber,detail?16:9,detail?7:4)
  m.box(0,.931,.322,.07,.032,.024,0xef4426,M.brake)
  if(!detail)return
  rod(m,[0,.909,.234],[0,.903,.312],dark,.016)
  m.box(0,.918,.314,.08,.063,.029,dark,M.rubber)
  for(const z of [.111,.134])rod(m,[0,.819,z],[0,.819,z+.012],cream,.025,10)
  // Portabidón en el tubo del sillín y cinta de contraste en la diagonal.
  rod(m,[0,.41,.054],[0,.598,.096],cream,.041,12,true)
  rod(m,[0,.592,.094],[0,.638,.105],finish,.034,12,true)
  rod(m,[0,.639,.105],[0,.656,.109],tyre,.015,8,true)
  rod(m,[0,.425,.057],[0,.476,.069],finish,.042,12)
  for(const s of [-1,1]){
    rod(m,[s*.03,.47,.14],[s*.046,.53,.071],dark,.005)
    rod(m,[s*.046,.53,.071],[s*.016,.418,.016],dark,.005)
  }
  rod(m,[0,.532,-.168],[0,.574,-.215],cream,.025,10)
}

export function bikeFork(m,finish,detail){
  const [,y,z]=manillar
  rod(m,stem,[0,.962,-.296],alloy,.016)
  rod(m,[0,.962,-.296],[0,y,z],tyre,.016)
  rod(m,[-.3,y,z],[.3,y,z],alloy,.017)
  for(const s of [-1,1]){
    rod(m,base,[s*.054,rueda,delantera],finish,.018)
    rod(m,[.173*s,y,z],[.304*s,y,z],tyre,.021,8,true)
    if(detail){
      rod(m,[.173*s,y,z],[.186*s,y-.022,z-.049],dark,.013)
      rod(m,[.186*s,y-.022,z-.049],[.264*s,y-.038,z-.042],alloy,.008,6,true)
      rod(m,[.181*s,y-.021,z-.049],[.062*s,y-.13,z-.081],dark,.0038)
      rod(m,[.062*s,y-.13,z-.081],base,dark,.0038)
      rod(m,[s*.047,.394,-.509],[s*.05,.37,-.52],cream,.019)
    }
  }
  if(detail){
    rod(m,[0,y,z],[0,y,z-.063],dark,.036,10,true)
    m.ellipsoid(...faro,.03,.03,.009,0xfff0ce,M.scooterHead,12,5)
  }
}

export function bikeCranks(m,detail){
  ring(m,plato-.006,.009,alloy,M.metal,detail?28:12,4,.079)
  for(let i=0;i<5;i++){
    const a=i/5*TAU
    rod(m,[.079,0,0],[.079,plato*Math.cos(a),plato*Math.sin(a)],dark,.011,4)
  }
  for(const s of [-1,1]){
    rod(m,[s*.097,0,0],[s*.097,s*biela,0],alloy,.015,6,true)
    rod(m,[s*.097,s*biela,0],[s*separacion,s*biela,0],dark,.009)
  }
}
export function bikePedal(m,detail){
  m.box(0,0,0,.102,.033,.082,tyre,M.rubber,true)
  if(detail)for(const s of [-1,1])m.box(0,0,s*.041,.076,.014,.006,amber,M.metal)
}

export function bicycle(m,finish=0xaa3125){
  const t=Math.PI*.5
  m.at(pose(0,0,0,t),()=>{
    bikeFrame(m,finish,false)
    bikeFork(m,finish,false)
    for(const z of [trasera,delantera])m.at(pose(0,rueda,z),()=>bikeWheel(m,false))
    m.at(pose(...eje,0,-t),()=>bikeCranks(m,false))
    for(const s of [-1,1])m.at(pose(...pedal(s,t)),()=>bikePedal(m,false))
  })
}

// Conservamos la transformación con que se colocaba cada bici en la
// maqueta. Los soportes siguen en la malla fija. Sólo se retira la unidad
// prestada, incluso si hay dos del mismo color en la misma fila.
export function bikeRack(city,name){
  const rack={name,bikes:[]}
  return (model,finish)=>{
    const all=city.bicycles??=[]
    if(!rack.bikes.length)(city.bikeRacks??=[]).push(rack)
    const bike={id:all.length,x:model[12],y:model[13],z:model[14],model,finish,
      yaw:Math.atan2(-model[8],model[10])+Math.PI/2}
    rack.bikes.push(bike)
    all.push(bike)
  }
}

export function bikeStand(site,x,z,yaw=0,count=6,bikes=[0x336a8c,0x972d32,null,0x293535]){
  const width=count*.873
  return site.part(x,z,width,2.139,.93,m=>{
    const add=bikeRack(site.city)
    for(let i=0;i<count;i++){
      const u=(i+.5-count*.5)*.873
      for(const v of [-.516,.542]){
        m.post(u,-.174,v,.987,.026,alloy,M.metal)
        m.box(u,.012,v,.144,.072,.149,alloy,M.metal)
      }
      m.tube([u,.815,-.516],[u,.815,.542],.027,.027,alloy,M.metal,6)
      const c=bikes[i]
      if(c)add(mul(m.transform,pose(u+.122,-.012,0,i%2?1.483:-1.55)),c)
    }
  },yaw)
}
