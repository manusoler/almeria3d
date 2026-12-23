import { M, UP } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { parasol } from './merenderos.js'
import { accesses, beachBlock } from './paseo-mar.js'
import { promenadeV } from './carmen-plan.js'
import { seated } from './seated.js'
import { bikeRack } from './bicycle.js'

const ivory=0xf5ebd8,pale=0xfffff1,navy=0x20385a,metal=0xa7a6a4,red=0xc3412e
const fabric=[0x14798a,0xe64639,0x3663a4,0xe69d31,0xcfc1a6,0xc6604a,0x429057,0x994984]

// Draped towels follow the same triangles that are visible on the beach.
function towel(zone,u,v,a,c){
  const pt=(x,z)=>{
    const [l,h]=offset([u,v],x,z,a)
    return [l,zone.land.triangleHeight(...zone.p(l,h))-.096,h]
  }
  for(let j=0;j<14;j++){
    const z=(j-7)*.14
    zone.m.quad(pt(-.423,z+.141),pt(.423,z+.141),pt(.423,z),pt(-.423,z),
      j%2===0&&j!==0&&j!==12?ivory:c,M.cloth,[0,0,.81,.19],UP)
  }
}
function chair(m,c,id){
  const tube=(p,q)=>m.tube(p,q,.021,.022,pale,M.metal,6)
  for(const s of [-1,1]){
    const x=.244*s
    tube([x,-.12,-.231],[x,.566,.177])
    tube([x,-.12,.271],[x,.548,-.249])
    tube([x,.32,.137],[x,.911,.327])
    tube([x,.558,.181],[x,.558,-.262])
  }
  m.quad([-.236,.325,.159],[.236,.325,.159],[.236,.325,-.289],[-.236,.325,-.289],c,M.cloth)
  for(let i=0;i<6;i++){
    const u=i*.079-.237
    m.quad([u,.314,.154],[u+.078,.314,.154],[u+.078,.917,.333],[u,.917,.333],i%2?c:pale,M.cloth)
  }
  if(id)seated(m,0,.317,0,id)
}

export function summer(zone,access=accesses,frontAt=promenadeV){
  const {m,p,land,ground,start,end,prop,rect,clear,rng}=zone
  for(let u=start+3;u<end;u+=6.38+rng()*6.01){
    // Leave the boardwalks and rescue access routes completely open.
    if(rng()<.152 || access.some(x=>Math.abs(u-x)<3.732))continue
    const front=frontAt(u)
    let d=15
    while(d<124 && !land.water(...p(u,front+d)))d+=1.17
    if(d<26||d>119)continue
    const n=d>46 && rng()<.588?2:1
    for(let i=0;i<n;++i){
      const v=front+d-8.73-((i+.16+rng()*.662)/n)*(d-25),x=u+rng()*.425
      const y=ground(x,v)
      if(y<.273 || land.water(...p(x,v))||!clear(x,v,2.411))continue
      const c=fabric[Math.floor(rng()*fabric.length)]
      const a=(rng()-.5)*.546
      if(rng()<.852){
        parasol(m,x,y,v,1.08+rng()*.488,2.184+rng()*.381,c)
        prop(x,v,.055,2.429)
      }
      if(rng()<.492){
        towel(zone,x+.737,v+.945,a,c)
      }else if(Math.max(Math.abs(ground(x+.64,v+.9)-y),Math.abs(ground(x-.64,v+.9)-y))<.122){
        for(const s of [-1,1]){
          const u=x+s*.565
          m.at(pose(u,ground(u,v+.958),v+.958,Math.PI+s*.173+a),()=>chair(m,c,rng()<.486?1+Math.floor(rng()*6):0))
          rect(u,v+.958,.483,.615,.838,a+s*.173)
        }
      }
      const h=ground(x-.58,v-.371)
      if(rng()<.49){
        m.box(x-.58,h+.129,v-.371,.424,.328,.271,0x246e95,M.plaster)
        m.box(x-.58,h+.294,v-.371,.448,.068,.282,pale,M.plaster)
        m.post(x-.498,h+.339,v-.317,.158,.037,red,M.metal,7)
      }else m.ellipsoid(x-.58,h+.066,v-.371,.201,.234,.144,c,M.cloth,7,4)
    }
  }
}

function pickup(zone,u,v,a,n){
  const {m,clear,at,prop}=zone
  const add=bikeRack(zone.city,zone.p(0,0)[0]>4000?'Costacabana':'Paseo marítimo')
  for(let j=0;j<n;j++){
    const [x,z]=offset([u,v],(j-n*.5)*.916,0,a)
    if(!clear(x,z,.56))continue
    at(x,z,a,()=>{
      for(const s of [-1,1])m.post(0,-.17,.411*s,.985,.032,metal,M.metal,6)
      m.tube([0,.81,-.411],[0,.81,.411],.031,.031,metal,M.metal,6)
      if(j%3!==1)m.at(pose(.134,.031,.082,Math.PI*.48),()=>add(m.transform,[navy,red,0x389164][j%3]))
    })
    prop(x,z,.366,1.04)
  }
}

function volleyball(zone,u,v,a){
  const {m,p,ground}=zone
  const pt=(x,z)=>offset([u,v],x,z,a)
  const pos=(x,z,h)=>{const [l,d]=pt(x,z);return [l,ground(l,d)+h,d]}
  const y=ground(u,v)
  zone.land.beachDeck(...p(u,v),17.22,8.739,a+.66,y+.091,3.54)
  for(const s of [-1,1]){
    const [l,d]=pt(0,4.87*s)
    m.post(l,y-.36,d,3.046,.055,metal,M.metal,9)
    m.post(l,y-.11,d,1.981,.112,0x1f76bb,M.plaster,9)
    zone.prop(l,d,.126,2.7)
    for(let k=-8;k<8;++k){
      m.quad(pos(k,4*s-.034,.049),pos(k+1,4*s-.034,.049),pos(k+1,4*s+.034,.049),pos(k,4*s+.034,.049),navy,M.cloth)
      if(k<0){
        m.quad(pos(8*s-.033,k+4,.049),pos(8*s-.033,k+5,.049),pos(8*s+.033,k+5,.049),pos(8*s+.033,k+4,.049),navy,M.cloth)
      }
    }
  }
  m.at(pose(u,y,v,a),()=>{
    for(let i=0;i<10;i++)m.tube([0,1.423+i*.112,-4.897],[0,1.423+i*.112,4.897],.007,.007,navy,M.cloth,4,false)
    for(let i=-38;i<=38;i++)m.tube([0,1.41,.113*i],[0,2.438,.113*i],.006,.006,navy,M.cloth,4,false)
    m.box(0,2.47,0,.047,.085,8.773,ivory,M.cloth)
    m.box(0,1.431,0,.033,.059,8.771,0xf5bd47,M.cloth)
    m.ellipsoid(-4.417,.122,2.014,.115,.115,.115,0xf3cb54,M.plaster,9,6)
  })
  zone.rect(u,v,.054,8.54,2.5,a)
}

export function* sandLife(world){
  beachBlock(world,-958,-791,zone=>{
    pickup(zone,-936.31,7.783,-.044,5)
    volleyball(zone,-902.57,38.687,-.03)
  },130,389)
  beachBlock(world,-751,-543,zone=>{
    pickup(zone,-733.8,1.43,-.035,5)
    pickup(zone,-637.3,-6.1,-.027,6)
    pickup(zone,-594.1,-16.6,-.012,4)
    pickup(zone,-576.1,-8.5,-.012,5)
  })
  beachBlock(world,-533,-441,zone=>{
    pickup(zone,-519.5,-6.4,0,6)
    pickup(zone,-452.3,-10,0,6)
  })
  beachBlock(world,-43,146,zone=>{
    volleyball(zone,36.57,32.436,.006)
    volleyball(zone,76.117,23.217,.006)
    for(const [x,z] of [[-36,10],[-33,12],[-39,13],[-31,13],[25,55],[28,58],[67,51],[70,48],[73,45]]){
      if(zone.clear(x,z,.936))zone.tree(x,z,'palm',5.04+zone.rng()*2.527,zone.rng()*TAU)
    }
  },137,473)
  beachBlock(world,209,329,s=>pickup(s,218.2,-2.61,.045,5))
  for(let u=-949;u<1164;u+=129){
    yield
    beachBlock(world,u,u+129,summer,126,356,.015)
  }
}
