import { along, clamp, distance, Grid, len2, mix, nearest, random, seedAt, TAU, unit } from './math.js'
import { beachU } from './carmen-plan.js'
import { M, UP, tint } from './mesh.js'
import { quays } from './almeria.js'
import { playaAlmadrabillas } from './cable-plan.js'

// The cartographic water mask is coarse. Retain the actual vector boundary for
// the last few metres, so the waterline never follows the terrain mesh grid.
export function shoreline(land){
  const grid=new Grid(24),pieces=[]
  function run(points,quay=false){
    for(let i=1;i<points.length;i++){
      const p=points[i-1],q=points[i],len=distance(p,q)
      if(len<.1)continue
      const count=Math.ceil(len/9)
      const dx=(q[0]-p[0])/len,dz=(q[1]-p[1])/len
      for(let j=0;j<count;j++){
        const a=along(p,q,j/count),b=along(p,q,(j+1)/count)
        const [x,z]=along(a,b,.5)
        if(x< -3720 || x>7850 || z<200) continue
        let nx=-dz,nz=dx
        const seaward=land.water(x+nx*4.6,z+nz*4.6)
        const inland=land.water(x-nx*4.6,z-nz*4.6)
        if(inland===seaward)continue
        if(inland){nx=-nx;nz=-nz}
        const arena=x>936 || land.front && x>625 && z>1100 && beachU(x,z)> -977.72 ||
          land.front && playaAlmadrabillas(x,z)
        // Al pie de Capitanía la escollera protege la cara del Cable.
        // La dársena opuesta conserva el cantil vertical de atraque.
        const levante=z>971 && z<1141 && x> -260 && x< -142 && nz>.23
        const style=x< -1865 && !quay?'cliff':arena && !quay?'sand':
          (levante || z>1090 && nz>.05 || x< -1280 && z>820)?'breakwater':'wall'
        const edge={x,z,a,b,nx,nz,dx,dz,style,len:len/count}
        if(levante)edge.levante=true
        // En los codos del muelle del Cable los dos cantiles dejan un
        // triángulo al descubierto por detrás de la arista. Se guarda la
        // dirección del tramo anterior, aunque quede en otra tesela.
        if(land.front && x>25 && x<110 && z>879 && z<926){
          const prev=pieces.at(-1)
          if(prev && distance(prev.b,a)<.01){
            if(style==='wall' && prev.style==='wall' && prev.dx*dz-prev.dz*dx>.033)
              edge.esquina=[a[0]-prev.nx*8.3,1.278,a[1]-prev.nz*8.3]
            if(style==='wall' && prev.style==='sand')edge.inicioCala=true
            if(style==='sand' && prev.style==='wall')prev.finCala=true
          }
        }
        pieces.push(edge)
        grid.insert(edge,{x0:x,x1:x,z0:z,z1:z},35)
      }
    }
  }
  run(land.coast.points.slice(0,-2))
  if(land.coast.coarse)for(const p of quays)run(p.concat([p[0]]),true)
  return {grid,pieces}
}
export function shorePoint(coast,x,z){
  let dist=31,best=null
  for(const e of coast.grid.cell(x,z)) {
    const p=nearest(x,z,e.a,e.b)
    if(p.d<dist) {
      dist=p.d
      best={d:(p.x-x)*e.nx+(p.z-z)*e.nz,style:e.style,distance:p.d}
    }
  }
  return best
}
export function boulder(m,x,y,z,rx,ry,rz,rng,detail,color=0x9e8d7e){
  const count=detail?7:5,phase=rng()*TAU
  const top=[x+(rng()-.5)*rx*.6,y+ry,z+(rng()-.5)*rz*.6]
  const bottom=[x,y-ry*.63,z]
  const ring=[]
  for(let i=0;i<count;i++){
    const a=phase+(i+rng()*.19)*TAU/count,d=.66+rng()*.49
    ring.push([x+rx*d*Math.sin(a),y+ry*(rng()*.7-.25),z+rz*d*Math.cos(a)])
  }
  const face=(p,q,r)=>{
    const start=m.n,c=tint(color,.89+rng()*.21)
    const a=q.map((v,i)=>v-p[i]),b=r.map((v,i)=>v-p[i])
    const n=unit([a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]])
    for (const pt of [p,q,r])m.vertex(pt,n,c,M.rock,(pt[0]+pt[1]*.35)/4,(pt[2]-pt[1]*.51)/4,pt===bottom?.37:pt===top?1:.86)
    m.index(start,start+1,start+2)
  }
  for(let j=0;j<count;j++){
    const p=ring[j],q=ring[(j+1)%count]
    face(p,q,top);face(q,p,bottom)
  }
}
export function coastalMesh(city,edges,lod,m){
  const detail=lod===2,land=city.land
  for(const {a,b,x,z,nx,nz,dx,dz,len,style,levante,esquina,inicioCala,finCala} of edges){
    const r=random(seedAt(x,z))
    const pt=(p,u,y,t=0)=>[p[0]+nx*u+dx*t,y,p[1]+nz*u+dz*t]
    const strip=(lo,hi,y0,y1,c,mat,extra=.14)=>{
      const pos=[pt(a,lo,y0,-extra),pt(b,lo,y0,extra),pt(b,hi,y1,extra),pt(a,hi,y1,-extra)]
      m.quad(...pos,c,mat,[0,0,len/3.5,1],UP)
    }
    if(style==='sand'){
      // Wet sand darkens gradually from the high-water mark to the surf.
      strip(-6.6,.14,.135,.009,0xc3a17a,M.wetSand)
      strip(-1.21,4.7,.073,.019,0x68b4ae,M.surf,.029)
      if(detail && r()>.52){
        for(let i=0;i<5;i++){
          const [u,,v]=pt(a,-1-r()*4.71,.13,r()*len)
          const size=.018+r()*.072
          boulder(m,u,land.height(u,v)-.108,v,size,size*.53,size*.64,r,false,0xc5ac91)
        }
      }
      continue
    }
    const cliff=style==='cliff',rough=style==='breakwater'||cliff
    const cap=cliff?.42:1.425
    if(!cliff){
      const p=pt(a,0,cap,-.41),q=pt(b,0,cap,.41)
      m.quad(pt(a,0,-1,-.41),pt(b,0,-1,.41),q,p,0xa69e8c,M.plaster,[0,0,len/2,1],[nx,0,nz],[.39,.39,1,1])
      strip(-8.3,0,1.278,cap,0xc4bfb8,M.tile,.32)
      if(esquina)m.tri(esquina,pt(a,-8.3,1.278),pt(a,0,cap),0xc4bfb8,M.tile,UP)
      if(inicioCala || finCala){
        const t=inicioCala?a:b,d=inicioCala?-.32:.32
        m.quad(pt(t,-8.3,-1,d),pt(t,0,-1,d),pt(t,0,cap,d),pt(t,-8.3,1.278,d),
          0xa69e8c,M.plaster,[0,0,3.8,1])
      }
      strip(-.52,.045,cap+.014,cap+.029,0xe5dcc3,M.plaster)
      if(!rough && lod && len>5) {
        const [u,,v]=pt(a,-.52,cap,len*.33)
        if(!city.net.surface(u,v,.63)){
          m.post(u,cap,v,.49,.18,0x382f2a,M.metal,6,.243)
          m.post(u,cap+.47,v,.099,.302,0xf3b332,M.metal,7)
        }
        m.tube(pt(a,.18,.43,len*.63),pt(a,.18,1.17,len*.63),.21,.21,0x262525,M.rubber,6)
      }
    }
    if(rough) {
      strip(-1,4.16,.045,.009,0x759997,M.surf,.48)
      const steps=Math.max(1,Math.ceil(len/(detail?1.31:2.16)))
      for(let i=0;i<steps;i++){
        const t=(i+r()*.52)*len/steps
        const [u,,v]=pt(a,cliff?r()*2.5-.3:levante?1.63+r()*1.08:r()*2,0,t)
        const size=.83+r()*1.41
        if(levante)boulder(m,u,.216,v,size*1.337,size*.869,size*1.25,r,detail,0xc3ac91)
        else boulder(m,u,.03,v,size*1.13,size*(cliff?1.19:.64),size,r,detail,cliff?0xb49374:0x938776)
        if(cliff && lod) {
          const [xx,,zz]=pt(a,-3.6-r()*4,0,t)
          if(city.net.surface(xx,zz,3.83))continue
          const h=land.height(xx,zz)
          boulder(m,xx,h-.64,zz,size*2.35,size*1.34,size*2.33,r,detail,0xb49272)
        }
      }
    }
  }
}
