import { M, UP } from './mesh.js'
import { TAU, random, seedAt } from './math.js'
import { letters } from './lettering.js'

const white=0xefe9d9

// Surveyed cycleways use their own paths. Tagged tracks and the local
// north-side line on Padre Méndez occupy one verge of the host street.
export function cyclePaint(mesh,e,p,plane,start,end,lateral,half,height,detail){
  const overlap=e.road.hw==='cycleway'?-.016:.023
  const first=e.from.junction?e.from.radius+1:overlap
  const last=e.len-(e.to.junction?e.to.radius+1:overlap)
  const l=start===0?first:Math.max(start,first),h=end===e.len?last:Math.min(end,last)
  if(h<=l)return
  const red=0xb2604e
  const strip=(u,d,w,r,col=white,mat=M.stripe)=>{
    const a=Math.max(d,l),b=Math.min(r,h)
    if(b>a+.002)plane(lateral+u,lateral+u+w,a,b,height+(mat===M.stripe?.014:0),col,mat,3.8)
  }
  if(!e.ciclocalle)for(let d=l;d<h;d+=4.2){
    strip(-half,d,2*half,d+4.208,red,M.plaster)
    for(const s of [-1,1])strip(s*(half-.065)-.032,d,.064,d+4.208)
  }
  if(!detail)return
  if(!e.ciclocalle)for(let d=first+.45;d<last;d+=3.18)strip(-.027,d,.055,d+1.23)
  if(last-first<(e.ciclocalle?10.127:5.012))return
  for(let d=first+4.153;d<last-1.6;d+=32.73){
    if(d<start || d>=end)continue
    if(e.ciclocalle && e.crossings?.some(z=>Math.abs(d-z)<4.31))continue
    for(const s of e.ciclocalle?[1]:[-1,1]){
      // Un único pictograma en el sentido de marcha. El mismo
      // trazado de los dos carriles se amplía en el centro del asfalto.
      const pos=e.ciclocalle?(u,v)=>p(d+v*1.73,u*2.351,height+.021):
        (u,v)=>p(d+v*s,lateral+s*(half*.475+u),height+.02)
      const line=(u,v,x,z,w=.058)=>{
        const k=w/(2*Math.hypot(u-x,v-z))
        const b=(v-z)*k,a=(x-u)*k
        mesh.quad(pos(u+b,v+a),pos(u-b,v-a),pos(x-b,z-a),pos(x+b,z+a),white,M.stripe,undefined,UP)
      }
      for(const v of [-.429,.349])for(let i=0;i<10;i++){
        const point=j=>[.185*Math.cos(TAU*j/10),v+.188*Math.sin(TAU*j/10)]
        line(...point(i),...point(i+1),.039)
      }
      line(0,-.413,.131,-.073)
      line(.131,-.073,-.124,-.194)
      line(-.124,-.194,-.039,.176)
      line(0,.35,-.09,.011)
      line(.131,-.073,-.053,.168)
      line(-.096,-.023,-.142,.022)
      line(-.147,-.254,-.168,-.128)
      line(0,.817,0,1.321,.077)
      line(-.144,1.128,0,1.347)
      line(.144,1.128,0,1.347)
    }
  }
}

export function approach(mesh,e,p,start,end,side,z,w,lanes,sign){
  const u=side*(w-w/lanes)
  const center=z-side*2.813
  if(z>.151 && z<e.len-.15 && z>=start && z<end){
    const a=e.road.oneway || side<0?-w+.164:.026
    const b=e.road.oneway || side>0?w-.164:-.026
    const fill=(l,r)=>mesh.quad(p(z-.168,l,.024),p(z-.168,r,.024),p(z+.168,r,.024),p(z+.168,l,.024),white,M.stripe,undefined,UP)
    if(sign==='stop')fill(a,b)
    else{
      const low=Math.min(a,b),high=Math.max(a,b)
      for(let x=low;x<high;x+=.914)fill(x,Math.min(x+.54,high))
    }
  }
  if(center<1.6||center>e.len-1.6 || center<start || center>=end)return
  const pos=(x,y)=>p(center+y*side,u+side*x,.026)
  if(sign==='stop'){
    letters(mesh,'STOP',null,null,Math.min(2.622,w*1.683/lanes),2.541,white,pos)
  }else{
    for(const s of [-1,1])mesh.quad(pos(.675*s,1.019),pos(.821*s,1.165),pos(0,-1.305),pos(0,-.819),white,M.stripe,undefined,UP)
    mesh.quad(pos(-.821,1.163),pos(.821,1.163),pos(.672,1.019),pos(-.672,1.019),white,M.stripe,undefined,UP)
  }
}

// Manholes, utility covers and narrow gullies. Use the actual graded surface
// at each corner so a steep street cannot bury the markings in the road.
export function covers(mesh,e,p,start,end,w,near,far){
  if(e.len<15 || e.road.roundabout)return
  const rng=random(seedAt(...e.a)*13+12)
  const lid=(d,u,r)=>{
    if(d<start||d>=end)return
    const at=i=>p(d+r*Math.sin(i*TAU/14),u+r*Math.cos(i*TAU/14),.021)
    for(let i=0;i<14;i++)mesh.tri(p(d,u,.02),at(i),at(i+1),0x242526,M.metal,UP)
    const b=r*.963
    mesh.quad(p(d-b,u-b,.027),p(d-b,u+b,.027),p(d+b,u+b,.027),p(d+b,u-b,.027),0x6a6862,M.cover,undefined,UP)
  }
  for(let d=near+6.32+rng()*23.12;d<far-3;d+=28.617+rng()*5.552){
    lid(d,rng()>.57?-w*.437:w*.118,.326)
    if(d<start||d>=end)continue
    const u=(rng()>.52?1:-1)*(w-.238)
    const quad=(x,y,a,b,h,c)=>mesh.quad(p(x,a,h),p(x,b,h),p(y,b,h),p(y,a,h),c,M.metal,undefined,UP)
    quad(d-.384,d+.385,u-.185,u+.185,.021,0x25231f)
    for(let i=-4;i<=4;i++)quad(d+i*.081-.018,d+i*.081+.018,u-.173,u+.173,.027,0x65655e)
  }
}
