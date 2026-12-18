import { M } from './mesh.js'
import { pose, TAU } from './math.js'

const alloy=0xb9c0c3,tyre=0x292c2e

// The two wheel centres are 1.07 m apart. Spokes converge on the two
// hub flanges so that the wheel still reads correctly from the end.
export function bicycle(m,finish=0xaa3125){
  const back=[-.54,.345,0],front=[.53,.345,0]
  const strut=(a,b,c=finish,r=.021,n=6)=>m.tube(a,b,r,r,c,M.metal,n,false)
  for(const [x,y] of [back,front]){
    const p=(a,r)=>[x+r*Math.cos(a*TAU/24),y+r*Math.sin(a*TAU/24),0]
    for(let i=0;i<24;i++){
      m.tube(p(i,.323),p(i+1,.323),.026,.026,tyre,M.rubber,5,false)
      strut(p(i,.297),p(i+1,.297),alloy,.013,4)
      if(i%2===0)strut([x,y,i%4?.037:-.037],p(i,.297),alloy,.005,3)
    }
    strut([x,y,-.074],[x,y,.074],alloy,.036)
  }
  const seat=[-.209,.818,0],cup=[-.105,.289,0],stem=[.346,.81,0],base=[.408,.638,0]
  for(const [a,b] of [[cup,seat],[seat,stem],[stem,base],[base,cup]])strut(a,b,finish,.024)
  for(const s of [-1,1]){
    const axle=[back[0],back[1],s*.06]
    strut(cup,axle,finish,.014)
    strut(seat,axle,finish,.015)
    strut(base,[front[0],front[1],s*.049],tyre,.018)
    strut([-.105,.289,s*.096],[-.105+.14*s,.289,.096*s],alloy,.014)
    m.box(-.105+.14*s,.289,.129*s,.082,.033,.122,tyre,M.rubber)
    strut([-.56,.34,.06*s],[-.105,.29,.068*s],tyre,.005)
  }
  strut([-.105,.289,-.087],[-.105,.289,.087],tyre,.057,10)
  strut(seat,[-.252,.983,0],alloy,.018)
  m.ellipsoid(-.254,.978,0,.147,.035,.086,tyre,M.rubber,9,4)
  strut(stem,[.296,.962,0],alloy,.016)
  strut([.296,.962,0],[.399,1.036,0],tyre,.016)
  strut([.399,1.036,-.289],[.399,1.036,.289],tyre,.023)
}

export function bikeStand(site,x,z,yaw=0,count=6,bikes=[0x336a8c,0x972d32,null,0x293535]){
  const width=count*.873
  return site.part(x,z,width,2.139,.93,m=>{
    for(let i=0;i<count;i++){
      const u=(i+.5-count*.5)*.873
      for(const v of [-.516,.542]){
        m.post(u,-.174,v,.987,.026,alloy,M.metal)
        m.box(u,.012,v,.144,.072,.149,alloy,M.metal)
      }
      m.tube([u,.815,-.516],[u,.815,.542],.027,.027,alloy,M.metal,6)
      const c=bikes[i]
      if(c)m.at(pose(u+.122,-.031,0,i%2?1.483:-1.55),()=>bicycle(m,c))
    }
  },yaw)
}
