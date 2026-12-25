import { along, area, clamp, distance, mix } from './math.js'
import { M, tint } from './mesh.js'

// Las coordenadas de la sección van de un canalón al opuesto. La
// cumbrera queda en la cota del edificio, aun si cambia el ancho del fondo.
function seccion(uso,d,h,k,dx){
  if(uso==='hangar' || uso==='almacen' && k%13===4 && d>8)
    return [[0,0],[.125,.515],[.292,.864],[.5,1],[.708,.864],[.875,.515],[1,0]]
  if(uso==='cochera' || d<4.9)return k%2?[[0,0],[1,1]]:[[0,1],[1,0]]
  const dientes=(uso==='taller' || uso==='almacen') && h>4.2 && d>=16 && k%5===3
  const n=dientes?clamp(Math.round(d/11),2,6):clamp(Math.round(d/26),1,6)
  const pasos=[[0,0]]
  // El vidrio del diente de sierra da al norte independientemente del
  // sentido en el que esté trazado el lado largo de la parcela.
  const pico=dientes?(dx<0?.096:.904):.5
  for(let i=0;i<n;i++)pasos.push([(i+pico)/n,1,dientes && dx<0],[(i+1)/n,0,dientes && dx>=0])
  return pasos
}

// El eje largo sirve tanto para las naves como para las líneas de
// cumbrera de los invernaderos. v crece hacia el interior del solar.
export function ejesParcela(pts){
  let w=0,i=0
  for(let j=0;j<pts.length;j++){
    const d=distance(pts[j],pts[(j+1)%pts.length])
    if(d>w){w=d;i=j}
  }
  const a=pts[i],c=pts[(i+1)%pts.length]
  const dx=(c[0]-a[0])/(w||1),dz=(c[1]-a[1])/(w||1)
  let v0=0,v1=0
  for(const [x,z] of pts){
    const v=(x-a[0])*dz-(z-a[1])*dx
    v0=Math.min(v0,v)
    v1=Math.max(v1,v)
  }
  return {w,i,dx,dz,v0,d:v1-v0}
}

export function perfilNave(b,pts,k){
  const {w,i,dx,dz,v0,d}=ejesParcela(pts)
  const s=Math.abs(area(pts)),h=b.height
  const uso=b.type==='hangar'?'hangar':b.type==='barn'?'agricola':
    b.type==='garage' || b.type==='shed' || s<39?'cochera':
    b.type==='warehouse' || s>=860 && h>4.7?'almacen':'taller'
  const simple=pts.length===4 && d>.2 && s>.811*w*d && v0>-.112
  const plana=h<2.625 || d<2.171 || w<3.4 || !simple && s<189 && uso!=='hangar'
  const flecha=plana?0:Math.min(h-2.418,h*.165,1.932,d*(uso==='hangar'?.184:.11))
  const pasos=plana?null:seccion(uso,d,h,k,dx)
  return {pts,uso,w,d,i,s,flecha,pasos,simple,dx,dz,v0}
}

const punto=([x,z],h)=>[x,h,z]
const vidrio=0x9ab8be
const solar=0x233d55

// Sobre las chapas se alternan lucernarios y paños solares. Las dos
// bases se interpolan por separado para ajustar también los trapecios.
function equipo(m,a,b,c,d,sol){
  const largo=Math.min(distance(a,b),distance(c,d))
  const ancho=Math.min(distance(a,d),distance(b,c))
  if(largo<6.4 || ancho<1.447)return
  const p=(u,v)=>{
    const q=along(along(a,b,u),along(d,c,u),v)
    return [q[0],mix(a[2],d[2],v)+.036,q[1]]
  }
  if(sol && ancho>2.733){
    const n=clamp(Math.ceil(largo/14),1,6),k=clamp(Math.ceil(ancho/7),1,4)
    const columnas=Math.ceil(largo*.602/n),filas=Math.ceil(ancho*.351/k)
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      const u=.111+(i+.035)*.778/n,v=.124+(j+.076)*.732/k
      const r=u+.731/n,t=v+.633/k
      m.quad(p(u,v),p(r,v),p(r,t),p(u,t),solar,M.photovoltaic,[0,0,columnas,filas])
    }
  }else{
    const n=clamp(Math.round(largo/7.77),1,18)
    for(let i=0;i<n;i++){
      const u=(i+.5)/n,l=u-.387/largo,r=u+.387/largo
      m.quad(p(l,.196),p(r,.196),p(r,.808),p(l,.808),0xa2c8ce,M.glass)
    }
  }
}

// Frente de cada faldón. Si un lado llega hasta la pared de apoyo se
// deja un triángulo en vez de un cuadrilátero de superficie nula.
function testero(m,a,y,b,h,base,color){
  if(y-base<.0003 && h-base<.0003 || distance(a,b)<.0006)return
  const l=punto(a,base),r=punto(b,base)
  if(h-base<.0003)m.tri(l,r,punto(a,y),color,M.siding)
  else if(y-base<.0003)m.tri(l,r,punto(b,h),color,M.siding)
  else m.quad(l,r,punto(b,h),punto(a,y),color,M.siding,[0,0,distance(a,b),((y+h)*.5-base)*2.469])
}

function faldon(m,a,y,b,c,h,d,color,mat,detalle,sol){
  const largo=distance(a,b),ancho=distance(a,d)
  if(largo<.001)m.tri(punto(a,y),punto(c,h),punto(d,h),color,mat)
  else if(distance(c,d)<.001)m.tri(punto(a,y),punto(b,y),punto(c,h),color,mat)
  else{
    m.quad(punto(b,y),punto(c,h),punto(d,h),punto(a,y),color,mat,[0,0,ancho,largo*3.713])
    if(detalle && mat!==M.window)equipo(m,[...a,y],[...b,y],[...c,h],[...d,h],sol && (h-y)*(b[0]-a[0])>0)
  }
}

// Tapajuntas metálico y rejilla de extracción en las culatas anchas.
function remate(m,a,y,b,h,color,base,alto){
  const w=distance(a,b)
  if(w<.025)return
  const nx=(a[1]-b[1])/w,nz=(b[0]-a[0])/w
  const p=(u,v,t)=>[mix(a[0],b[0],u)+nx*t,v,mix(a[1],b[1],u)+nz*t]
  m.quad(p(0,y-.126,.039),p(1,h-.126,.039),p(1,h,.039),p(0,y,.039),color,M.metal)
  if(w>3.74 && alto>.78){
    const lado=Math.min(.91/w,.138)
    const u=y>h?0:1,l=u-lado,r=u+lado
    const f=base+.073,g=base+alto*.459
    m.quad(p(l,f,.028),p(r,f,.028),p(r,g,.028),p(l,g,.028),0x35444b,M.metal)
    m.quad(p(l,f,.044),p(r,f,.044),p(r,g,.044),p(l,g,.044),0xb9c0bd,M.briseSoleil,[0,0,1.8,(g-f)*2.34])
  }
}

function regular(m,perfil,base,tono,pared,detalle,sol,acento){
  const {pts,i,flecha,pasos}=perfil
  const a=pts[i],b=pts[(i+1)%4],c=pts[(i+2)%4],d=pts[(i+3)%4]
  let l=a,r=b,y=base+pasos[0][1]*flecha
  if(!detalle && pasos.length===2)return faldon(m,a,y,b,c,base+pasos[1][1]*flecha,d,tono,M.siding,false)
  if(y!==base)m.quad(punto(a,base),punto(b,base),punto(b,y),punto(a,y),pared,M.siding)
  for(let j=1;j<pasos.length;j++){
    const [u,v,cristal]=pasos[j]
    const p=along(a,d,u),q=along(b,c,u),h=base+flecha*v
    faldon(m,l,y,r,q,h,p,cristal?vidrio:tono,cristal?M.window:M.siding,detalle,sol)
    if(detalle){
      const rejilla=pasos.length===3 && j===1?flecha:0
      remate(m,p,h,l,y,acento,base,rejilla)
      remate(m,r,y,q,h,acento,base,rejilla)
    }
    if(detalle && v===1 && pasos.length>2){
      const f=.084/perfil.d
      const borde=t=>[punto(along(a,d,t),h+.024),punto(along(b,c,t),h+.024)]
      const [u0,u1]=borde(u-f),[u2,u3]=borde(u+f)
      m.quad(u0,u1,u3,u2,0xa0a8a4,M.metal)
    }
    if(pasos.length===3){
      if(j===1){
        m.tri(punto(d,base),punto(a,base),punto(p,h),pared,M.siding)
        m.tri(punto(b,base),punto(c,base),punto(q,h),pared,M.siding)
      }
    }else{
      testero(m,p,h,l,y,base,pared)
      testero(m,r,y,q,h,base,pared)
    }
    l=p;r=q;y=h
  }
  if(y!==base)m.quad(punto(c,base),punto(d,base),punto(d,y),punto(c,y),pared,M.siding)
}

// Al cerrar cada costado sólo cuentan los cambios de pendiente en ese
// lado. Los otros vértices no añaden caras a los testeros. En el modelo
// lejano la misma chapa baja hasta la cimentación y ahorra un segundo muro.
function costado(m,a,b,l,r,perfil,alero,pared,suelo){
  const {pasos,flecha}=perfil
  const base=suelo??alero
  const bajo=Math.min(l,r),alto=Math.max(l,r)
  for(let i=1;i<pasos.length;i++){
    const [u,y]=pasos[i-1],[v,h]=pasos[i]
    if(bajo>v || alto<u)continue
    const cota=f=>alero+flecha*mix(y,h,(f-u)/(v-u))
    if(alto-bajo<.000001){
      testero(m,a,cota(l),b,cota(r),base,pared)
      break
    }
    const j=clamp(l,u,v),k=clamp(r,u,v)
    if(j===k)continue
    const p=j===l?a:along(a,b,(j-l)/(r-l)),q=k===r?b:along(a,b,(k-l)/(r-l))
    testero(m,p,cota(j),q,cota(k),base,pared)
  }
}

// Las plantas en L y los cuerpos adosados pueden formar más de un
// faldón en una misma franja. Intersecar cada tramo con todos los lados
// de la huella conserva los patios abiertos y las esquinas retranqueadas.
function irregular(m,perfil,base,tono,pared,detalle,sol,suelos){
  const {pts,i,d,dx,dz,v0,flecha,pasos}=perfil
  const [x,z]=pts[i]
  const v=([u,w])=>((u-x)*dz-(w-z)*dx-v0)/d
  const cortes=new Set(pasos.map(q=>q[0]))
  const lados=[]
  for(let j=0;j<pts.length;j++){
    const a=pts[j],b=pts[(j+1)%pts.length],l=v(a),r=v(b)
    costado(m,a,b,l,r,perfil,base,pared,suelos?.[j])
    cortes.add(l)
    lados.push({a,b,l,r})
  }
  const filas=[...cortes].sort((a,b)=>a-b)
  let k=1
  for(let j=1;j<filas.length;j++){
    const t=filas[j-1],s=filas[j],medio=(s+t)*.5
    if((s-t)*d<.0001)continue
    while(k<pasos.length-1 && medio>pasos[k][0])k++
    const [u0,h0]=pasos[k-1],[u1,h1,cristal]=pasos[k]
    const alto=q=>base+flecha*mix(h0,h1,(q-u0)/(u1-u0))
    const y=alto(t),h=alto(s),tramos=[]
    for(const {a,b,l,r} of lados){
      if((l<medio)===(r<medio))continue
      const p=along(a,b,(t-l)/(r-l)),q=along(a,b,(s-l)/(r-l))
      tramos.push({p,q,u:(p[0]+q[0])*dx+(p[1]+q[1])*dz})
    }
    tramos.sort((a,b)=>a.u-b.u)
    for(let n=1;n<tramos.length;n+=2){
      const a=tramos[n-1],b=tramos[n]
      faldon(m,a.p,y,b.p,b.q,h,a.q,cristal?vidrio:tono,cristal?M.window:M.siding,detalle,sol)
    }
  }
}

export function cubiertaNave(m,plan,detalle,suelos){
  const {perfil,y:alero,tono,claro,k,acento}=plan
  if(!perfil.pasos)return m.polygon(perfil.pts,alero,tono,M.rooftop,3.8)
  const sol=k%3===0 && perfil.uso!=='cochera'
  const pared=tint(claro,.947)
  if(perfil.simple)regular(m,perfil,alero,tono,pared,detalle,sol,acento)
  else irregular(m,perfil,alero,tono,pared,detalle,sol,suelos)
}
