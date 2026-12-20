import { M, UP, tint } from './mesh.js'
import { pose, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { districtView } from './parcelas.js'
import { nozzle } from './familias.js'
import { ribbon } from './suelo.js'

const lime=0xfff8e6,clay=0xb36943,wood=0x875338
const blue=0x2d687e,green=0x2b6854,gold=0xd6a548

function basin(site){
  const {m,h,y,at,prop}=site
  const side=2.354
  at(0,0,0,()=>{
    m.post(0,-.897,0,1.321,side,lime,M.marble,8)
    m.post(0,.381,0,.074,side-.116,0x45999a,M.pool,8)
    const span=2*side*Math.tan(Math.PI/8)
    for(let i=0;i<8;i++)m.at(pose(0,0,0,i*TAU/8+TAU/16),()=>{
      m.box(0,.187,-side+.21,span-.14,.586,.225,blue,M.porcelain)
      m.box(0,.534,-side+.21,span,.128,.344,lime,M.marble)
      for(let j=-3;j<=3;j++){
        const x=j*.235,z=-side+.084
        m.quad([x-.102,.264,z],[x,.121,z],[x+.102,.264,z],[x,.407,z],j%2?lime:gold,M.porcelain)
      }
      const arc=t=>[0,1.416-.973*t+1.559*t*(1-t),-.547-t*1.218]
      for(let j=0;j<11;j++)m.tube(arc(j/11),arc((j+1)/11),.027,.023,0xb5e1e6,M.jet,5,false)
      m.ellipsoid(0,.466,-1.768,.138,.047,.171,0xbee8ef,M.jet,7,3)
    })
    m.loft([[.453,.547,.547],[.584,.512,.512],[.693,.323,.323],[1.098,.214,.214],
      [1.223,.483,.483],[1.316,.639,.639],[1.41,.664,.664]],lime,M.marble,16)
    m.post(0,1.369,0,.068,.627,blue,M.porcelain,16)
    m.post(0,1.42,0,.021,.573,0x5ba79f,M.pool,16)
    nozzle(m,0,1.436,0,1.258,4,y+h(0,0))
  })
  prop(0,0,side,.742)
}

// La pérgola sube por tramos con el jardín. La altura de cada apoyo se
// toma en su propio alcorque y las vigas se unen sobre las columnas.
function pergola(site,x){
  const {m,p,h,y,a,city,tree,at,prop,rng}=site
  const left=x-1.837,right=x+1.837
  const roof=v=>h(x,v)+3.486
  for(let i=0;i<=4;i++){
    const v=-10+5*i,top=roof(v)
    for(const u of [left,right]){
      if(city.collision(...p(u,v),.488))continue
      const base=h(u,v)
      m.box(u,(top+base)*.5-.177,v,.344,top-base+.33,.344,lime,M.plaster)
      m.box(u,base+.199,v,.486,.829,.486,clay,M.brick)
      m.box(u,top-.24,v,.523,.171,.524,lime,M.marble)
      prop(u,v,.269,3.54)
      m.tube([u,base+.411,v+.224],[u+.27,top,v-.114],.046,.028,wood,M.bark,5)
      if(i===4)continue
      m.tube([u,top,v],[u,roof(v+5),v+5],.135,.135,wood,M.iroko,6)
      const midpoint=v+2.5
      for(let j=0;j<9;j++){
        const z=midpoint-2.5+rng()*5,b=roof(z)+rng()*.382-.209
        const l=u+rng()*.746-.373
        m.ellipsoid(l,b,z,.846,.41,.867,tint(0x56722e,.78+.541*rng()),M.grass,7,4)
        const n=Math.floor(2+rng()*5)
        for(let k=0;k<n;k++){
          const t=k*2.39+z,r=.144+.121*rng(),height=b-.164-rng()*.318
          const dx=Math.cos(t),dz=Math.sin(t),x=l+.642*dx,v=z+.63*dz
          const paint=i%3?0xb32952:0xb6528c
          m.ellipsoid(x,height,v,r,r*.75,r,tint(paint,.736+rng()*.42),M.cloth,5,3)
          for(let j=0;j<3;j++)
            m.ellipsoid(x+dx*r*j*.24+dz*(j-1)*r,height-r*rng(),v+dz*r*j*.37-dx*(j-1)*r,
              r*.47,r*.51,r*.53,tint(paint,1.08+rng()*.31),M.cloth,4,3)
        }
      }
    }
    const n=i===4?1:9
    for(let j=0;j<n;j++){
      const z=v+j*5/9
      m.box(x,roof(z)+.099,z,4.658,.147,.154,wood,M.iroko)
    }
    if(i===4)continue
    city.addCeiling(...p(x,v+2.5),4.604,5,a,y+roof(v+5)-.157)
    if(i===1 || i===2)tree(x+Math.sign(x)*1.323,v+2.49,'bench',.84,-Math.sign(x)*Math.PI/2)
  }
  at(x,10,0,()=>{
    m.box(0,2.875,.12,3.498,.593,.171,lime,M.marble)
    m.box(0,2.89,.208,3.343,.478,.06,blue,M.porcelain)
    letters(m,'COLONIA ARACELI',[0,2.901,.242],[1,0],3.23,.338,lime)
  })
}

function garden(site){
  const {m,tree,patch,on,at,prop,city,p}=site
  patch(0,0,3.54,57.172,0xeacead,M.tile,-.068)
  patch(2,0,44.871,3.366,0xe7d1ad,M.tile,-.064)
  for(const s of [-1,1]){
    patch(8.67*s,0,4.099,25.88,0xe7d4be,M.paving,-.064)
    ribbon(site,[[0,-19.25],[8.67*s,-12.94]],3.279,0xe7d4be)
    ribbon(site,[[0,19.25],[8.67*s,12.94]],3.279,0xe7d4be)
    for(const z of [-17,17]){
      tree(s*7.713,z,'palm',9.753)
      tree(s*11.543,z,'tree',6.243)
      tree(s*4.429,z,'lamp',4.26)
    }
    for(const z of [-9.693,9.693]){
      tree(s*4.853,z,'palm',8.298)
      tree(s*4.823,z*.653,'bench',.84,-s*Math.PI/2)
      tree(s*3.509,z*.46,'lamp',4.24)
    }
    for(let i=0;i<5;i++){
      const u=s*15.46,v=i*7.62-14.44
      if(city.collision(...p(u,v),1.77))continue
      at(u,v,0,()=>{
        m.post(0,-.483,0,.617,1.128,clay,M.brick,10)
        m.post(0,.122,0,.146,1.158,lime,M.marble,10)
        m.post(0,.262,0,.034,1.067,0x795b41,M.dirt,10)
        for(let i=0;i<12;i++){
          const a=i*TAU/12
          m.ellipsoid(.825*Math.cos(a),.426,.825*Math.sin(a),.261,.219,.274,green,M.grass,6,4)
        }
      })
      tree(u,v,i%2?'cypress':'tree',i%2?7.347:5.86)
      prop(u,v,1.105,.411)
    }
  }
  for(const [inner,outer,paint,mat] of [[2.24,2.52,blue,M.porcelain],[2.52,4.71,lime,M.marble],[4.71,4.963,clay,M.brick]]){
    const pt=(i,r)=>on(r*Math.cos(i*TAU/48),r*Math.sin(i*TAU/48),-.038)
    for(let i=0;i<48;i++){
      const a=pt(i,inner),b=pt(i+1,inner),c=pt(i+1,outer),d=pt(i,outer)
      if(mat===M.marble){
        // Las puntas comparten aristas con el mármol, incluso en pendiente.
        const tip=c.map((v,k)=>(v+d[k])*.5)
        m.tri(a,b,tip,i%2?clay:blue,M.porcelain,UP)
        m.tri(a,tip,d,paint,mat,UP)
        m.tri(b,c,tip,paint,mat,UP)
      }else m.quad(a,b,c,d,paint,mat,[0,0,1,1],UP)
    }
  }
  basin(site)
}

export function* araceli(world){
  const origin=[1119,-1793,.07]
  if(!world.city.site(origin[0],origin[1],24,29,origin[2],0))return
  const site=forecourt(world,origin,garden,38,472)
  for(const s of [-1,1]){
    yield
    forecourt(world,origin,f=>pergola(f,s*8.67),27,347)
  }
  districtView(world.city,'Araceli','Jardín junto a Sierra de Serón',site.p(-1.09,11.86),
    site.p(-.714,-3.3),-.089,{aliases:'colonia pérgola fuente azulejos'})
}
