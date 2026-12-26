import { M } from './mesh.js'
import { pose } from './math.js'

const macael=0xfffdf7,sombra=0xebe9e8

// Cada antebrazo gira hacia el eje del aplauso. Las cuatro yemas
// siguen una curva, con la mano izquierda algo por debajo de la derecha.
function mano(m,s){
  const k=s===1?1:.882
  const talla=(filas,n)=>m.loft(filas.map(([y,rx,rz,x,z])=>[y*k,rx,rz,s*x,z]),macael,M.marble,n)
  talla([
    [-.043,.164,.149,.577,-.04],[.213,.147,.14,.407,-.025],
    [.394,.118,.129,.277,-.016],[.559,.094,.127,.188,0],
    [.646,.098,.153,.161,.021],[.724,.103,.188,.161,.012],
    [.833,.111,.202,.187,-.019],[.947,.093,.203,.203,-.03],
    [1.046,.078,.199,.204,-.053],[1.113,.047,.162,.204,-.065],
    [1.142,.012,.124,.202,-.064],[1.147,.001,.005,.201,-.066]
  ],18)
  // Eminencia tenar y pulgar, por la cara interior de la palma.
  m.ellipsoid(.116*s,.798*k,.107,.099,.152,.113,macael,M.marble,12,8)
  talla([
    [.728,.03,.046,.16,.101],[.811,.071,.089,.129,.153],
    [.886,.073,.078,.103,.198],[.952,.061,.061,.087,.241],
    [1.028,.051,.056,.076,.304],[1.076,.054,.047,.054,.323],
    [1.109,.04,.034,.029,.34],[1.127,.021,.022,.021,.344],
    [1.133,.004,.004,.02,.347]
  ],11)
  const largas=[.368,.457,.411,.321]
  for(let i=0;i<4;i++){
    const u=i-1.5,z=-.048-.099*u,y=1.043-(i===3?.043:0)
    const r=.052-i*.002,l=largas[i]
    // Dos falanges casi rectas y la distal flexionada hacia el centro.
    talla([[0,1.05,.198],[.24,1.02,.216],[.438,.969,.208],
      [.56,.89,.224],[.733,.904,.21],[.853,.81,.194],
      [.933,.77,.178],[.98,.49,.161],[1,.013,.152]].map(([t,R,x])=>
      [y+l*t,r*R,.973*r*R,x-.021*u,z-.055*u*t]),10)
  }
}

export function aplauso({m,at,rect},u,v,a){
  at(u,v,a,()=>{
    m.box(0,.162,0,2.426,.174,1.602,0x353639,M.ashlar)
    m.box(0,.273,0,2.245,.124,1.437,sombra,M.marble)
    m.box(0,.684,0,2.008,.744,1.213,macael,M.marble)
    m.box(0,1.081,0,2.102,.088,1.304,sombra,M.marble)
    m.box(0,1.14,0,2.032,.062,1.244,macael,M.marble)
    for(const s of [-1,1])m.at(pose(0,1.166,s*-.148,s*-.103),()=>mano(m,s))
  })
  rect(u,v,2.425,1.602,1.227,a)
  rect(u,v,1.344,.84,2.743,a)
}
