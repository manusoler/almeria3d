import { places } from './almeria.js'
import { forecourt } from './forecourt.js'
import { fountainUV } from './familias.js'
import { M, UP } from './mesh.js'
import { TAU, offset } from './math.js'
import { nivelPaseo, piedraPaseo } from './paseo.js'
import { puertaPurchena } from './plaza-purchena.js'
import { paving, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const rasante=.092,agua=.119,bronce=0x5c4a3e,acero=0x414341
// En los cruces transversales la piedra continúa de lado a lado. Dos
// filas de chapas enrasadas delimitan el espacio de paso de los coches.
// En Lachambre la segunda mitad gira para enlazar con Rueda López.
function crucesPaseo(world){
  const {city}=world
  for(const e of city.net.names.get('Paseo de Almería')?.edges||[]){
    if(!e.paseo)continue
    const n=e.from,calles=n.edges.filter(q=>!q.road.foot)
    if(calles.length!==2)continue
    forecourt(world,[...n.p,0],site=>{
      for(const q of calles){
        const a=q.yaw+(q.from===n?-1:1)*Math.PI/2
        const ancho=Math.min(2.48,q.road.width*.41)
        const pasos=Math.floor(e.paseo/.894)
        for(const s of [-1,1])for(let i=0;i<pasos;i++){
          const [u,v]=offset([0,0],(i+.5)*e.paseo/pasos,s*ancho,a)
          site.at(u,v,a,()=>{
            const m=site.m
            m.floor(0,nivelPaseo+.017,0,.378,.172,0x584e45,M.metal)
            m.floor(0,nivelPaseo+.021,0,.346,.137,0x948b75,M.metal)
            for(const x of [-.128,.128])m.floor(x,nivelPaseo+.025,0,.031,.034,0xe3d7c9,M.metal)
          })
        }
      }
    },e.paseo+1,108)
  }
}

const plazas=[
  // Las dos fuentes ornamentales enmarcan las tres láminas ambientales.
  // En el plano aproximado hay menos espacio entre las fachadas.
  [[15,-150,-.125,6],[1.624,-177.7,-.106,4.478]],
  [[30.74,125.3,-.084,2.788],[30.875,123,-.105,2.236]],
  [[73.108,315.78,-.12,2.879],[52.121,318,-.119,2.36]],
  [[89.536,448.53,-.122,2.861],[67.84,449,-.119,2.22]],
  [[98.23,520.44,-.126,4.07],[77.178,518,-.14,3.535]]
]

export function fuentesPaseo(city){
  return plazas.map(par=>par[city.survey?0:1].slice(0,2))
}

function plaza(site,perfil){
  paving(site,perfil,piedraPaseo,M.tile,rasante,2.737,[],1.34)
  surface(site,perfil,rasante)
}

// El pavimento sigue el chaflán de Previsión, rodea la boca de
// Gerona y vuelve al banco por el lado sur de la calle.
function circular(site){
  const {m,on}=site
  plaza(site,[[-23.446,-16.933],[-13.58,-24.731],[-13.58,-11.72],[13.77,-11.72],
    [13.77,-26.574],[24.35,-15.91],[27.595,-14.761],[24.83,-5.7],[21.84,.889],
    [17.75,4.36],[12.974,7.355],[3.183,20.247],[-16.88,11.16],[-16.88,-1.96],[-18.352,-4.837],
    [-12.216,-2.269],[-9.63,-8.449],[-15.492,-10.902],[-23.197,-15.922]])
  // El paso de peatones ya está dibujado en la calzada. Rematar el
  // extremo de las losas con bordillo de piedra y canal de desagüe.
  const pt=(u,d,y)=>on(-10.923-.386*u+.923*d,-5.359+.923*u+.386*d,y)
  for(let i=0;i<8;i++){
    const u=(i-4)*.839,v=u+.839
    m.quad(pt(u,0,-.04),pt(v,0,-.04),pt(v,0,.113),pt(u,0,.113),0xad9281,M.marble)
    m.quad(pt(u,0,.113),pt(v,0,.113),pt(v,.264,.113),pt(u,.264,.113),0xe1c4a8,M.marble)
    m.quad(pt(u,.263,.113),pt(v,.263,.113),pt(v,.321,.113),pt(u,.321,.113),acero,M.metal)
  }
}

// Las bocas están en el pavimento. El haz central se deshace en gotas y
// los hilos exteriores caen a ambos lados, animados con la misma fase.
function boquilla({m,h,y,rng},u,v,alto,orden){
  const nivel=h(u,v)+agua+.012,grande=alto>2
  const r=grande?.174:.104,n=grande?9:4
  m.post(u,nivel-.017,v,.019,r,bronce,M.metal,12)
  m.post(u,nivel+.003,v,.008,r*.74,0x353639,M.metal,12)
  m.post(u,nivel+.012,v,.006,r*.425,0xe7f7ff,M.lamp,8)
  const first=m.n,base=[u,nivel,v]
  m.tube(base,[u,nivel+alto,v],grande?.034:.021,.009,0xc0e1e9,M.fountain,6,false)
  for(let i=0;i<n;i++){
    const a=TAU*(i+rng()*.376)/n,altura=alto*(.56+.366*rng())
    const dx=Math.cos(a),dz=Math.sin(a),radio=r*(1.986+rng()*1.714)
    const p=t=>[u+dx*radio*t,nivel+altura*t*(2-t),v+dz*radio*t]
    m.tube(base,p(.406),.016,.01,0xcfdee3,M.fountain,4,false)
    m.tube(p(.406),p(.769),.012,.006,0xdbe7ec,M.fountain,4,false)
    for(let j=0;j<6;j++){
      const t=.79+.182*(j+rng()),d=.009+rng()*.009
      m.ellipsoid(...p(t),d,d*(1.12+Math.abs(t-1)),d,0xe5f6fc,M.fountain,5,3)
    }
  }
  fountainUV(m,first,orden,y+nivel)
}

// El pavimento pasa por debajo de los chorros. Los anillos siguen la
// pendiente real de la calle, sin vaso elevado ni barrera para el peatón.
function surtidores(site,r,i){
  const {m,h,on,y,city,x,z}=site
  const grande=i===0 || i===4,n=grande?64:40
  const punto=(j,d)=>on(Math.cos(TAU*j/n)*d,Math.sin(TAU*j/n)*d,agua)
  const radios=[0,.84,r*.64,r-.309,r-.138,r-.064,r]
  for(let k=0;k<n;k++){
    for(let j=1;j<radios.length;j++){
      const a=radios[j-1],b=radios[j]
      const mat=j===5?M.metal:j>3?M.marble:M.wetTile
      const color=j===5?bronce:j===6?0xe4c3a9:j===4?0xbb8976:grande?0xe0b5b4:0xe9bda8
      const v=q=>m.vertex(q,UP,color,mat,q[0]/2.56,q[2]/2.56)
      const u=v(punto(k,a))
      v(punto(k+1,b))
      v(punto(k,b))
      m.index(u,u+1,u+2)
      if(j>1)m.index(u,v(punto(k+1,a)),u+1)
    }
  }
  city.addStep(x,z,r*2,r*2,site.a,y,(u,v)=>u*u+v*v<=r*r?h(u,v)+agua:null)
  const index=i*14+11
  boquilla(site,0,0,i===0?4.906:i===4?3.399:1.034,index)
  const aros=grande?[[.329,8,1.717],[.694,16,1.08]]:[[.56,6,.78]]
  for(const [d,c,alto] of aros)for(let j=0;j<c;j++){
    const a=TAU*(j+.5)/c
    boquilla(site,Math.cos(a)*r*d,Math.sin(a)*r*d,alto,index+j+1)
  }
  ;(city.fuentesBarrio??=[]).push({x,z,index})
}

// Cables tensados sobre los tres ensanchamientos interiores. Los apoyos
// se buscan fuera de las puertas, el mobiliario y los itinerarios a pie.
function catenaria({m,city,p,h,a}){
  const soportes=[]
  for(const s of [-1,1]){
    const u=[10.61,11.31,9.583,9.027,8.48].map(d=>s*d).find(u=>
      !city.collision(...p(u,0),.817) && !city.net.surface(...p(u,0),.62))
    if(u==null)return
    soportes.push(u)
  }
  const [l,r]=soportes,techo=7.546+Math.max(h(l,0),h(r,0))
  for(const u of soportes){
    const pie=h(u,0)
    m.post(u,pie-.14,0,techo-pie+.227,.098,acero,M.metal,8,.059)
    m.post(u,pie,0,.446,.14,acero,M.metal,9)
    city.prop('wall',...p(u,0),a,.116,techo-pie)
  }
  const punto=t=>[l+(r-l)*t,techo-3.32*t*(1-t),0]
  for(let j=0;j<16;j++){
    const v=punto(j/16)
    m.tube(v,punto((j+1)/16),.017,.017,acero,M.metal,4,false)
    if(j%2 || j<4 || j>12)continue
    const [u,y]=v
    m.post(u,y-.107,0,.108,.053,acero,M.metal,6)
    m.post(u,y-.346,0,.269,.213,acero,M.metal,8,.16)
    m.post(u,y-.374,0,.049,.186,0xffe6ce,M.lamp,8)
  }
}

// Hacia Gómez Ulla la propia rasante baja más de un metro. El centro
// queda en pendiente y en el margen sur hay huellas largas con botones.
function educador(site){
  const {city,m,p,h,on,a,y}=site
  plaza(site,[[-14.391,-13.793],[14.892,-13.793],[15.481,13.71],[-13.43,13.71]])
  const fondo=2.461,paso=2.018,v=11.629
  for(let i=0;i<6;i++){
    const u=-12.494+i*paso
    const alto=t=>rasante+.131*(1-t/paso)
    const cara=(t,d)=>on(u+t,v+d,alto(t))
    for(const s of [-1,1]){
      const l=s<0?-fondo/2:0,r=l+fondo/2
      m.quad(cara(0,r),cara(paso,r),cara(paso,l),cara(0,l),piedraPaseo,M.tile,[0,0,.756,.463],UP)
      m.quad(on(u,v+l,rasante-.108),on(u,v+r,rasante-.108),cara(0,r),cara(0,l),0xbe9985,M.marble)
      const banda=d=>on(u+.281,v+d,alto(.281)+.011)
      m.quad(cara(0,r),banda(r),banda(l),cara(0,l),0xe2be91,M.tactile,[0,0,3,14],UP)
    }
    city.addStep(...p(u+paso*.5,v),paso,fondo,a,y,(x,z)=>h(u+paso*.5+x,v+z)+alto(x+paso*.5))
  }
  for(const o of city.features.scan(15,110,48,140)){
    if(o.type!=='tree' && o.type!=='palm')continue
    const [u,v]=offset([0,0],o.x-site.x,o.z-site.z,-a)
    if(Math.abs(u)>14 || Math.abs(v)>13.56)continue
    o.type='tree'
    o.copa='jacaranda'
    o.height=5.28+.085*(o.seed&15)
    o.y=city.land.base(o.x,o.z)+rasante
    site.patch(u,v,1.415,1.415,0x645036,M.dirt,rasante+.019)
  }
}

export function* plazasPaseo(world){
  const {city}=world,real=city.survey
  crucesPaseo(world)
  yield
  for(const [i,sitios] of plazas.entries()){
    const [x,z,a,r]=sitios[real?0:1]
    city.land.platform(x,z,r,r,a,4.76)
    forecourt(world,[x,z,a],site=>{
      if(real){
        if(i===0)puertaPurchena(site,rasante)
        if(i===1)educador(site)
        if(i===4)circular(site)
        if(i>0 && i<4)catenaria(site)
      }
      surtidores(site,r,i)
    },real?(i===0?57:i===4?33:31):8,292)
    yield
  }
  const access=real?[51.19,142.67]:[32.218,137.46]
  city.entrances.set(6,{...places[6],access,face:real?[22.73,-83.276]:[14.91,-53],pitch:-.091})
  vistaBarrio(city,'Centro',{key:'FuentePurchena',description:'Fuente de la Puerta de Purchena',
    aliases:['Fuente del Paseo'],access:real?[16.92,-137.43]:[3.221,-165.46],
    face:real?[16.477,-186]:[0,-203],carAccess:real?[3.76,-184.18]:undefined,pitch:-.085,hour:14.19})
  vistaBarrio(city,'Centro',{key:'Educador',description:'Plaza del Educador · Juan Cassinello',
    aliases:['Plaza Juan Cassinello'],access:real?[38.43,129.727]:[30.11,134.344],
    face:real?[26.671,118.911]:[28.04,93.31],carAccess:real?[121.18,240.1]:undefined,pitch:-.085,hour:11.72})
  vistaBarrio(city,'Centro',{key:'FuenteCircular',description:'Plaza Emilio Pérez · La Circular',
    aliases:['Plaza Circular'],access:real?[101.432,532.12]:[77.764,529.44],
    face:real?[90,460]:[65.3,440.36],pitch:-.074,hour:12.43})
}
