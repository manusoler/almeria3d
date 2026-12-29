import { performer } from './actuacion.js'
import { heading, mul, point, pose, smooth, TAU } from './math.js'
import { walkLevel } from './suelo.js'
import { trajesBoda } from './trajes-boda.js'

const ciclo=3.38
export const faseBurlo=(tiempo,persona)=>(tiempo+.995-persona.retraso)%ciclo-.476

// Dos filas cortas a los lados del portón. El centro queda libre para
// la llegada desde el paso de peatones y para quien salga del atrio.
export function bodaBurlo({city,point:p,a,survey},torre){
  const fondo=survey?9.776:13.925,centro=p(0,fondo)
  const actores=[]
  const alta=(u,v,tipo,estilo,talla,retraso,giro)=>{
    const [x,z]=p(u,v),yaw=giro==null?heading([x,z],centro):giro+a
    city.prop('wall',x,z,yaw,tipo==='novia'?.35:.223,1.77*talla)
    actores.push({x,z,yaw,tipo,estilo,talla,retraso,lado:Math.sign(u)})
  }
  // En el plano local el eje del paso llega descentrado al escalón.
  alta(survey?-.847:-.978,fondo,'novia',5,.98,0,Math.PI-.234)
  alta(.819,fondo,'novio',6,1.029,0,Math.PI+.183)
  for(const s of [-1,1]){
    alta(s*2.965,fondo+(survey?.043:.277),'invitado',s<0?2:9,s<0?.961:1.021,s<0?.114:.704)
    alta(s*2.076,fondo+(survey?1.417:1.207),'invitado',s<0?1:7,s<0?1.027:.941,s<0?.492:.287)
  }
  city.bodaBurlo={centro,torre,actores,giro:a}
}

function brazo(invitado,s,t){
  const {tipo,lado}=invitado
  let ang=.183,largo=.469,x=.272
  if(tipo==='novia'){
    const wrist=[s*.082,1.096,-.314]
    return {hand:pose(...wrist,-s*.924,1.335),wrist}
  }
  if(tipo==='invitado' && s===lado){
    const antes=smooth(-.402,-.228,t)-smooth(-.228,.021,t)
    const alzar=smooth(-.256,.08,t)-smooth(.253,.841,t)
    ang+=2.453*alzar-.467*antes
    x+=.11*antes+.032*alzar
  }
  if(tipo==='novio' && s===-1){
    const saludo=smooth(.214,.617,t)-smooth(1.397,1.852,t)
    ang+=saludo*2.677
    x+=saludo*(.151+.071*Math.sin(13.167*t))
    largo-=.078*saludo
  }
  const wrist=[s*x,1.365-largo*Math.cos(ang),-.023-largo*Math.sin(ang)]
  return {wrist,hand:pose(...wrist,0,ang,.052*s)}
}

function gesto(persona,t,tiempo){
  const {lado,tipo}=persona,arroz=tipo==='invitado'
  const impulso=arroz?smooth(-.274,.079,t)-smooth(.19,.729,t):0
  const onda=Math.sin(tiempo*2.2+persona.estilo)
  const hip=[.007*onda,.951+.004*onda+.012*impulso,0]
  const torso=pose(...hip,lado*.096*impulso,-.037+.084*impulso,.018*onda)
  const head=pose(0,.613,-.026,arroz?.069*onda:lado*(.084+.219*onda),
    arroz?.158*impulso:.073+.037*onda,lado*.035)
  return {hip,yaw:0,torso,head,limbs(s){
    const z=s*lado*.066
    return {...brazo(persona,s,t),ankle:[s*.135,.088,z],foot:[s*.129,0],
      elbowPole:[.569*s,-1,.428]}
  }}
}

// El arroz abandona la palma al terminar el impulso. Su posición depende
// del tiempo de simulación, de modo que un espejo no adelanta la caída.
export function lluviaBurlo(persona,base,centro,t){
  const sale=brazo(persona,persona.lado,0)
  const [x,y,z]=point(mul(base,sale.hand),[0,-.106,0]),modelos=[]
  for(let i=0;i<7;i++){
    const a=TAU*i/7,u=t-.013*i
    if(u<0)continue
    const altura=y+(3.878+.643*Math.sin(2*a))*u-4.905*u*u
    if(altura<base[13]+.139)continue
    const d=u*(1.346+.425*Math.cos(a*3))
    modelos.push(pose(x+(centro[0]-x)*d+.876*Math.cos(a)*u,altura,
      z+(centro[1]-z)*d+.946*Math.sin(a)*u,a+u*5.61,u*4.551))
  }
  return modelos
}

export function dibujarBoda(items,people,city,camera,tiempo){
  const boda=city.bodaBurlo
  if(!boda)return
  const {centro,actores}=boda
  const d=(camera.eye[0]-centro[0])**2+(camera.eye[2]-centro[1])**2
  if(d>56**2)return
  const trajes=people.trajesBoda??=trajesBoda(people)
  for(const persona of actores){
    const {x,z,yaw,talla,tipo}=persona
    const t=faseBurlo(tiempo,persona)
    const base=pose(x,walkLevel(city,x,z),z,yaw)
    for(let i=0;i<12;i++)base[i]*=talla
    const cuerpo=gesto(persona,t,tiempo)
    const rig=trajes[tipo]||people.rigAt({x,y:base[13],z},persona.estilo)
    items.push({mesh:people.shadow,model:base,blend:true})
    performer(items,rig,tiempo,base,cuerpo)
    if(tipo==='novia'){
      items.push({mesh:trajes.velo,model:mul(base,mul(cuerpo.torso,cuerpo.head)),cast:true})
      items.push({mesh:trajes.flores,model:mul(base,pose(0,1.079,-.361,0,-.147)),cast:true})
    }
    if(tipo==='invitado' && d<29**2 && t>=0 && t<1.38){
      for(const model of lluviaBurlo(persona,base,centro,t))items.push({mesh:trajes.arroz,model})
    }
  }
}
