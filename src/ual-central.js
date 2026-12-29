import { M, tint } from './mesh.js'
import { pose, random, TAU } from './math.js'
import { forecourt,broadleaf } from './forecourt.js'
import { college } from './ual-plan.js'
import { chalk,grey,institute,entryFrame,nameplate,glazing } from './academic.js'
import { crown } from './landscape.js'
import { places } from './almeria.js'
import { promenade } from './paseantes.js'

const stone=0xe6d9bb,beige=0xd6c198

export function orangeTree(m,seed){
  const rand=random(seed),size=3.63+rand()*.63
  m.post(0,-.196,0,1.932,.126,0x645140,M.bark,8,.073)
  for(let i=0;i<6;i++){
    const a=TAU*i/6+rand()*.41,b=.553+rand()*.187
    const x=Math.cos(a)*b,z=Math.sin(a)*b
    m.tube([0,1.034+rand()*.42,0],[x,2.184,z],.065,.024,0x65533e,M.bark,5,false)
    const col=tint(0xcbe6a6,.756+rand()*.387)
    const r=.661+rand()*.317
    crown(m,x*.861,2.362+rand()*.367,z*.861,.91*r,1.04*r,.92*r,seed+i*103,col)
    for(let k=0;k<4;k++){
      const t=a+rand()*.844,rad=1.078+rand()*.238
      const u=Math.cos(t)*rad,v=Math.sin(t)*rad
      m.ellipsoid(u,1.963+rand()*.72,v,.055,.062,.055,k%3?0xf78e1e:0xf6af33,M.plaster,5,3)
    }
  }
  for(let i=0;i<4;i++){
    const a=(i*.25+rand()*.051)*Math.PI,x=Math.cos(a)*1.718,z=Math.sin(a)*1.718
    m.quad([-x,.391,-z],[x,.391,z],[x,size,z],[-x,size,-z],0xb8cd8e,M.tree,undefined,[0,1,0],[.7,.7,1,1])
  }
}

function patio(site){
  const {m,p,prop,city,y,a}=site
  m.floor(-4,-.014,20,50,43,0xe3cead,M.tile,[-3,0,10,12])
  // El solado llega bajo el porche. Pisar la baldosa al acercarse a
  // las sillas, también en el último vano a la derecha del patio.
  city.addStep(...p(-4,20),50,43,a,y-.014)
  m.floor(22.43,-.014,6.937,2.86,13.874,0xe3cead,M.tile,[0,0,.744,3.872])
  city.addStep(...p(22.43,6.937),2.86,13.874,a,y-.014)
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){
    const u=-22.14+i*4.974,v=11.173+j*4.64
    m.at(pose(u,0,v),()=>{
      m.box(0,-.035,0,1.48,.152,1.48,0xb4a386,M.plaster)
      m.floor(0,.044,0,1.28,1.28,0x725335,M.dirt)
      orangeTree(m,161+i*51+j)
    })
    prop(u,v,.153,2.61)
  }
  for(const u of [-19.652,-4.732,10.19]){
    m.floor(u,-.011,22,1.642,36.1,0xf3ebd8,M.tile,[0,0,.49,9.82])
  }
  for(const u of [-24.915,15.281])for(const v of [13,20.44,28.514]){
    city.prop('bench',...p(u,v),a+Math.sign(u)*Math.PI/2,.529,.814)
  }
  const [u,v]=p(-4.73,22.64)
  promenade(city,u,y,v,a+Math.PI/2,32.51,.714,[[8,1,.987],[23.5,4,1.156],[44,6,1.114]])
  for(const s of [-1,1])m.at(pose(s*5.79-4.73,0,39.89),()=>broadleaf(m,s+446,1.151,0xc79962))
}

function collegeBuilding(site){
  const {m,p,x,z,y,city,rect,soffit}=site
  const room=(x0,z0,x1,z1,f,sides,opts={})=>institute(site,(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,f,
    {wall:stone,storey:3.568,band:.413,frame:grey,style:1,sides,...opts})

  room(-63.25,-21.76,31.43,0,2,'ns',{style:0,ratio:.708,pitch:4.513,
    blank:(s,u,l)=>s==='s' && (u> -.9 || u< -15.132) || s==='n' && u> -.36})
  room(-87.63,-19.09,-63.25,-6.91,2,'nsw')
  room(-58.17,-26.44,-53.31,-21.76,2,'nwe')
  room(-24.77,-24.83,-15,-21.76,2,'nwe')
  room(-15.09,-36.64,18.75,-21.76,2,'nw')
  room(-5.41,-49.16,9.16,-36.64,2,'nwe')
  room(21.28,-37.32,36.84,-17.35,2,'nwe')
  room(42.89,-36.6,67.26,-2.61,2,'nwe',{wall:beige})
  room(31.43,-17.6,42.89,-5.24,2,'ns')
  room(50.27,-2.61,64.41,8.35,2,'se')
  room(-65.87,-6.95,-32,7.23,1,'sw')
  room(-70.19,7.23,-58.72,31.74,1,'we')
  room(-39.52,4.71,-31.79,31.79,1,'we')
  room(-31.79,11.86,-26.58,31.79,1,'e')
  room(-58.96,31.72,-39.06,40.02,1,'snwe')
  room(23.86,-.05,48.31,13.884,1,'sew')
  room(16.93,13.87,28.84,40.93,1,'we')
  room(48.27,13.87,60.22,38.43,1,'we')
  room(28.84,38.42,48.32,46.84,1,'snwe')
  room(13.54,40.921,25.15,71.19,1,'swe',{wall:0xe9e5d6,style:3})
  // Taller central hall and a third storey at the eastern end.
  room(-13.65,-5.7,7.02,4.702,3,'we',{style:2})
  room(36.8,-19.62,65.94,-5.33,1,'nswe',{bottom:7.671,solid:false})
  room(-31.97,0,-13.65,4.75,2,'s')
  m.at(pose(-3.321,0,4.717),()=>{
    entryFrame(m,9.843,3.376,grey)
    for(const s of [-1,1])m.at(pose(s*7.61,0,.044),()=>glazing(m,4.661,3.33,3,.264))
    for(const u of [-4.62,-2.46,-.3]){
      m.box(u,5.538,.112,1.894,2.521,.271,0x6f6556,M.plaster)
      m.box(u,5.538,.259,1.614,2.384,.097,0x283e46,M.window)
      m.box(u,6.17,.337,1.713,.093,.239,0xaba9a4,M.metal)
    }
    m.box(-2.436,7.05,.68,7.67,.281,1.454,beige,M.plaster)
    m.box(-2.436,4.021,.312,7.39,.236,.917,beige,M.plaster)
    m.box(-2.436,9.057,.128,5.837,2.889,.382,0x3f5154,M.window)
    for(let i=-1;i<=1;i++)m.box(-2.44+i*1.93,9.107,.351,.13,2.984,.415,beige,M.plaster)
    nameplate(m,'EDIFICIO CENTRAL',5.631,6.355,.087,7.81,.937,0x453123)
    nameplate(m,'UNIVERSIDAD DE ALMERÍA',5.631,5.405,.087,8.613,.799,0x453123)
  })
  // Deep shade structure on the east edge of the entrance.
  m.at(pose(15.27,0,0),()=>{
    for(let i=0;i<6;i++){
      const x=-7.946+3.173*i
      m.post(x,-.33,4.125,3.92,.109,0x7d7a70,M.metal,9)
      m.box(x,3.536,2.373,.145,.339,4.866,0xe2ddd1,M.metal)
    }
    for(let j=0;j<13;j++)m.box(0,3.65,.35*j+.346,16.371,.128,.26,chalk,M.metal)
    m.at(pose(0,0,.061),()=>glazing(m,15.73,3.473,10,-.1,grey,0x30424c,true))
  })
  for(let i=0;i<6;i++)site.prop(7.324+3.173*i,4.125,.121,3.678)
  soffit(15.27,2.337,16.37,4.633,3.38)
  for(const u of [-48.585,38.21]){
    m.floor(u,-.076,20.93,19.732,24.572,0x738b4b,M.grass)
    for(const v of [16.609,24.208])site.tree(u,v,'tree',6.25)
    for(const dx of [-5.7,5.7])site.tree(u+dx,21.938,'palm',5.857)
  }
  patio(site)
  city.entrances.set(19,{...places[19],p:[x,z],access:p(-4.732,43.32),face:p(-4.732,0),pitch:-.023,
    views:{Aulario:{access:[5256.265,1217.037],face:[5250.323,1195.761],pitch:-.146},
      Biblioteca:{access:[5334.878,1040.139],face:[5328.517,1023.725],pitch:-.19}}})
}

export function mainCollege(world){
  forecourt(world,college,collegeBuilding,107,651)
}
