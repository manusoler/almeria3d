import { LandmarkMesh } from './landmark-mesh.js'
import { along, distance, offset, pose } from './math.js'
import { tramosCerrados } from './pasajes.js'

// Esquina interior de la L en la estación de 2005. U sigue el ala de
// servicios hacia el este, V lleva desde la plaza a las vías del tren.
const origen=[765.54,510.99],a=-.324
const local=[[0,45.21],[0,0],[74.4,0],[66.23,-8.92],[41.87,-8.92],[41.52,-13.21],
  [10.26,-13.21],[10.26,-15.36],[3.1,-15.36],[3.1,-13.1],[-.28,-13.1],[-.28,-18.87],
  [-12.04,-18.87],[-11.74,-5.75],[-18,-5.75],[-18,-8.2],[-29.26,-8.2],
  [-29.26,-.77],[-32.4,-.77],[-32.4,3.64],[-29.26,3.64],[-28.92,38.77],
  [-32.31,38.67],[-32.05,50.65],[-28.92,50.65],[-28.92,64.42],[-16.85,64.42],
  [-16.85,57.4],[-13.64,57.4],[-12.06,58.78],[-10,59.58],[-7.27,59.86],
  [-4.04,59.93],[-.75,59.55],[1.87,58.42],[3.82,55.79],[3.72,45.31]]
const puertas=[
  [[-36,1.31],[3,1.31],1.554],
  [[-14.86,-9],[-14.86,-3],1.64],
  [[-34,52.61],[-21,52.61],1.547],
  [[-15.31,54],[-15.31,61],1.48],
  [[-5,25.06],[3,25.06],1.977],
  [[-2,48.76],[6,48.76],1.838]
]

function cerramientos(s){
  const {puntos,b,inversa}=s
  const passages=puertas.map(([a,b,width])=>({a,b,width}))
  // Incluir cada pasillo original, con margen para el espesor de las
  // jambas incluso cuando llega sesgado o corta justo una esquina.
  for(const q of b?.passages||[])
    passages.push({a:inversa(q.a),b:inversa(q.b),width:q.width+.246})
  const paredes=[]
  for(let i=0;i<puntos.length;i++){
    const p=puntos[i],q=puntos[(i+1)%puntos.length],w=distance(p,q)
    const yaw=Math.atan2(q[1]-p[1],q[0]-p[0])
    const [u,v]=along(p,q,.5)
    const muro={u,v,w,yaw,tramos:[]}
    for(const [l,r] of tramosCerrados({passages},p,q)){
      if(r-l<.035)continue
      const [x,z]=along(p,q,(r+l)/2/w)
      const fondo=offset([x,z],0,-.116,yaw)
      s.solid(...fondo,r-l,.232,7.24,yaw)
      muro.tramos.push({x,z,ancho:r-l})
    }
    paredes.push(muro)
  }
  return paredes
}

export function planta(world){
  const {city}=world,real=city.survey
  const b=real && city.blocks.cell(785.37,531.39).find(o=>o.name==='Estación Intermodal' &&
    Math.hypot(o.cx-785.37,o.cz-531.39)<.05 && !o.modelled && !o.modelo && !o.minHeight)
  if(real && (!b || b.points.length!==48) || !real && city.map.source!=='local')return
  // En el plano local el vial de acceso pasa por la planta del edificio
  // real. Adaptar su planta al solar libre entre el giro y el ferrocarril.
  const escala=real?1:.674,[x,z]=real?origen:offset(origen,10.63,11.172,a)
  const y=city.land.base(x,z),p=(u,v)=>offset([x,z],u*escala,v*escala,a)
  const inversa=([u,v])=>offset([0,0],(u-x)/escala,(v-z)/escala,-a)
  const h=(u,v)=>city.land.base(...p(u,v))-y
  const on=(u,v,lift=0)=>[u,h(u,v)+lift,v]
  const solid=(u,v,w,d,H,turn=0)=>city.solid(...p(u,v),w*escala,d*escala,a+turn,H)
  const techo=(u,v,w,d,H)=>city.addCeiling(...p(u,v),w*escala,d*escala,a,y+H)
  const puntos=real?b.points.map(inversa):local
  const s={world,city,x,y,z,a,p,h,on,inversa,puntos,escala,b,real,solid,techo}
  if(b)b.minHeight=7.24
  s.paredes=cerramientos(s)
  techo(-14.53,24.3,29.3,60.3,7.24)
  techo(-30.8,1.36,3.2,4.4,4.32)
  techo(-15.27,55.64,3.28,3.61,4.67)
  return s
}

// La reducción local es únicamente en planta. Las puertas y marquesinas
// conservan su altura libre y la cota Y de cada apoyo sobre la acera.
export function pieza(s,u,v,radio,alcance,dibuja,luz=.26,vidrio=false){
  const {world,x,y,z,a,p,escala}=s,m=new LandmarkMesh()
  m.at(pose(x,y,z,a),()=>dibuja(m,s))
  if(escala!==1)m.edit(0,(data,start,end)=>{
    for(let i=start*7;i<end*7;i+=7){
      data[i]=x+(data[i]-x)*escala
      data[i+2]=z+(data[i+2]-z)*escala
    }
  })
  return world.attachLandmark(...p(u,v),m,radio*escala,alcance,luz,true,vidrio)
}
