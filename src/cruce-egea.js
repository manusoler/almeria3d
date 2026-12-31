import { forecourtSteps } from './forecourt.js'
import { M } from './mesh.js'
import { enUrrutia, giroUrrutia } from './paseo-silva.js'
import { paving, ribbon, surface } from './suelo.js'

// El despiece claro gira en el desembarco de San Pedro. Las dos
// bandas de González Egea se estrechan antes de llegar al banco.
export function* cruceEgea(world){
  const angulo=giroUrrutia+Math.atan2(-1.606,22.118)
  const centro=enUrrutia(29.542,87.675)
  yield* forecourtSteps(world,[...centro,angulo],site=>{
    const fondo=0xa79e8f,claro=0xe1d6b7
    const base=[[-14.844,-2.61],[-3.62,-2.61],[-3.62,-5.013],[4.12,-5.013],[4.12,3.126],[-14.844,3.126]]
    paving(site,base,fondo,M.paving,.014,2.788,[],1.05)
    surface(site,base,.014)
    const tira=(p,w=.302)=>ribbon(site,p,w,claro,M.marble,.025)
    tira([[-14.844,-2.261],[-3.017,-2.261],[-1.331,-4.931]])
    tira([[-14.844,2.616],[-.84,2.616],[.295,2.377],[1.405,1.431],[2.473,-.193],[3.541,-2.277],[3.856,-4.934]],.55)
    tira([[-2.979,-2.126],[.146,2.296]],.356)
    for(const x of [-12.117,-8.603,-5.092])tira([[x,-2.119],[x,2.346]],.218)
  },17,131)
}
