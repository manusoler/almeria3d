import { basisF, clamp, mix, mulLocal, point, pose, poseF, smooth, unit, unit3, diff, cross } from './math.js'
import { joint, bone } from './transfer.js'
import { drawArm } from './limbs.js'

// Wrist targets in the chest's coordinate system, independent of how the
// speaker is oriented on the pavement. The poles keep the elbows out.
function gesture(p,s){
  const k=p.gesture || 0
  if(k<.001)return
  const t=p.elapsed||0
  if(p.style===10){
    if(s>0)return {pos:[.242+.031*Math.sin(t*5),.542+.022*Math.sin(t*8.15),-.233],
      pole:[.821,-.86,-.11],shape:'point',up:[.13,1,.122],weight:k}
    return {pos:[-.342,.201,-.324],pole:[-.625,-1,.212],shape:'loose',weight:k*.72}
  }
  if(p.style===11){
    // Primero sube la muñeca izquierda. Al girar la palma hacia abajo,
    // mantener el dorso y la esfera orientados hacia los ojos.
    const hurry=1-smooth(1.569,2.185,t)
    if(s<0)return {pos:[-.248+.226*hurry,.224+.142*hurry,-.381],pole:[-.925,-.9,.384],
      up:[hurry,-.3+.326*hurry,-.56+.657*hurry],across:[1-k,-k,-.38*k-4*k*(1-k)],shape:'loose',weight:k,watch:true}
    // Dos toques con el índice. Separar la yema en la dirección
    // normal al cristal mientras la muñeca izquierda está quieta.
    const weight=k*smooth(.063,.535,t)
    const tap=.5+.5*Math.cos(clamp((t-.535)/1.034,0,1)*4*Math.PI)
    return {pos:[.315-.205*hurry,.284+(.195+.026*tap)*hurry,-.328+(.007+.019*tap)*hurry],
      pole:[.91,-.42,.225],shape:hurry>.5?'point':'open',
      up:[-.91,-.44,-.28],across:[1-weight,weight,.21*weight-4*weight*(1-weight)],weight}
  }
  if(p.style===12){
    // Five emphatic beats. The two arms alternate instead of moving as
    // a mirror pair, with a small anticipation before each high point.
    const u=clamp((t-.192)/2.478,0,1)
    const v=Math.sin(u*Math.PI*5)*s
    return {pos:[s*(.325+.068*v),.564+.195*v,-.236+.109*v],
      pole:[s*.938,-.884,.198],shape:'fist',weight:k,
      up:[-s*.172,.884,-.287]}
  }
  if((p.style===13 || p.style===16) && s<0){
    // La muñeca inicia el saludo y la palma la sigue un instante después.
    const wave=t*(p.style===13?10.3:12.01)
    return {pos:[-.314+.041*Math.sin(wave+.48),.52+.071*Math.sin(t*3.2),-.213],
      pole:[-.873,-.95,.069],shape:'open',weight:k,up:[Math.sin(wave)*.478,1,-.106]}
  }
  if(!p.entry && s<0)return {pos:[-.316+.027*Math.sin(t*11.286+.42),.546,-.222],pole:[-.858,-1,.224],
    shape:'open',weight:k,up:[Math.sin(t*11.286)*.528,1,-.16]}
}

export function greetingPosture(p){
  const k=p.gesture||0,t=p.elapsed||0
  if(!k)return [0,0,0,0]
  if(p.style===10)return [.054*k,.026*k,-.079*k*Math.sin(t*7.42),.075*k]
  if(p.style===11){
    const u=k*(1-smooth(1.57,2.025,t))
    return [.118*u,-.086*u,-.805*u,-.043*k]
  }
  if(p.style===12){
    const rhythm=Math.sin((t-.192)*Math.PI*5/2.478)*k
    return [.137*rhythm,-.053*k,.011+.05*k,-.084*rhythm]
  }
  return [-.094*k,-.024*k,.101*Math.sin(t*6.842)*k,.103*k]
}

// Primero acompañar la zancada. Al buscar apoyo en el suelo,
// mantener el codo y la palma en el lado libre del paragolpes.
function apoyarBrazo(limite,normal,fore,shoulder,target,pole,t){
  if(t<.74){
    // La diferencia de los dos ejes del brazo señala el lado por el
    // que ya estaba doblado el codo en el instante del impacto.
    const inicial=unit3(fore[4]-normal[4],fore[5]-normal[5],fore[6]-normal[6])
    const u=smooth(0,.74,t)
    for(let i=0;i<3;i++)inicial[i]=mix(inicial[i],pole[i],u)
    pole=inicial
  }
  if(!limite)return pole
  const {x,y,z,d}=limite
  const extra=.19-d-x*target[0]-y*target[1]-z*target[2]
  if(extra>0){
    target[0]+=extra*x
    target[1]+=extra*y
    target[2]+=extra*z
  }
  const espacio=d+x*shoulder[0]+y*shoulder[1]+z*shoulder[2]
  const f=.88*(1-smooth(.067,.37,espacio))*smooth(.32,.93,t)
  return f?[pole[0]+x*f,pole[1]+y*f,pole[2]+z*f]:pole
}

export function arms(draw,rig,torso,s,p,time,body,chest){
  const {run,gait,jump,rise,tuck,sit,land,brace}=body,phase=body.phase+(s<0?Math.PI:0)
  const k=s<0?0:1,detail=rig.look.detail
  const sign=p.style??rig.look.index
  const idle=Math.sin(1.73*time+.34*sign+s*.657)*(1-gait)
  // El brazo sigue a la rodilla contraria. La flexión del codo y el
  // giro de la muñeca se retrasan respecto al avance del hombro.
  const frente=body.frente??1
  const giro=phase+.24+.572*run,swing=-Math.cos(giro)*frente
  const avance=gait*swing,lag=gait*Math.sin(giro)*frente
  const drive=-s*(p.motion?.kick||1)*gait
  const pump=-.159+.071*run+(.435+.295*run)*avance+.042*idle
  const reach=.182+.624*rise+drive*(.72+.296*rise)
  const pitch=mix(mix(pump,reach,jump)-.397*land+.827*brace,.345,sit)
  const flex=.345+.118*gait+1.121*run+.024*idle+(.159+.039*run)*avance-(.107-.041*run)*lag
  const bend=mix(mix(flex,.64+.421*tuck+.172*drive,jump)+.212*land+.162*brace,1.08,sit)
  // Abrir el brazo del lado del giro. Al cambiar de dirección o
  // recoger los pies hay que dejar sitio para las dos rodillas.
  const m=p.motion,lado=m?.giroPaso||0,paso=p.stance?.move
  const fija=lado || m?.vistaFija
  let extra=0
  if(fija){
    const sigue=(.137+.21*run)*smooth(.014,.46,s*lado)
    const cruza=(.181+.22*run)*smooth(.009,.63,Math.abs(Math.sin(m.direction)))
    extra=Math.max(sigue,cruza)
  }
  if(paso){
    const abre=fija ? .123 : .046
    extra=Math.max(extra,abre*Math.sin(Math.PI*paso.t/paso.span)*paso.peso*(1-(p.stance.release||0)))
  }
  if(fija)extra+=.056*run*Math.abs(Math.sin(.5*m.direction))
  // La mano interior se separa de la pierna al inclinarse en una curva.
  if(m?.bank)extra=Math.max(extra,-s*m.bank*.53)
  const lift=extra+.12+.06*gait+.12*run-(.023+.046*run)*avance+.019*idle+
    (.426-.283*rise)*jump+.169*land+.225*brace
  const shoulder=[rig.shoulder*s,.428+.008*lag+.012*run*swing,.004-(.011+.012*run)*avance]
  const goal=p.hands?.[k]
  const move=body.hands?.[k] || (sit?null:goal||gesture(p,s))
  // Con la mano ya en su destino no hace falta montar el brazo de partida.
  const final=move?.weight===1
  const normal=final?null:poseF(shoulder[0],shoulder[1],shoulder[2],-s*(.115+.006*run),pitch,s*lift)
  // Separar la mano al pasar junto al muslo y recogerla al subir.
  const inward=(.043+.06*swing+.166*Math.min(0,lag))*run
  const fore=final?null:mulLocal(normal,poseF(0,-.29,0,-s*inward,bend))
  let upper=normal,lower=fore,shape=run>.73?'fist':'loose'
  let wrist
  if(move && (!body.caida || move.weight)){
    const t=move.weight
    // Un gesto puede partir de otra postura, como los brazos abiertos
    // para guardar el equilibrio, en las mismas coordenadas del pecho.
    const handle=final?null:move.wristStart??point(fore,[0,-.261,0])
    // El bote está medido desde el suelo. Deshacer el giro del pecho
    // evita que la inclinación o la flexión de rodillas desvíe las manos.
    let {pos:dest,up,across}=move
    if(goal || move.absolute){
      const local=v=>[0,4,8].map(i=>chest[i]*v[0]+chest[i+1]*v[1]+chest[i+2]*v[2])
      dest=local(diff(dest,[chest[12],chest[13],chest[14]]))
      const g=move.grip
      if(g){
        up=local([-g[4],-g[5],-g[6]])
        across=local([g[0],g[1],g[2]])
      }
    }
    const target=final?dest.slice():[mix(handle[0],dest[0],t),mix(handle[1],dest[1],t),mix(handle[2],dest[2],t)]
    const pole=body.caida?apoyarBrazo(body.limite,normal,fore,shoulder,target,move.pole,t):move.pole
    const [elbow,hand]=joint(shoulder,target,pole,.29,.261)
    upper=bone(shoulder,elbow,[1,0,0],basisF)
    lower=bone(elbow,hand,[1,0,0],basisF)
    const dir=unit3(hand[0]-elbow[0],hand[1]-elbow[1],hand[2]-elbow[2])
    // Al saludar, los dedos pasan de apuntar abajo a apuntar arriba.
    // Describir un arco hacia delante y girar la palma después de alzar
    // el brazo para que los dos ejes de la mano no queden paralelos.
    const wave=up && !across && !goal && !body.hands?.[k]
    const spin=wave?t*t:t
    if(up)for(let i=0;i<3;i++)dir[i]=mix(dir[i],up[i],t)
    if(wave)dir[2]-=1.3*t*(1-t)
    const y=unit3(-dir[0],-dir[1],-dir[2],dir)
    across??=[1-.89*spin,0,s*spin]
    const z=unit(cross(across,y)),x=cross(y,z)
    wrist=basisF(x,y,z,hand)
    if(t>.423)shape=move.shape
  }else wrist=mulLocal(fore,poseF(0,-.261,0,s*(.14-.209*run),-.095+.069*idle-.072*avance-.074*lag,-s*.043))
  // Para situar el reloj todavía hace falta el antebrazo local.
  let watch
  if(detail && s<0 && rig.hands.wrist){
    const wristOffset=rig.look.long?-.251:-.248
    const dial=move?.watch?mix(.57,Math.PI,move.weight):.57
    watch=mulLocal(torso,mulLocal(lower,poseF(0,wristOffset,0,dial)))
  }
  drawArm(draw,rig,s,mulLocal(torso,upper),mulLocal(torso,lower))
  draw(rig.hands[shape][k],mulLocal(torso,wrist))
  if(watch)draw(rig.hands.wrist,watch)
}
