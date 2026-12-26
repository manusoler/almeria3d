import { contorno, frente, paño } from './levante-arquitectura.js'
import { distance, offset } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xefe3d5,gris=0xbcafa2,piedra=0xe0ceba,barro=0xb36148
const aluminio=0x8c867c,persiana=0xe8e2d6

function hueco(m,x,y,h,cierre,detalle){
  const alto=h*.473,w=1.327
  const tope=y+h*.797
  paño(m,x,tope-alto/2,.016,w+.154,alto+.168,0xa4998d,M.marble)
  ventana(m,x,tope-alto/2,.041,w,alto,aluminio,0x40505a,detalle)
  const d=(alto-.139)*cierre
  if(d)paño(m,x,tope-.066-d/2,.175,w-.136,d,persiana,M.shutter,[0,0,w,1.565*d])
  if(detalle)m.box(x,tope+.059,.1,w+.172,.058,.222,piedra,M.marble)
}

export function pisos99({m,w,i,nivel,top,plantas,detalle}){
  const h=(top-nivel)/plantas
  paño(m,0,(nivel+top)/2,0,w,top-nivel,cal,M.plaster,[0,0,w/3,(top-nivel)/3])
  m.box(0,top+.293,-.052,w,.621,.156,cal,M.plaster)
  if(i===7){
    const x=(w-.994)/2
    paño(m,x,(nivel+top)/2,.023,1.054,top-nivel,barro,M.buffBrick,[0,0,.351,(top-nivel)/3])
  }
  if(i===16)m.box(-1.131,(nivel+top)/2,.041,.752,top-nivel,.116,0xead8c7,M.marble)
  for(let j=0;j<plantas;j++){
    const y=nivel+h*j
    if(i===7){
      paño(m,.804,y+h*.881,.026,1.526,.437,barro,M.buffBrick,[0,0,.509,.146])
      hueco(m,-1.481,y,h,[1,.57,.989][j],detalle)
      hueco(m,.804,y,h,[.9,.406,.932][j],detalle)
    }
    if(i>=8 && i<=11){
      paño(m,0,y+h/2,.029,w,h,j?0x8e5142:0xbba18b,j?M.buffBrick:M.plaster,[0,0,w/3,h/3])
      if(i===9 || i===10)ventana(m,0,y+h*.44,.054,w*.743,h*.784,gris,0x354752,detalle)
    }
    if(i===12)hueco(m,0,y,h,[.448,.9,.988][j],detalle)
    if(i===16)for(let k=0;k<3;k++)
      hueco(m,[-3.61,.934,3.664][k],y,h,[.111,.508,.74,1,.297][(j+2*k)%5],detalle)
  }
}

// La envolvente del vuelo catastral incluye los huecos al aire libre.
// Seguir la curva exterior del balcón con el aparejo continuo, doblar
// cada peto por dentro y dejar que se vea el pilar hasta el techo.
export function balconRedondo(m,b,city,detalle){
  const p=contorno(b),y=city.land.base(...b.datum)+b.minHeight
  const h=(b.height-b.minHeight)/b.levels
  const {x,z,yaw}=frente(p,2)
  const [u,v]=offset([x,z],.581,-1.297,yaw)
  const vert=([x,z],a)=>[x,a,z]
  const interior=p.map(([x,z])=>[x+(b.cx-x)*.087,z+(b.cz-z)*.087])
  for(let j=0;j<=b.levels;j++){
    const a=y+j*h,cubierta=j===b.levels,alto=cubierta?.823:1.234
    const base=a+(cubierta?-.219:0),c=cubierta?cal:barro
    for(let i=0;i<p.length;i++)
      m.tri([b.cx,base,b.cz],vert(p[(i+1)%p.length],base),vert(p[i],base),gris,M.plaster,[0,-1,0])
    m.polygon(p,base+.213,cubierta?0xd4bea5:gris,M.marble)
    let l=0
    for(let i=2;i<8;i++){
      const d=distance(p[i],p[i+1]),r=l+d/3
      const t=base+alto
      const a=vert(p[i],t),b=vert(p[i+1],t),q=vert(interior[i],t),s=vert(interior[i+1],t)
      m.quad(vert(p[i],base),vert(p[i+1],base),b,a,c,cubierta?M.plaster:M.buffBrick,[l,0,r,alto/3])
      m.quad(a,b,s,q,cubierta?cal:0x80584a,M.marble)
      m.quad(vert(interior[i+1],base),vert(interior[i],base),q,s,c,M.plaster)
      if(!cubierta && detalle)m.tube(a,b,.027,.027,0x394437,M.metal,5,false)
      l=r
    }
    if(cubierta)continue
    const techo=a+h-(j===b.levels-1?.219:0)
    m.post(u,a+.188,v,techo-a-.189,.226,piedra,M.plaster,12)
    if(detalle)m.post(x,techo-.088,z-1.461,.088,.138,0x5b544d,M.metal,8)
  }
  return true
}
