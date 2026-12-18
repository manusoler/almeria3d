import { azanaOrigin, azanaParking } from './azana-via.js'
import { forecourt, broadleaf } from './forecourt.js'
import { table, parasol } from './merenderos.js'
import { M } from './mesh.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { promenade } from './paseantes.js'

const ivory=0xf5ebd4,green=0x246454,walnut=0x8e613b
function board(m){
  for(const s of [-1,1]){
    m.at(pose(0,.607,s*.147,s===1?0:Math.PI,-.242),()=>{
      m.box(0,0,0,.634,1.034,.046,walnut,M.iroko)
      m.box(0,0,.025,.572,.969,.018,0x293734,M.plaster)
      for(const x of [-.298,.298])m.box(x,-.071,0,.056,1.187,.065,walnut,M.iroko)
      letters(m,'CAFÉ',[0,.335,.037],[1,0],.462,.151,ivory)
      letters(m,'TOSTADAS',[0,.14,.037],[1,0],.529,.103,ivory)
      for(let j=0;j<5;++j){
        m.box(-.049,-.003-j*.081,.042,.32-(j%3)*.035,.012,.007,ivory)
        m.box(.19,-.003-j*.081,.042,.065,.016,.006,ivory)
      }
    })
  }
}

// Outdoor seating stays on the kerb side of the footway. There is a
// continuous walking strip in front of the windows, including at the ATM.
function hazana(site){
  const {m,p,city,a,rect,tree,at,prop}=site
  const cafe=city.frontage.find(t=>t.kind==='cafe' && /^(?:h?azaña|cafetería hazaña)$/i.test(t.title) &&
    Math.hypot(t.wall[0]-1546,t.wall[1]+385)<7)
  if(cafe){
    cafe.title='Cafetería Hazaña'
    cafe.street='Calle Manuel Azaña'
    cafe.number='119'
    cafe.aliases='Azaña'
  }
  const stand=(x,z,a,fn)=>at(x,z,a,()=>m.at(pose(0,.092,0),fn))
  const v=-13.693
  for(const [i,u] of [-183.389,-181.386,-177.958,-175.921].entries()){
    const yaw=[.046,-.024,.034,-.054][i]
    stand(u,v,yaw,()=>table(m,green,[5,0,3,7][i],1))
    rect(u,v,.858,1.973,1.068,yaw)
  }
  for(const u of [-182.386,-176.932]){
    stand(u,v,0,()=>{
      m.post(0,0,0,.067,.294,0x7d7b70,M.metal,10)
      parasol(m,0,0,0,1.878,3.126,green)
    })
    prop(u,v,.107,2.911)
  }
  for(const u of [-185.397,-173.95]){
    stand(u,v,0,()=>broadleaf(m,Math.floor(-u*33),1.353,0x945843))
    prop(u,v,.5,1.793)
  }
  stand(-179.621,-14.69,-.167,()=>board(m))
  rect(-179.621,-14.69,.655,.664,1.231,-.167)
  for(const [x,z,height] of [
    [-165.18,-9.265,8.925],[-161.16,-9.929,6.758],[-101.417,-9.384,7.452],[-97.09,-10.875,6.29],
    [13.016,-9.799,7.74],[18.807,-9.26,6.374],[49.347,-9.116,7.89],
    [84.16,-9.695,8.118],[125.178,-9.942,8.449],[151.631,-9.184,7.513]
  ])tree(x,z,'tree',height)
  const [x,z]=p(-169.304,-16.333)
  promenade(city,x,(x,z)=>city.land.base(x,z)+.081,z,a,62.24,.627,
    [[4.927,3,1.363],[19.843,1,1.158],[36.08,4,1.209],[64.217,5,1.164],[77.631,0,1.316],[100.064,6,1.377],[114.271,2,1.23]])
}

export function azanaStreet(world){
  forecourt(world,azanaOrigin,site=>{
    azanaParking(site)
    hazana(site)
  },212,422)
}
