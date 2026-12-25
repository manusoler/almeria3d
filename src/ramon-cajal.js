import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { cafePair, parasol, table } from './merenderos.js'
import { freeTable } from './terraza.js'
import { ribbon } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { arboles, flores, isla, plaza, rueda, senda, solado, visita } from './plazas.js'
import { ramonCajal } from './plazas-plan.js'

const hueso=0xf5ebca,verde=0x31796d,teja=0xc37853

// Las losetas se nivelan mesa a mesa para no escalonar todo el tránsito
// entre los portales. La silla de la visita queda al lado del paseo.
function merienda(site){
  const {m,a,p,h,y,rect,prop,city}=site
  let seat
  for(let i=0;i<5;i++){
    const u=i*4.209-3.642,v=-6.791,base=h(u,v)+.083
    const pareja=i%2===0,tono=pareja?hueso:verde
    m.at(pose(u,base,v),()=>{
      m.box(0,-.137,0,1.538,.274,2.351,0xd2a77e,M.paving)
      table(m,verde,0,1)
      parasol(m,.724,0,0,1.827,3.126,tono)
    })
    city.addStep(...p(u,v),1.538,2.351,a,y+base)
    rect(u,v,.976,2.042,pareja?1.563:.977)
    prop(u+.724,v,.066,3.094)
    if(pareja)cafePair(city,p(u,v),y+base,a,i+2,i*1.14)
    else seat=freeTable(city,p(u,v),y+base,a)
  }
  const access=seat.cafe.stand
  vistaBarrio(city,'Cortijo Grande',{key:'CafeCajal',description:'Café en Ramón y Cajal',
    seat,access,face:offset(access,7.36,4.61,seat.yaw),pitch:.147,hour:15.237,
    aliases:['terraza','merienda','cafetería','sombrillas'],
    activityInfo:{group:'cafe',icon:'cafe',title:'Tomar un café en Ramón y Cajal',venue:'Cortijo Grande',
      hint:'Siéntate en la terraza de la plaza, frente a la arboleda.',aliases:'desayunar terraza merienda'}})
}

function arboleda(site,borde){
  const {tree,city}=site,real=!!city.survey
  const sur=real?28.15:19.39,norte=real?-25.943:-19.023,oeste=real?-37.442:-33.326
  solado(site,borde,0xe2d2b9,M.paving,.014)
  ribbon(site,borde,.177,teja,M.brick,.029,true)
  const bosque=[[oeste,norte],[oeste,real?sur:17.721],[-31.67,sur],[-24.263,sur],[-22.938,7.13],
    [-25.434,.426],[-23.013,-5.581],[-23.061,norte]]
  isla(site,bosque)
  isla(site,[[-18.968,norte],[-8.336,norte],[-8.516,-11.735],[-12.6,-6.321],[-18.912,-6.221]])
  isla(site,[[-18.947,7.437],[-12.524,7.471],[-8.147,10.971],[-8.256,sur],
    [-18.947,sur]])
  for(const x of [oeste+2.142,-25.936,-16.347,-10.913]){
    for(let i=0;i<7;i++){
      const z=norte+2.19+i*(sur-norte-4.726)/6
      if(Math.abs(z)<7.46 && x>-31)continue
      arboles(site,[[x+site.rng()*1.47-.71,z+site.rng()*1.675-.832,8.837+site.rng()*2.147]],
        i%3===0?'redonda':'extendida')
    }
  }
  if(real)for(const z of [-19.68,-9.41,2.071,13.07,21.88])arboles(site,[[-30.812,z]],'jacaranda',9.17)
  for(const d of [-1,1]){
    flores(site,[-17.63,d*8.15],[-11.555,d*8.397],d<0?0xea739c:0xed963a)
    for(const z of [8.44,15.137])tree(-23.66,z*d,'bench',.911,Math.PI/2)
    for(const x of [-16.158,-10.243])tree(x,d*4.478,'bench',.884,d>0?0:Math.PI)
  }
  for(const [x,z] of [[-18.75,-13.57],[-19.616,6.651],[-5.787,-3.78],[14.163,3.014],[20.33,-6.64],
    [-20.01,17.672],[-26.278,-4.76]])tree(x,z,'lamp',5.942)
  senda(site,[[-20.74,norte-1.621],[-20.851,-8.351],[-21.974,.124],[-20.949,8.37],[-20.902,sur+1.073]],
    3.024,0xefddb6,M.tile,.033,teja)
  senda(site,[[-22.392,.166],[-7.421,.847],[25.298,.788]],3.638,0xf0ddbb,M.tile,.047,teja)
  for(const u of [-3.366,4.55,12.37,19.18]){
    isla(site,rueda(u,6.87,1.356,16),0x6f934a,.074)
    arboles(site,[[u,6.87,6.553+site.rng()*1.5]],'jacaranda')
    tree(u-2.536,6.131,'bench',.878)
  }
  if(!real){
    for(const u of [1.894,11.67,22.621])for(const v of [-16.416,17.483])
      arboles(site,[[u,v,7.88]],'redonda')
  }
  merienda(site)
  visita(site,'Cortijo Grande','Cajal','Plaza Ramón y Cajal',[-16.782,1.917],[6.274,-3.142],-.068,16.176,
    ['plaza Santiago Ramón y Cajal','calle Lentisco','arboleda'])
}

export function plazaCajal(world){
  return plaza(world,ramonCajal,arboleda,55,289)
}
