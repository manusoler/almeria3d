import assert from 'node:assert/strict'
import { distance,heading } from '../src/math.js'
import { at } from '../src/simulation.js'

export function advance(sim,t,keys={}){
  for(let n=0;n<Math.round(30*t);n++)sim.update(1/30,keys)
}
export function follow(sim,points){
  for(const q of points){
    const limit=Math.ceil((distance(at(sim.player),q)+8)*30)
    for(let i=0;distance(at(sim.player),q)>.15;i++){
      assert.ok(i<limit,'Paso interrumpido en '+q)
      const d=distance(at(sim.player),q)
      sim.camera.yaw=heading(at(sim.player),q)
      sim.update(1/30,{forward:d<.82?.69:1,run:d>1.82})
    }
  }
}
