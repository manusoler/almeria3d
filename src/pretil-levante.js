import { clamp, offset, pose } from './math.js'
import { M } from './mesh.js'
import { ribbon, surface, walkway } from './suelo.js'

const sillar=0xc4ad8b,remate=0xefe1c2,forja=0x454239
const rasante=-.019,ancho=2.74,n=9,paso=.331,subida=.168,alto=rasante+n*subida

// Dejar 1,29 m libres entre los dos bolardos de piedra al pie de cada
// escalera. Los coches no deben poder atravesar la base de los peldaños.
export function bolardos({m,prop},pie,giro){
  for(const s of [-1,1]){
    const [x,z]=offset(pie,-.32,s*.82,giro)
    m.post(x,-.112,z,.638,.176,sillar,M.ashlar,8)
    m.post(x,.524,z,.096,.176,remate,M.marble,8,.108)
    prop(x,z,.176,.62)
  }
}

function muro(site,traza,h){
  const {m,p,city,rect}=site
  const cintas=ribbon(site,traza,.48,sillar,M.ashlar,-.135,false,h+.135)
  ribbon(site,traza,.536,remate,M.marble,h,false,.135)
  for(let i=1;i<cintas.length;i++){
    const [a,b]=cintas[i-1],[c,d]=cintas[i]
    city.solidShape([a,b,d,c].map(q=>p(...q)),h+.135)
  }
  for(const [x,z] of [traza[0],traza.at(-1)]){
    m.box(x,h*.5,z,.636,h+.325,.636,sillar,M.ashlar)
    m.box(x,h+.231,z,.743,.158,.743,remate,M.marble)
    rect(x,z,.636,.636,h+.31)
  }
}

// En los dos extremos se sube hacia el centro de la curva. El último
// peldaño y la losa comparten cota y se solapan un milímetro en planta.
function escalera(site,origen,vecino,lado){
  const {m,p,a,city,y,rect}=site
  const giro=Math.atan2(vecino[1]-origen[1],vecino[0]-origen[0]),largo=n*paso
  const q=(u,v)=>offset(origen,u,v,giro)
  bolardos(site,q(-largo,0),giro)
  city.addStep(...p(...q(-largo/2,0)),largo+.002,ancho,a+giro,y+rasante,
    u=>subida*clamp(1+Math.floor((u+largo/2)/paso),0,n))
  m.at(pose(origen[0],0,origen[1],giro),()=>{
    for(let i=0;i<n;i++){
      const h=rasante+subida*(i+1),x=(i+.5)*paso-largo
      m.box(x,h/2-.117,0,paso,h+.234,ancho,sillar,M.ashlar,false)
      m.box(x-.133,h-.036,0,.089,.073,ancho+.017,remate,M.marble)
    }
    for(const z of [-ancho/2,ancho/2]){
      rect(...q(-largo/2,z),largo,.176,alto+.975,giro)
      for(const h of [.341,.616,.936])m.tube([-largo,h,z],[-.263,h+alto-.134,z],.05,.05,forja,M.metal,6)
      for(let i=0;i<3;i++)m.post(-largo*(1-i/3),i*alto/3-.13,z,1.09,.059,forja,M.metal,6)
    }
  })
  return {pie:q(-largo-.93,0),borde:q(-largo,lado*ancho/2)}
}

// La cara exterior sigue el cantil. Por dentro, otro murete aísla
// el paso elevado de la explanada. Los coches conservan su vial.
export function pretil(site){
  const {city,m,p}=site,real=city.survey
  const curva=real?[[43.85,26.89],[44.18,22.2],[43.3,17.27],[41.59,13.21],[39.48,10.18],
    [36.95,7.88],[30.82,3.64],[28.92,3.614]]:
    [[52.35,27.3],[53.08,23.28],[52.83,16.79],[50.39,10.61],[45.89,6.15],[40.32,3.5],[35.3,3.18]]
  const cintas=walkway(site,curva,ancho,0xd7cbb8,M.paving,alto)
  const fuera=cintas.map(c=>c[0]),dentro=cintas.map(c=>c[1])
  muro(site,fuera,alto+.571)
  muro(site,dentro,alto+.571)
  const inicio=escalera(site,curva[0],curva[1],1)
  const fin=escalera(site,curva.at(-1),curva.at(-2),-1)
  const cantil=real?[[15,47.91],[24,47.9],[28,46.94],[32.42,44.62],[37.51,40.93],[41.45,36.89]]:
    [[16,43.04],[34,43.04],[40.13,42.45],[45.62,40.26],[50.12,36.19]]
  cantil.push(inicio.borde)
  const cierre=[fin.borde,[11.74,1.28]]
  muro(site,cantil,.891)
  muro(site,cierre,.891)
  const vial=real?[[11.74,8.81],[21.53,8.81],[21.53,37.91],[15,37.91]]:
    [[11.74,14.82],[35.97,14.82],[35.97,27.75],[16,27.75]]
  const suelo=[...cantil,...fuera,...cierre,...vial]
  m.polygon(suelo,rasante,0xcac7c1,M.road,8)
  surface(site,suelo,rasante)
  return [inicio.pie,...curva,fin.pie].map(q=>p(...q))
}
