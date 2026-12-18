import { offset, random, seedAt } from './math.js'

// Frame along the double carriageway. On the north pavement the nose of
// each car points up the street. Preserve the islands between the rows.
export const azanaOrigin=[1724,-356.17,.05925]
const front=6.565,back=12.068,mid=(front+back)*.5
const skew=.487,angle=azanaOrigin[2]-Math.atan(skew)
const rows=[
  [-198.525,-180.441,6],[-177.437,-169.269,3],[-154.879,-143.241,4],
  [-88.092,-70.848,6],[-8.976,7.815,6],[57.976,76.233,6],
  [93.755,102.076,3],[105.119,116.788,4]
]
const local=([x,z])=>offset([0,0],x-azanaOrigin[0],z-azanaOrigin[1],-azanaOrigin[2])
const point=(u,v)=>offset(azanaOrigin,u,v,azanaOrigin[2])
export function northPavement(x,z){
  if(x<1515 || x>1872 || z< -395 || z> -340)return false
  const [u,v]=local([x,z])
  return u>=-204 && u<155 && v< -6.34 && v> -18.2
}

export function azanaKerbs(city){
  for(const e of city.net.edges){
    if(e.road.name!=='Calle Manuel Azaña' || e.road.width<11 || e.road.foot)continue
    const a=local(e.a),b=local(e.b),u=(a[0]+b[0])/2
    if(u< -211 || u>155 || Math.abs(a[1])>1 || Math.abs(b[1])>1)continue
    const s=a[0]>b[0]?1:-1,i=s<0?0:1
    e.north=s
    ;(e.walkEdge??=[0,0])[i]=u< -139?9.557:6.496
    ;(e.pavement??=[0,0])[i]=u< -138?12.784:u< -77?11.33:9.331
    const project=u=>(u-a[0])/(b[0]-a[0])*e.len
    for(const [l,r] of rows){
      const h=(back-front)*skew*.5
      const x=project(l-h),y=project(r+h)
      const start=Math.max(0,Math.min(x,y)),end=Math.min(e.len,Math.max(x,y))
      if(end-start<.016)continue
      const list=city.parking.get(e.id)||[]
      list.push({start,end,s,depth:back-e.road.width*.5-.056})
      city.parking.set(e.id,list)
    }
  }
}

export function azanaParking(site){
  const {m,city,on}=site
  const paint=(x,z)=>on(x,z,.036)
  for(const [l,r,n] of rows){
    const gap=(r-l)/n
    const rng=random(seedAt(l,r))
    for(let i=0;i<=n;++i){
      const k=l+i*gap
      const edge=(t,w)=>paint(k+(mid-t)*skew+w,-t)
      for(let j=0;j<6;j++){
        const d0=front+.11+j*.877,d1=d0+.892
        m.quad(edge(d0,-.057),edge(d0,.057),edge(d1,.057),edge(d1,-.057),0xf3efdf)
      }
      if(i===n || rng()<.202)continue
      const [x,z]=point(k+gap*.5,-mid)
      const yaw=angle+(rng()-.5)*.056
      if([0,-1.34,1.34].some(t=>{
        const p=offset([x,z],0,t,yaw)
        return city.collision(...p,1.012) || city.net.surface(...p,.938)
      }))continue
      const car=city.prop('parked',x,z,yaw,1.26,1.551,Math.floor(rng()*12))
      car.padHeight=.012
      car.diagonal=true
    }
  }
}
