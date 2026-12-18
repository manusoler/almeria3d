import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, random } from './math.js'
import { letters } from './lettering.js'

// Parque de las Almadrabillas. An interpretation of the monument by
// M. Ángeles Lázaro Guil. Keep the central axis and spaces between piers free.
function stairs(m){
  const stone=0x9c988c,bronze=0x4c5d54
  for(let i=0;i<14;i++){
    const x=2.73-i*.41,h=.27*(i+1)
    m.box(x,h*.5-.114,0,.412,h+.22,2.1,stone,M.plaster)
    m.box(x,h,0,.45,.083,2.17,0xc0bbaa,M.plaster)
  }
  m.box(3.12,.264,0,.201,.608,2.217,0x353c3b,M.metal)
  letters(m,'MAUTHAUSEN',[3.23,.347,0],[0,-1],1.937,.331,0xe9dbab)
  letters(m,'GUSEN',[3.23,.129,0],[0,-1],1.096,.284,0xe9dbab)
  // Abstract bronze silhouette bearing the stone on the incline.
  const link=(a,b,w,v)=>m.tube(a,b,w,v,bronze,M.metal,7)
  const hip=[-.09,2.959,0],neck=[-.628,3.713,0]
  link(hip,neck,.223,.301)
  m.ellipsoid(-.735,3.908,0,.172,.24,.187,bronze,M.metal,9,5)
  for(const s of [-1,1]){
    const foot=s>0?[.724,1.732,.129]:[-.463,2.462,-.121]
    const knee=s>0?[.074,2.269,.107]:[-.737,2.84,-.104]
    link([foot[0]+.095,foot[1],foot[2]],[foot[0]-.217,foot[1],foot[2]],.084,.062)
    link(foot,knee,.078,.115);link(knee,[hip[0],hip[1],s*.111],.121,.153)
    const elbow=[-.674,3.285,s*.34]
    link([neck[0],neck[1]-.119,.246*s],elbow,.091,.077)
    link(elbow,[-.386,3.949,.298*s],.074,.06)
  }
  m.box(-.05,3.919,0,.824,.745,.735,0x695f51,M.stone)
}
export function memorial(world){
  const {city}=world,site=city.site(107,851,22.2,21.4,0,9)
  if(!site)return
  const [x,z]=site,r=random(1999),m=new LandmarkMesh(),y=city.land.base(x,z)
  m.at(pose(x,y,z),()=>stairs(m))
  city.solid(x,z,6.51,2.194,0,4)
  // Two fields of 72 piers minus one at each entrance.
  for(const s of [-1,1])for(let i=0;i<12;i++)for(let j=0;j<6;j++){
    if(i===11 && j===0)continue
    const a=x+(i-5.5)*1.823,b=z+(j*1.479+2.997)*s
    const ground=city.land.base(a,b),h=2.641+(r()-.47)*.484
    const c=tint(0xdcd5c6,.874+.115*r())
    m.box(a,ground+h/2-.133,b,.39,h+.244,.39,c,M.plaster)
    m.box(a,ground+h-.072,b,.408,.084,.408,0xd3cbb9,M.plaster)
    city.prop('wall',a,b,0,.237,h)
  }
  world.attachLandmark(x,z,m,27,496,.29)
}
