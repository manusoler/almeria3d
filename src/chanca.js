import { M, tint, UP } from './mesh.js'
import { clamp, pick, random, TAU } from './math.js'
import { linen } from './brisa.js'

// Cues from the popular architecture of Pescadería and La Chanca. Split
// long frontages into low, separately painted houses sharing party walls.
const white=0xfff8ec,iron=0x343b3c
const palette=[white,0xfffcf2,0xf5ebd7,0xf2f0e5,0xf9eadd,0xe7d9bb,0xffca52,0xe28052,0xcd6147,0x538dbb,0x72afb1,0x6aaca0,0x95c185,0xf5a794]
const shutters=[0x28726f,0x3e6686,0x355f4f,0x8e5335,0x8f4839,0x4c6077]
export const isChanca=(x,z)=>x< -904 && x> -1750 && z> -490 && z<211

function planter(m,pos,u,y,r){
  const [x,,z]=pos(u,y,.204)
  m.post(x,y,z,.265,.133,0xad5b3e,M.plaster,7,.21)
  m.post(x,y+.211,z,.067,.228,0xc9794b,M.plaster,7)
  const flower=pick(r,[0xc3314f,0xf5818f,0xfff0cc,0xe52837])
  for(let i=0;i<8;i++){
    const a=TAU*i/8,dx=Math.sin(a),dz=Math.cos(a),q=r()
    const b=[x+dx*.23,y+.411+.129*q,z+dz*.23]
    m.tri([x,y+.164,z],[x+dx*.228+dz*.129,y+.463,z+dz*.228-dx*.129],b,0x38683a,M.cloth)
    if(i%2===1)m.ellipsoid(...b,.079,.077,.081,flower,M.cloth,5,3)
  }
}
function opening(m,panel,pos,x,y,w,h,door,c,detail,r){
  const l=x-w*.5,b=x+w*.5
  panel(l-.12,b+.12,y-.108,y+h+.151,.018,white,M.plaster)
  panel(l,b,y,y+h,.044,door?c:0x354548,door?M.plaster:M.window)
  if(!detail)return
  const sill=(z,d,h,c)=>{
    panel(l-.13,b+.13,z,z+h,d,c,M.plaster)
    m.quad(pos(l-.13,z+h,0),pos(l-.13,z+h,d),pos(b+.13,z+h,d),pos(b+.13,z+h,0),c,M.plaster,undefined,UP)
  }
  sill(y+h+.069,.222,.098,0xddd4c5)
  if(door){
    for(let i=0;i<2;i++){
      const left=l+.081+(i*w*.49)
      for(let j=0;j<3;j++){
        const a=y+.12+j*(h-.17)/3
        panel(left,left+w*.345,a,a+h*.228,.061,tint(c,j<2?1.19:.64),M.plaster)
      }
    }
    const a=pos(b-.129,y+1.031,.109)
    m.ellipsoid(...a,.046,.054,.049,0xbc914e,M.metal,6,3)
    sill(y-.122,.367,.104,0xd1bb93)
    return
  }
  panel(x-.035,x+.035,y,y+h,.074,c,M.plaster)
  panel(l,b,y+h*.68,y+h*.68+.046,.074,0xd4c4a4,M.plaster)
  sill(y-.075,.32,.107,white)
  for(const s of [-1,1]){
    const u=x+s*(w*.5-.069)
    panel(u-.07,u+.07,y,y+h,.071,c,M.plaster)
    m.quad(pos(x+s*w/2,y,.247),pos(x+s*w/2,y,.061),pos(x+s*w/2,y+h,.061),pos(x+s*w/2,y+h,.247),0x6b6a61,M.metal)
  }
  for(const k of [.127,.784])panel(l-.045,b+.045,y+k*h,y+k*h+.052,.221,iron,M.metal)
  for(let i=0;i<9;i++){
    const u=x+w*(i/8-.5)
    panel(u-.015,u+.015,y+.044,y+h-.028,.226,iron,M.metal)
  }
  if(r()<.223)planter(m,pos,x+w*.22,y+.013,r)
}
export function frontage(m,b,detail,length,pos,panel,ya,yb,top,face,regiones=false){
  const n=Math.max(1,Math.round(length/6.81))
  const r=random(b.seed+face*99451),w=length/n
  const base=t=>ya+(yb-ya)*t/length
  for(let k=0;k<n;k++){
    const u=k*w,v=u+w
    const terrace=b.party
    const fill=terrace?pick(r,[0xf9eed6,0xf5eddc,0xecc78e,0xfffcf4,0xe7d2ba,0xf1dfae,0xe2cab6,0xf9f1e2,0xe7bfa9]):regiones?pick(r,[white,white,white,0xf3ebd8,0xeee7d6,0xfffcf5,0xeed3bd]):pick(r,palette)
    const trim=regiones?pick(r,[0x1f5141,0x6a4634,0x615141,0x40655f]):pick(r,shutters)
    const cap=top+.2+r()*.364
    m.quad(pos(u,base(u)-.56,0),pos(v,base(v)-.56,0),pos(v,cap,0),pos(u,cap,0),fill,M.plaster,undefined,null,[.71,.71,1,1])
    const band=regiones?pick(r,[0xb09179,0xb15744,0x876f63,0xe1ccaf]):r()<.45?0xd4c4af:trim
    m.quad(pos(u,base(u)-.34,.009),pos(v,base(v)-.34,.009),pos(v,base(v)+.369,.009),pos(u,base(u)+.369,.009),band,M.plaster)
    panel(u,v,cap-.145,cap+.044,.098,white,M.plaster)
    m.quad(pos(u,cap+.041,-.137),pos(u,cap+.041,.099),pos(v,cap+.041,.099),pos(v,cap+.041,-.137),white,M.plaster)
    if(terrace){
      for(const x of [u+.02,v-.19])
        panel(x,x+.176,base(x)+.371,cap-.139,.022,tint(band,1.103),M.plaster)
    }
    if(w<2.8)continue
    const left=r()>.5
    for(let j=0;j<2;j++){
      const a=u+w*(.245+.51*j)
      const door=left===(j===0)
      const y0=base(a)
      const gap=cap-y0
      if(gap<2.703)continue
      const floorCount=clamp(Math.round(gap/3.5),1,3)
      const span=Math.min(w*.321,1.34)
      opening(m,panel,pos,a,y0+(door?.015:.871),door?span*.859:span,door?2.223:1.425,door,trim,detail,r)
      for(let t=1;t<floorCount;t++){
        const y=cap-(floorCount-t)*3.033+.411
        const terraceDoor=terrace && door && t===1 && r()<.67
        opening(m,panel,pos,a,y-(terraceDoor?.565:0),span,terraceDoor?2.104:1.632,false,trim,detail,r)
        if(terraceDoor && detail){
          const l=a-span*.71,b=a+span*.71,f=y-.595
          m.quad(pos(l,f,0),pos(l,f,.756),pos(b,f,.756),pos(b,f,0),white,M.marble)
          panel(l,b,f-.16,f,.756,band,M.plaster)
          for(const d of [f+.094,f+.998])panel(l,b,d,d+.049,.717,iron,M.metal)
          for(let j=0;j<=12;j++){
            const t=l+(b-l)*j/12
            panel(t-.019,t+.019,f,f+1.031,.718,.01+r()>.22?iron:trim,M.metal)
          }
          for(const t of [l,b])m.tube(pos(t,f+1.052,.01),pos(t,f+1.052,.718),.029,.029,iron,M.metal,6)
          if(r()<.59)planter(m,(x,y,d)=>pos(x,y,d+.33),a-.376,f+.01,r)
        }else if(terrace && detail && r()<.465){
          const t=pick(r,[0xb99674,0xc3bb99,0x59644b,0x658474,0xcccdb7])
          const l=a-span*.61,b=a+span*.61
          m.quad(pos(l,y+.808,.597),pos(b,y+.808,.597),pos(b,y+1.816,.161),pos(l,y+1.816,.161),t,M.cloth)
          panel(l,b,y+.667,y+.819,.602,t,M.cloth)
          for(const d of [l,b])m.tube(pos(d,y+.61,.113),pos(d,y+.812,.609),.02,.022,0xdedacc,M.metal,5)
        }
      }
    }
    if(!detail)continue
    const x=u+.18
    panel(x-.063,x+.063,base(x)-.12,cap+.08,.123,0xe2ddd1,M.metal)
    if(r()<.225 && w>4.65){
      const a=pos(u+.48,cap-.446,.415),b=pos(v-.48,cap-.465,.415)
      m.tube(a,b,.012,.013,iron,M.metal,4,false)
      for(let j=0;j<5;j++){
        const left=u+.72+j*(w-1.42)/5,t=.47+.61*r()
        const hook=x=>pos(x,cap-.446-.019*(x-u-.48)/(w-.96),.415)
        linen(m,hook(left),hook(left+.62),t,pick(r,[0xf1eddb,white,0xffc149,0x3c5177,0xeacebd]))
      }
    }
  }
}
