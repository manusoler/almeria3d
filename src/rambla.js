import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { mix,offset,pose,TAU } from './math.js'

const blanca=0xf5f1e7,plate=0x9ca7a9,bronze=0x715432,jet=0xb6e5f1
function obelisk(m){
  for(const s of [-1,1]){
    const p=(u,v,h)=>[s*(u+.19),h,v]
    const base=1.061,top=.463
    for(const dir of [-1,1]){
      m.quad(p(0,base*dir,.73),p(base,base*dir,.73),p(top,top*dir,16.7),p(0,top*dir,16.7),blanca,M.marble)
      const u=dir===1?base:0,v=dir===1?top:0
      m.quad(p(u,-base,.73),p(u,base,.73),p(v,top,16.7),p(v,-top,16.7),dir===1?blanca:plate,M.marble)
      m.tri(p(0,top*dir,16.7),p(top,top*dir,16.7),p(0,0,17.74),blanca,M.marble)
    }
    m.tri(p(top,-top,16.7),p(top,top,16.7),p(0,0,17.74),plate,M.marble)
    for(let i=0;i<14;i++){
      const u=mix(base,top,i/14)
      m.box(s*(.19+u*.5),.75+i*1.14,0,u+.016,.045,u*2+.036,plate,M.marble)
    }
    m.box(s*.738,.81,0,1.3,1.41,2.4,blanca,M.marble)
    m.box(s*.18,8.73,0,.076,15.92,.133,0xffd99b,M.lamp)
  }
}
export function fountain(city,m,u,v,r,number,obel=false){
  const pos=city.site(u,v,r*2,r*2,0,4)
  if(!pos)return
  const [x,z]=pos,y=city.land.base(x,z)
  city.prop('wall',x,z,0,r,.76)
  m.at(pose(x,y,z,-.429),()=>{
    m.post(0,-.52,0,.913,r,plate,M.marble,52)
    m.post(0,.39,0,.324,r+.106,blanca,M.marble,58)
    m.post(0,.71,0,.028,r-.322,0x337f88,M.water,56)
    if(obel)obelisk(m)
    else {
      m.post(0,.738,0,.68,r*.34,blanca,M.marble,24,r*.21)
      m.post(0,1.41,0,.173,r*.43,0xc0c7c7,M.marble,28,r*.443)
      m.post(0,1.57,0,.03,r*.403,0x659bb1,M.water,28)
      m.post(0,1.6,0,r*.669,.139,jet,M.jet,7,.074)
    }
    for(let i=0;i<number;i++){
      const a=i/number*TAU,c=Math.cos(a),s=Math.sin(a)
      const p=t=>{
        const d=r-.374-(obel?r*.33:r*.511)*t
        return [c*d,.71+t*(1-t)*(obel?4.6:5.25)+.181*(1-t),s*d]
      }
      m.post(c*(r-.347),.71,s*(r-.347),.222,.068,bronze,M.metal,5,.048)
      for(let j=0;j<7;j++)m.tube(p(j/7),p((j+1)/7),.027,.023,jet,M.jet,4,false)
      if(i%4===0)m.post(c*(r-.743),.725,s*(r-.743),.052,.144,0xafe8fd,M.lamp,7)
    }
  })
}

function sail(m,s){
  const edge=0xbac2c5
  m.post(0,-.33,0,13.245,.133,plate,M.metal,9,.087)
  m.post(0,0,0,.41,.277,plate,M.metal,9)
  m.ellipsoid(0,12.931,0,.178,.174,.181,plate,M.metal)
  const p=(u,v)=>[s*(u*.391+Math.sin(v*Math.PI)*1.107*Math.sin(Math.PI*u)),2.78+v*9.671-u*.47,
    .235+u*7.83*(1.-v)+.05*v]
  for(let i=0;i<8;i++){
    const a=i/8,b=(i+1)/8
    for(let j=0;j<14;j++){
      const v=j/14,n=(j+1)/14
      m.quad(p(a,v),p(b,v),p(b,n),p(a,n),i%2===0?0xf9f3dd:0xf2eed9,M.cloth)
      if(i===7)m.tube(p(1,v),p(1,n),.027,.027,edge,M.metal,4,false)
    }
  }
  m.tube([0,2.83,0],p(1,0),.089,.081,plate,M.metal,5)
  m.tube([0,12.68,0],p(1,0),.029,.026,plate,M.metal,5,false)
  m.tube([0,2.91,0],[0,2.81,2.526],.093,.055,edge,M.metal,7)
  m.box(0,2.716,1.28,.217,.092,2.194,0xffe6bb,M.lamp)
}

export function velas(world){
  if(world.city.survey)return
  const {city}=world,m=new LandmarkMesh(),angle=.332
  fountain(city,m,106,595,2.92,24,true)
  fountain(city,m,78,648,6.11,103)
  for(const side of [-1,1]){
    for(let j=0;j<4;j++){
      const [x,z]=offset([92,610],side*10.423,j*13.21-25.82,angle)
      if(city.net.surface(x,z,.532)||city.buildingAt(x,z,1.1)||city.objectAt(x,z,.64))continue
      const y=city.land.base(x,z)
      m.at(pose(x,y,z,angle),()=>sail(m,side))
      city.prop('wall',x,z,0,.228,12.6)
      const [u,v]=offset([x,z],side*2.7,5.88,angle)
      if(!city.net.surface(u,v,.64) && !city.buildingAt(u,v,1.3) && !city.objectAt(u,v,1.73))
        city.prop('palm',u,v,0,.289,8.86+.743*(j%3))
      for(const end of [-1,1]){
        const [u,v]=offset([x,z],-side*1.51,2.326+end*2.67,angle)
        if(city.site(u,v,.73,1.93,angle,0) && !city.objectAt(u,v,1.22))city.prop('bench',u,v,angle+side*Math.PI/2,.67,.91)
      }
    }
  }
  if(m.count)world.attachLandmark(92,611,m,86,921,.42)
}
