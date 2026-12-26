import { offset, random, seedAt } from './math.js'
import { M, UP } from './mesh.js'

// El ramal entre la plaza Circular y Reina Regente conserva el mismo
// nombre pero admite tráfico. Sólo el tramo peatonal llega a Purchena.
export function isPaseo(road){
  return (road.name==='Paseo de Almería' || road.name==='Paseo de Almeria') &&
    road.foot && Math.abs(road.points[0][0])<155 && road.points[0][1]>-270 && road.points[0][1]<520
}

export const nivelPaseo=.058
export const piedraPaseo=0xffeef0

// Las losas terminan en la bisectriz de cada curva. Usar la misma
// huella al pisar, al cruzar con el coche y al buscar aparcamiento.
export function sobrePlataforma(e,x,z,margen=0){
  if(!e.plataforma)return false
  const u=x-e.a[0],v=z-e.a[1],lateral=v*e.dx-u*e.dz
  if(Math.abs(lateral)>e.plataforma+margen)return false
  const d=u*e.dx+v*e.dz
  return d>=(e.inicio||0)+lateral*(e.cutStart||0)-margen-.01 &&
    d<=e.len-(e.fin||0)+lateral*(e.cutEnd||0)+margen+.01
}

export function plataformaPeatonal(e,local){
  if(!e.anden && !e.plataforma){
    if(e.dz<.94)return
    e.plataforma=e.paseo=local?12.23:14.94
    // El último paño entra en la Circular oblicuamente, dejando
    // la calzada de Gerona libre hasta su encuentro con la plaza.
    if(!local && Math.hypot(e.b[0]-98.25,e.b[1]-513.84)<.2)e.cutEnd=-.305
  }
  const anterior=e.from.edges.find(q=>q.to===e.from && (e.anden?q.anden:e.paseo?q.paseo:q.reyes && q.plataforma))
  if(anterior){
    const {dx,dz}=anterior
    // Cortar ambos extremos sobre la bisectriz. Al ensanchar el pavimento
    // incluso un giro de un grado dejaba abierta una cuña junto a las tiendas.
    e.cutStart=(dx*e.dz-dz*e.dx)/(1+dx*e.dx+dz*e.dz)
    anterior.cutEnd=-e.cutStart
  }
}

// Superficie única de escaparate a escaparate. El eje de cinco metros
// del plano se conserva para el GPS, los cruces y el paso de peatones.
export function losasPaseo(e,start,end,n,detail,plane){
  const ancho=e.paseo||e.road.width*.5
  for(let i=0;i<n;i++){
    const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n
    const z=d=>(e.a[1]+e.dz*d)/2.713
    const losa=(u,v,c)=>plane(u,v,a,b,nivelPaseo,c,M.tile,3.8,null,[u/2.63,z(b),v/2.63,z(a)])
    if(!detail || ancho<6){
      losa(-ancho,ancho,piedraPaseo)
      continue
    }
    losa(-4.412,4.412,piedraPaseo)
    for(const s of [-1,1]){
      const lado=(i,j,c,mat)=>plane(s*i,s*j,a,b,nivelPaseo,c,mat,3.8)
      lado(4.412,4.546,0xcda58e,M.marble)
      lado(4.546,4.598,0x806758,M.metal)
      lado(4.598,4.708,0xcda58e,M.marble)
      losa(s*4.708,s*ancho,0xfff2f1)
    }
  }
}

export function paseoProps(city,e){
  const imported=city.map.source!=='local',h=e.road.width/2
  if(imported && e.road.foot && h<2.77)return
  const rng=random(seedAt(...e.a))
  for(const s of [-1,1]){
    const lateral=imported?Math.max(h+1.93,4.52):s>0?5.7:6.62
    const base=(d,add=0)=>offset(e.a,s*(lateral+add),-d,e.yaw)
    const free=(p,r)=>!city.land.water(...p) && !city.buildingAt(...p,r) &&
      !city.objectAt(...p,r) && !city.net.surface(...p,r*.89)
    const first=e.from.junction?e.from.radius+4:3
    const last=e.len-(e.to.junction?e.to.radius+3:2)
    for(let d=first+rng()*1.7;d<last;d+=10.32){
      const p=base(d)
      // Entre las dos filas del plano aproximado hay una abertura frente
      // a las plazas y portadas de Banesto, el Casino y la Casa Peña.
      if(!imported && (s>0?p[1]< -168 || Math.abs(p[1]-103)<6 ||
        Math.abs(p[1]-442)<6:Math.abs(p[1]-491)<6))continue
      if(!free(p,1.67))continue
      const bed=free(base(d-2),1.2) && free(base(d+2),1.2)
      const tree=city.prop('tree',...p,e.yaw,.232,6.93+rng()*3.876)
      tree.bed=bed?2.265:0
      tree.garland=rng()<.53
      if(bed && rng()>.3){
        const seat=base(d+3.536)
        if(free(seat,1.45))city.prop('bench',...seat,e.yaw+s*Math.PI/2,.447,.933)
      }
    }
    for(let d=first+4.72;d<last;d+=23.66){
      const p=base(d,1.876)
      if(free(p,.83))city.prop('lamp',...p,e.yaw-s*Math.PI/2,.132,5.48)
    }
  }
}

export function planting(m,r,city,{x,z,yaw,bed,seed},y){
  // El alcorque va enrasado con las losas. Apoyar las dos orillas en
  // la rasante, también en la bajada desde Puerta de Purchena.
  const nivel=(u,v)=>city.land.base(...offset([x,z],u,v,yaw))+nivelPaseo-y
  const punto=(u,v,h)=>[u,nivel(u,v)+h,v]
  for(let i=0;i<4;i++){
    const a=bed*(i/2-1),b=a+bed*.5
    for(const [w,h,c,mat] of [[1.018,.027,0x644939,M.metal],[.96,.041,0x5b4639,M.dirt]]){
      m.quad(punto(-w,b,h),punto(w,b,h),punto(w,a,h),punto(-w,a,h),c,mat,[0,0,.4,.36],UP)
    }
  }
  const n=Math.floor(bed*3.1),conFlor=seed%5!==0
  for(const s of [-1,1])for(let i=0;i<n;i++){
    const u=s*(.398+r()*.136),v=bed*(2*(i+.5)/n-1),p=nivel(u,v)+.093
    const h=.079+r()*.141,c=i%3===0?0x788047:0x366335
    m.ellipsoid(u,p,v,.428,h,bed/n+.091,c,M.grass,5,3)
    for(let j=0;j<6;j++){
      const a=u+(r()-.5)*.627,b=v+(r()-.5)*.46,t=p+h*(.76+r()*.392)
      const dx=.138*Math.cos(j*2.39),dz=.138*Math.sin(j*2.39)
      m.tri([a-.43*dz,t-.041,b+.43*dx],[a+.43*dz,t-.041,b-.43*dx],
        [a+dx,t+.087,b+dz],j%2?0x63814d:0x36563a,M.plaster,UP)
      if(!conFlor || j%2 && r()<.631)continue
      const flor=j===0?0xf78f9e:j%2?0xa82a5d:0xd43f62
      const petalo=[a,t+.011,b]
      for(let k=0;k<4;k++){
        const q=j+k*1.571
        m.tri(petalo,[a+.075*Math.cos(q),t+.091,b+.079*Math.sin(q)],
          [a+.069*Math.cos(q+1.79),t+.066,b+.067*Math.sin(q+1.79)],flor,M.plaster,UP)
      }
    }
  }
}
