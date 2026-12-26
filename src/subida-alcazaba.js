import { M, UP, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { along, angle, distance, heading, mix, offset, random } from './math.js'
import { accesoLocal, adarve, climb, guardiaLocal } from './fortress-plan.js'
import { agave } from './nature.js'
import { esparto } from './levante-cite.js'

const hierro=0x5c4235,caliza=0xebd2ae,mitad=1.573

// El quiebro se corta por la bisectriz. En las horquillas las huellas
// se abren en abanico hasta el muro exterior. La misma fracción entre
// las dos bisectrices da el escalón sobre el que apoya el personaje.
function tramo(city,m,traza,i,portal,lo,hi){
  const a=traza[i],b=traza[i+1],giro=heading(a,b),largo=distance(a,b)
  const inicio=i?Math.tan(angle(giro-heading(traza[i-1],a))/2):0
  const fin=traza[i+2]?Math.tan(angle(heading(b,traza[i+2])-giro)/2):0
  const x0=u=>u*inicio,x1=u=>largo-u*fin
  const punto=(u,t,y)=>{
    const [x,z]=offset(a,u,-mix(x0(u),x1(u),t),giro)
    return [x,y,z]
  }
  const dh=b[2]-a[2],n=Math.max(1,Math.ceil(dh/.164)),alto=dh/n
  city.addStep(...along(a,b,.5),2*mitad,largo+2*mitad*Math.max(Math.abs(inicio),Math.abs(fin))+.002,giro,a[2],(u,v)=>{
    const t=(largo/2-v-x0(u))/(x1(u)-x0(u))
    return t<-.00001 || t>1.00001?null:alto*Math.round(t*n)
  })
  for(let j=0;j<=n;j++){
    const t0=Math.max(0,(j-.5)/n),t1=Math.min(1,(j+.5)/n),y=a[2]+j*alto
    const plano=(u,t)=>punto(u,t,y)
    const l=plano(-mitad,t0),r=plano(mitad,t0),v=plano(-mitad,t1),w=plano(mitad,t1)
    const t=j&&dh?t0+Math.min(.113/largo,(t1-t0)*.46):t0
    // Cantos rodados entre las tabicas. El borde de caliza forma
    // parte de la huella, sin una segunda superficie coplanaria.
    m.quad(plano(-mitad,t),plano(mitad,t),w,v,portal?0xe2ceb6:0xd9d3c7,portal?M.ashlar:M.dirt,
      [0,-t1*largo/2.5,1.26,-t*largo/2.5],UP)
    const bajo=([x,h,z])=>[x,h-3.1,z]
    m.quad(l,v,bajo(v),bajo(l),caliza,M.stone)
    m.quad(w,r,bajo(r),bajo(w),caliza,M.stone)
    if(!i&&!j)m.quad(l,r,bajo(r),bajo(l),caliza,M.stone)
    if(!j || !dh)continue
    m.quad(punto(-mitad,t0,y-alto),punto(mitad,t0,y-alto),r,l,caliza,M.ashlar,[0,0,1.31,.074])
    m.quad(l,r,plano(mitad,t),plano(-mitad,t),0xffe6bf,M.ashlar,[0,0,1.31,.048],UP)
  }
  if(lo>=hi)return
  // El pasamanos se interrumpe en las jambas. Los petos de la
  // subida no atraviesan el portón ni el rellano de la entrada.
  for(const s of [-1,1]){
    const u=s*(mitad-.073),at=(x,t,h)=>punto(s*x,t,a[2]+dh*t+h)
    const f=at(mitad,lo,0),g=at(mitad,hi,0)
    const d=Math.hypot(g[0]-f[0],g[2]-f[2])
    city.solid((f[0]+g[0])/2,(f[2]+g[2])/2,.211,d,giro,1.047)
    const base=at(mitad-.127,lo,.157),tope=at(mitad-.127,hi,.157)
    for(const x of [mitad-.127,mitad+.132]){
      m.quad(at(x,lo,-3.11),at(x,hi,-3.11),at(x,hi,.157),at(x,lo,.157),0xeed4b3,M.stone,[0,0,d/2.42,1.31])
    }
    for(const t of [lo,hi])m.quad(at(mitad-.127,t,-3.11),at(mitad+.132,t,-3.11),
      at(mitad+.132,t,.157),at(mitad-.127,t,.157),caliza,M.ashlar)
    m.quad(base,tope,at(mitad+.132,hi,.157),at(mitad+.132,lo,.157),caliza,M.ashlar,[0,0,d/3,.142],UP)
    if(traza===climb && i<4 && s>0)continue
    const rail=t=>punto(u,t,a[2]+dh*t+.996)
    m.tube(rail(lo),rail(hi),.033,.033,hierro,M.metal,7)
    const tramos=Math.ceil(d/1.882)
    for(let k=0;k<=tramos;k++){
      if(!k&&!lo&&i && !portal && i!==1)continue
      const t=mix(lo,hi,k/tramos)
      m.tube(at(Math.abs(u),t,.133),rail(t),.027,.023,hierro,M.metal,6,false)
      if(s>0 || k!==tramos || d<4.2)continue
      const [x,y,z]=at(mitad-.015,t-.084,.144)
      m.box(x,y+.074,z,.177,.158,.176,0x423e37,M.metal)
      m.box(x,y+.158,z,.152,.073,.152,0xffd692,M.lamp)
      city.fixture([x,z],y+.276,.59)
    }
  }
}

// Las fracturas de la roca arrancan enterradas en la pendiente. En
// lugar de bloques aislados se comparten las aristas de cada estrato
// y se enraízan las pitas justo en la superficie de las repisas.
function risco(city,m,rng,a,b,escalera){
  const n=Math.ceil(distance(a,b)/(escalera?.84:1.55)),yaw=heading(a,b)
  const franjas=escalera?[1.67,1.795,2.13,2.89,3.051,4.73,5.039,6.937,9.33]:[.86,1.48,2.92,3.31,5.68,6.18,7.37,11.44]
  const tono=escalera?0xd9b991:0xcca889
  let previo
  for(let i=0;i<=n;i++){
    const t=i/n,linea=along(a,b,t),altura=.29+rng()*1.14
    const fila=franjas.map((u,j)=>{
      const borde=!j || i===0 || i===n || j===franjas.length-1
      const d=(j<2?.13:j<5?.743:2.08)*(rng()-.5)
      const [x,z]=offset(linea,(u+d)*(escalera?1:-1),borde?0:(rng()-.5)*.733,yaw)
      const nivel=city.land.base(x,z)
      let y=nivel+(borde?-1.51:altura*(j%2?.859:.414)+rng()*.472)
      if(escalera)y=Math.min(y,mix(a[2],b[2],t)+(j<=2?(j-1)*altura-.091:(u-1.6)*1.383+altura))
      if(!borde && j%2===1 && j>1 && y>nivel && rng()<.166 && !city.net.surface(x,z,.743) && !city.collision(x,z,.48)){
        if(rng()<.57)agave(m,x,y-.051,z,.417+rng()*.554,rng,escalera)
        else esparto(m,x,y-.053,z,.317+rng()*.521,rng)
      }
      return [x,y,z]
    })
    if(previo)for(let j=1;j<fila.length;j++){
      const l=previo[j-1],r=previo[j],v=fila[j-1],w=fila[j]
      const c=tint(tono,.813+rng()*.231)
      if(escalera){
        m.tri(l,r,w,c,M.rock)
        m.tri(l,w,v,c,M.rock)
      }else{
        m.tri(l,v,r,c,M.rock)
        m.tri(r,v,w,c,M.rock)
      }
    }
    previo=fila
  }
}

function ladera(city,m){
  const rng=random(8269)
  for(let i=0;i<4;i++)risco(city,m,rng,climb[i],climb[i+1],true)
  for(let i=8;i<12;i++)risco(city,m,rng,adarve[i],adarve[i+1],false)
  for(const [x,z,t,h] of [[-607.99,-29.97,'tree',7.9],[-614.36,-28.47,'cypress',9.76],
    [-600.77,-29.05,'tree',6.26],[-590.24,-26.44,'tree',6.19],[-608.33,-13.86,'tree',6.54],
    [-612.91,-14.24,'tree',7.95],[-617.88,-18.54,'tree',7.42],[-617.12,-24.29,'tree',8.32],
    [-610.04,-9.41,'tree',9.45],[-598.42,-20.56,'tree',6.24],[-603.29,-21.24,'tree',7.22],
    [-589.08,-7.49,'cypress',6.52],[-594.71,-7.81,'tree',6.37],[-601.26,-5.43,'tree',7.89],
    [-574.1,-3.284,'cypress',7.63],[-581.43,-6.018,'cypress',8.35],[-566.26,-1.78,'palm',8.83]]){
    if(!city.collision(x,z,.74)&&!city.net.surface(x,z,.84))city.prop(t,x,z,0,.218,h)
  }
}

export function* subidaAlcazaba(world){
  const {city}=world,m=new LandmarkMesh()
  for(let i=0;i<climb.length-1;i++){
    const lo=i===0?.146:i===5?.04:i===15?.536:0
    const hi=i===4 || i===18?0:i===3?.928:i===14?.331:1
    tramo(city,m,climb,i,i===4 || i===14 || i===15,lo,hi)
    if(i%6===5)yield
  }
  world.attachLandmark(-582,-24,m,48,718,.32)
  yield
  const rocas=new LandmarkMesh()
  ladera(city,rocas)
  world.attachLandmark(-550,-24,rocas,78,402,.091)
}

// En el plano aproximado se mantiene el itinerario de la calle
// peatonal. Aplanar la sección transversal evita que la ladera
// atraviese los escalones por el lado alto de la rampa.
export function* escaleraLocal(world){
  const {city}=world,{land}=city,m=new LandmarkMesh()
  const [a,b]=accesoLocal,largo=distance(a,b),giro=heading(a,b)
  const {t,fondo}=guardiaLocal,d=fondo/(2*largo)
  const cortes=[.157,.232,.314,t-d,t+d,.581,.676,.761,.839,.913]
  const traza=cortes.map(t=>{
    const q=along(a,b,t)
    return [...q,land.base(...q)+.116]
  })
  const centro=(cortes.at(-1)+cortes[0])/2
  land.platform(...along(a,b,centro),1.946,(centro-cortes[0])*largo,giro,2.4,0,v=>{
    const u=centro-v/largo
    let i=1
    while(i<cortes.length-1 && u>cortes[i])i++
    return mix(traza[i-1][2],traza[i][2],(u-cortes[i-1])/(cortes[i]-cortes[i-1]))-.116
  })
  const rng=random(1158)
  for(let i=0;i<traza.length-1;i++){
    tramo(city,m,traza,i,i===3,i===4?.077:0,i===2?.893:i===3?0:1)
    if(i!==3)risco(city,m,rng,traza[i],traza[i+1],true)
    if(i%3===2)yield
  }
  world.attachLandmark(...along(a,b,.5),m,48,489,.184)
}
