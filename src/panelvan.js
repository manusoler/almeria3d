import { M,tint } from './mesh.js'
import { mix } from './math.js'
import { sample,patch,curvedLine } from './car.js'
import { letters } from './lettering.js'
import { alloy,carbon,indicator,rubber } from './auto-parts.js'

const seal=0x323234,red=0xd51b21,white=0xfaf8ed,sea=0x12526a,ochre=0xe99931

// Inset sliding panel and the impression pressed into the steel, above
// the common belt line. The narrow central pillar closes the front door.
export function cargoSide(m,windows,b,s,side,color,low=false){
  const at=(z,t,d=.016)=>{
    const start=mix(b.a,b.c,t),end=mix(b.b,b.d,t)
    return side((z-start)/(end-start),t,d)
  }
  const panel=(obj,l,r,h,k,coat,mat,extra=.016)=>{
    patch(obj,(u,t)=>at(mix(l,r,u),mix(h,k,t),extra),low?1:4,low?1:4,coat,mat,s>0)
  }
  const cap=side(.993,.45)
  if(!low)patch(windows,(u,t)=>{
    const edge=(.057-mix(b.a,b.c,t))/(mix(b.b,b.d,t)-mix(b.a,b.c,t))
    return side(u*edge,t,.004)
  },6,4,0x24323b,M.autoGlass,s>0)
  panel(m,.045,.147,0,1,rubber,M.rubber)
  panel(m,.141,.201,0,1,color,M.body,.018)
  for(const [a,d] of [[.207,1.249],[1.257,2.127]]){
    panel(m,a,d,.001,.992,color,M.body,.019)
    if(low)continue
    for(const z of [a,d])curvedLine(m,sample(t=>at(z,t,.02),8),.0056,seal,M.rubber,4)
    for(const t of [.089,.895]){
      const P=at(a+.076,t,.025),Q=at(d-.071,t,.025)
      m.tube(P,Q,.014,.014,tint(color,t<.5?.71:.923),M.body,5)
    }
  }
  for(const [h,k,c] of [[.177,.291,sea],[.293,.33,ochre]]){
    panel(m,.173,2.132,h,k,c,M.plain,.028)
  }
  const dir=[0,-s]
  const origin=at(.963,.607,.031)
  letters(m,'REPARTO',origin,dir,1.183,.258,sea)
  if(low)return
  letters(m,'ALMERÍA',at(.961,.432,.031),dir,.713,.129,sea)
  const badge=at(1.835,.551,.04)
  m.tube(badge,[badge[0]+s*.005,badge[1],badge[2]],.169,.169,ochre,M.plain,15)
  for(let i=0;i<3;i++)m.box(badge[0]+s*.016,badge[1]-.08-i*.046,badge[2],.013,.028,.456-i*.053,sea,M.plain)
  m.box(s*(b.w+.012),.835,1.149,.032,.054,1.697,seal,M.rubber)
  m.box(s*(b.w+.031),.845,1.15,.011,.014,1.682,alloy,M.chrome)
  m.box(s*(b.w+.014),.495,.116,.047,.104,3.396,carbon,M.rubber)
  m.box(s*(b.w+.032),.906,.305,.058,.186,.057,seal,M.rubber)
  m.box(s*(b.w+.066),.904,.305,.04,.143,.044,carbon,M.metal)
  m.tube(at(2.12,0,.03),[cap[0],cap[1],2.171],.042,.059,color,M.body,6)
}

export function cargoDoors(m,b,wind,color){
  const {w,n,belt}=b
  patch(m,(u,t)=>wind(1,u,t),16,6,color,M.body)
  const lip=(u,t,v=.018)=>{
    const [x,y,z]=wind(1,u,t)
    return [x,y,z+v]
  }
  for(const s of [-1,1]){
    const x=s*.703
    for(const level of [.683,1.501]){
      m.box(x,level,n+.034,.116,.084,.047,rubber,M.rubber)
      m.box(x,level,n+.062,.088,.058,.031,color,M.body)
    }
    const a=lip(.5+s*.277,.637,.032)
    m.box(s*w*.731,.671,n-.009,.179,.257,.081,color,M.body)
    m.box(a[0],a[1],a[2],.562,.365,.053,seal,M.rubber)
    m.box(a[0],a[1],a[2]+.021,.535,.337,.036,0x18272f,M.glass)
    const outer=lip(.5+s*.473,.426)
    m.box(outer[0],outer[1],outer[2],.105,.634,.103,seal,M.rubber)
    for(const [dy,c,mat] of [[.178,red,M.brake],[.044,0xf3913b,indicator(s)],[-.089,white,M.reverse],[-.226,red,M.brake]]){
      m.box(outer[0],outer[1]+dy,outer[2]+.059,.09,.121,.043,c,mat)
    }
  }
  curvedLine(m,sample(t=>lip(.5,t),10),.011,rubber,M.rubber,5)
  m.box(0,.728,n+.039,.011,.649,.047,rubber,M.rubber)
  m.box(0,.861,n+.046,.261,.069,.094,seal,M.rubber)
  m.box(-.05,.883,n+.095,.117,.034,.033,rubber,M.rubber)
  m.box(0,.291,n+.028,w*1.717,.214,.147,rubber,M.rubber)
  m.box(0,.331,n+.103,.58,.026,.188,seal,M.rubber)
  m.box(0,belt-.023,n-.031,w*1.601,.127,.147,color,M.body)
  for(const dir of [-1,1])m.box(dir*.59,.309,n+.103,.12,.038,.016,red,M.metal)
  for(const z of [.172,.771,1.436]){
    for(const s of [-1,1])m.box(s*.594,b.y+.043,z,.074,.134,.167,seal,M.rubber)
    m.box(0,b.y+.111,z,1.739,.065,.076,alloy,M.metal)
  }
  for(const s of [-1,1])m.box(s*.845,b.y+.123,.829,.064,.067,1.457,carbon,M.metal)
}
