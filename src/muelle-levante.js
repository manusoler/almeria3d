import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { pose } from './math.js'
import { morroLevante } from './morro-levante.js'
import { agave } from './nature.js'
import { connectStreet } from './paseos.js'
import { enlaceLevante } from './paso-levante.js'
import { autoridadPortuaria, sede } from './puerto-levante.js'
import { paving, ribbon, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xefece7,acero=0xb9c2c6,basalto=0x515762,loseta=0xd6d2c8

// El acceso principal y el carril bici convergen antes de la explanada.
// El propio vial de servicio del puerto limita la banda del lado de tierra.
function solado(site){
  const plaza=[[-60.871,-16.878],[-24.667,-16.819],[-24.712,-5.408],[9.171,-5.347],
    [9.18,7.838],[32.172,7.877],[32.259,24.875],[-30.268,23.784],
    [-44.621,20.025],[-50.234,16.79],[-55.782,12.112],[-57.036,4.168]]
  paving(site,plaza,loseta,M.paving,.032,5.622,[],1.893)
  surface(site,plaza,.032)
  for(const z of [-14.951,8.231,16.457])
    ribbon(site,[[-48.721,z],[z<0?-26.551:29.643,z]],.316,cal,M.marble,.051)
  for(let i=0;i<5;i++){
    const u=-49.774+i*5.117
    ribbon(site,[[u,-16.377],[u,16.138]],.233,cal,M.marble,.046)
  }
  ribbon(site,[[-44.41,18.463],[-29.838,22.017],[31.427,22.987]],.687,0x939597,M.ashlar,.052)
  ribbon(site,[[-57.667,-3.22],[-28.471,-3.238]],1.488,0xbcbab1,M.ashlar,.053)
  for(const s of [-1,1])ribbon(site,[[2.182*s,5.023],[2.182*s,21.749]],.237,cal,M.marble,.063)
}

function banco({tree,city},x,z,giro){
  const b=tree(x,z,'bench',.527,giro)
  if(!b)return
  b.finish={family:'prefabricado',paint:0xe9e5d7}
  b.y=city.land.base(b.x,b.z)+.032
  city.solid(b.x,b.z,1.976,.571,b.yaw,.463)
}

function jardin(site,x,z,w,d,n){
  const {m,patch,tree,rng,h,city}=site
  patch(x,z,w,d,0x668443,M.grass,.077,3.911)
  for(let i=0;i<2*n;i++){
    const u=x+w*(.5-(i+.5)/(2*n)),v=z+(rng()-.5)*d*.65
    agave(m,u,h(u,v)+.13,v,.621+rng()*.577,rng,i%3===0)
  }
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5),t=tree(u,z,'palm',6.192+2.331*rng())
    if(t)t.y=city.land.base(t.x,t.z)+.079
  }
  const contorno=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w*.5,z+v*d*.5])
  ribbon(site,contorno,.157,cal,M.marble,.061,true,.075)
}

function plantacion(site){
  jardin(site,-28.312,3.866,3.124,10.141,1)
  jardin(site,-22.79,14.663,11.538,4.071,3)
  jardin(site,11.339,12.312,9.689,5.479,2)
  jardin(site,26.143,16.483,8.393,4.177,2)
  for(const [x,z] of [[-25.93,17.334],[-21.74,17.334],[-17.419,17.334],[8.788,15.711],
    [13.52,15.711],[24.623,19.212],[28.476,19.212]])banco(site,x,z,Math.PI)
  for(const [x,z] of [[-47.108,-14.106],[-39.754,-14.106],[-32.457,-14.106]])banco(site,x,z,Math.PI)
}

// Los proyectores se reparten entre dos fustes arqueados de altura distinta.
function luz({at,m,prop,p,city,h,y},x,z,giro){
  at(x,z,giro,()=>{
    m.post(0,-.074,0,.68,.209,acero,M.metal,9,.161)
    m.post(0,.239,0,3.144,.128,cal,M.metal,9,.105)
    for(const s of [-1,1]){
      const altura=s<0?8.639:11.874
      const arco=t=>[s*t*(.373+1.904*t),3.347+t*altura,.036*s]
      for(let j=0;j<7;j++)m.tube(arco(j/7),arco((j+1)/7),.116-.008*j,.108-.008*j,cal,M.metal,7,false)
      for(let j=0;j<3;j++){
        const [u,v]=arco(.728+.116*j)
        m.box(u,v,0,.132,.099,.722,acero,M.metal)
        for(const lado of [-1,1]){
          const d=.317*lado
          m.at(pose(u,v-.116,d,0,lado*.821),()=>{
            m.post(0,-.168,0,.296,.174,acero,M.metal,8,.112)
            m.post(0,-.182,0,.021,.153,0xffefc6,M.lamp,8)
          })
        }
      }
    }
  })
  prop(x,z,.181,15.286)
  city.fixture(p(x,z),y+h(x,z)+10.936,.626)
}

function luminarias(site){
  for(const [x,z,a] of [[-54,-13.761,.311],[-48.113,14.536,0],[-34.02,19.397,0],
    [-15.786,20.367,0],[6.411,20.532,0],[30.942,21.083,.252]])luz(site,x,z,a)
}

// El paño mide 12 × 8 m. El escudo simplificado se cose a la misma
// cuadrícula de vértices para seguir las ondas sin separarse del fondo.
function bandera(m){
  const ro=0xbe2231,am=0xffc42f
  const colores={o:0xc39130,r:ro,a:am,b:0xf5ebd7,z:0x264778}
  const escudo=[
    '......o......','....ooroo....','...oroooro...','...ooooooo...',
    'ob.orrrbbo.bo','ob.orarbro.bo','or.orarbbo.ro','rb.orrzrbo.rb',
    'ob.oozzzor.bo','ob.oararoo.bo','or.oararro.ro','ob..orrao..bo',
    'ooo..ooo..ooo'
  ]
  const cortes=(l,t,n)=>{
    const fila=[]
    for(let i=0;i<l;i+=t)fila.push(i)
    for(let i=0;i<=13;i++)fila.push(l+i*.198)
    for(let i=n;i>l+.198*13;i-=t)fila.push(i)
    return fila.sort((a,b)=>a-b)
  }
  const u=cortes(2.713,.411,12),v=cortes(2.713,1,8)
  const punto=(x,y)=>[x+.136,24.677-y-x*(.095+.031*Math.sin(x*1.14)),x*(.066+.093*Math.sin(1.051*x+.138*y))]
  for(let i=1;i<u.length;i++)for(let j=1;j<v.length;j++){
    const l=u[i-1],r=u[i],t=v[j-1],b=v[j]
    const x=Math.floor(((l+r)*.5-2.713)/.198),y=Math.floor(((t+b)*.5-2.713)/.198)
    const color=colores[escudo[y]?.[x]]??(t<2 || t>=6?ro:am)
    m.quad(punto(l,b),punto(r,b),punto(r,t),punto(l,t),color,M.pennant,[l*.263,t,r*.263,b],[0,0,1])
  }
}

function insignia(site,x,z){
  const {at,m,prop}=site
  at(x,z,-.107,()=>{
    m.post(0,-.175,0,.418,.696,cal,M.marble,24)
    m.post(0,.237,0,.055,.547,acero,M.metal,16)
    m.post(0,.281,0,24.726,.326,cal,M.metal,16,.129)
    m.ellipsoid(0,25.067,0,.178,.174,.177,acero,M.metal,10,5)
    for(const alto of [.415,16.476,24.726])m.post(0,alto,0,.107,alto<1?.357:.218,acero,M.metal,12)
    bandera(m)
  })
  prop(x,z,.69,25.128)
}

function acceso(site){
  const {city}=site,real=city.survey
  if(real){
    // Corte junto a los dos brazos de entrada. La banda roja atraviesa
    // el recinto de norte a sur y después gira hacia el Cable Inglés.
    const ala=[[-83.381,18.047],[-63.92,16.853],[-60.892,22.86],[-61.033,26.467],[-81.123,31.29]]
    const oeste=[[-81.438,35.067],[-60.359,29.011],[-55.681,40.561],[-67.461,52.243],[-81.312,49.029]]
    for(const plano of [ala,oeste]){
      paving(site,plano,loseta,M.paving,.027,4.484)
      surface(site,plano,.027)
    }
  }else{
    site.patch(-62.351,13.191,24.516,35.227,loseta,M.paving,.025,5.622)
  }
  const x=real?-78.019:-69.611,z=real?26.848:26.651
  insignia(site,x,z)
  luz(site,x+10.351,z+10.861,.541)
  if(real)banco(site,-70.351,37.696,-.214)
}

function vistas({city,p}){
  const puerta={key:'PuertaLevante',description:'Muelle de Levante · Bandera del puerto',
    aliases:['Puerto Ciudad','Entrada del Muelle de Levante','Bandera de España'],
    access:p(-57.281,-10.835),face:p(city.survey?-78.119:-69.611,28.094),pitch:-.224,hour:11.311}
  const autoridad={key:'AutoridadPortuaria',description:'Autoridad Portuaria de Almería · Sede',
    aliases:['Sede del Puerto','Edificio de la Autoridad Portuaria','APA'],
    access:p(16.768,23.143),face:p(-2.418,5.38),pitch:-.202,hour:17.158}
  const pasos=city.survey?[p(-59.741,1.547)]:[p(-83.467,2.273),p(-69.94,1.417)]
  connectStreet(city,puerta,...pasos)
  connectStreet(city,autoridad,...pasos,p(-44.363,2.463),p(-39.976,9.981),p(-37.088,19.514),p(-25.763,22.641))
  for(const vista of [puerta,autoridad])vistaBarrio(city,'Puerto de Almería',vista)
}

export function* muelleLevante(world){
  autoridadPortuaria(world.city)
  const zona=forecourt(world,sede,solado,65,461)
  yield
  forecourt(world,sede,plantacion,57,312)
  forecourt(world,sede,luminarias,61,441)
  yield
  forecourt(world,sede,acceso,99,1063)
  vistas(zona)
  yield
  const prolongacion=yield* morroLevante(world)
  yield
  yield* enlaceLevante(world.city,prolongacion)
}
