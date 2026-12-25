import { forecourt } from './forecourt.js'
import { M, tint } from './mesh.js'
import { mix, TAU } from './math.js'
import { agave } from './nature.js'
import { boulder } from './coast.js'
import { SURFACE } from './terrain.js'
import { vistaBarrio } from './vistas-barrio.js'

// Frente norte del cerro de San Joaquín. Las anchuras y profundidades
// son una interpretación de las bocas que se ven desde la vereda.
const huecos=[[-14.28,1.49,1.69],[-11.41,1.363,1.442],[-6.58,2.13,2.26],
  [-2.651,2.07,1.966],[2.43,1.523,1.819],[6.177,2.896,2.717],[11.813,2.056,2.13],[15.1,1.27,1.54]]
const estratos=[0xefe3c9,0xcfa88f,0xebd2ae,0xc09472,0xa5785a,
  0xe7bd99,0xbd8a6c,0x956550,0xeccba8,0xc18a6b,0xf6d8b8,0x997552,0xebd7b6,0xe0c2a4]
const dintel=5
function corte({h,rng},x,arco=0){
  const z=-1.24+.73*Math.sin(x*.614)+.009*x*x+.412*rng()
  const y=h(x,z),j=.16*Math.sin(.51*x)+.082*rng()
  const boveda=2.031+(.33+.207*Math.sin(x))*arco+j
  const capas=[[-.163,-.48],[.011,.473],[-.12,.684],[.098,1.306],[.264,1.733],[.273,boveda],
    [-.208,2.804],[-.348,3.073],[-.09,3.253],[-.585,3.348],[-.326,3.522],
    [-.508,3.843],[.339,4.274],[1.274,4.652],[3.16,5.123]]
  const perfil=capas.map(([u,v],k)=>{
    const escala=k<=dintel?.284:.493
    const l=x+(rng()-.5)*escala
    const d=z+u+(rng()-.5)*escala
    const alto=v+(rng()-.5)*.136+(k>dintel?j:0)+
      Math.max(0,k-10)*.661*Math.max(0,1-Math.abs(x+2.473)/15)+.092*Math.sin(x*.61)*Math.max(0,k-9)
    return [l,y+alto,d]
  })
  // El talud se pierde en el terreno a ambos extremos y detrás.
  const taper=Math.max(0,Math.abs(x)-16.31)/3.346
  for(const a of perfil)a[1]=mix(a[1],h(a[0],a[2])-.45,taper)
  perfil.push([x,h(x,6.418)-.39,6.418])
  return {x,z,perfil}
}

function piedra({m,rng},l,r,desde){
  for(let k=desde;k<l.length-1;k++){
    const a=l[k],b=r[k],c=l[k+1],d=r[k+1]
    m.quad(b,a,c,d,tint(estratos[Math.min(k,estratos.length-1)],.835+.219*rng()),
      M.cliff,[b[0],-c[1],a[0],-a[1]])
  }
}

function galeria(site,columnas,d,contorno){
  const {m,h,soffit}=site,izq=columnas[0],der=columnas.at(-1),techo=[]
  const retroceso=Math.max(izq.z,der.z)+d
  const fondo=columnas.map(({x,z,perfil},i)=>{
    const low=h(x,retroceso)
    const atras=perfil.slice(0,dintel+1).map(([u,y],k)=>[u,low+y-h(x,z),retroceso+.082*Math.sin(k+i)])
    if(i===0 || i===columnas.length-1){
      for(let j=0;j<dintel;j++){
        m.quad(perfil[j],atras[j],atras[j+1],perfil[j+1],i?0xb3835a:0xbf926a,M.cliff,
          [z,-perfil[j+1][1],retroceso,-perfil[j][1]],null,[.75,.084,.093,.72])
      }
      contorno.push([x,retroceso])
    }
    techo.push(perfil[dintel][1])
    return atras
  })
  for(let i=1;i<columnas.length;i++){
    const l=columnas[i-1],r=columnas[i]
    const a=fondo[i-1],b=fondo[i]
    const suelo=(x,z)=>[x,h(x,z)+.011,z]
    m.quad(l.perfil[dintel],r.perfil[dintel],b[dintel],a[dintel],
      0x70442d,M.rock,undefined,null,[.84,.77,.13,.105])
    m.quad(suelo(l.x,l.z),suelo(l.x,retroceso),suelo(r.x,retroceso),suelo(r.x,r.z),
      0xffe6c1,M.rock,undefined,null,[.87,.063,.071,.824])
    for(let k=0;k<dintel;k++)m.quad(b[k],a[k],a[k+1],b[k+1],0x211812,M.rock)
  }
  const frente=Math.min(izq.z,der.z)
  soffit((izq.x+der.x)*.5,(retroceso+frente)*.5,der.x-izq.x,retroceso-frente,Math.min(...techo))
}

function escarpe(site){
  const {m,city,p,rng,h}=site
  let prev=corte(site,-19.656)
  const contorno=[[prev.x,prev.z]]
  const muro=to=>{
    const from=prev.x,n=Math.ceil(to-from)
    for(let i=1;i<=n;i++){
      const next=corte(site,mix(from,to,i/n))
      piedra(site,prev.perfil,next.perfil,0)
      for(let j=1;j<=6;j++){
        const [x,y,z]=prev.perfil[j],r=.118+rng()*.457
        boulder(m,x+.313,y,z-.18,r,.454*r,r*.915,rng,false,estratos[j])
      }
      contorno.push([next.x,next.z])
      prev=next
    }
  }
  for(const [x,w,d] of huecos){
    muro(x-w*.5)
    const perfil=[prev]
    for(let j=1;j<=4;j++){
      const next=corte(site,x+(j/4-.5)*w,Math.sin(j*Math.PI/4))
      piedra(site,prev.perfil,next.perfil,dintel)
      perfil.push(next)
      prev=next
    }
    galeria(site,perfil,d,contorno)
    contorno.push([prev.x,prev.z])
  }
  muro(19.656)
  contorno.push([19.656,city.survey?4.754:6.155],[-19.656,city.survey?4.754:6.155])
  city.solidShape(contorno.map(q=>p(...q)),5.327)

  // Pedrera y matas bajas. La parte de tierra entre la vereda y las
  // entradas permanece transitable por completo.
  for(let i=0;i<76;i++){
    const x=(rng()-.5)*48.3,z=-2.352-21.42*rng(),y=h(x,z)-.159
    const r=.145+.576*rng()
    boulder(m,x,y,z,r,.72*r,.751*r,rng,false,0xf6dcb1)
    if(i%5===0)agave(m,x+r,h(x+r,z)-.153,z,.471+.447*rng(),rng,true)
    if(i%3===0)for(let k=0;k<4;k++){
      const a=k*TAU/4
      m.ellipsoid(x+.43*r*Math.cos(a),y+.314*r,z+.43*r*Math.sin(a),r*.696,r*.72,r*.429,
        k%2?0x887241:0x626335,M.rock,5,3)
    }
  }
}

export function cuevas(world){
  const {city}=world
  if(!city.site(-1082,-603,40,13,0,0))return
  city.land.paint([[-1114,-628],[-1067,-639],[-1045,-627],[-1057,-594],[-1106,-599]],SURFACE.rock)
  const {p}=forecourt(world,[-1082,-603,0],escarpe,34,398)
  vistaBarrio(city,'La Chanca',{key:'Cuevas',description:'Cuevas del cerro de San Joaquín',
    access:p(-4.313,-23.512),face:p(-.77,0),pitch:city.survey?-.225:-.064,
    carAccess:city.survey?[-1153.89,-469.74]:[-986,-450]})
}
