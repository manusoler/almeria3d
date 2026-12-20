import { boulder } from './coast.js'
import { letters } from './lettering.js'
import { random } from './math.js'
import { M, tint } from './mesh.js'
import { mappedBlock } from './parcelas.js'
import { panel } from './viviendas.js'

const adobe=0xe5bc91,trim=0xc3986b,brick=0xb36943,black=0x49372c
const name='Torreón de la calle Socorro'

function breach(m){
  // Restos de la fábrica de ladrillo, cegada y parcialmente perdida.
  const radius=.773,spring=1.386
  panel(m,0,-.179,.093,1.56,1.662,0x806144,M.stone)
  for(const s of [-1,1])for(let i=-1;i<13;i++){
    const w=i%2?.347:.441
    m.box(s*(radius+w*.5),.05+.107*i,.131,w,.094,.213,i%4?brick:trim,M.plaster)
  }
  for(let i=0;i<19;i++){
    const point=(k,r,d)=>[r*Math.cos(k*Math.PI/19),spring+r*Math.sin(k*Math.PI/19),d]
    m.tri([0,spring,.097],point(i,radius,.108),point(i+1,radius,.108),0x6a5240,M.stone)
    if(i===5||i===6)continue
    const a=point(i+.05,radius,.253),b=point(i+.94,radius,.253)
    m.quad(a,b,point(i+.94,1.084,.247),point(i+.05,1.084,.247),i%4?brick:trim,M.plaster)
    m.quad(a,b,point(i+.94,radius,.091),point(i+.05,radius,.091),black,M.plaster)
  }
}

function tapial({m,w,height,level}){
  const r=random(Math.round(412*w))
  const n=Math.floor(w/1.26)
  for(let row=0;row<7;row++){
    const y=height-.841*(row+1)
    panel(m,0,y,.026,w,.83,tint(adobe,.891+r()*.115),M.cliff,[0,.72*row,w*.757,(row+1)*.72])
    for(let i=0;i<n;i++){
      const x=w*((i+.514)/n-.5)
      panel(m,x,y+.071,.032,.138,.094,black)
      m.box(x,y+.059,.046,.16,.029,.059,trim,M.plaster)
      for(let j=0;j<4;j++){
        const s=x+(r()-.5)*.81,t=y+.218+.512*r(),h=.058+.059*r()
        m.tri([s-h,t,.034],[s+.093,t+.183,.034],[s+h,t+.041,.034],r()<.32?trim:adobe,M.plaster)
      }
    }
  }
  for(let i=0;i<2*n;i++){
    const x=w*((i+.5)/(2*n)-.5)
    boulder(m,x,height-.036,-.311,.548,.296+.672*Math.cos(x*1.142)**4,.493,r,true,adobe)
    const foot=level(x,.1)
    m.box(x,foot+.102,.066,w/(2*n)-.003,.51,.135,tint(trim,.85+r()*.293),M.stone)
  }
  if(w>6 && w<7){
    breach(m)
    m.box(-2.024,1.601,.127,1.514,.822,.094,0x374542,M.metal)
    for(const [text,y] of [['TORREÓN',1.771],['SOCORRO',1.441]])
      letters(m,text,[-2.024,y,.18],[1,0],1.313,.264,0xffefcf)
  }
}

export function watchtower(world){
  const ok=mappedBlock(world,-993.4,32.2,name,{height:5.89,color:trim,roof:adobe},tapial)
  if(ok)return {key:'Torreon',description:name,access:[-991.254,45.11],face:[-993.231,35.86],pitch:-.153}
}
