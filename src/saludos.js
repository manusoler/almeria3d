import { clamp, mix, mul, point, pose, smooth, unit, diff, cross } from './math.js'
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

export function arms(draw,rig,torso,s,p,time,body,chest){
  const {run,gait,jump,rise,tuck,sit,land,brace}=body,phase=body.phase+(s<0?Math.PI:0)
  const k=s<0?0:1,detail=rig.look.detail
  const sign=p.style??rig.look.index
  const idle=Math.sin(1.73*time+.34*sign+s*.657)*(1-gait)
  // The opposite knee drives forward before the heel reaches the floor.
  // Lead the contact phase by more at a sprint, keeping the wrist loose.
  const swing=-Math.cos(phase+.257+.66*run)
  const drive=-s*(p.motion?.kick||1)*gait
  const pump=-.159-.021*run+gait*(.453+.335*run)*swing+.042*idle
  const reach=.182+.624*rise+drive*(.72+.296*rise)
  const pitch=mix(mix(pump,reach,jump)-.397*land+.827*brace,.345,sit)
  const flex=.345+.143*gait+.977*run+.226*run*swing+.024*idle+.064*gait*Math.sin(phase+.29)
  const bend=mix(mix(flex,.64+.421*tuck+.172*drive,jump)+.212*land+.162*brace,1.08,sit)
  const lift=.12+.072*run+.019*idle+(.426-.283*rise)*jump+.169*land+.225*brace
  const shoulder=[rig.shoulder*s,.428+.006*Math.sin(phase+.122)*gait+.009*run*swing,.004]
  const goal=p.hands?.[k]
  const move=body.hands?.[k] || (sit?null:goal||gesture(p,s))
  const normal=pose(...shoulder,-.115*s*(1-run),pitch,s*lift)
  const fore=mul(normal,pose(0,-.29,0,-s*.134*run,bend))
  let upper=normal,lower=fore,shape=run>.73?'fist':'loose'
  let wrist
  if(move){
    const t=move.weight
    // Un gesto puede partir de otra postura, como los brazos abiertos
    // para guardar el equilibrio, en las mismas coordenadas del pecho.
    const handle=move.wristStart??point(fore,[0,-.261,0])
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
    const target=handle.map((v,i)=>mix(v,dest[i],t))
    const [elbow,hand]=joint(shoulder,target,move.pole,.29,.261)
    upper=bone(shoulder,elbow,[1,0,0])
    lower=bone(elbow,hand,[1,0,0])
    const aim=unit(diff(hand,elbow))
    // Al saludar, los dedos pasan de apuntar abajo a apuntar arriba.
    // Describir un arco hacia delante y girar la palma después de alzar
    // el brazo para que los dos ejes de la mano no queden paralelos.
    const wave=up && !across && !goal && !body.hands?.[k]
    const spin=wave?t*t:t
    const dir=aim.map((v,i)=>mix(v,up?.[i]??v,t))
    if(wave)dir[2]-=1.3*t*(1-t)
    const y=unit(dir).map(v=>-v)
    across??=[1-.89*spin,0,s*spin]
    const z=unit(cross(across,y)),x=cross(y,z)
    wrist=new Float32Array([...x,0,...y,0,...z,0,...hand,1])
    if(t>.423)shape=move.shape
  }else wrist=mul(fore,pose(0,-.261,0,s*(.14-.209*run),-.095+.069*idle-.072*gait*swing,-s*.043))
  drawArm(draw,rig,s,mul(torso,upper),mul(torso,lower))
  draw(rig.hands[shape][k],mul(torso,wrist))
  if(detail && s<0 && rig.hands.wrist){
    const wristOffset=rig.look.long?-.251:-.248
    const dial=move?.watch?mix(.57,Math.PI,move.weight):.57
    draw(rig.hands.wrist,mul(torso,mul(lower,pose(0,wristOffset,0,dial))))
  }
}
