import { M, tint } from './mesh.js'
import { clamp, mix, pick, random, seedAt, TAU, unit } from './math.js'
import { SURFACE } from './terrain.js'
import { boulder } from './coast.js'

// Blue-green agave rosettes on the dry slopes around San Telmo and La Chanca.
export function agave(m,x,y,z,height,r,detail){
  const count=detail?22:9,phase=r()*TAU
  for(let i=0;i<count;i++){
    const t=i/count,angle=i*2.39996+phase,dx=Math.sin(angle),dz=Math.cos(angle)
    const col=pick(r,[0x758e72,0x6a8c84,0x73968a,0x96a366,0x81a998])
    const h=(.38+t*.83)*height,len=height*(1-t*.86)*(.81+r()*.376)
    const p=(u,v,k)=>[x+dx*u+dz*v,y+k,z+dz*u-dx*v]
    const w=height*(detail?.064:.131),tip=p(len,0,h*(.78+r()*.35))
    const base=p(.02,0,-.061),left=p(len*.31,-w,h*.57),right=p(len*.31,w,h*.57)
    m.tri(base,left,right,tint(col,.72),M.cloth)
    if(detail){
      const ridge=p(len*.33,0,h*.53)
      m.tri(ridge,left,tip,tint(col,.93),M.cloth)
      m.tri(ridge,right,tip,col,M.cloth)
      m.tri(ridge,left,right,tint(col,.79),M.cloth)
    }else m.tri(left,right,tip,col,M.cloth)
  }
}
function grasses(m,x,y,z,h,r,detail){
  const n=detail?12:5
  const base=pick(r,[0x999152,0xb9975a,0xa18e52,0xc3ac78,0x767c46,0x686a3a])
  for(let j=0;j<n;j++){
    const a=TAU*r(),dx=Math.sin(a),dz=Math.cos(a)
    const w=.1*h+(detail?.028:.079),d=r()*.29,slant=.12+r()*.57
    const l=[x+dx*d-dz*w,y-.086,z+dz*d+dx*w],v=[x+dx*d+dz*w,y-.086,z+dz*d-dx*w]
    const tip=[x+dx*(d+slant),y+h*(.6+r()*.66),z+dz*(d+slant)]
    m.tri(l,v,tip,tint(base,.74+r()*.38),M.cloth,unit([dx,.42,dz]))
  }
}
export function scrub(city,x0,z0,size,lod,m){
  const west=x0< -1790 && z0<1440,fort=x0> -1740 && x0< -285 && z0> -727 && z0<140
  const dry=west || fort || z0< -2700 || x0>3190
  if(!dry || !lod && !west)return
  const land=city.land,rng=random(seedAt(x0+5,z0-9)),detail=lod===2
  const n=lod?(west||fort?228:84):39
  for(let i=0;i<n;i++){
    const x=x0+rng()*size,z=z0+rng()*size,t=land.type(x,z)
    if(t!==SURFACE.rock && (t!==SURFACE.town || fort && land.base(x,z)<23))continue
    if(city.stepAt(x,z)!=null || city.net.surface(x,z,3.8) || city.buildingAt(x,z,1.9) || city.objectAt(x,z,.55))continue
    const patch=Math.sin(x*.042-z*.037)+Math.sin(z*.036+x*.094)+Math.cos(x*.033-z*.055)
    if(patch>.96 && i>18)continue
    const y=land.height(x,z)-.135
    if(y<.47)continue
    const r=random(seedAt(x,z))
    const type=r()
    const s=.62+r()*.93
    if(type<.209){
      const rock=west && y>4 && i<32
      const w=s*(rock?2.54:.56)
      boulder(m,x,y-.08,z,w,w*(.41+r()*.42),w*.81,r,detail,0xb9987e)
    }else if(type<.377 && lod)agave(m,x,y,z,s*.92,r,detail)
    else {
      grasses(m,x,y,z,s*.52,r,detail)
      if(detail && type>.68){
        for(let j=0;j<4;j++){
          const u=x+(r()-.5)*2,v=z+(r()-.5)*1.78
          grasses(m,u,land.height(u,v)-.143,v,s*.34,r,false)
        }
      }
    }
  }
}

export function cypress(m,h,r,detail){
  m.post(0,-.21,0,h*.64,h*.017,0x624732,M.bark,6,h*.009)
  // Overlapping leaf sprays, narrower towards the tip, around a leafy core.
  const n=detail?6:4,theta=r()*TAU
  for(let i=0;i<n;i++){
    const t=i/(n-1),w=(.124-.091*t*t)*h
    const y=h*(.28+.61*t),dy=h*(.208-.084*t)
    const c=tint(0x7d9a83,.83+r()*.24+t*.16)
    // El núcleo tapa el cielo entre los paños. Con un tejido liso se veía
    // de cerca como un tablón de aristas rectas: toma un recorte opaco de
    // la copa de la textura, más oscuro y estrecho que las ramas, y así se
    // recorta, se ilumina y se funde ante la cámara igual que ellas.
    const primero=m.n,u=.2+.06*(i%3),v=.17+.05*(i%2)
    m.ellipsoid(.044*Math.sin(i),y,.055*Math.cos(i),w*.54,dy*.83,w*.56,c,M.tree,5,3)
    m.edit(primero,(datos,desde,hasta)=>{
      for(let j=desde*7;j<hasta*7;j+=7){
        datos[j+5]=u+datos[j+5]*.46
        datos[j+6]=v+datos[j+6]*.33
      }
    })
    const k=detail?4:2
    for(let j=0;j<k;j++){
      const a=theta+j*Math.PI/k+i*1.41,x=Math.cos(a)*w,z=Math.sin(a)*w
      const color=tint(0x98b99e,.8+r()*.21+.129*t)
      m.quad([-x,y-dy*.74,-z],[x,y-dy*.74,z],[x*.89,y+dy,z*.89],[-x*.89,y+dy,-z*.89],
        color,M.tree,[0,0,1,.711],[0,1,0],[.57,.57,1,1])
    }
  }
}

// Manchas de matorral de tamaños distintos sobre las islas de grava.
// La posición y las ramas principales se conservan al cambiar de detalle.
function taray(m,x,y,z,h,r,detail){
  const a=r()*TAU
  const hoja=pick(r,[0xcac89d,0xc0bc84,0x9ca888,0xb7bd9b,0x99a273])
  const color=tint(hoja,.91+r()*.29)
  const patas=detail?6:3
  for(let i=0;i<patas;i++){
    const t=a+2.4*i,dx=Math.cos(t),dz=Math.sin(t)
    const v=h*(.491+r()*.424)
    const w=h*(.385+r()*.181),d=(h-v*.76)*.69
    const u=x+dx*d,b=z+dz*d
    if(detail)m.tube([x,y-.086,z],[u,y+.63*v,b],h*.024,.019,0x76604a,M.bark,4,false)
    const p=(s,k)=>[u-dz*w*s+dx*h*k*.184,y+v*(.14+k),b+dx*w*s+dz*h*k*.184]
    m.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),i%2?hoja:color,M.tree,
      [.004,.005,.996,.735],unit([dx,.53,dz]),[.57,.62,1,.97])
  }
}

function sotos(city,x0,z0,size,lod,m){
  const {land}=city,rio=land.channel
  const medio=rio.center(z0+size*.5)
  if(!medio || Math.abs(medio-x0-size*.5)>size+96)return
  const r=random(seedAt(x0+31,z0-13))
  for(let i=0;i<(lod===2?119:lod?79:32);i++){
    const x=x0+r()*size,z=z0+r()*size
    const e=rio.edge(x,z)
    if(e> -9.48 || e< -47.82)continue
    const intensidad=Math.sin(x*.087+z*.149)+Math.cos(x*.235-z*.174)+Math.cos(z*.077)
    if(intensidad<-.359 || city.net.surface(x,z,3.54))continue
    const y=land.triangleHeight(x,z)-.153
    if(y<.08)continue
    const rr=random(seedAt(x+34,z-1)),h=.941+rr()*1.27+intensidad*.293
    if(i<32 && intensidad>.172)taray(m,x,y,z,h,rr,lod===2)
    else if(lod){
      grasses(m,x,y,z,h*.47,rr,lod===2)
      if(lod===2 && h>1.3)for(let k=0;k<3;k++){
        const a=x+(rr()-.5)*2.87,b=z+(rr()-.5)*2.87
        grasses(m,a,land.triangleHeight(a,b)-.136,b,h*(.16+rr()*.21),rr,false)
      }
    }
  }
}

// A narrow bed of gravel and reeds in the normally dry channel. Retaining
// walls, ground and the bridge abutments all use the same height profile.
export function riverBanks(city,x0,z0,size,lod,m){
  const {land}=city,river=land.channel
  if(x0<2360 || x0>5050 || z0>river.bottom || z0+size<river.top)return
  if(river.rampas)sotos(city,x0,z0,size,lod,m)
  const inside=x=>x>=x0 && x<x0+size
  const detail=lod===2
  for(let z=z0;z<z0+size;z+=4){
    const c=river.center(z),b=river.center(z+4)
    if(!c || !b || Math.abs(c-b)>13 || c<x0-91 || c>x0+size+91)continue
    for(const s of [-1,1]){
      const x=c+river.radius(z)*s,u=b+river.radius(z+4)*s
      if(!inside(x))continue
      const a=land.base(x,z),h=land.base(u,z+4)
      if(!city.net.surface(x,z,6.64)){
        const q=(t,dx,dy)=>t?[u+dx*s,h+dy,z+4]:[x+dx*s,a+dy,z]
        m.quad(q(0,-2,-6.11),q(1,-2,-6.11),q(1,-2,.372),q(0,-2,.372),0xd2c2a9,M.plaster,[0,0,.62,1],null,[.57,.57,1,1])
        m.quad(q(0,-2.07,.371),q(1,-2.07,.371),q(1,.145,.371),q(0,.145,.371),0xd9ccb7,M.plaster)
        m.quad(q(0,.145,.372),q(1,.145,.372),q(1,.145,-.928),q(0,.145,-.928),0xb2a490,M.plaster)
        for(const y of [-.516,.371])m.tube(q(0,-2,y),q(1,-2,y),.136,.135,0xb5a089,M.plaster,4,false)
      }
    }
    const course=t=>river.center(t)+Math.sin(t*.084)*5.8+Math.sin(t*.016+.64)*17
    if(!inside(course(z)))continue
    const width=t=>5.4+Math.sin(t*.093)*1.69+5.88*clamp((t-1850)/260,0,1)
    const p=(t,s,y)=>{
      const x=course(t)+s*width(t)
      return [x,land.height(x,t)+y,t]
    }
    m.quad(p(z,-1,-.078),p(z,1,-.078),p(z+4,1,-.078),p(z+4,-1,-.078),0x967f6d,M.rock)
    if(z>1870){
      const f=clamp((z-1870)/128,0,.86)
      m.quad(p(z,-f,-.044),p(z,f,-.044),p(z+4,f,-.044),p(z+4,-f,-.044),0x498c82,M.water)
    }
    const r=random(seedAt(7,z))
    for(const s of [-1,1])for(let i=0;i<(detail?11:lod?6:2);i++){
      const v=z+r()*4,t=width(v)
      const u=course(v)+s*(t*(.86+r()*.49)+r()*3.05)
      if(river.rampas && city.net.surface(u,v,1.63))continue
      const y=(river.rampas?land.triangleHeight(u,v):land.height(u,v))-.133
      if(r()>.452){
        const w=.193+r()*.655
        boulder(m,u,y,v,w,w*.621,w*.885,r,false,pick(r,[0xc5a77e,0x89796a,0xded7c7]))
      }else grasses(m,u,y,v,.66+r()*1.618,r,detail)
    }
  }
}
