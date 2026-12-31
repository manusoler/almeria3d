import { forecourtSteps } from './forecourt.js'
import { M, UP } from './mesh.js'
import { enUrrutia, giroUrrutia } from './paseo-silva.js'
import { surface } from './suelo.js'

// La banda oscura se estrecha al llegar a la casa azul. Muestrear
// también los bordes de cada losa para salvar el cambio de pendiente.
export function* baldosasUnion(world){
  yield* forecourtSteps(world,[...enUrrutia(-21,0),giroUrrutia],function* (site){
    const {m,on}=site
    const centro=x=>x<6?1.563-x*.095:.993-(x-6)*.054
    const punto=(x,d,y=.024)=>on(x,centro(x)+d,y)
    function losa(x,u,a,b,c,y,material=M.paving){
      m.quad(punto(x,a,y),punto(u,a,y),punto(u,b,y),punto(x,b,y),c,material,
        [x*.365,a*.365,u*.365,b*.365],UP)
    }
    const n=64,l=-18.927,paso=36.992/n
    for(let i=0;i<n;i++){
      const x=l+i*paso,u=x+paso
      losa(x,u,-.591,.591,i%10===0?0xc0ad99:0x85848a,.024)
      for(const s of [-1,1]){
        const a=s*.591,b=s*1.214
        losa(x,u,Math.min(a,b),Math.max(a,b),0xcfbeab,.024)
      }
      if(i%20===5){
        losa(x+.053,u-.053,-.233,.233,0x454239,.046,M.metal)
        for(let j=0;j<8;j++){
          const a=x+.078+j*.055
          losa(a,a+.021,-.231,.231,0xa59989,.056,M.metal)
        }
      }
      if(i%16===15)yield
    }
    const borde=[l,6,l+36.992]
    surface(site,[...borde.map(x=>[x,centro(x)-1.214]),...borde.reverse().map(x=>[x,centro(x)+1.214])],.024)
  },21,146)
}
