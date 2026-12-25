import { letters } from './lettering.js'
import { distance, offset, pose } from './math.js'
import { M, UP } from './mesh.js'
import { parcela, paredes } from './poniente-fachadas.js'
import { vistaBarrio } from './vistas-barrio.js'

const blanco=0xf2f1e7,azul=0x1e6288,metal=0xa7b0b3,hormigon=0xd5d3c7,vidrio=0x395c73

// Las dos naves de Ribera II mantienen el perímetro cartografiado. Se
// retiraron los paños de fachada para dejar pasar los coches. Las jácenas
// apoyan sobre dos hileras de pilares y no hay postes en las calles centrales.
function nave(b){
  const {points:p,cx,cz}=b
  const i=distance(p[0],p[1])>distance(p[1],p[2])?0:1
  const a=Math.atan2(p[i+1][1]-p[i][1],p[i+1][0]-p[i][0])
  const w=distance(p[i],p[i+1]),d=distance(p[i+1],p[i+2])
  const yaw=Math.atan(Math.tan(a)),eje=[cx,cz]
  return {w,d,yaw,p:(x,z)=>offset(eje,x,z,yaw)}
}

function pilares({w,d},draw){
  for(let i=0;i<=12;i++){
    const x=(w-.662)*(i/12-.5)
    for(let j=0;j<=4;j++){
      if(i && i<12 && j>0 && j<4)continue
      draw(x,(d-.628)*(j/4-.5))
    }
  }
}

function cubierta(m,{w,d},detalle){
  const h=z=>7.097-1.071*Math.abs(z)/(d*.5)
  for(const s of [-1,1]){
    const z=s*d*.5,u=w*.5
    const punto=(x,v,t=0)=>[x,h(v)+t,v]
    m.quad(punto(-u,z),punto(u,z),punto(u,0),punto(-u,0),hormigon,M.metal)
    m.box(0,5.857,z,w,.348,.191,metal,M.metal)
    if(detalle){
      for(let j=0;j<5;j++){
        const l=z*(j+.105)/5,r=z*(j+.914)/5,x=w*.5-.319
        m.quad(punto(-x,l,.064),punto(x,l,.064),punto(x,r,.064),punto(-x,r,.064),
          0x294364,M.photovoltaic,[0,0,60,2])
        m.box(0,h(l)-.083,l,w,.133,.097,metal,M.metal)
      }
    }
  }
  // Las aberturas de las almas dejan ver la cara interior del tejado.
  for(let i=0;i<=12;i++){
    const x=(w-.662)*(i/12-.5),v=d*.5
    m.box(x,4.963,0,.343,.182,d,metal,M.metal)
    if(!detalle)continue
    for(const s of [-1,1]){
      for(let j=0;j<7;j++){
        const z=s*v*j/7,r=s*v*(j+1)/7
        const hueco=t=>h(t)-.392
        const p=(u,y)=>[x,y,u]
        m.quad(p(z,hueco(z)),p(r,hueco(r)),p(r,h(r)),p(z,h(z)),hormigon,M.metal)
        m.quad(p(z,4.993),p(z+s*.449,4.993),p(z+s*.369,hueco(z)),p(z,hueco(z)),hormigon,M.metal)
        if(!j)m.box(x,5.048,3.535*s,.462,.197,1.888,blanco,M.metal)
      }
    }
  }
}

function marcas(m,{p,w,d},city,y){
  // La pendiente bajo cada nave se mantiene para las cuatro ruedas.
  const pt=(x,z)=>[x,city.land.height(...p(x,z))-y-.053,z]
  // El testero oeste de la nave oriental linda con las dependencias del
  // muelle. Dejar dos pasos transversales hacia el vial del lado norte.
  const oriental=p(0,0)[0]>-700
  for(let i=1;i<8;i++){
    const z=(d-.628)*(i/8-.5),claro=i%2?0xf9bd4e:blanco
    const n=Math.ceil(w/1.697)
    for(let j=0;j<n;j++){
      if(j%3===0 && i%2)continue
      const x=w*(j/n-.5),u=x+w/n
      if(oriental && x< -23.624)continue
      m.quad(pt(x,z+.063),pt(u,z+.063),pt(u,z-.063),pt(x,z-.063),claro,M.stripe,undefined,UP)
    }
  }
  if(oriental)for(const x of [-32.216,-26.317]){
    const r=-d*.5+.348
    m.box(x,5.535,r,3.664,.821,.157,azul,M.metal)
    letters(m,'SALIDA',[x,5.548,r+.099],[1,0],3.306,.893,blanco)
    for(const z of [-8.795,-2.576,3.717,9.245]){
      m.quad(pt(x-.194,z+1.184),pt(x+.194,z+1.184),pt(x+.194,z-.312),pt(x-.194,z-.312),blanco,M.stripe,undefined,UP)
      m.tri(pt(x-.732,z-.309),pt(x+.732,z-.309),pt(x,z-1.383),blanco,M.stripe,UP)
    }
  }
  for(const s of [-1,1]){
    if(oriental && s<0)continue
    const x=s*(w*.5-.291)
    for(let j=0;j<4;j++){
      const z=(d-.628)*((j+.5)/4-.5)
      m.box(x,5.527,z,.141,.891,3.715,azul,M.metal)
      m.box(x,5.993,z,.163,.068,3.818,blanco,M.metal)
      letters(m,String(j+1),[x+s*.094,5.544,z],[0,-s],.947,.942,blanco)
      for(const q of [-1,1])m.box(x+s*.083,5.544,z+q*1.443,.041,.417,.108,0xffdc7e,M.lamp)
    }
  }
}

function cobertizo(m,b,city,detalle){
  const f=nave(b),y=city.land.base(b.cx,b.cz)
  m.at(pose(b.cx,y,b.cz,f.yaw),()=>{
    cubierta(m,f,detalle)
    pilares(f,(x,z)=>{
      const piso=city.land.height(...f.p(x,z))-y-.525
      m.box(x,(5.836+piso)*.5,z,.485,5.836-piso,.496,hormigon,M.plaster,false)
      if(!detalle)return
      m.box(x,piso+.941,z,.503,1.883,.512,azul,M.metal,false)
      m.box(x,piso+1.714,z,.521,.125,.53,blanco,M.metal,false)
      m.box(x,4.833,z,.586,.263,.583,metal,M.metal)
    })
    if(detalle)marcas(m,f,city,y)
  })
  return true
}

function abrir(city,b){
  const f=nave(b),base=city.land.base(b.cx,b.cz)
  b.minHeight=4.872
  b.height=7.171
  b.modelo=cobertizo
  city.addCeiling(b.cx,b.cz,f.w,f.d,f.yaw,base+b.minHeight)
  pilares(f,(x,z)=>city.solid(...f.p(x,z),.517,.526,f.yaw,5.922))
  for(let j=-2;j<=2;j++)city.fixture(f.p(j*(f.w-.662)/6,0),base+4.89,.412)
  return f
}

function dependencias(m,b,city,detalle){
  const top=city.land.base(b.cx,b.cz)+b.height
  const filas=b.height>7?2:1
  m.polygon(b.points,top,hormigon,M.rooftop)
  paredes(m,city,b,top,blanco,({w,y},h)=>{
    const alto=top-y
    m.box(0,alto-.144,.065,w+.117,.283,.218,azul,M.metal)
    if(w<2.8)return
    m.box(0,.468,.068,w,.987,.149,hormigon,M.plaster)
    for(let i=0;i<filas;i++){
      const v=alto*(i+.58)/filas
      m.box(0,v,.084,w-.926,1.586,.185,vidrio,M.glass)
      if(!detalle)continue
      m.box(0,v+.866,.23,w-.642,.138,.587,blanco,M.metal)
      const n=Math.ceil(w/1.97)
      for(let j=0;j<=n;j++)m.box((w-.926)*(j/n-.5),v,.189,.092,1.671,.093,metal,M.metal)
    }
    if(detalle && w>17){
      const u=w*.187
      m.box(u,h(u)+1.326,.203,3.236,2.833,.206,azul,M.metal)
      for(const s of [-1,1])m.box(u+s*.692,h(u)+1.639,.327,1.301,1.991,.077,vidrio,M.glass)
      m.box(u,h(u)+2.961,.336,4.011,.233,.861,metal,M.metal)
    }
  })
  return true
}

export function ribera(world){
  const {city}=world
  for(const [x,z] of [[-677.24,397.16],[-265.35,567.26],[-228,595.1],[-672.6,412.5]]){
    const b=parcela(city,x,z,'')
    if(b)b.modelo=dependencias
  }
  for(const [x,z] of [[-726.28,385.42],[-632.94,421.17]]){
    const b=parcela(city,x,z,'')
    if(b?.points.length!==4)continue
    const {p}=abrir(city,b)
    if(x> -700)vistaBarrio(city,'Puerto de Almería',{key:'Ribera',description:'Ribera II · Naves de espera',
      access:p(44.136,20.011),face:p(12.139,2.218),pitch:-.139,hour:16.417})
  }
}
