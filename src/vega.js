import { along, bounds, distance, offset, random, seedAt } from './math.js'
import { M, tint } from './mesh.js'
import { cortesPared, parral, plastico } from './raspas.js'
import { lateralesPaso, tramosCerrados } from './pasajes.js'
import { SURFACE } from './terrain.js'

// Only the schematic map receives these extra plots. In an imported city
// agricultural buildings are drawn from their own polygons.
export function cultivate(city){
  for(let col=0;col<58;col++)for(let row=0;row<50;row++){
    const r=random(seedAt(col+71,row+13))
    const x=3600+col*72+row*2.9+r()*4,z=-2440+row*87-col*3.2+r()*4
    if(city.land.type(x,z)!==SURFACE.fields || r()<.418)continue
    const yaw=-.046+.061*(r()-.5)
    const w=43+19*r(),d=48+31*r()
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>offset([x,z],u*w*.5,v*d*.5,yaw))
    if(points.some(p=>city.land.type(...p)!==SURFACE.fields || city.land.channel.edge(...p)<9))continue
    const box=bounds(points)
    if(city.available(points,box))city.addBuilding({type:'greenhouse',points,height:3.164+r()*1.196},box)
  }
}

const hierro=0x797e78,claro=0xe6e1d3
const puertas=[0x496f68,0x697869,0x467c93,0x8c938b,0x7d8670,0x8a6249]

// Dar acceso por un paño que no sea medianera, priorizando el camino y
// los testeros cortos. No colocar una segunda puerta sobre un paso real.
function entrada(plan,city){
  if(plan.libre!=null)return
  let valor=-Infinity,mejor
  for(const lado of plan.lados){
    const {l,du,dv,inicio,fin,patio}=lado
    if(patio || l<5.64)continue
    const [x,z]=along(inicio,fin,.5)
    const dx=(fin[0]-inicio[0])/l,dz=(fin[1]-inicio[1])/l
    const ancho=Math.min(2.094,l*.31)
    const a=city.land.base(x-dx*ancho,z-dz*ancho),b=city.land.base(x+dx*ancho,z+dz*ancho)
    if(Math.abs(a-b)>.492 || city.buildingAt?.(x-dz*1.72,z+dx*1.72,1.58))continue
    const via=city.net?.surface?.(x-dz*2.7,z+dx*2.7,28)
    const score=Math.abs(dv/l)*14+Math.min(l,18)-Math.max(0,via?.delta??34)-Math.abs(du/l)*2
    if(score>valor){
      mejor={lado,ancho,suelo:Math.min(a,b)}
      valor=score
    }
  }
  return mejor
}

function porton(m,{ancho,suelo,lado},plan,color,detalle){
  const {inicio,fin,l}=lado
  const dx=(fin[0]-inicio[0])/l,dz=(fin[1]-inicio[1])/l
  const [x,z]=along(inicio,fin,.5)
  const punto=(u,y,v)=>[x+dx*u-dz*v,y,z+dz*u+dx*v]
  const panel=(a,b,h,t,v,c,mat=M.metal)=>m.quad(punto(a,h,v),punto(b,h,v),punto(b,t,v),punto(a,t,v),
    c,mat,[a,h,b,t],[-dz,0,dx])
  const h=suelo+Math.min(2.976,plan.cresta-plan.desnivel-.177)
  panel(-ancho,ancho,suelo-.243,h,.061,color,M.metal)
  if(!detalle)return
  for(const lado of [-1,1]){
    const a=lado<0?-ancho:0,b=a+ancho
    panel(a+.077,b-.077,suelo+.589,h-.127,.071,tint(color,1.087),M.shutter)
    const x=lado*.174
    panel(x-.054,x+.054,suelo+.861,suelo+1.303,.113,claro)
    panel(a,b,suelo+.451,suelo+.552,.102,hierro)
    panel(a+.21,b-.21,h-.591,h-.278,.099,0x566361,M.window)
  }
  for(const u of [-ancho,0,ancho])panel(u-.049,u+.049,suelo-.221,h+.05,.093,claro)
  panel(-ancho-.27,ancho+.27,h-.104,h+.048,.124,hierro)
}

// Los pasos de caminos ya existían en la colisión del edificio. El
// intradós y las bandas de plástico dejan esa misma anchura practicable.
function paso(m,b,land,libre,color){
  m.polygon(b.points,libre,0xb6b8ad,M.film,1,b.holes)
  lateralesPaso(b,(a,f)=>{
    const y=Math.min(land.base(...a),land.base(...f))-.644
    if(y>=libre || distance(a,f)<.001)return
    const p=(a,y)=>[a[0],y,a[1]]
    m.quad(p(a,y),p(f,y),p(f,libre),p(a,libre),color,M.film,[0,0,distance(a,f),libre-y])
  })
}

function pared(m,b,city,plan,lado,acceso,detalle,tono,color){
  const {a,f,inicio,fin,l}=lado
  const dx=(fin[0]-inicio[0])/l,dz=(fin[1]-inicio[1])/l
  const n=[-dz,0,dx],{libre}=plan
  const punto=(u,y,v=0)=>[inicio[0]+u*dx-dz*v,y,inicio[1]+u*dz+dx*v]
  const piso=u=>city.land.base(inicio[0]+u*dx,inicio[1]+u*dz)
  const cortes=cortesPared(lado,plan)
  const puerta=acceso?.lado===lado
  let previo=plan.techo(a)
  for(let i=1;i<cortes.length;i++){
    const u=cortes[i-1]*l,v=cortes[i]*l
    const actual=plan.techo(along(a,f,cortes[i]))
    const y=libre??piso(u)-.687,h=libre??piso(v)-.687
    m.quad(punto(u,y),punto(v,h),actual,previo,tono,M.film,[u,0,v,plan.cresta],n,[.55,.55,1,1])
    if(detalle && v-u>.331){
      m.quad(punto(u,previo[1]-.061,.036),punto(v,actual[1]-.061,.036),
        punto(v,actual[1]+.021,.036),punto(u,previo[1]+.021,.036),hierro,M.metal,undefined,n)
    }
    previo=actual
  }
  if(libre!=null){
    for(const [u,v] of tramosCerrados(b,inicio,fin)){
      m.quad(punto(u,piso(u)-.712),punto(v,piso(v)-.712),punto(v,libre),punto(u,libre),tono,
        M.film,[u,0,v,b.clearance],n,[.52,.52,.78,.78])
    }
    return
  }
  if(puerta)porton(m,acceso,plan,color,detalle)
  if(!detalle)return
  const tramos=Math.ceil(l/4.16)
  const h=plan.cresta-plan.desnivel
  for(let i=0;i<tramos;i++){
    const u=i*l/tramos,v=(i+1)*l/tramos
    const y=piso(u),z=piso(v)
    if(!puerta || Math.abs(u-l/2)>acceso.ancho+.07){
      const alto=plan.techo(along(a,f,u/l))[1]
      if(i===0)m.tube(punto(u,y-.35),punto(u,alto),.049,.039,hierro,M.metal,4,false)
      else m.quad(punto(u-.046,y-.354,.052),punto(u+.046,y-.354,.052),
        punto(u+.039,alto,.052),punto(u-.039,alto,.052),hierro,M.metal,undefined,n)
    }
    if(v-u<.675 || puerta && u<l/2+acceso.ancho && v>l/2-acceso.ancho)continue
    const panel=(bajo,alto,ancho,c,mat)=>m.quad(punto(u,y+bajo,ancho),punto(v,z+bajo,ancho),
      punto(v,z+alto,ancho),punto(u,y+alto,ancho),c,mat,[u,0,v,alto-bajo],n)
    panel(-.314,.301,.024,0xb3aa99,M.ashlar)
    panel(h-.726,h-.189,.019,0x8d9989,M.shutter)
    if((i+b.seed)%3)panel(h-.343,h-.184,.029,claro,M.film)
  }
}

export function greenhouse(m,b,city,detalle){
  const r=random(b.seed),plan=parral(b,city.land,r,detalle)
  const cubierta=tint(0xf3f4ea,.781+r()*.217)
  const tono=tint(0xd0d7cf,.808+r()*.154)
  const color=puertas[Math.floor(r()*puertas.length)]
  const acceso=entrada(plan,city)
  plastico(m,plan,cubierta)
  if(plan.libre!=null)paso(m,b,city.land,plan.libre,tono)
  for(const lado of plan.lados)pared(m,b,city,plan,lado,acceso,detalle,tono,color)
}
