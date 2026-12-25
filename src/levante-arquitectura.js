import { M, tint } from './mesh.js'
import { along, area, distance, offset, pose } from './math.js'

// La malla de cada parcela se reconstruye por teselas. Los modelos no deben
// volver a crear obstáculos, luminarias ni plantas al cambiar el nivel de detalle.
export function parcela(city,x,z,name){
  return city.blocks.cell(x,z).find(b=>b.name===name && Math.hypot(b.cx-x,b.cz-z)<.7 &&
    !b.modelled && !b.modelo && !b.minHeight && !b.plinth && !b.holes && !b.passages && !b.facades)
}

export function contorno(b){
  return b.outer || (area(b.points)>0?b.points.slice().reverse():b.points)
}

export function frente(p,i){
  const a=p[i],q=p[(i+1)%p.length],w=distance(a,q)
  const [x,z]=along(a,q,.5),yaw=Math.atan2(q[1]-a[1],q[0]-a[0])
  return {x,z,w,yaw}
}

// +Z da a la calle, X recorre el paño en el sentido del contorno exterior.
// Se apoyan los dos extremos en el terreno incluso con la cubierta a nivel.
export function volumen(m,b,city,color,draw,top=b.height,roof=0xcfb198){
  const p=contorno(b),y=b.datum?city.land.base(...b.datum):city.land.base(b.cx,b.cz)
  if(b.minHeight)m.polygon(p,y+b.minHeight,0x93928d,M.plaster,5,b.holes)
  for(let i=0;i<p.length;i++){
    const {x,z,w,yaw}=frente(p,i)
    if(w<.05)continue
    const base=city.land.base(x,z)-y
    const low=b.minHeight || Math.min(base,city.land.base(...p[i])-y,city.land.base(...p[(i+1)%p.length])-y)-.48
    m.at(pose(x,y,z,yaw),()=>{
      const wall=(l=-w/2,r=w/2,lo=low,hi=top,col=color,mat=M.plaster)=>{
        m.quad([l,lo,0],[r,lo,0],[r,hi,0],[l,hi,0],col,mat,
          [0,0,(r-l)/3.3,(hi-lo)/3.3],[0,0,1],[.77,.77,1,1])
      }
      draw({i,x,z,w,yaw,low,base,wall})
    })
  }
  // El patio queda abierto tanto en la cubierta como debajo de los
  // cuerpos elevados. Las caras interiores miran hacia el hueco.
  for(const ring of b.holes||[]){
    const q=area(ring)<0?ring.slice().reverse():ring
    for(let i=0;i<q.length;i++){
      const [x,z]=q[i],[u,v]=q[(i+1)%q.length],w=distance(q[i],q[(i+1)%q.length])
      if(w<.01)continue
      const h=b.minHeight?y+b.minHeight:Math.min(city.land.base(x,z),city.land.base(u,v))-.36
      m.quad([x,h,z],[u,h,v],[u,y+top,v],[x,y+top,z],color,M.plaster,[0,0,w/3,(y+top-h)/3],
        [(z-v)/w,0,(u-x)/w],[.57,.57,.938,.938])
    }
  }
  m.polygon(p,y+top,roof,M.plaster,5,b.holes)
  return true
}

export function paño(m,x,y,z,w,h,color,mat=M.plaster,uv){
  m.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],color,mat,uv,[0,0,1])
}

export function arco(m,x,y,z,r,thickness,color,steps=18){
  const point=(i,d)=>[x+Math.cos(i*Math.PI/steps)*d,y+Math.sin(i*Math.PI/steps)*d,z]
  for(let i=0;i<steps;i++){
    m.quad(point(i+1,r),point(i,r),point(i,r+thickness),point(i+1,r+thickness),
      i%3?tint(color,.947):color,M.marble)
  }
}

export function cuarterones(m,x,y,z,w,h,color,detail){
  const brass=0xd4a15b
  paño(m,x,y+h/2,z,w,h,0x382629)
  for(const s of [-1,1]){
    const u=x+w*.249*s
    m.box(u,y+h/2,z+.017,w*.48,h-.04,.038,color,M.iroko)
    if(!detail)continue
    for(let i=0;i<3;i++){
      const v=y+h*(i+.5)/3
      m.box(u,v,z+.046,w*.385,h*.273,.027,tint(color,.72),M.iroko)
      m.box(u,v,z+.069,w*.306,h*.221,.036,tint(color,1.16),M.iroko)
    }
    const latch=x+s*w*.078
    m.box(latch,y+1,z+.087,.066,.247,.037,brass,M.metal)
    m.ellipsoid(latch,y+1.031,z+.13,.043,.043,.065,brass,M.metal,6,4)
  }
}

export function maceta(m,x,y,z,r,col=0xd54467){
  m.post(x,y,z,r*1.28,r*.66,0xbb633f,M.plaster,8,r)
  m.post(x,y+r,z,r*.32,r*1.071,0xdd8a59,M.plaster,8)
  m.ellipsoid(x,y+1.51*r,z,r*1.15,r*.73,r,0x557541,M.grass,7,4)
  for(let j=0;j<5;j++){
    const a=2.4*j
    m.ellipsoid(x+.83*r*Math.sin(a),y+(2-j*.074)*r,z+.81*r*Math.cos(a),r*.57,r*.41,r*.48,j%2?col:tint(col,1.26),M.plain,5,3)
  }
}

export function reja(m,x,y,z,w,h,col=0x323839){
  for(const s of [-1,1])m.box(x,y+s*(h*.5-.028),z,w,.056,.067,col,M.metal)
  const n=Math.ceil(w/.149)
  for(let i=0;i<=n;i++)m.box(x+w*(i/n-.5),y,z,.028,h,.037,col,M.metal)
}

// El margen de site protege la anchura del itinerario aunque un bordillo o
// un árbol del plano ya ocupe parte de la acera junto a la parcela.
export function libre(city,x,z,w,d,a){
  if(!city.site(x,z,w,d,a,0))return false
  const r=Math.hypot(w,d)*.5+3,cos=Math.cos(a),sin=Math.sin(a)
  for(const obj of city.obstacles.rect(x-r,z-r,x+r,z+r)){
    const [u,v]=[obj.x-x,obj.z-z]
    const pad=obj.type==='parked'?2.51:obj.radius+.22
    if(Math.abs(u*cos+v*sin)<w*.5+pad && Math.abs(v*cos-u*sin)<d*.5+pad)return false
  }
  return true
}

export function baseLocal(city,x,z,yaw){
  const p=(u,v)=>offset([x,z],u,v,yaw)
  const y=city.land.base(x,z)
  const level=(u,v)=>city.land.base(...p(u,v))-y
  return {p,y,level}
}
