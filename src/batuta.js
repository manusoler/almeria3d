import { beats, players, podium, voices } from './cuarteto.js'
import { clamp, heading, offset } from './math.js'

// Sólo la simulación mueve el reloj. El audio, los arcos, la mano y el
// indicador visual lo leen en negras, incluso cuando cambia el tempo.
const seat=-2.125
const atSeat=(x,z)=>Math.abs(x-seat)<.94 && z>-.96 && z<.189
const empty=()=>({conductor:true,playing:false,listening:false,mode:'ready',beat:0,bpm:96,camera:0,focus:-1,
  hits:0,streak:0,longest:0,tried:-1,last:-1,accent:0,hint:'',flash:0,pass:0})

function reset(s){
  const {playing,listening,bpm,focus,camera,pass}=s
  Object.assign(s,empty(),{playing,listening,bpm,focus,camera,pass:pass+1,mode:listening?'play':'ready'})
}

function mark(s){
  if(s.mode==='done')reset(s)
  s.mode='play'
  const beat=Math.min(beats-1,Math.round(s.beat))
  if(beat<=s.tried)return
  s.tried=beat
  const gap=(s.beat-beat)*60/s.bpm
  s.flash=.24
  if(Math.abs(gap)>.133){
    s.hint=gap<0?'Pronto':'Tarde'
    s.streak=0
    return
  }
  s.streak=s.last===beat-1?s.streak+1:1
  s.last=beat
  s.longest=Math.max(s.longest,s.streak)
  s.hint=Math.abs(gap)<.057?'¡A tempo!':'Bien'
  s.accent=1
  s.hits++
}

export function conduct(sim,command){
  const s=sim.roomState
  if(!s?.conductor || !s.playing)return false
  if(command==='beat' && s.listening){
    if(s.mode==='done')reset(s)
    else s.mode=s.mode==='play'?'paused':'play'
  }else if(command==='beat')mark(s)
  else if(command==='reset')reset(s)
  else if(command==='view')s.camera=(s.camera+1)%3
  else if(command==='faster' || command==='slower')
    s.bpm=clamp(s.bpm+(command==='faster'?6:-6),54,144)
  else if(command==='prevPart' || command==='nextPart'){
    const n=voices.length+1,step=command==='prevPart'?-1:1
    s.focus=(s.focus+1+step+n)%n-1
  }else return false
  return true
}

export const conducting={
  actionIcon:'music',playAt:'Batuta',watchAt:'Ensayo',
  arrivals:{Batuta:[0,podium+.25,0,.117],Ensayo:[seat,-.436,.325,.023]},
  hint:'Sube por el pasillo central para dirigir el cuarteto',
  start:empty,
  advanceMotion(s,dt){
    if(!s.playing)return
    s.accent=Math.max(0,s.accent-dt*3)
    s.flash=Math.max(0,s.flash-dt)
    if(s.mode!=='play')return
    s.beat+=dt*s.bpm/60
    if(s.beat>=beats-1e-8){
      s.beat=beats
      s.mode='done'
    }
  },
  action(s,x,z){
    if(s.playing)return s.listening?'Levantarte':'Dejar la batuta'
    if(atSeat(x,z))return 'Ver el ensayo'
    if(Math.abs(x)<1.334 && z>podium-.33 && z<podium+1.62)return 'Dirigir el cuarteto'
  },
  operate(s,sim){
    if(s.playing)Object.assign(s,empty())
    else{
      s.listening=atSeat(...sim.room.local(sim.walker.x,sim.walker.z))
      s.playing=true
      if(s.listening)s.mode='play'
    }
  },
  playView(hour,aspect,s){
    const at=(u,y,v)=>{
      const [x,z]=this.point(u,v)
      return [x,this.y+y,z]
    }
    const narrow=Math.max(1,1.48/aspect)
    let eye,target,fov
    if(s.camera===2){
      const solo=players[Math.max(0,s.focus)]
      const [x,z]=offset([solo.x,solo.z],-.298,-Math.min(3.43,(s.focus===3?2.459:1.757)*Math.max(1,.92/aspect)),solo.a)
      eye=at(x,1.766,z)
      target=at(solo.x,s.focus===3?1.244:1.427,solo.z)
      fov=.861
    }else if(s.listening){
      const k=Math.min(2.59,narrow)
      eye=s.camera?at(3.79,3.717,2.13+(k-1)*3.61):at(seat,1.246,.463)
      target=at(0,1.631,-5.921)
      fov=s.camera?.867:Math.min(1.821,.998*k)
    }else if(s.camera===1){
      eye=at(.096,2.162,podium-.124)
      target=at(0,1.386,-6.27)
      fov=clamp(2*Math.atan(.849*narrow),1.346,1.944)
    }else{
      const k=Math.min(2.94,narrow)
      eye=at(.025,2.571+.472*(k-1),-6.175+5.491*k)
      target=at(0,1.662,-5.965)
      fov=.932
    }
    return {hour,eye,target,fov,inside:true,hideActor:true,yaw:heading([eye[0],eye[2]],[target[0],target[2]])}
  }
}
