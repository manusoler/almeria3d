import { dibujarAmarres } from './amarres-club.js'
import { offset, pose, mul, TAU, len2 } from './math.js'
import { SURFACE } from './terrain.js'
import { bulkCarrier, ferry, trawler, yacht, radar, wake, waterShadow } from './barcos.js'
import { drawVoyage, faluca } from './faluca.js'
import { drawCranes, terminal } from './granel.js'

// Las dos cartas tienen espigones y líneas de costa diferentes. Se comprueba
// la manga y la eslora antes de fondear, también con un extracto propio.
function afloat(sea,x,z,yaw,w,d){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const nx=Math.ceil(w/2),nz=Math.ceil(d/2)
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
    const u=w*(i/nx-.5),v=d*(j/nz-.5)
    if(sea.type(x+c*u-s*v,z+s*u+c*v)!==SURFACE.sea)return false
  }
  return true
}

// Dos bordos paralelos enlazados por viradas semicirculares. La distancia
// recorrida se mide sobre la curva para mantener la velocidad en los giros.
export function sailing(route,time){
  const {x,z,angle,half,radius,speed,start}=route
  const side=half*2+Math.PI*radius
  let d=(start+half+time*speed)%(side*2)
  if(d<0)d+=side*2
  const back=d>=side
  if(back)d-=side
  const turn=Math.max(0,d-half*2)/radius
  const u=turn?half+radius*Math.sin(turn):d-half
  const v=-radius*Math.cos(turn)
  const [a,b]=offset([x,z],back?-u:u,back?-v:v,angle)
  const yaw=angle+TAU/4+turn+(back?Math.PI:0)+(speed<0?Math.PI:0)
  return {x:a,z:b,yaw}
}
function waterway(sea,r){
  const length=r.half*4+TAU*r.radius
  for(let d=0;d<length;d+=3){
    const {x,z,yaw}=sailing(r,d/Math.abs(r.speed))
    if(!afloat(sea,x,z,yaw,10,19))return false
  }
  return true
}
export function* prepareBay(world){
  const sea=world.city.land
  const bay=world.bay={boats:[],models:new Map()}
  const dock=terminal(world,afloat)
  if(dock){
    bay.cranes=dock.cranes
    bay.boats.push(dock.boat)
  }
  yield
  function moor(x,z,yaw,kind,color=0){
    const ship=kind==='ferry',fishing=kind==='fishing'
    if(!afloat(sea,x,z,yaw,ship?29:fishing?8:6,ship?154:fishing?23:15))return
    bay.boats.push({x,z,yaw,kind,color,phase:x*.37+z*.073})
    return true
  }
  moor(-141,1060,.46,'ferry')
  moor(-561,935,.45,'ferry',1)
  moor(-1097,1052,-1.34,'ferry',1)
  if(world.city.survey){
    const yaw=-.5623
    for(const [u,v,a,c] of [[-53,8,1.57,0],[-25,8,1.57,1],[9,16,0,2],[18,16,0,0],[34,16,0,1],[44,16,0,0]]){
      moor(...offset([-1707.8,555.1],u,v,yaw),yaw+a,'fishing',c)
    }
  }
  // Veleros a la boya. Dejar libres el canal de entrada y los pantalanes.
  for(const [x,z,n] of [[559,1110,8],[607,1147,5],[644,1237,9],[697,1277,9],[753,1319,8]]){
    for(let i=0;i<n;i++){
      const p=offset([x,z],(i-n*.5)*6.82,Math.sin(i*7+x)*1.44,.634)
      moor(...p,.67+Math.sin(z+7*i)*.116,'moored',i%2)
    }
  }
  yield
  for(const [x,z,angle,half,radius,speed,start,color] of [
    [18,1224,.02,100,51,3.54,-89,1],
    [-2510,1488,-.226,138,63,-4.29,11,0],
    [983,1572,.686,146,64,3.31,-7,0],
    [1382,1891,.66,119,51,-3.96,9,1],
    [1913,2287,.69,146,55,4.2,46,0],
    [2371,2704,.69,189,63,-3.73,-114,1],
    [5338,1654,-.52,158,56,-4.03,29,0],
    [6056,1339,-.333,146,57,3.67,-12,1],
    [6636,1044,-.426,162,69,-4.25,84,0]
  ]){
    const route={x,z,angle,half,radius,speed,start}
    // Si cambia la orilla, probar más al sur.
    for(let i=0;i<8;i++,route.z+=52){
      if(!waterway(sea,route))continue
      bay.boats.push({kind:'sail',route,color,phase:x*.0211+z*.057})
      break
    }
    yield
  }
}

// Sólo se suben los modelos que llega a ver alguna cámara. La pose depende
// del tiempo de la partida, también al pausar y al dibujar los retrovisores.
export function drawBay(world,list,{eye,time=0,zoom=1,voyage},dx,dz,cutoff){
  const {renderer,bay:{boats,models}}=world
  const low=renderer.quality===0 || !renderer.gl
  function cached(key,make){
    if(!models.has(key))models.set(key,renderer.upload(make()))
    return models.get(key)
  }
  if(voyage)drawVoyage(list,cached,voyage,time,eye)
  const exhibit=world.city?.litoral?.exhibit
  if(exhibit){
    const dist=len2(exhibit.x-eye[0],exhibit.z-eye[2])
    if(dist<514){
      const detail=dist<(low?92:153)*zoom
      list.push({mesh:cached('faluca'+detail,()=>faluca(detail)),model:exhibit.model,cast:dist<96})
    }
  }
  if(world.city?.amarresClub)dibujarAmarres(world.city.amarresClub,list,cached,eye,time,zoom,low,dx,dz,cutoff)
  if(world.bay.cranes)drawCranes(world.bay.cranes,list,cached,eye,time,zoom,low,dx,dz,cutoff)
  for(const boat of boats){
    const {kind,color,phase,route}=boat,bulk=kind==='bulk',ship=kind==='ferry'||bulk,fishing=kind==='fishing'
    const {x,z,yaw}=route?sailing(route,time):boat
    const u=x-eye[0],v=z-eye[2],dist=len2(u,v)
    const far=(ship?2800:route?1620:581)*(low?.76:1)*Math.min(zoom,1.73)
    if(dist>far || (dist>143 && u*dx+v*dz<dist*cutoff-(ship?103:22)))continue
    const detail=dist<(ship?423:route?274:146)*(low?.62:1)*zoom
    const wave=time*1.257+phase, swell=time*.803+phase*.28
    const heave=Math.sin(wave)*(ship?.053:route?.124:.066)
    const pitch=Math.sin(swell)*(ship?.0017:route?.031:.014)
    const roll=Math.sin(wave+.87)*(ship?.007:route?.043:.032)+(route?.111*Math.sin(yaw+.37):0)
    const model=pose(x,heave,z,yaw,pitch,roll)
    const key=kind+color+(detail?'near':'far')
    const mesh=cached(key,()=>bulk?bulkCarrier(detail):ship?ferry(detail,color):fishing?trawler(detail,color):yacht(detail,!!route,color))
    list.push({mesh,model,cast:dist<(ship?219:107),far})
    if(ship && detail){
      const base=bulk?pose(0,24.844,44.697,time*1.673):pose(0,34.83,-36.64,time*1.97+phase)
      list.push({mesh:cached('radar',radar),model:mul(model,base),cast:dist<153})
    }
    if(route && dist<519)list.push({mesh:cached('wake',wake),model:pose(x,.058,z,yaw),far})
    if(detail){
      const shade=pose(x,.067,z,yaw)
      if(bulk)for(const i of [0,2,8,10])shade[i]*=.773
      list.push({mesh:cached(ship?'shipShade':fishing?'trawlerShade':'boatShade',()=>waterShadow(ship,fishing)),
        model:shade,blend:true})
    }
  }
}
