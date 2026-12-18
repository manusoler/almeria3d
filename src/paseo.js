import { offset, random, seedAt, TAU } from './math.js'
import { M } from './mesh.js'

// The main Paseo has one flush stone surface. On an import keep its original
// road widths, side paths, junctions and mapped trees.
export function isPaseo(road){
  return (road.name==='Paseo de Almería' || road.name==='Paseo de Almeria') &&
    Math.abs(road.points[0][0])<155 && road.points[0][1]>-270 && road.points[0][1]<610
}

export function paseoProps(city,e){
  const imported=city.map.source!=='local',h=e.road.width/2
  if(imported && e.road.foot && h<2.77)return
  const rng=random(seedAt(...e.a))
  for(const s of [-1,1]){
    const lateral=imported?Math.max(h+1.93,4.52):s>0?5.7:6.62
    const base=(d,add=0)=>offset(e.a,s*(lateral+add),-d,e.yaw)
    const free=(p,r)=>!city.land.water(...p) && !city.buildingAt(...p,r) &&
      !city.objectAt(...p,r) && !city.net.surface(...p,r*.89)
    const first=e.from.junction?e.from.radius+4:3
    const last=e.len-(e.to.junction?e.to.radius+3:2)
    for(let d=first+rng()*1.7;d<last;d+=10.32){
      const p=base(d)
      if(!free(p,1.67))continue
      const bed=free(base(d-2),1.2) && free(base(d+2),1.2)
      const tree=city.prop('tree',...p,e.yaw,.232,6.93+rng()*3.876)
      tree.bed=bed
      tree.garland=rng()<.53
      if(bed && rng()>.3){
        const seat=base(d+3.536)
        if(free(seat,1.45))city.prop('bench',...seat,e.yaw+s*Math.PI/2,.447,.933)
      }
    }
    for(let d=first+4.72;d<last;d+=23.66){
      const p=base(d,1.876)
      if(free(p,.83))city.prop('lamp',...p,e.yaw-s*Math.PI/2,.132,5.48)
    }
  }
}

export function planting(m,r,lights){
  // Low stone rim, soil, rosemary and flowering ground cover.
  const cream=0xe6d7bf
  m.box(0,.021,0,1.944,.293,4.53,cream,M.marble,false)
  m.box(0,.159,0,1.781,.048,4.371,0x646132,M.grass,false)
  for(const s of [-1,1])for(let i=0;i<8;i++){
    const u=s*(.448+r()*.16),v=(i-3.5)*.51
    m.ellipsoid(u,.236,v,.346,.199+r()*.166,.369,i%3===0?0x728a47:0x527039,M.grass,5,3)
    if(i%3===0)m.ellipsoid(u,.495,v,.14,.08,.173,i%2?0xa78ec7:0xfff0e2,M.plaster,4,2)
  }
  if(lights)for(let i=0;i<44;i++){
    const a=TAU*i/8.4
    m.box(Math.sin(a)*.22,.61+.059*i,Math.cos(a)*.22,.042,.042,.042,0xffdb94,M.lamp)
  }
}
