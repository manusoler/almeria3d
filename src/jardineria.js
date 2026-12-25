import { inside, nearest, pick, random, seedAt, TAU, unit } from './math.js'
import { outerKerb } from './aceras.js'
import { M, tint, UP } from './mesh.js'
import { agave } from './nature.js'
import { SURFACE } from './terrain.js'
import { customGardens } from './survey.js'
import { coastalGardens } from './litoral-plan.js'
import { nuevaGarden } from './nueva-plan.js'
import { gardenPlot } from './vega-plan.js'

const hojas=[0x4d712d,0x697b3b,0x889845,0x47754f,0x6a8147]
const corolas=[0xe47983,0xeeeacf,0xffbd3f,0xc0a1df,0xcd3962]

function matas(m,x,y,z,h,r,flor){
  const c=pick(r,hojas)
  const fase=r()*TAU
  for(let i=0;i<3;i++){
    const a=fase+i*2.094,d=h*(.84+r()*.33),k=h*(.8+r()*.48)
    const dx=Math.cos(a)*d,dz=Math.sin(a)*d
    const u=x-dz*.36,v=z+dx*.36
    m.quad([u-dx,y-.046,v-dz],[u+dx,y-.046,v+dz],
      [x+dx,y+k,z+dz],[x-dx,y+k,z-dz],0xe8edcb,M.tree,[.01,0,.99,.714],UP,[.51,.49,1,.95])
    m.tri([u,y-.035,v],[x+dx*.5,y+k*.73,z+dz*.5],[x-dx*.5,y+k*.73,z-dz*.5],c,M.grass)
    if(flor){
      const top=k*(.72+.21*r())
      m.ellipsoid(x-dx*.31,y+top,z-dz*.31,.071,.044,.058,i?flor:tint(flor,1.12),M.cloth,4,2)
    }
  }
}

function espigas(m,x,y,z,h,r){
  for(let j=0;j<12;j++){
    const a=j*2.4,dx=Math.sin(a),dz=Math.cos(a)
    const d=h*(.14+.68*r()),k=h*(1.17-.52*d/h)
    const p=(u,v,t)=>[x+dx*u+dz*t,y+v,z+dz*u-dx*t]
    const left=p(.04,-.04,-.042),right=p(.04,-.04,.042),tip=p(d,k,0)
    m.tri(left,right,tip,j%3===0?0xc1b462:0x938f48,M.cloth,unit([dx,.57,dz]))
    if(j%3===0)m.tri(p(d,k,-.027),p(d,k,.027),p(d+.08,k+.21,0),0xeedda9,M.cloth,UP)
  }
}

// Los macizos se interrumpen en calzadas, senderos y piezas modeladas
// a mano. Son plantas bajas, sin nuevos obstáculos en el área de juego.
function libre(city,x,z){
  if(city.land.type(x,z)!==SURFACE.park || city.plazaAjardinada?.(x,z))return false
  for(const e of city.net.grid.cell(x,z)){
    const side=e.dx*(z-e.a[1])-e.dz*(x-e.a[0])
    const w=e.road.foot || e.road.parking?e.road.width*.5:outerKerb(e,side)
    if(nearest(x,z,e.a,e.b).d<w+.87)return false
  }
  return !city.buildingAt(x,z,.89) && !city.objectAt(x,z,.71) && city.stepAt(x,z)==null &&
    !(city.survey && customGardens(x,z)) && !gardenPlot(city.vega,x,z) &&
    !coastalGardens(city.litoral,x,z) && !nuevaGarden(city.nueva,x,z)
}

// Se muestrea el borde interior de cada parcela con independencia de las
// teselas. Aunque el macizo sobresalga, solo la tesela de su centro lo dibuja.
export function arriates(city,m,shade,x0,z0,size){
  const plots=city.parterres?.cell(x0,z0)
  if(!plots)return
  for(const {points,type,box,surface} of plots){
    if(type!==SURFACE.park || Math.abs(surface)<23 || Math.abs(surface)>100000)continue
    const key=seedAt(box.cx,box.cz)>>>0
    const flor=corolas[key%corolas.length]
    const modo=key%5
    let [a,b]=points.at(-1),dist=0
    for(const [u,v] of points){
      const w=u-a,h=v-b,len=Math.hypot(w,h)
      const p=dist
      dist+=len
      if(len>.04 && Math.max(u,a)>=x0-2 && Math.max(v,b)>=z0-2 &&
          Math.min(u,a)<x0+size+2 && Math.min(v,b)<z0+size+2){
        const dx=w/len,dz=h/len,sign=Math.sign(surface)
        const paso=modo===1?2.77:1.55
        for(let i=Math.ceil(p/paso);i*paso<dist;i++){
          if((i+key)%13>=8)continue
          const r=random(key+Math.imul(i,15401)),d=i*paso-p
          const gap=sign*(.88+.36*r())
          const x=a+dx*d-dz*gap,z=b+dz*d+dx*gap
          if(x<x0 || x>=x0+size || z<z0 || z>=z0+size || !inside(x,z,points) || !libre(city,x,z))continue
          const y=city.land.triangleHeight(x,z)-.135
          if(y<.02 || Math.abs(y+.135-city.land.height(x,z))>.18)continue
          const height=.32+r()*.22
          shade.shade(x,y+.017,z,1.61,1.31,.45)
          if(modo===1)agave(m,x,y,z,height*1.14,r,false)
          else if(modo===2 || i%6===0)espigas(m,x,y,z,height,r)
          else matas(m,x,y,z,height,r,modo!==3 && i%4!==1 && flor)
        }
      }
      a=u;b=v
    }
  }
}
