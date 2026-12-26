import { balancin, trepa as escalera } from './barrios-norte-amatisteros.js'
import { trepa as piramide } from './barrios-norte-tren.js'
import { mixedSwings, slide } from './columpios.js'
import { ejeJuegos, giroJuego } from './ejes-rambla.js'
import { M } from './mesh.js'
import { cartel } from './plazas.js'
import { paving, ribbon, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const azul=0x1d708e,sol=0xf5bd36,rojo=0xd95638,acero=0x657077,marfil=0xf3ebd7
const cesped=.011

// La celosía, en voladizo sobre la hilera de bancos, se estrecha en
// los extremos de cada triángulo. Los pies siguen la curva del paseo.
export function sombrasJuegos(site){
  const {m,prop,at}=site
  for(const s of [-1,1])for(const v of [-21.178,-3.143,7.372,21.03,31.521,44.015,54.743]){
    const x=ejeJuegos(v)+s*7.905,a=giroJuego(v)
    at(x,v,a,()=>{
      m.post(0,-.256,0,3.889,.095,acero,M.metal,9)
      m.post(0,-.098,0,.331,.174,marfil,M.marble,8)
      for(const r of [-1,1]){
        const punta=[s*3.186,3.264,r*4.454]
        m.tube([0,2.973,0],punta,.092,.091,acero,M.metal,6)
        m.tube([0,3.609,0],punta,.024,.024,marfil,M.metal,5)
      }
      m.box(s*3.187,3.266,0,.123,.152,8.936,acero,M.metal)
      m.box(s*1.583,3.141,0,.098,.121,4.478,acero,M.metal)
      for(let j=1;j<=16;j++){
        const d=j/16
        m.box(s*d*3.193,3.053+.289*d,0,.115,.137,8.872*d,marfil,M.metal)
      }
    })
    prop(x,v,.168,3.652)
  }
}

function abaco({m,at,rect},x,z,turn){
  at(x,z,turn,()=>{
    for(const s of [-1,1]){
      m.post(s*1.18,-.247,0,1.722,.081,azul,M.metal,8)
      m.ellipsoid(s*1.18,1.468,0,.112,.116,.111,sol,M.plaster,8,4)
    }
    for(let i=0;i<4;i++){
      const y=.462+.255*i
      m.tube([-1.18,y,0],[1.18,y,0],.022,.022,acero,M.metal,6)
      const n=[2,5,4,7][i]
      for(let k=0;k<8;k++){
        const u=(k<n?-.918:1.04-8*.189)+k*.189
        m.ellipsoid(u,y,0,.084,.113,.11,[rojo,sol,0x469956,azul][i],M.plaster,8,5)
      }
    }
  })
  rect(x,z,2.457,.197,1.491,turn)
}

function puente(site,x,z){
  const {m,at,rect}=site
  for(const s of [-1,1]){
    slide(site,x+s*2.83,z,{floor:cesped,slats:true,puente:true,turn:s<0?Math.PI:0})
  }
  // Dos torres con pasarela de tablones. La entrada queda libre por
  // el lado opuesto al tobogán de cada una.
  at(x,z,0,()=>{
    for(let i=-8;i<=8;i++){
      const u=i*.241,y=1.415-.261*(1-(i/8)**2)
      m.box(u,y,0,.236,.093,1.072,i%3===0?0xaa7952:0xb28b63,M.iroko)
      for(const s of [-1,1]){
        m.tube([u,y,s*.49],[u,y+.806,s*.49],.022,.022,azul,M.rubber,6)
        if(i===8)continue
        const b=1.415-.261*(1-((i+1)/8)**2)
        for(const h of [.346,.813])m.tube([u,y+h,s*.49],[u+.241,b+h,s*.49],.032,.032,rojo,M.cloth,5,false)
      }
    }
  })
  rect(x,z,4.32,1.078,2.293)
}

// El césped reúne los cuatro ámbitos que siguen separados en el
// extracto. Las entradas a ambos lados quedan a ras del paseo.
export function plazaNinos(site){
  const {p,city,a}=site
  // El terreno baja hacia los toboganes. Nivelar sólo la huella de
  // los asientos y el recorrido de los pies bajo el travesaño.
  const eje=[-.277,-18.502]
  city.land.platform(...p(...eje),4.189,2.52,a,2.286)
  const borde=s=>[-24.017,-21.073,-9,4,17,30,43,56,57.94].map(v=>
    [ejeJuegos(v)+s*(v< -23 || v>57?5.063:6.23),v])
  const parque=[...borde(-1),...borde(1).reverse()]
  paving(site,parque,0x648f51,M.grass,cesped,2.885,[],1.38)
  surface(site,parque,cesped)
  ribbon(site,parque,.126,0x446e54,M.rubber,cesped+.014,true)

  const columpio=mixedSwings(site,...eje,sol,azul,cesped)
  columpio.swingPark='la Plaza de los Niños'
  abaco(site,3.904,-10.59,-.34)
  for(const [x,z,giro,c] of [[-1.621,-9.103,.598,sol],[1.522,-6.84,-.758,rojo],[-3.514,18.958,.221,azul]])
    balancin(site,x,z,giro,c)
  puente(site,.946,3.927)
  piramide(site,1.296,23.398)
  escalera(site,-2.523,31.473)
  slide(site,-4.332,42.514,{turn:.284,floor:cesped})
  abaco(site,1.542,39.413,.32)
  piramide(site,-1.558,51.271)
  cartel(site,1.448,59.557,.121,'PLAZA DE LOS NIÑOS','RAMBLA DE BELÉN',azul)
  vistaBarrio(city,'Altamira',{key:'PlazaRambla',description:'Plaza de los Niños · Rambla de Belén',
    access:p(5.968,13.306),face:p(.819,3.804),pitch:-.085,hour:15.23,
    aliases:['Juegos del 18 de Julio','Plaza de los Niños de la Rambla']})
}
