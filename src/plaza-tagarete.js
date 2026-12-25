import { M } from './mesh.js'
import { offset } from './math.js'
import { arboles, flores, isla, plaza, rueda, solado } from './plazas.js'
import { tagarete } from './plazas-plan.js'
import { ribbon } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

// Los bancos dan al interior de la plaza, con el paso por detrás hacia
// Locomotora y por delante hacia Ferrocarril. En el plano local la esquina
// es triangular y la segunda pareja se acerca a la primera.
function tertulia(site,borde){
  const {city,tree,p}=site,real=city.survey
  solado(site,borde,0xe1c6a9,M.paving,.021,2.185)
  ribbon(site,borde,.274,0xb55e40,M.tile,.046,true)
  const saleta=real?[[-5.37,-5.216],[5.574,-5.214],[5.606,5.386],[-5.37,5.239]]:
    [[-.96,-5.42],[6.62,-5.421],[-.286,1.016],[-5.62,5.059],[-7.576,5.059],[-4.343,-2.496]]
  solado(site,saleta,0xf2deb3,M.tile,.042,2.276)
  ribbon(site,saleta,.128,0x904635,M.brick,.063,true)
  const alcorques=real?[[-5.968,-5.76],[-5.889,5.776],[6.672,-5.911],[6.783,5.425],
    [6.816,.533],[-6.141,.267],[.142,-6.57],[.06,6.615],[10.136,3.546],[9.839,-2.686]]:
    [[-4.481,-4.785],[5.196,-6.355],[-6.968,1.888],[-5.976,7.036],[9.852,-5.659]]
  for(const [i,[x,z]] of alcorques.entries()){
    isla(site,rueda(x,z,.872,12),0x926439,.053)
    arboles(site,[[x,z,7.1+site.rng()*2.855]],i%3?'redonda':'extendida')
  }
  if(real){
    for(const s of [-1,1]){
      tree(s*3.746,2.768,'bench',.87,-s*Math.PI/2)
      tree(s*3.746,-2.297,'bench',.87,-s*Math.PI/2)
      for(const z of [-3.964,3.829])tree(s*5.833,z,'lamp',4.634)
      flores(site,[8.316,s*2.311],[8.216,5.173*s],0xd24d68)
    }
    tree(.603,3.931,'bench',.87)
  }else{
    tree(4.029,-3.96,'bench',.84,-2.368)
    tree(-4.02,2.718,'bench',.84,.896)
    tree(-3.113,-6.027,'lamp',4.511)
    tree(-9.056,6.926,'lamp',4.469)
  }
  const x=real?-.264:-.398,z=real?-3.675:-3.513
  const seat=tree(x,z,'bench',.884,Math.PI)
  const acceso=p(x,z+1.062)
  if(!seat)return
  seat.neighbourhood='Ciudad Jardín'
  vistaBarrio(city,'Ciudad Jardín',{key:'Tagarete',description:'El banco del Tagarete',
    seat,access:acceso,face:offset(acceso,7.779,6.24,seat.yaw),pitch:.045,hour:17.751,
    aliases:['El Tagarete','calle Locomotora','Ferrocarril','Leandro Fernández de Moratín','plazoleta'],
    activityInfo:{group:'cafe',icon:'bench',title:'Sentarse en el Tagarete',venue:'Plazoleta · Ciudad Jardín',
      hint:'Descansa a la sombra en la plazoleta entre las calles Locomotora y Ferrocarril.',
      aliases:'banco tertulia vecinos'}})
}

export function plazaTagarete(world){
  return plaza(world,tagarete,tertulia,19,201)
}
