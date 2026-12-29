import { offset } from './math.js'
import { M } from './mesh.js'
import { arboles, flores, isla, plaza, solado } from './plazas.js'
import { ribbon, walkLevel } from './suelo.js'

// La plaza del Padre Burló está en la mediana. En el plano local hay
// más distancia entre Alta y Baja, pero se conserva el eje del paseo.
const burlo={real:[1187.029,-473.46,-.1392],local:[1186,-462.41,-.119]}
const barrio='Regiones Devastadas',crema=0xe5d6bd,teja=0xab6553
function jardin(site,l,r,v,d){
  const a=v-d/2,b=v+d/2,k=.438
  isla(site,[[l+k,a],[r-k,a],[r,a+k],[r,b-k],[r-k,b],[l+k,b],[l,b-k],[l,a+k]],0x818e42,.097)
  const s=Math.sign(v)
  flores(site,[l+.68,v-s*(d/2-.404)],[Math.min(r-.63,l+4.18),v-s*(d/2-.404)],
    s>0?0xc93c58:0xf2d6c3)
}

function banco({city,a,p},x,z,giro=a){
  const lugar=p(x,z),seat=city.prop('bench',...lugar,giro,.462,.965)
  seat.y=walkLevel(city,...lugar)
  seat.neighbourhood=barrio
  seat.finish={family:'forja',paint:0x26483e}
  return {seat,access:offset(lugar,0,-1.167,giro),face:p(-3.04,-18)}
}

export function plazaBurlo(world){
  const {city}=world,real=!!city.survey
  const d=real?3.712:10.388
  const site=plaza(world,burlo,site=>{
    const {patch}=site
    const l=real?-28.567:-38,r=real?34.454:41
    solado(site,[[l+.939,-d],[r-.831,-d],[r,0],[r-.831,d],[l+.939,d],[l,0]],crema,M.paving,.019,3.719)
    // Cintas de baldosa y despieces transversales. Entre los parterres
    // quedan los dos desembarcos de la iglesia y un paso a cada extremo.
    for(const s of [-1,1]){
      const z=real?2.871:5.761
      ribbon(site,[[l+1.26,s*1.527],[r-1.09,s*1.527]],.208,teja,M.tile,.033)
      ribbon(site,[[l+1.26,s*1.36],[r-1.09,s*1.36]],.052,0xf6ebdf,M.tile,.033)
      for(const [a,b] of [[-18.27,-9.6],[5.41,12.493],[15.531,24.163]])
        jardin(site,a,b,s*z,real?1.38:6.317)
    }
    for(const u of [-21.39,-5.052,1.555,13.964,28.994]){
      patch(u,0,.172,d*1.976,teja,M.tile,.038)
      patch(u,0,1.219,1.219,teja,M.tile,.051,1.2,Math.PI/4)
      patch(u,0,.965,.965,crema,M.paving,.057,1.2,Math.PI/4)
    }
    arboles(site,[[-23.94,-2.62,6.773],[-10.426,2.784,6.688],[6.852,2.936,7.36],
      [16.794,2.85,7.419],[22.87,2.812,6.919],[31.469,2.401,7.12]])
    if(!real){
      for(const s of [-1,1]){
        arboles(site,[[-16,s*6.264],[-11.404,s*6.264],[8.745,s*6.264,9.487,'palm'],
          [18.76,s*6.264],[22.803,s*6.264],[-28,s*7.85],[35,s*7.438]])
        jardin(site,-34.799,-25.23,s*6.323,5.17)
        jardin(site,29.784,37.92,s*6.323,5.17)
      }
    }
    banco(site,-7.327,2.738)
    banco(site,3.511,-2.794,site.a+Math.PI)
    banco(site,26.542,-2.686,site.a+Math.PI)
  },48)
  return {...banco(site,3.532,2.779),p:site.p}
}
