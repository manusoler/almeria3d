import { performer } from './actuacion.js'
import { noteAt, players, podium, score, stage } from './cuarteto.js'
import { clamp, mix, mul, point, pose, smooth, TAU } from './math.js'

// La vara se desliza sobre un punto del encordado. Mango, dedos y
// muñeca se calculan a partir de ese mismo sistema de coordenadas.
export function stringPose(s,i,time){
  const cello=i===3,size=cello?2.037:i===2?1.128:1
  const n=noteAt(s,i),moving=s.mode==='play'
  const t=clamp((s.beat-n.start)/n.length,0,1)
  const stroke=n.bow*(2*mix(t,smooth(0,1,t),.376)-1)
  const wave=Math.sin(TAU*(s.beat/6+.08*i))
  const breath=.009*Math.sin(time*1.918+i)
  const hip=[0,.557,.019],yaw=cello?0:-.118
  const lean=(cello?-.242:-.116)+.028*wave+breath-.025*s.accent
  const torso=pose(...hip,yaw,lean,.042*wave)
  const head=pose(0,.614,-.019,cello?.159:-.314,cello?.051:-.081,cello?.019:.182)
  const instrument=cello?
    mul(pose(.012,.627,-.332,0,0,.218),pose(0,0,0,0,1.942,Math.PI)):
    pose(-.194,1.028+breath,-.236,-.711+.022*wave,-.027+.038*wave,-.273)
  const before=score[i][n.start*2-1]||n
  const pitch=mix(before.pitch,n.pitch,smooth(0,.122,s.beat-n.start))
  const tilt=(pitch-(cello?43:i===2?57:i===1?64:71))*.011
  const path=mul(instrument,pose(0,.0602*size,-.009*size,0,0,(cello?Math.PI:0)+tilt))
  const bow=mul(path,pose((cello?.239:.294)+stroke*(cello?.156:.192),0,0))
  const shift=Math.min(.07,Math.max(0,tilt)*.64)+(moving?.0027*Math.sin(32*time):0)
  const finger=mul(instrument,pose((cello?.016:-.016)*size,.025*size,(-.256+shift)*size))
  return {hip,yaw,torso,head,model:instrument,bow,size,limbs(side){
    const hand=side>0?mul(bow,pose(.011,.013,.012)):finger
    const wrist=point(hand,side>0?[.014,.016,.046]:cello?[.049,-.003,.061]:[-.034,-.034,.036])
    return {hand,wrist,grip:true,elbowPole:side>0?[.811,-.79,.366]:[-.17,-1,.21],
      ankle:[side*(cello?.263:.154),.088,side>0?-.521:-.412],foot:[side*(cello?.286:.139),0]}
  }}
}

// Compás ternario. Primero baja, después abre hacia la derecha y recoge
// arriba para la entrada siguiente. Un acento amplía el gesto de ambas manos.
export function batonPose(s,time){
  const beat=s.beat%3,accent=s.accent
  const active=s.mode==='play',rest=s.mode==='done'
  const path=[[.118,1.166,-.382,-.217],[.287,1.332,-.358,.117],[.473,1.245,-.366,-.094],
    [.394,1.434,-.391,.334],[.194,1.592,-.353,.626],[.122,1.509,-.392,.38],[.118,1.166,-.382,-.217]]
  const i=Math.floor(2*beat)
  const hand=active?path[i].map((x,j)=>mix(x,path[i+1][j],smooth(0,1,beat*2-i))):rest?[.371,1.039,-.287,-.653]:path[4]
  const toward=s.focus<0?0:players[s.focus].x/2.65
  const swing=Math.sin(time*1.836),lean=swing*.016-.113-accent*.095
  const hip=[.029*swing,.939,-.027],yaw=toward*.163
  const torso=pose(...hip,yaw,lean,.038*toward)
  const head=pose(0,.62,-.016,.291*toward,-.031+.038*accent)
  const baton=pose(hand[0]+.046*toward,hand[1]-.042*accent,hand[2]-.052*accent,-.31+.578*toward,hand[3]-.145*accent)
  return {hip,yaw,torso,head,baton,first:s.camera===1,limbs(side){
    const left=side<0
    const high=active?Math.cos((s.beat+.73)*TAU/3):rest?-1:1
    const hand=left?pose(-.349-.05*accent,1.284+.129*high+.078*accent,-.373-.054*high,0,1.24,.217):baton
    const wrist=point(hand,left?[0,0,0]:[.015,0,.056])
    return {hand,wrist,grip:!left,elbowPole:[.624*side,-.843,.025],
      ankle:[side*.168,.091,side*.075],foot:[.248*side,0]}
  }}
}

export function drawQuartet(items,rigs,parts,camera){
  const {room,roomState:s,time}=camera
  const frame=(u,y,v,a)=>{
    const [x,z]=room.point(u,v)
    return pose(x,room.y+stage+y,z,room.yaw+a)
  }
  for(const [i,{style,x,z,a}] of players.entries()){
    const root=frame(x,0,z,a),p=stringPose(s,i,time)
    performer(items,rigs[style],time,root,p)
    const model=mul(root,p.model)
    for(let j=0;j<12;j++)model[j]*=p.size
    items.push({mesh:i===3?parts.cello:parts.violin,model,cast:true},
      {mesh:parts.bow,model:mul(root,p.bow),cast:true})
    if(i===3){
      const [u,h,v]=point(p.model,[0,0,.177*p.size])
      const pin=mul(root,pose(u,0,v))
      pin[5]=h
      items.push({mesh:parts.pin,model:pin,cast:true})
    }
  }
  if(s.playing && s.camera!==2){
    const root=frame(0,.094,podium,0),p=batonPose(s,time)
    if(s.listening)p.first=false
    performer(items,rigs[s.listening?11:0],time,root,p)
    items.push({mesh:parts.baton,model:mul(root,p.baton),cast:true})
  }
}
