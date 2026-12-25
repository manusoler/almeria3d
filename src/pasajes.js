import { along, distance, inside, intersection } from './math.js'
import { M } from './mesh.js'

// City.inPassage reserva una cápsula alrededor de cada tramo de calle.
// En el eje del muro se proyectan las dos tapas y se cortan los flancos.
// Al ser convexa, su intersección con el muro es un solo intervalo.
function abertura(x,z,c,s,{a,b,width:r}){
  const u=(a[0]-x)*c+(a[1]-z)*s,v=(a[1]-z)*c-(a[0]-x)*s
  const p=(b[0]-x)*c+(b[1]-z)*s,q=(b[1]-z)*c-(b[0]-x)*s
  if(Math.min(v,q)>r || Math.max(v,q)<-r)return
  let l=Infinity,h=-Infinity
  const extremo=(x,z)=>{
    if(Math.abs(z)>r)return
    const w=Math.sqrt(Math.max(0,r*r-z*z))
    l=Math.min(l,x-w)
    h=Math.max(h,x+w)
  }
  extremo(u,v)
  extremo(p,q)
  if(Math.abs(q-v)>1e-10){
    const k=r/Math.hypot(p-u,q-v)
    for(const lado of [-k,k]){
      const t=-(v+(p-u)*lado)/(q-v)
      if(t<0 || t>1)continue
      const i=u+(p-u)*t-(q-v)*lado
      l=Math.min(l,i)
      h=Math.max(h,i)
    }
  }else if(Math.abs(v)<=r+1e-10){
    l=Math.min(l,u,p)
    h=Math.max(h,u,p)
  }
  if(h>l)return [l,h]
}

// Devuelve distancias sobre el frente, incluidas las jambas de las dos
// salidas. Se unen los huecos solapados antes de dibujar cualquier paño.
export function tramosCerrados(b,a,f,propio){
  const w=distance(a,f)
  if(w<.001)return []
  const c=(f[0]-a[0])/w,s=(f[1]-a[1])/w
  const pasos=[]
  for(const paso of b.passages){
    if(paso===propio)continue
    const t=abertura(...a,c,s,paso)
    if(t && t[0]<w && t[1]>0)pasos.push(t)
  }
  const muro=[]
  let u=0
  for(const [l,r] of pasos.sort((a,b)=>a[0]-b[0])){
    if(l-u>.001)muro.push([u,l])
    u=Math.max(u,r)
  }
  if(w-u>.001)muro.push([u,w])
  return muro
}

// El pasillo termina al salir del edificio o al entrar en un patio. Los
// tramos de la calle que continúan por el exterior no generan paredes.
function interior(b,p,q,fn){
  const cortes=[0,1]
  for(const anillo of [b.points,...(b.holes||[])]){
    let a=anillo.at(-1)
    for(const c of anillo){
      const cruce=intersection(p,q,a,c)
      if(cruce && cruce[0]>0 && cruce[0]<1)cortes.push(cruce[0])
      a=c
    }
  }
  cortes.sort((a,b)=>a-b)
  for(let i=1;i<cortes.length;i++){
    const l=cortes[i-1],r=cortes[i]
    if(r-l<.00001)continue
    const centro=along(p,q,(l+r)*.5)
    if(inside(...centro,b.points) && !b.holes?.some(ring=>inside(...centro,ring)))
      fn(along(p,q,l),along(p,q,r))
  }
}

// Los lados ven hacia el eje. En codos y bifurcaciones sólo queda la
// parte del contorno que no pertenece a otro tramo del mismo paso.
export function lateralesPaso(b,fn){
  for(const paso of b.passages){
    const {a,b:f,width:r}=paso,angulo=Math.atan2(f[1]-a[1],f[0]-a[0])
    const lado=(p,q)=>{
      if(Math.min(p[0],q[0])>b.x1 || Math.max(p[0],q[0])<b.x0 ||
        Math.min(p[1],q[1])>b.z1 || Math.max(p[1],q[1])<b.z0)return
      const w=distance(p,q)
      for(const [i,j] of tramosCerrados(b,p,q,paso))
        interior(b,along(p,q,i/w),along(p,q,j/w),fn)
    }
    const n=Math.ceil(Math.PI*Math.sqrt(r/.068))
    for(let i=0;i<2;i++){
      const origen=i?a:f,fin=i?f:a,inicio=angulo+(i-.5)*Math.PI
      const punto=(p,k)=>[p[0]+r*Math.cos(inicio+k*Math.PI/n),p[1]+r*Math.sin(inicio+k*Math.PI/n)]
      lado(punto(fin,0),punto(origen,0))
      if(origen[0]+r<b.x0 || origen[0]-r>b.x1 || origen[1]+r<b.z0 || origen[1]-r>b.z1)continue
      for(let j=0;j<n;j++)lado(punto(origen,j),punto(origen,j+1))
    }
  }
}

export function paredesPaso(m,b,city,techo,color,detalle){
  lateralesPaso(b,(a,f)=>{
    const w=distance(a,f)
    if(w<.007)return
    const dx=(f[0]-a[0])/w,dz=(f[1]-a[1])/w,n=[-dz,0,dx]
    const bajo=Math.min(city.land.base(...a),city.land.base(...f))-.47
    if(bajo>=techo)return
    const punto=(d,y,v)=>[a[0]+dx*d-dz*v,y,a[1]+dz*d+dx*v]
    const panel=(l,r,v,h,t,tono,mat,uv)=>m.quad(punto(l,v,t),punto(r,v,t),punto(r,h,t),punto(l,h,t),tono,mat,
      uv||[l/2,0,r/2,(h-v)/2],n,[.64,.64,.87,.87])
    const alto=techo-bajo
    panel(0,w,bajo,techo,0,color,M.plaster)
    if(!detalle || alto<1.38)return
    const zocalo=Math.min(techo-.6,bajo+1.167)
    panel(0,w,bajo,zocalo,.006,0xae9481,M.ashlar)
    panel(0,w,zocalo,zocalo+.052,.012,0x80624b,M.marble)
    if(w<1.879 || alto<2.64)return
    const tramos=Math.ceil(w/4.235)
    for(let i=0;i<tramos;i++){
      const u=(i+.5)*w/tramos
      if(b.pasajeComercial && w/tramos>1.82 && techo-zocalo>1.26){
        const ancho=w/tramos*.456,fila=i%4*.25
        panel(u-ancho,u+ancho,zocalo-.246,techo-.492,.025,0xe7d5b9,M.showcase,
          [.24,fila+.005,.76,fila+.245])
      }
      panel(u-.482,u+.482,techo-.363,techo-.156,.019,0x435252,M.metal)
      panel(u-.439,u+.439,techo-.339,techo-.183,.023,0xffdc99,M.lamp)
    }
  })
}
