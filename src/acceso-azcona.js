import { M, UP } from './mesh.js'
import { mix } from './math.js'

// The school yard sits about a metre above the footway at Padre Méndez.
// The last three shallow stone steps belong to the arch itself.
export function azconaApproach(site){
  const {m,city,point,y,a,step,block}=site
  const ivory=0xded7c7,stone=0xbcb4a8,bronze=0x505342
  const ground=(x,z)=>city.land.base(...point(x,z))-y
  const flight=5.04,start=45.743,finish=49.476,depth=(finish-start)/7
  const end=ground(0,finish)-.026
  for(let i=0;i<7;i++){
    const v=start+(i+.5)*depth,h=mix(.07,end,(i+1)/7)
    m.box(0,h-.171,v,flight,.342,depth+.011,stone,M.marble)
    m.box(0,h+.003,v+depth*.5-.064,flight,.012,.067,0x927969,M.rubber)
    step(0,v,flight,depth+.007,h+.007)
  }
  m.box(0,.061,44.334,4.573,.221,.719,stone,M.marble)
  m.box(0,-.013,43.673,4.572,.189,.621,stone,M.marble)
  step(0,44.334,4.573,.724,.174)
  step(0,43.673,4.57,.625,.083)
  const width=1.723
  const ramp=(v,k)=>v<start?.084:mix(.084,k,(v-start)/(finish-start))
  for(const s of [-1,1]){
    const center=s*(flight+width)*.5
    const base=ground(center,finish)-.034
    for(const [lo,hi] of [[44.921,start],[start,finish]]){
      const h1=ramp(lo,base),h2=ramp(hi,base)
      const l=center-width*.5,r=center+width*.5
      m.quad([l,h2,hi],[r,h2,hi],[r,h1,lo],[l,h1,lo],ivory,M.tile,[0,0,.62,(hi-lo)/2.54],UP)
      city.addStep(...point(center,(lo+hi)*.5),width,hi-lo+.008,a,y,(_,v)=>ramp(v+(lo+hi)*.5,base))
      for(const x of [l,r]){
        m.quad([x,h1-.35,lo],[x,h1,lo],[x,h2,hi],[x,h2-.35,hi],stone,M.plaster)
      }
    }
    const q=s*(flight*.5+.068)
    for(const z of [45.134,45.741,47.432,49.34]){
      const h=ramp(z,base)
      m.post(q,h-.178,z,1.069,.029,bronze,M.metal,7)
      block(q,z,.065,.065,.935)
    }
    for(const h of [.583,.901]){
      m.tube([q,.084+h,45.09],[q,.084+h,start],.036,.036,bronze,M.metal,9)
      m.tube([q,.084+h,start],[q,base+h,finish],.036,.036,bronze,M.metal,9)
    }
  }
  const p=(u,v)=>[u,ground(u,v)-.059,v]
  for(let i=-21;i<21;i++){
    for(let j=0;j<12;j++){
      const v=44.681+j*.538
      m.quad(p(i,v+.538),p(i+1,v+.538),p(i+1,v),p(i,v),0xe6dbca,M.tile,[i/3,v/3,(i+1)/3,(v+.538)/3],UP)
    }
  }
  for(const v of [49.62,49.973]){
    const h=ground(0,v)-.03
    m.floor(0,h,v,4.89,.346,0xc4a570,M.tactile,[0,0,3.8,.29])
  }
}
