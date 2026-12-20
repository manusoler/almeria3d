import { arcadeTop } from './architecture.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { along, area, distance, offset, pose, TAU } from './math.js'
import { M } from './mesh.js'
import { districtView } from './parcelas.js'
import { districtRooms } from './rooms.js'
import { walkLevel } from './suelo.js'
import { theatreRoom } from './teatro.js'
import { drawFronts } from './tiendas.js'
import { panel } from './viviendas.js'

const ivory=0xffedc9,cream=0xeed6aa,stone=0xd4ae7b,ochre=0xc6a070,brass=0xb38548
const walnut=0x5a3628,blue=0x243b46,iron=0x35403b,bronze=0x796342

function lamp(m,x){
  const pipe=(a,b,r)=>m.tube(a,b,r,r,iron,M.metal,7,false)
  m.box(x,3.54,.776,.172,.84,.16,iron,M.metal)
  for(const s of [-1,1]){
    let p=[x,3.32,.81]
    for(let i=1;i<=8;i++){
      const u=i/8
      const q=[x+.298*s*u,3.32+u*.653+.254*Math.sin(Math.PI*u),.81+.892*u]
      pipe(p,q,.035);p=q
    }
    const [u,y,z]=p
    m.post(u,y-.102,z,.232,.076,bronze,M.metal,8,.164)
    for(let i=0;i<9;i++){
      const a=i/9*TAU
      m.at(pose(u+.171*Math.cos(a),y+.096,z+.171*Math.sin(a),a),()=>{
        m.ellipsoid(0,0,0,.112,.041,.067,brass,M.metal,6,3)
      })
    }
    m.ellipsoid(u,y+.317,z,.233,.283,.233,0xffe6ac,M.lamp,10,6)
    m.post(u,y+.538,z,.143,.129,iron,M.metal,8,.014)
  }
}

function balustrade(m,x,y,z,width,count){
  for(const [h,w] of [[.078,.177],[.873,.164],[.94,.085]])m.box(x,y+h,z,width,w,.237,ivory,M.plaster)
  for(let i=0;i<count;i++){
    const u=x+((i+.5)/count-.5)*width
    m.post(u,y+.166,z,.35,.056,cream,M.marble,6,.086)
    m.post(u,y+.516,z,.287,.086,cream,M.marble,6,.04)
  }
}

// Lira de bronce, medallón y guirnalda. Los bajorrelieves se separan de la
// piedra para que proyecten su sombra sobre el frontón a lo largo del día.
function lyre(m,x,y,z,r){
  const at=(u,v)=>[x+u*r,y+v*r,z]
  for(const s of [-1,1]){
    const path=[[0,-.55],[.29,-.445],[.41,-.16],[.347,.134],[.48,.481],[.319,.58]]
    for(let i=1;i<path.length;i++){
      const [u,v]=path[i-1],[a,b]=path[i]
      m.tube(at(u*s,v),at(a*s,b),.082*r,.077*r,bronze,M.metal,7)
    }
    m.ellipsoid(...at(s*.31,.565),.102*r,.102*r,.089*r,brass,M.metal,7,4)
  }
  for(let i=-1;i<=1;i++)m.tube(at(i*.133,-.385),at(i*.133,.338),.019*r,.018*r,brass,M.metal,5)
  m.box(...at(0,.324),r*.78,.077*r,.114*r,bronze,M.metal)
  m.box(...at(0,-.415),r*.565,.081*r,.115*r,bronze,M.metal)
}

function balcony(m){
  for(const [y,w,d,h,c] of [[5.09,21.43,1.763,.295,stone],[5.34,21.62,1.976,.219,ivory],
    [5.51,21.38,1.741,.15,cream],[10.78,21.54,1.068,.235,cream],[10.963,21.64,1.22,.139,ivory],
    [14.78,21.66,1.199,.186,cream],[15.049,22.09,1.442,.255,ivory],[15.262,21.563,1.164,.16,cream]]){
    m.box(0,y,d/2,w,h,d,c,M.plaster)
  }
  for(let i=-2;i<=2;i++){
    const x=i*4.053
    balustrade(m,x,5.575,1.642,3.53,13)
    balustrade(m,x,11.19,.883,2.447,9)
    if(i)balustrade(m,x,15.29,.854,3.57,12)
    if(Math.abs(i)===1)lyre(m,x,14.18,.859,.649)
  }
  for(let i=-2.5;i<3;i++){
    const x=i*4.053
    for(const [y,z] of [[5.57,1.643],[15.273,.854]]){
      m.box(x,y+.468,z,.53,1.01,.44,stone,M.plaster)
      m.box(x,y+.939,z,.667,.195,.535,ivory,M.marble)
    }
    m.box(x,4.837,1.167,.467,.49,.966,cream,M.plaster)
    m.ellipsoid(x,4.714,1.326,.286,.311,.319,ivory,M.plaster,8,5)
    m.post(x,16.321,.855,.439,.219,ivory,M.plaster,8,.105)
    m.ellipsoid(x,16.84,.855,.164,.229,.164,stone,M.plaster,8,4)
  }
  for(let i=-34;i<=34;i++)m.box(i*.31,14.926,1.154,.159,.144,.209,ochre,M.plaster)
  m.box(0,15.68,.741,3.529,.989,.502,ochre,M.plaster)
  for(const [r,z,c] of [[1.292,.918,cream],[1.113,1.064,ivory],[.986,1.153,stone]]){
    m.tube([0,15.927,z-.226],[0,15.927,z],r,r,c,M.marble,28)
  }
  lyre(m,0,15.993,1.239,1.363)
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const a=1.28-i*.25
    m.at(pose(s*(2.237+.894*Math.cos(a)),15.871+.634*Math.sin(a),1.032,0,0,a*s),()=>{
      m.ellipsoid(0,0,0,.307,.136,.174,ivory,M.plaster,7,4)
    })
  }
}

function bay(m,x){
  m.box(x,7.035,.243,4.063,15.46,.488,stone,M.plaster)
  for(const [y,spring,r,top] of [[-.35,3.14,1.406,4.975],[5.488,8.107,1.532,10.48]]){
    const upper=y>0
    panel(m,x,y,.513,r*2,spring+r-y,upper?0x395661:blue,M.glass)
    arcadeTop(m,x,spring,.722,r,top,.185,.134,stone,ivory)
    for(const s of [-1,1]){
      m.box(x+s*(1.013+r*.5),(top+y)/2,.606,2.027-r,top-y,.232,stone,M.plaster)
      m.box(x+s*(r+.062),(spring+y)/2,.726,.158,spring-y,.213,cream,M.plaster)
      m.box(x+s*(r+.127),spring-.076,.769,.438,.189,.244,ivory,M.marble)
      for(const u of [.52,.97])m.box(x+s*r*u,(y+spring)*.5,.565,.066,spring-y,.111,walnut,M.iroko)
      if(!upper){
        m.box(x+s*.651,.367,.536,1.289,1.031,.066,walnut,M.iroko)
        for(let i=0;i<2;i++){
          const u=x+s*(.325+.632*i)
          m.box(u,.376,.573,.547,.846,.037,0x8d5734,M.iroko)
          m.box(u,.376,.594,.436,.69,.018,walnut,M.iroko)
        }
        m.box(x+s*.107,1.238,.651,.044,.452,.052,brass,M.metal)
      }
    }
    m.box(x,(spring+y)*.5,.57,.126,spring-y,.146,walnut,M.iroko)
    for(const v of [spring-1.026,spring])m.box(x,v,.561,r*2,.087,.133,walnut,M.iroko)
    for(let i=1;i<8;i++){
      const a=i/8*Math.PI
      m.tube([x,spring,.57],[x+r*Math.cos(a),spring+r*Math.sin(a),.57],.034,.029,walnut,M.iroko,6)
    }
    m.box(x,spring+r+.131,.824,.327,.377,.225,ivory,M.marble)
  }
  panel(m,x,11.185,.498,1.963,2.182,blue,M.glass)
  for(const s of [-1,1])m.box(x+s*1.056,12.33,.58,.151,2.641,.279,cream,M.plaster)
  for(const u of [-.614,0,.614])m.box(x+u,12.25,.567,.062,2.17,.155,walnut,M.iroko)
  m.box(x,13.43,.68,2.819,.196,.38,ivory,M.plaster)
  let a
  for(let i=0;i<=10;i++){
    const u=i*.2-1,b=[x+u*1.263,13.59+.491*(1-u*u),.743]
    if(a)m.tube(a,b,.098,.098,cream,M.plaster,7,false)
    a=b
  }
}

function facade(m){
  for(let i=-2;i<=2;i++)bay(m,i*4.053)
  for(let j=-2.5;j<=2.5;j++){
    const x=j*4.053
    for(const [y,h] of [[1.75,5.89],[7.989,4.612],[12.984,3.779]]){
      m.box(x,y,.556,.547,h,.413,cream,M.plaster)
      m.box(x,y,.771,.287,h-.391,.058,stone,M.plaster)
      for(const s of [-1,1]){
        m.box(x,y+s*(h*.5-.124),.62,.757,.245,.585,ivory,M.marble)
        m.box(x,y+s*(h*.5-.31),.614,.63,.142,.452,ochre,M.plaster)
      }
    }
    lamp(m,x)
  }
  balcony(m)
  m.box(0,10.469,.66,20.938,.548,.393,cream,M.plaster)
  letters(m,'CÍRCULO MERCANTIL E INDUSTRIAL',[0,10.466,.87],[1,0],14.74,.547,0x4d402b)
  m.box(0,4.43,.948,3.796,.627,.14,iron,M.metal)
  letters(m,'TEATRO CERVANTES',[0,4.427,1.027],[1,0],3.626,.44,ivory)
}

function windows(m,width,y,upper){
  const n=Math.max(1,Math.floor(width/3.198))
  const w=Math.min(1.696,width/n*.573),h=upper?2.176:2.782
  for(let i=0;i<n;i++){
    const x=width*((i+.5)/n-.5)
    panel(m,x,y,.043,w,h,blue,M.glass)
    m.box(x,y+h/2,.081,.072,h,.079,walnut,M.iroko)
    for(const s of [-1,1]){
      m.box(x+s*w/2,y+h/2,.103,.119,h,.197,ivory,M.plaster)
      m.box(x,y+h/2+s*(h/2+.065),.151,w+.402,.181,.333,cream,M.plaster)
    }
    m.box(x,y+h*.702,.092,w,.07,.092,walnut,M.iroko)
    m.box(x,y+.51,.19,w,.662,.085,iron,M.rail)
  }
}

function shell(m,city,b,y,mid,top,upper){
  const ring=b.outer||(area(b.points)>0?b.points.slice().reverse():b.points)
  const base=upper?mid:y-1.636
  const height=upper?top:mid
  const rings=[ring,...(b.holes||[])]
  for(const points of rings)for(let i=0;i<points.length;i++){
    const a=points[i],q=points[(i+1)%points.length],w=distance(a,q)
    if(w<.045)continue
    const [x,z]=along(a,q,.5),yaw=Math.atan2(q[1]-a[1],q[0]-a[0])
    const rows=points===ring && b.facades?.get(i)
    if(rows)drawFronts(m,rows,city,height,height,true)
    m.at(pose(x,y,z,yaw),()=>{
      panel(m,0,base-y,0,w,height-base,0xe9c995,M.plaster,[0,0,w/4.2,(height-base)/4.2])
      if(rows || points!==ring || w<4.2)return
      const start=upper?5.622:.837
      if(i===0){
        for(const s of [-1,1])m.at(pose(s*13.264,0,0),()=>{
          windows(m,4.74,start,false)
          if(upper)windows(m,4.74,11.274,true)
        })
      }else{
        windows(m,w,start,false)
        if(upper)windows(m,w,11.274,true)
      }
      if(upper)for(const h of [5.16,10.779,14.88])
        m.box(0,h,.067,w,.269,.35,ivory,M.plaster)
    })
  }
  m.polygon(ring,height,upper?0xaa795e:0xd9c8ac,M.plaster,5,b.holes)
}

// El bloque alto tiene retranqueos y un patio de luces. Se conservan los
// dos polígonos, la dirección del local trasero y las cotas del extracto.
export function* cervantes(world){
  const {city}=world
  const blocks=city.blocks.cell(24,324).filter(b=>b.name==='Teatro Cervantes')
  const lower=blocks.find(b=>!b.minHeight && Math.abs(b.cx-27.85)<1)
  const upper=blocks.find(b=>b.minHeight && Math.abs(b.cx-24.87)<1)
  if(!lower || !upper)return
  const ring=lower.outer||(area(lower.points)>0?lower.points.slice().reverse():lower.points)
  const [a,b]=ring,yaw=Math.atan2(b[1]-a[1],b[0]-a[0])
  if(Math.abs(yaw-1.443)>.01 || Math.abs(distance(a,b)-32)>.25)return
  const origin=along(a,b,.5)
  const point=(u,v)=>offset(origin,u,v,yaw)
  const base=city.land.base(lower.cx,lower.cz)
  const y=walkLevel(city,...point(0,1.08)),m=new LandmarkMesh()
  const mid=base+lower.height,top=base+upper.height
  shell(m,city,lower,y,mid,top,false)
  yield
  shell(m,city,upper,y,mid,top,true)
  yield
  m.at(pose(origin[0],y,origin[1],yaw),()=>facade(m))
  lower.modelled=upper.modelled=true
  city.solid(...point(0,.35),21,.71,yaw,15.28)
  world.attachLandmark(lower.cx,lower.cz,m,73,841,.61)
  theatreRoom(city,[...point(0,-18),1,yaw],y)
  districtView(city,'Centro','Teatro Cervantes y Círculo Mercantil',point(6.82,17.42),point(0,0),-.263,
    {roomId:districtRooms.theatre,aliases:'teatro cine escenario palcos paseo de almeria',carAccess:[65.47,220.11]})
}
