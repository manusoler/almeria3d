import { along, clamp, mix, offset, smooth } from './math.js'
import { heightAt } from './elevation.js'

// Chainage along the waterfront. U increases towards Nueva Almería,
// positive V points out to sea. The shore itself comes from OSM.
export const promenadeOrigin=[1464,1707,.66]
const cos=Math.cos(.66),sin=Math.sin(.66)
export const beachU=(x,z)=>(x-1464)*cos+(z-1707)*sin
export const beachV=(x,z)=>(z-1707)*cos-(x-1464)*sin
export const localBeach=(u,v)=>offset(promenadeOrigin,u,v,.66)
const west=[[-977.5,9.6],[-958,8.936],[-951.1,14.357],[-946.2,14.01],[-854.1,10.06],[-753.7,5.673],
  [-670.5,2.52],[-650.3,1.937],[-604.7,.671],[-436.3,-.567],[-316.4,-.537],[-46.2,-.311]]
const main=[[17.9,-.31],[85.4,.1],[146.2,1.2],[193.3,2.6],[231.2,3.7],[302.2,7.0],[374,10.6]]
const east=[[386.7,-1.1],[487.6,5.378],[548.5,9.2],[575.3,14.7],[592,15.46],[600,12.7],
  [708.7,19.9],[715.5,20.3],[808.5,26.34],[858.1,29.5],[876.6,30.7],[1030.1,40.6],[1117.1,46.1],[1145.1,47.7]]
const line=[...west,...main,...east]
export function promenadeV(u){
  let i=0,k=line.length-1
  while(k>i+1){
    const j=(i+k)>>1
    if(line[j][0]<u)i=j
    else k=j
  }
  const [a,b]=line[i],[x,z]=line[k]
  return mix(b,z,clamp((u-a)/(x-a),0,1))
}
export const alongBeach=(u,v=0)=>localBeach(u,promenadeV(u)+v)

// En el plano aproximado hay una bocacalle donde se sitúa el retrato
// en el callejero incluido. Mantener el acceso a la lámina en la acera.
export const accesoColombine=real=>real?alongBeach(201.95,3.256):along([1480,1721],[1737,1937],.434)

export function beachWalk(x,z,extend=0){
  if(x<650 || x>2415 || z<1065 || z>2616)return false
  const u=beachU(x,z)
  if(u< -954 || u>1139)return false
  const d=beachV(x,z)-promenadeV(u)
  return d>=-5.77-extend && d<8.61+extend
}

// Two long sections were mapped as open plazas and a cycle track.
// Join their foot passages to the existing endpoints, including side streets.
export function extendPromenade(roads){
  const name='Paseo Marítimo Carmen de Burgos'
  const anchors=[]
  for(const r of roads){
    if(!r.foot || r.hw==='cycleway')continue
    for(const point of r.points){
      const [x,z]=point
      if(x<650||x>2415||z<1065||z>2550)continue
      const u=beachU(x,z),v=beachV(x,z)
      if(Math.abs(v-promenadeV(u))<3)anchors.push({u,v,point})
    }
  }
  const node=([u,v])=>anchors.find(p=>Math.abs(p.u-u)<.125&&Math.abs(p.v-v)<.125)?.point??localBeach(u,v)
  for(const points of [west,east.slice(0,-1)]){
    // Leave room for the original centreline if an updated extract adds it.
    if(roads.some(r=>r.name===name && r.points.some(p=>{
      const t=beachU(...p)
      return t>points[0][0]+24 && t<points.at(-1)[0]-24
    })))continue
    roads.push({name,hw:'pedestrian',points:points.map(node),width:4.842,lanes:1,foot:true,
      layer:0,major:false,oneway:false,parking:false,passage:false,bridge:false,private:false})
  }
}

// Seasonal beach equipment and restaurants have their own models, placed
// at the centres of their footprints. Keep the residential front intact.
export function beachStructures(x,z){
  if(x<650 || x>2415 || z<1065 || z>2616)return false
  const u=beachU(x,z)
  if(u< -952 || u>1144)return false
  const v=beachV(x,z)-promenadeV(u)
  return v>3.189 && v<110
}

// The generic coastal approximation lies inland of this long diagonal
// beach. In the surveyed map retain the bare ground up to the waterline.
export function coastalWeight(x,z){
  if(x<528||x>2810||z<886||z>2880)return 0
  const u=beachU(x,z),v=beachV(x,z)
  if(u< -1025||u>1544||v< -164||v>303)return 0
  return smooth(-1025,-958,u)*(1-smooth(1332,1544,u))*smooth(-164,-71,v)*(1-smooth(204,303,v))
}

export class PromenadeLevel{
  constructor(heights){
    const samples=this.samples=[]
    for(let i=-968;i<=1150;i+=4){
      const h=du=>heightAt(heights,...alongBeach(i+du,-1.74))
      samples.push((h(-5)+h(0)*2+h(5))*.25)
    }
  }
  height(x,z,h){
    const u=beachU(x,z)
    if(u< -967 || u>1141)return h
    const v=beachV(x,z)-promenadeV(u)
    if(v< -12 || v>13)return h
    const i=(u+968)/4|0
    const y=mix(this.samples[i],this.samples[i+1],(u+968)*.25-i)
    const w=smooth(-967,-952,u)*(1-smooth(1129,1141,u))*smooth(-12,-4.75,v)*(1-smooth(4.365,12.159,v))
    return mix(h,y-.011*v,w)
  }
}
