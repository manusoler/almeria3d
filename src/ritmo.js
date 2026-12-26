// Deadlines follow the display clock. Keeping the fractional error avoids
// cutting e.g. a 30 fps target to 24 fps on a 144 Hz screen.
export class FramePacer {
  constructor(){this.reset()}
  reset(){
    this.next=0
    this.limit=0
    this.lastAction=null
    this.idle=false
  }
  wake(){this.lastAction=null}
  due(now,mode,active){
    if(active || this.lastAction===null)this.lastAction=now
    const age=now-this.lastAction
    const idle=age>=6000 && (mode==='auto'||mode==='eco')
    const limit=mode==='free'?Infinity:mode==='eco'?(idle?15:30):
      idle?(age>=60000?15:30):60
    const change=limit!==this.limit
    this.idle=idle
    this.limit=limit
    if(!change && now+.65<this.next)return false
    const period=1000/limit
    if(change || now-this.next>=period)this.next=now
    this.next+=period
    return true
  }
}

export function inMotion(sim,keys){
  const seat=sim.player.bench?.seat
  const hop=sim.rayuela?.phase
  return !!(keys.forward || keys.right || keys.turn || keys.lookX || keys.lookY ||
    keys.brake || keys.back || Math.abs(sim.player.speed)>.05 || sim.transfer ||
    seat?.exercise || seat?.swing || seat?.cafe || seat?.bars ||
    sim.roomState?.practica && !sim.roomState.practica.fin ||
    sim.roomState?.piano && sim.roomState.mode==='listen' || sim.roomState?.conductor && sim.roomState.mode==='play' ||
    sim.passenger || sim.ride || sim.voyage && !sim.voyage.finish ||
    hop==='aim' && !sim.calm || hop==='throw' || hop==='hop' || hop==='reach' ||
    sim.penalties && sim.penalties.phase!=='finished' || sim.skate || sim.agility && !sim.agility.finish || sim.training && !sim.training.finish ||
    sim.neighbours.message || sim.neighbours.near?.sport)
}
