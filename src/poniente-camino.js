import { angle, along, clamp, distance, heading, mix, offset, pose, random, TAU } from './math.js'
import { M, tint, UP } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { agave } from './nature.js'
import { boulder } from './coast.js'
import { connectStreet } from './paseos.js'
import { walkway } from './suelo.js'
import { parcela } from './poniente-fachadas.js'
import { vistaBarrio } from './vistas-barrio.js'

const tower=[-1945.015,491.875]
const limestone=0xf6ede4,mortar=0xe5d9c9,rock=0x9b816d
const half=.939,edge=.32

// Los tres cuerpos escalonados comparten eje. En el inferior se abre el
// postigo hacia la senda, con sus jambas y la bóveda de arco rebajado.
function fielato(m,y,detail){
  const rng=random(26153)
  const drum=(base,r,h,end,col,opening=false)=>{
    const gap=opening?.248:0,sides=detail?37:16
    const point=(a,d,v)=>[d*Math.sin(a),base+v,d*Math.cos(a)]
    const strip=(a,dr,dh)=>[point(a,r,0),point(a,end+dr,h+dh),point(a,end-.23,h-.027)]
    const first=strip(gap,0,0),span=TAU-2*gap
    let before=first
    for(let i=1;i<=sides;i++){
      const last=i===sides
      const next=last && !opening?first:strip(gap+span*i/sides,
        last?0:.026*(rng()-.5),last?0:.083*(rng()-.51))
      const [a,b,c]=before,[q,s,t]=next,u=span*r/sides/3.2
      m.quad(a,q,s,b,tint(col,.975+.052*rng()),M.ashlar,[(i-1)*u,0,i*u,h/3.2],null,[.81,.81,1,1])
      m.quad(b,s,t,c,limestone,M.rock,undefined,UP)
      m.tri(c,t,[0,base+h-.027,0],mortar,M.rock,UP)
      before=next
    }
    if(!opening)return
    const d=end*Math.sin(gap),front=end*Math.cos(gap),back=front-.621
    const at=(x,t,z)=>[x,base+t,z]
    for(const s of [-1,1]){
      m.quad(at(s*r*Math.sin(gap),0,r*Math.cos(gap)),at(d*s,0,back),
        at(d*s,1.609,back),at(d*s,1.609,front),rock,M.rock)
    }
    m.quad(at(-d,0,back),at(d,0,back),at(d,1.751,back),at(-d,1.751,back),0x241d19)
    m.floor(0,base+.029,(front+back)/2,d*2,front-back,mortar,M.rock)
    const arch=(t,z)=>at(t*d,1.607+.107*(1-t*t),z)
    for(let i=-5;i<5;i++){
      const a=i/5,b=(i+1)/5
      m.quad(arch(a,front),arch(b,front),at(b*d,h,front),at(a*d,h,front),col,M.ashlar,[0,0,.066,.136])
      m.quad(arch(a,back),arch(b,back),arch(b,front),arch(a,front),rock,M.rock)
    }
    m.tri(at(-d,h,front),at(d,h,front),at(0,h,front-.56),limestone,M.rock,UP)
  }
  m.at(pose(tower[0],y,tower[1],Math.PI+.223),()=>{
    m.post(0,-5.117,0,5.117,1.463,mortar,M.ashlar,detail?24:12,1.403)
    drum(0,1.403,2.067,1.386,limestone,true)
    drum(2.023,1.148,2.811,1.083,mortar)
    drum(4.777,.682,.994,.651,limestone)
    if(!detail)return
    // Restos de mampostería vista en los desconchones del revoco.
    for(let i=0;i<148;i++){
      const a=TAU*rng(),v=rng()*6.218-1.08
      if(v<2.1 && Math.cos(a)>.927 || v>2.1 && Math.cos(a*4+v*1.72)>.28)continue
      const r=v<2.06?1.403-v*.01:v<4.786?1.139-(v-2)*.023:.663
      const w=.051+.123*rng()
      boulder(m,Math.sin(a)*r,v,r*Math.cos(a),w,w*.71,w*.64,rng,false,
        tint(i%4?limestone:rock,.86+rng()*.264))
    }
    for(let i=0;i<6;i++)m.at(pose(0,0,0,i*TAU/6),()=>{
      m.box(0,4.422,1.092,.078,.152,.037,0x563c2b,M.rock)
      m.box(0,2.632,1.141,.089,.073,.163,0x533627,M.metal)
    })
  })
  return true
}

// El mapa aproximado no trae la senda en la ladera. Se reproduce sólo
// este tramo, alejado de las calles del barrio y de la carretera costera.
const local=[[-1744,353],[-1775,366],[-1797,384],[-1826,404],[-1851,426],
  [-1881,449.5],[-1906,469],[-1932.48,490.64],[-1958.39,489.03],[-1983,490],
  [-2006,507],[-2032,508],[-2050,507],[-2060,509.6],[-2066,518.6]]
const carretera=[-1892,530],enlace=along(local[6],local[7],.8)

// En el plano local no hay red peatonal en la ladera. Abrir la cuneta
// frente a la carretera y enlazar los dos firmes antes de la torre.
function subida(world,vista){
  const {city}=world,m=new LandmarkMesh()
  const pie=along(carretera,enlace,8.35/distance(carretera,enlace))
  const h=(x,z)=>city.land.triangleHeight(x,z)
  const on=(x,z,t)=>[x,h(x,z)+t,z]
  walkway({city,m,h,on,p:(x,z)=>[x,z],a:0,y:0},[pie,enlace],1.496,0xcda77e,M.dirt,-.027)
  world.attachLandmark(...along(pie,enlace,.5),m,26,294,.04,false)
  connectStreet(city,vista,pie,enlace,local[7])
}

// Se gana firme hacia el mar apoyándolo en un murete de piedra. Cortar
// por la bisectriz mantiene el ancho y la continuidad en cada recodo.
function tramo({city,m},path,i,rng){
  const a=path[i],b=path[i+1],d=distance(a,b),yaw=heading(a,b)
  const before=i?Math.tan(angle(yaw-heading(path[i-1],a))*.5):0
  const after=i+2<path.length?Math.tan(angle(heading(b,path[i+2])-yaw)*.5):0
  const n=Math.ceil(d/1.716)
  const p=(j,u)=>offset(a,u,-mix(u*before,d-u*after,j/n),yaw)
  const height=q=>Math.max(city.land.base(...q)-.012,city.land.triangleHeight(...q)-.068)
  const left=[],right=[],curb=[]
  for(let j=0;j<=n;j++){
    const hueco=path===local?(distance(p(j,0),enlace)-1.98)/4.3:1
    const fall=clamp(Math.min(i?1:j/5,i+2<path.length?1:(n-j)/5,hueco),0,1)
    const hi=height(p(j,half)),lo=height(p(j,-half))
    left.push(hi)
    right.push(mix(lo,Math.max(hi-.061,lo),fall))
    const worn=Math.min(1,Math.max(0,distance(p(j,-half),tower)-1.51)*.65)
    curb.push(worn*fall*(.106+rng()*.108))
  }
  const sample=(j,u)=>mix(right[j],left[j],(u+half)/(2*half))
  const pt=(j,u,y=0)=>{
    const [x,z]=p(j,u)
    return [x,sample(j,Math.max(-half,u))+y,z]
  }
  for(let j=0;j<n;j++){
    const k=j+1,r=-half,t=r-edge,l=half
    const h=curb[j],g=curb[k]
    m.quad(pt(j,r),pt(j,l),pt(k,l),pt(k,r),0xd6b489,M.dirt,[0,0,.682,d/n/3.08],UP)
    m.quad(pt(j,l),pt(j,l,-.573),pt(k,l,-.573),pt(k,l),rock,M.rock)
    m.quad(pt(j,r),pt(k,r),pt(k,r,g),pt(j,r,h),mortar,M.ashlar,[0,0,.421,.08])
    m.quad(pt(j,t,h),pt(j,r,h),pt(k,r,g),pt(k,t,g),limestone,M.rock,[0,0,.147,.633],UP)
    m.quad(pt(j,t,h),pt(k,t,g),pt(k,t,-3.45),pt(j,t,-3.45),mortar,M.ashlar,[0,0,.549,1])
    if(h>.11 && rng()<.46){
      const w=.046+rng()*.077
      boulder(m,...pt(j,r-.157,h-.031),w,w*.82,w*.961,rng,false,limestone)
    }
    if(rng()<.36){
      const [x,z]=p(j,l+.623+rng()*.79)
      const y=city.land.triangleHeight(x,z)-.151,s=.218+rng()*.47
      if(j%2)agave(m,x,y,z,s,rng,false)
      else boulder(m,x,y,z,s,s*.734,s,rng,false,limestone)
    }
  }
  const margin=(half+edge)*Math.max(Math.abs(before),Math.abs(after))+.003
  city.addStep(...along(a,b,.5),2*(half+edge),d+2*margin,yaw,0,(u,v)=>{
    if(u>half)return null
    const start=u*before,end=d-u*after,t=d/2-v
    if(t<start-.001 || t>end+.001)return null
    const a=clamp((t-start)/(end-start),0,1)*n,j=Math.min(n-1,Math.floor(a)),f=a-j
    if(u< -half)return mix(right[j]+curb[j],right[j+1]+curb[j+1],f)
    return mix(sample(j,u),sample(j+1,u),f)
  })
}

export function* caminoViejo(world){
  const {city}=world
  const b=city.survey?parcela(city,...tower,'Torre del fielato'):null
  const road=city.survey && city.map.roads.find(r=>r.name==='Camino Viejo' && r.hw==='path')
  if(city.survey?!b || !road:!city.site(...tower,3.04,3.04,0,0))return
  const path=road?road.points.filter(([x])=>x<=-1744 && x>=-2067):local
  if(path.length<4)return
  const rng=random(7302)
  for(let i=0;i<path.length-1;i+=4){
    const m=new LandmarkMesh(),end=Math.min(i+4,path.length-1)
    for(let j=i;j<end;j++)tramo({city,m},path,j,rng)
    const c=along(path[i],path[end],.5)
    world.attachLandmark(...c,m,Math.max(...path.slice(i,end+1).map(q=>distance(q,c)))+7,347,.04,false)
    yield
  }
  const y=city.stepAt(tower[0],489.94)??city.land.base(...tower)
  if(b){
    b.height=y+5.778-city.land.base(...tower)
    b.modelo=(m,b,city,detail)=>fielato(m,y,detail)
  }else{
    const m=new LandmarkMesh()
    fielato(m,y,true)
    world.attachLandmark(...tower,m,13,545,.088,false)
    city.prop('wall',...tower,0,1.408,6.051)
  }
  const vista={key:'Fielato',description:'Camino Viejo · Torre del Fielato',
    access:[-1953.2,489.29],face:[-1943.61,491.26],pitch:-.091,
    carAccess:city.survey?[-1626,305]:carretera}
  if(path===local)subida(world,vista)
  vistaBarrio(city,'Barranco Caballar',vista)
}
