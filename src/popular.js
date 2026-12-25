import { district } from './almeria.js'
import { linen } from './brisa.js'
import { streetSide } from './fachadas.js'
import { inside, mix, pose } from './math.js'
import { M, tint } from './mesh.js'
import { cochera, puertaPopular, repisa, ventanaPopular } from './popular-huecos.js'
import { panel } from './viviendas.js'

const vivienda=/^(house|yes|terrace|residential|apartments|semidetached_house|detached|bungalow|allotment_house)$/
const obreros=new Set(['Barrio Alto','Centro','El Quemadero','La Hoya','Altamira','Casco histórico','Plaza de Toros'])
const pesca=new Set(['Pescadería','La Chanca','Barranco Caballar'])
const jardines=new Set(['Costacabana','Ciudad Jardín','Nueva Almería','El Zapillo','San Miguel','Las Almadrabillas'])
const poblados=new Set(['Regiones Devastadas','Los Molinos','El Diezmo','El Puche','Araceli'])
const cal=0xfffbef,blanco=0xf2eee3
const ocres=[0xffe6c6,0xf4d8b8,0xfffcf4,0xe6dbca,0xf1e3cc,0xfde5c5,0xf7eedb,0xf0cdad]
const ladera=[0x88afba,0xf4ac78,cal,0x68a6b0,0xfece8d,cal,0xedc1a8,0xb7d1c5,0xd78f77]
const costa=[cal,0xf7f8f2,0xe2edef,0xfff0da,0xe3e9de,cal,0xf1f1e7,0xfef5e8]
const calizas=[0xcfb394,0xd2c7af,0xe1ceae,0xe1d7c6,0xcdab85,0xf2e5ce,0xd7b18b]
const madera=[0x916345,0x825c40,0x39584e,0x664638,0x654730,0x566868,0x69402f]
const esmalte=[0x4d736a,0x8c5142,0x45535b,0x3e6479,0x75837d,0x626e74,0xc3bca9,0x7d695b]
const marina=[0x3b727c,0x2d846e,0x3b6286,0x478179,0x515e6b,0xa05e4a,0x85694b]

// Las familias se eligen por barrio. Las variantes, por finca y por
// portal, con la misma semilla para ambas distancias de dibujo.
function acabados(barrio,k,z){
  const obrero=obreros.has(barrio),chanca=pesca.has(barrio)
  // El distrito más próximo sigue siendo Costacabana en varias calles
  // interiores de la vega, al norte de la carretera del aeropuerto.
  const litoral=jardines.has(barrio) && (barrio!=='Costacabana' || z>236)
  const regiones=poblados.has(barrio),vega=!chanca && !obrero && !litoral && !regiones
  const tintes=chanca?ladera:litoral || regiones?costa:ocres
  const hojas=chanca||litoral?marina:obrero||regiones?madera:esmalte
  const hoja=hojas[(k>>>4)%hojas.length],pared=tintes[k%tintes.length]
  const marco=obrero?calizas[(k>>>8)%calizas.length]:chanca||litoral?blanco:
    regiones && k%4===0?0xc2a68a:k%3===0?0xc6b7a3:cal
  const pie=chanca && k%2?hoja:regiones?0xb09279:calizas[(k>>>6)%calizas.length]
  return {k,obrero,chanca,costa:litoral,regiones,vega,hoja,pared,marco,pie}
}

function puedeCochera(city,pos,x,w,a){
  const [u,,v]=pos(x,0,4.4)
  const e=city.net?.surface(u,v,4.3,true)?.e
  if(!e || e.road.foot || e.road.private || /motorway|trunk|primary|steps/.test(e.road.hw) ||
    Math.abs(e.dx*Math.cos(a)+e.dz*Math.sin(a))<.782)return false
  for(const s of [-1,0,1]){
    const [x0,,z0]=pos(x+w*.33*s,0,0),[x1,,z1]=pos(x+w*.33*s,0,1.37)
    if(city.buildingAt?.(x1,z1,.49) || Math.abs(city.land.base(x1,z1)-city.land.base(x0,z0))>.423)return false
  }
  return true
}

// La terraza es un vuelo, con altura libre también sobre la parte alta
// de una calle en pendiente. Se corta antes de las esquinas y calzadas.
function fondoBalcon(city,pos,l,r,y,d){
  const n=Math.ceil((r-l)/1.132)
  for(let j=0;j<=n;j++){
    const u=mix(l,r,j/n),[x,,z]=pos(u,0,0)
    const via=city.net?.surface(x,z,d+.242,true)
    if(via)d=Math.min(d,via.delta-.223)
    if(d<.342)return 0
    for(const t of [.261,d]){
      const [a,,b]=pos(u,0,t)
      const libre=y-city.land.base(a,b)
      if(libre<2.732 || city.buildingAt?.(a,b,.173,libre-.24))return 0
    }
  }
  return d
}

function balcon(m,l,r,y,d,q,alto){
  const x=(l+r)*.5,w=r-l,c=q.costa?0xf9f8ed:q.k%2?q.hoja:0x454947
  const z=d-.043
  repisa(m,x,y,w,d,blanco,.157)
  m.quad([l,y-.156,0],[r,y-.156,0],[r,y-.156,d],[l,y-.156,d],0xd4c9b8,M.plaster)
  const peto=q.vega?.351:.084
  panel(m,x,y,z,w,peto,blanco,M.plaster)
  panel(m,x,y+peto,z,w,.937-peto,c,q.costa&&q.k%3===1?M.briseSoleil:M.rail,[0,0,w,.863])
  panel(m,x,y+.932,z,w,.064,c,M.metal)
  for(const u of [l,r]){
    m.quad([u,y-.16,0],[u,y-.16,d],[u,y,d],[u,y,0],blanco,M.plaster)
    m.quad([u,y,0],[u,y,z],[u,y+.973,z],[u,y+.973,0],c,M.rail,[0,0,z,1])
    m.quad([u,y+.934,0],[u,y+.934,z],[u,y+.997,z],[u,y+.997,0],c,M.metal)
  }
  const n=Math.ceil(w/1.53)
  for(let j=0;j<=n;j++)panel(m,l+.026+(w-.052)*j/n,y,z+.006,.048,.946,c,M.metal)
  if(alto>2.66 && (q.costa || q.vega && q.k%4===1)){
    // Toldo de lona listado. Todo el vuelo queda dentro de la baranda.
    const sube=y+Math.min(2.58,alto-.217),baja=sube-.61
    const lonas=[0x336755,0xb05d43,0x457085,0xc19759]
    const tramos=Math.ceil(w/.33)
    for(let i=0;i<tramos;i++){
      const a=l+w*i/tramos,b=l+w*(i+1)/tramos
      const color=i%2?lonas[(q.k>>>6)%4]:0xf6efde
      m.quad([a,baja,z],[b,baja,z],[b,sube,.048],[a,sube,.048],color,M.cloth)
      panel(m,(a+b)*.5,baja-.14,z,b-a,.143,color,M.cloth)
    }
  }else if(alto>2.68 && (q.chanca || q.regiones || q.k%5===1)){
    const prendas=[0xf1dfbb,0x4288ac,0xe5e8e7,0xb54635,0xacc5ca]
    const gancho=(u,d=0)=>[u,y+1.771-(u-l)*.023+d,z-.182]
    m.quad(gancho(l),gancho(r),gancho(r,.019),gancho(l,.019),0x696963,M.metal)
    const n=Math.min(5,Math.floor(w/.762))
    for(let i=0;i<n;i++){
      const u=l+.17+(w-.34)*i/n
      linen(m,gancho(u),gancho(u+.533),.548+.142*((q.k+i)%3),prendas[(q.k+i*3)%5])
    }
  }
}

function zocalo(m,l,r,suelo,q){
  const a=suelo(l),b=suelo(r)
  const azulejo=!q.chanca && q.k%4===0
  const h=.425+(q.k%5)*.064
  m.quad([l,a-.23,.007],[r,b-.23,.007],[r,b+h,.007],[l,a+h,.007],
    azulejo?cal:q.pie,azulejo?M.porcelain:M.plaster,[0,0,(r-l)*3.61,3.75])
  m.quad([l,a+h-.038,.013],[r,b+h-.038,.013],[r,b+h+.021,.013],[l,a+h+.021,.013],
    azulejo?q.hoja:tint(q.pie,.83),M.plaster)
}

function terrado(m,l,r,top,q){
  const x=(l+r)*.5,w=r-l
  const c=q.chanca || q.costa?blanco:q.marco
  const linea=q.chanca||q.regiones?q.hoja:q.pie
  repisa(m,x,top+.023,w,.152,c,.147)
  if(q.k%3===0 || q.obrero)panel(m,x,top-.226,.064,w,.065,linea,M.plaster)
  if(q.k%4===1 || q.costa){
    panel(m,x,top+.028,.021,w,.243,c,M.plaster)
    repisa(m,x,top+.297,w,.108,blanco,.088)
    if(q.k%3!==0){
      const n=Math.floor(w/1.263)
      for(let j=0;j<n;j++)
        panel(m,l+w*(j+.5)/n,top+.08,.031,.311,.097,0x59554a,M.shutter)
    }
  }
  if(q.k%3===2 || q.regiones){
    for(const s of [l+.073,r-.073])panel(m,s,top-.068,.061,.14,.394,c,M.plaster)
  }
}

function parcela(m,city,pos,a,l,r,suelo,top,pisos,q,detalle,retranqueo){
  const {k,pared}=q,w=r-l
  const izquierda=(k>>>3)%2===0
  const tam=Math.min(3.944,Math.max(3.125,w*.413)),centro=izquierda?r-tam*.5:l+tam*.5
  const sobre=Math.max(suelo(l),suelo(r)),planta=(top-sobre)/pisos,techo=sobre+planta
  const garaje=!retranqueo && w>5.235 && Math.abs(suelo(l)-suelo(r))*tam/w<.312 &&
    k%10<(q.vega?6:q.costa?4:q.regiones?2:1) && puedeCochera(city,pos,centro,tam,a)
  const zona=garaje?w-tam:w,n=Math.max(garaje?1:2,Math.round(zona/(q.obrero?2.36:2.556)))
  const tramo=zona/n,puerta=n>=3 && k%4===1?1:izquierda?0:n-1
  const vuelo=detalle && !retranqueo && pisos>1 && (q.costa || q.vega || q.regiones || k%4===2) && k%3!==2?
    fondoBalcon(city,pos,l+.284,r-.284,techo+.15,q.costa?.787:.569):0
  if(detalle){
    m.quad([l,suelo(l)-.557,0],[r,suelo(r)-.557,0],[r,top,0],[l,top,0],pared,M.plaster,
      [0,0,w/4.5,(top-sobre)/4.5],[0,0,1],[.82,.82,1,1])
    zocalo(m,l,r,suelo,q)
    terrado(m,l,r,top,q)
    if(vuelo)balcon(m,l+.284,r-.284,techo+.159,vuelo,q,planta)
    else if(pisos>1 && (q.vega || q.costa || k%2))
      repisa(m,(l+r)*.5,techo,w,.109,q.marco,.137)
  }
  for(let j=0;j<n+(garaje?1:0);j++){
    const carga=j===n,wHueco=carga?tam:tramo
    const u=carga?centro:l+(garaje && !izquierda?tam:0)+tramo*(j+.5)
    const y=suelo(u),alto=techo-y,seed=k+317*j
    if(!detalle){
      const a=u-wHueco*.5,b=u+wHueco*.5,t=j===puerta?.8:.2+(seed%3)*.2
      const limite=pisos>2?top-planta:top
      m.quad([a,suelo(a)-.327,0],[b,suelo(b)-.327,0],[b,limite,0],[a,limite,0],
        pared,M.barrio,[t,pisos>1?.003:.466,t+.2,.997],[0,0,1],[.79,.79,1,1])
      if(pisos>2)panel(m,u,limite,0,wHueco,planta,pared,M.barrio,[t,.003,t+.2,.466])
      if(carga)panel(m,u,y-.182,.042,tam-.453,Math.min(2.697,alto-.16),q.hoja,M.shutter)
      continue
    }
    if(carga)cochera(m,u,y,tam-.453,alto,q)
    else if(j===puerta)puertaPopular(m,u,y,Math.min(1.152,tramo*.577),alto,q)
    else ventanaPopular(m,u,y,tramo,alto,q,seed,true,false)
    for(let p=1;p<pisos;p++){
      ventanaPopular(m,u,techo+planta*(p-1),wHueco,planta,q,seed+21*p,false,p===1 && !!vuelo)
    }
  }
}

// Cuando la calle llega a la alineación, los recercados se tallan en el
// espesor del muro. El umbral corrido y los retornos laterales conservan
// la huella original sin que las rejas sobresalgan hacia los vehículos.
function enrasado(m,w,suelo,top,d){
  const a=suelo(0)+.031,b=suelo(w)+.031
  for(const u of [0,w]){
    const h=suelo(u)-.489
    m.quad([u,h,0],[u,h,d],[u,top,d],[u,top,0],blanco,M.plaster)
  }
  m.quad([0,a-.568,d],[w,b-.568,d],[w,b,d],[0,a,d],0xd0bda6,M.plaster)
  m.quad([0,a,d],[w,b,d],[w,b,0],[0,a,0],0xe8decb,M.marble)
  m.quad([0,top,0],[w,top,0],[w,top,d],[0,top,d],blanco,M.plaster)
}

export function casaBaja(m,city,b,i,length,pos,ya,yb,top,pisos,hilera,detalle){
  if(length<3.36 || length>35.48 || pisos<1 || pisos>(hilera?3:2) ||
    b.modelo || b.rise || b.facades?.size || b.passages || b.plinth || b.datum || b.roof ||
    b.name || !vivienda.test(b.type) || Math.abs(ya-yb)>1.91 ||
    top-Math.max(ya,yb)<2.572*pisos || top-Math.min(ya,yb)>4.739*pisos ||
    !streetSide(city,pos,length))return false
  for(const t of [.119,.5,.881]){
    const [x,,z]=pos(t*length,0,.427)
    if(city.buildingAt?.(x,z,.095))return false
  }
  const n=Math.max(1,Math.round(length/(hilera?6.81:8.38)))
  let retranqueo=0
  const pruebas=Math.ceil(length/.933)
  // Sin posibilidad de cochera, el plano lejano sólo lleva el atlas.
  if(detalle || length/n>5.235)for(let j=0;j<=pruebas;j++){
    const u=length*j/pruebas,[x,,z]=pos(u,0,0),[a,,c]=pos(u,0,.147)
    const alto=top-mix(ya,yb,j/pruebas)+.184
    if(city.net?.surface(x,z,.218,true) || city.buildingAt?.(a,c,.092) ||
      city.buildingAt?.(a,c,.092,alto) || alto>5.6 && city.buildingAt?.(a,c,.092,3.713)){
      retranqueo=.189
      break
    }
  }
  if(retranqueo && b.points)for(const t of [.126,.5,.874]){
    const [x,,z]=pos(t*length,0,-retranqueo)
    if(!inside(x,z,b.points))return false
  }
  const barrio=district(b.cx,b.cz),origen=pos(0,0,0),fin=pos(length,0,0)
  const a=Math.atan2(fin[2]-origen[2],fin[0]-origen[0])
  const suelo=u=>mix(ya,yb,u/length)-.084
  m.at(pose(...pos(0,0,detalle?-retranqueo:0),a),()=>{
    if(detalle && retranqueo)enrasado(m,length,suelo,top,retranqueo)
    for(let j=0;j<n;j++){
      const k=Math.imul(b.seed+i*43501+j*4061,2654435761)>>>0
      parcela(m,city,pos,a,j*length/n,(j+1)*length/n,suelo,top,pisos,acabados(barrio,k,b.cz),detalle,retranqueo)
    }
  })
  return true
}
