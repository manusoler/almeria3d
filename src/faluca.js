import { M, Mesh, tint, UP } from './mesh.js'
import { len2, mul, point, pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { wake, waterShadow } from './barcos.js'
import { flag } from './brisa.js'
import { quarterdeck, shipPose } from './travesia.js'

const pine=0x9b5b32,oak=0x66402b,tar=0x371f1a,rust=0xad422a,amber=0xd6a050
const flax=0xead6ac,brass=0xb48449,shroud=0x46342a
const mast=[0,11.747,-2.84],pivot=[.225,9.33,-2.198]
const half=8.342,depth=1.521
const sheer=u=>1.073+.974*u*u+.192*u**6
const beam=u=>.078+2.519*Math.pow(Math.max(0,1-u*u),.759)*(1+.056*u)
const top=u=>sheer(u)+.671
const at=(s,u,y,scale,extra=0)=>[s*(scale*beam(u)+extra),y,half*u]

// La misma carena para la exposición y la navegación. La variable u
// recorre la quilla de proa a popa. La flotación coincide con y = 0.
function hull(m,detail){
  const n=detail?36:14
  const side=(s,u,i)=>{
    const y=top(u)
    if(i<0){
      const f=-i/5
      return [s*(beam(u)*(.04+.96*Math.sqrt(1-f*f))),-depth*f,half*u*(1-.056*f*f)]
    }
    return at(s,u,i*y/10,1+.046*Math.sin(i*.27))
  }
  for(const s of [-1,1]){
    for(let i=0;i<n;i++){
      const a=s*(i*2/n-1),b=s*((i+1)*2/n-1)
      for(let j=-5;j<10;j+=detail?1:5){
        const k=j+(detail?1:5)
        const c=j<0?rust:j===6 || j===9?tar:oak
        m.quad(side(s,a,j),side(s,a,k),side(s,b,k),side(s,b,j),
          tint(c,.939+.072*Math.sin(2.435*j)),M.iroko,[0,0,.431,2.77])
      }
      const rail=(u,d,h=0)=>at(s,u,top(u)+h,1.0197,d)
      m.quad(rail(a,-.117),rail(b,-.117),rail(b,.051),rail(a,.051),pine,M.iroko,undefined,UP)
      const board=(u,f)=>at(s,u,sheer(u),f)
      m.quad(rail(a,-.117),rail(b,-.117),board(b,.972),board(a,.972),oak,M.iroko)
      m.quad(board(a,0),board(b,0),board(b,1.011),board(a,1.011),0xc48e59,M.iroko,[0,0,1,1],UP)
      if(!detail)continue
      for(const [j,r,c] of [[2,.036,tar],[6,.055,tar],[9,.043,pine],[10,.066,tar]])
        m.tube(side(s,a,j),side(s,b,j),r,r,c,M.iroko,6,false)
      if(i%2===0)m.tube(rail(a,-.109,.008),board(a,.931),.07,.089,pine,M.iroko,5)
      const ledge=(u,k)=>at(s,u,sheer(u)+k,1.026,.041)
      if(i>=2 && i<n-2)m.tube(ledge(a,.49),ledge(b,.49),.014,.014,amber,M.metal,5,false)
    }
    if(detail)for(const u of [-.438,-.017,.381]){
      const port=(a,y,d)=>at(s,u+a,sheer(u+a)+y,1.041,d)
      const sq=(w,h,d,c)=>m.quad(port(w,.23-h,d),port(w,.23+h,d),port(-w,.23+h,d),port(-w,.23-h,d),c,M.plaster,[0,0,1,1],[s,0,u*.5])
      sq(.026,.191,.043,flax)
      sq(.019,.151,.059,0x231610)
      for(const k of [-1,1])m.tube(port(.02*k,.09,.062),port(.02*k,.365,.062),.016,.016,amber,M.metal,5)
    }
    m.tube([0,-depth,7.877*s],[0,2.882,8.35*s],.151,.179,tar,M.iroko,7)
  }
  m.box(0,-depth,0,.237,.197,15.892,rust,M.iroko)
  // Roda sobreelevada y dos losanges en el tajamar.
  m.tube([0,2.762,-8.332],[0,4.114,-8.641],.168,.064,tar,M.iroko,7)
  for(const s of [-1,1]){
    m.tri([0,4.073,-8.623],[s*.14,2.762,-8.332],[s*.806,2.433,-7.545],oak,M.iroko,[s,.13,-.25])
    const diamond=(d,r,c)=>{
      const p=(u,v)=>[s*(.964+u*.536+d),2.079+v,-7.344+u]
      m.quad(p(-r,0),p(0,r*.593),p(r,0),p(0,-r*.593),c,M.metal,undefined,[.8*s,0,-.6])
    }
    diamond(0,.248,flax)
    diamond(.029,.121,tar)
  }
  // Alcázar sobre voladizos y dos aletas curvas que flanquean el timón.
  for(const s of [-1,1]){
    m.tube([0,.53,7.52],[s*1.658,2.027,8.975],.13,.098,tar,M.iroko,7)
    m.tube([s*1.43,1.137,6.179],[s*1.729,2.247,8.849],.136,.129,oak,M.iroko,7)
    m.box(s*1.672,2.274,7.285,.174,.684,4.052,oak,M.iroko)
    m.box(s*1.663,2.633,7.285,.213,.091,4.19,pine,M.iroko)
    for(let i=0;i<6;i++){
      const wing=(u,k)=>[s*(1.421+.087*u),2.56+1.615*u,7.29+u*.734-u*u*1.389+k*(1.364-u*.987)]
      const a=i/6,b=(i+1)/6
      m.quad(wing(a,0),wing(a,1),wing(b,1),wing(b,0),oak,M.iroko,undefined,[s,0,0])
      for(const k of [0,1])m.tube(wing(a,k),wing(b,k),.061,.059,tar,M.iroko,6,false)
    }
    if(detail)letters(m,'ALMARIYA',[s*1.764,2.326,6.937],[0,-s],2.713,.334,flax)
  }
  m.box(0,2.022,7.218,3.54,.236,4.249,oak,M.iroko)
  m.box(0,2.352,9.241,3.533,.575,.156,oak,M.iroko)
  m.box(0,1.836,5.193,3.207,.609,.147,oak,M.iroko)
  if(detail){
    letters(m,'ALMARIYA',[0,2.39,9.329],[1,0],2.837,.35,flax)
    for(let i=0;i<3;i++)m.box(0,1.636+i*.2,4.553+i*.246,1.42,.156,.321,pine,M.iroko)
    for(let i=-6;i<=6;i++)m.box(i*.242,quarterdeck-.034,7.219,.23,.068,4.088,0xb58051,M.iroko)
  }
}

const lanterns=[[0,11.913,-2.841],[-1.437,4.413,6.813],[1.437,4.413,6.813],[0,4.319,-8.641]]
function tackle(m,detail,moored){
  const line=(a,b,r=.018)=>m.tube(a,b,r,r,shroud,M.iroko,5,false)
  m.tube([0,.92,0],mast,.224,.117,pine,M.iroko,11)
  m.tube([0,2.91,-8.39],mast,.026,.026,shroud,M.iroko,5)
  for(const s of [-1,1]){
    for(const z of detail?[-1.126,.428,2.032]:[1.19]){
      const u=z/half
      const a=at(s,u,top(u),.958)
      line(a,mast,.021)
      if(detail)m.tube(a,[a[0]*.967,a[1]+.369,a[2]-.107],.071,.056,brass,M.metal,6)
    }
    if(detail){
      for(const z of [-3.23,2.535])m.box(s*1.864,1.478,z,.818,.165,1.376,pine,M.iroko)
      for(const z of [-3.681,-2.74,2.094,2.911])m.box(s*1.813,1.268,z,.681,.442,.129,oak,M.iroko)
    }
  }
  if(detail){
    for(let i=0;i<12;i++){
      const k=(i+.64)/12
      const p=t=>[0,.92+(k+t)*10.827,(k+t)*mast[2]]
      m.tube(p(-.0038),p(.0038),.239-k*.093,.239-k*.093,i%3?tar:brass,M.metal,10)
    }
    for(const z of [1.961,-2.58]){
      m.box(0,1.217,z,1.646,.127,1.282,tar,M.iroko)
      for(let i=-5;i<=5;i++)m.box(i*.144,1.31,z,.092,.068,1.332,pine,M.iroko)
      for(let j=-2;j<=2;j++)m.box(0,1.305,z+j*.31,1.656,.068,.071,pine,M.iroko)
    }
    for(let j=0;j<4;j++)for(let i=0;i<16;i++){
      const p=a=>[1.145+.322*Math.cos(a*TAU/16),2.189+.047*j,7.1+.467*Math.sin(a*TAU/16)]
      m.tube(p(i),p(i+1),.027,.027,flax,M.iroko,5,false)
    }
  }
  if(moored){
    m.tube([.281,3.607,-10.853],[.266,4.113,10.614],.061,.055,oak,M.iroko,7)
    for(const z of [-6.123,-1.286,1.488])line(mast,[.272,3.86+.024*z,z])
    m.box(0,.514,8.515,.163,3.841,.613,oak,M.iroko)
    m.box(0,-.754,8.515,.188,1.453,.627,rust,M.iroko)
  }else{
    for(const [x,y,z] of lanterns){
      m.post(x,y-.312,z,.576,.035,brass,M.metal,6)
      m.post(x,y-.156,z,.296,.104,0xffdc89,M.lamp,8)
      m.post(x,y+.136,z,.126,.159,brass,M.metal,8,.058)
    }
    m.at(pose(0,11.725,-2.834,Math.PI/2),()=>flag(m,0,0,0,2.477,.714,[0xaf3726],{pointed:true}))
    m.tube([0,9.236,-2.189],pivot,.112,.127,brass,M.metal,8)
  }
}

export function faluca(detail=true,moored=true){
  const m=new Mesh()
  hull(m,detail)
  tackle(m,detail,moored)
  return m
}

export function cradle(m){
  for(const z of [-3.14,3.14])for(const s of [-1,1]){
    m.box(2.537*s,-1.601,z,1.87,.171,.726,rust,M.iroko)
    m.tube([2.191*s,-1.59,z],[2.191*s,-.223,z],.149,.124,rust,M.iroko,6)
    m.tube([3.21*s,-1.588,z],[2.207*s,-.606,z],.115,.087,rust,M.iroko,5)
  }
}

// El puño de amura, el de pena y el de escota definen la vela latina.
// La antena gira entera en la driza. En las costuras se comparte la
// amplitud de la onda, que vale cero a lo largo de la antena.
const footRise=.637
function sail(u,v,d=0){
  const billow=Math.max(0,27*u*v*(1-u-v))
  return [1.617*billow+d,-5.192+10.378*u+footRise*v,-5.68+11.36*u+14.188*v]
}
function lateen(){
  const m=new Mesh()
  m.tube(sail(-.047,0),sail(1.049,0),.132,.068,pine,M.iroko,9)
  for(let i=0;i<14;i++){
    const u=i/13
    m.tube(sail(u-.003,0),sail(u+.003,0),.146-.06*u,.146-.06*u,flax,M.iroko,9)
  }
  const ochre=0xc99747,ruby=0xa23d21,blue=0x155060
  function stitch(a,b,c,paint,d=0){
    const tri=[a,b,c].map(([u,v])=>m.vertex(sail(u,v,d),[1,0,0],paint,M.linen,5*u,3.8*v*(1-v)))
    m.index(...tri)
  }
  const n=32
  for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
    const seam=(x,y)=>[x/n,y/n]
    const paint=k=>{
      const edge=Math.min(i,j,n-i-j-k)
      return edge<1?ruby:edge===1?ochre:i%4===0?0xf9dfaf:0xfff0ce
    }
    const a=seam(i+1,j),b=seam(i,j+1)
    stitch(seam(i,j),a,b,paint(1))
    if(i+j<n-1)stitch(b,a,seam(i+1,j+1),paint(2))
  }
  // Rosa de ocho puntas bordada en las dos caras.
  for(const s of [-1,1])for(let i=0;i<8;i++){
    const point=(k,r)=>{
      const h=Math.cos(TAU/8*k)*r,z=Math.sin(TAU/8*k)*r
      const u=(h-footRise*z/14.188)/(10.378-footRise*11.36/14.188)
      return [1/3+u,1/3+(z-u*11.36)/14.188]
    }
    for(const dir of [-1,1]){
      const ray=(j,r)=>point(i+dir*.5*r*(1-j/5),.719*r*(1-j/5)+(i%2?1.479:2.223)*j/5)
      for(let j=0;j<5;j++){
        const c=dir<0?blue:ochre
        stitch(ray(j,0),ray(j,1),ray(j+1,0),c,s*.045)
        if(j<4)stitch(ray(j,1),ray(j+1,1),ray(j+1,0),c,s*.045)
      }
    }
  }
  return m
}

// El mismo eje mueve la pala, la caña y las manos que la gobiernan.
const bar=d=>[0,.239+d*.188,-d]
const rudderPose=turn=>pose(0,2.573,8.441,-.143*turn)
export function gripPose(turn,side){
  const end=pose(...bar(2.27-side*.131),0,Math.atan(.188))
  return mul(rudderPose(turn),mul(end,pose(0,0,0,Math.PI/2)))
}

function tiller(){
  const m=new Mesh()
  m.box(0,-1.935,0,.252,4.413,.519,oak,M.iroko)
  m.box(0,-3.285,0,.257,1.601,.524,rust,M.iroko)
  m.tube(bar(0),bar(1.97),.108,.071,pine,M.iroko,8)
  m.tube(bar(1.97),bar(2.051),.073,.028,brass,M.metal,9)
  m.tube(bar(2.051),bar(2.52),.029,.026,oak,M.iroko,10)
  m.tube(bar(2.51),bar(2.553),.037,.037,brass,M.metal,10)
  m.post(0,.27,-.195,.214,.086,brass,M.metal,9)
  return m
}

function buoy(active){
  const m=new Mesh()
  const c=active?0xf99b22:0x168895
  m.post(0,-.418,0,1.08,.801,c,M.rubber,12,1.034)
  m.post(0,.54,0,.216,1.036,0xfffbdf,M.plaster,12)
  m.post(0,.754,0,1.128,1.064,c,M.rubber,12,.333)
  m.post(0,1.869,0,.326,.347,0xfff8cf,M.lamp,10)
  m.post(0,2.185,0,.117,.369,c,M.plaster,10)
  if(active){
    m.post(0,2.291,0,3.907,.066,tar,M.metal,7)
    flag(m,0,6.118,0,2.468,1.537,[0xffd067,0xc34024,0xffd067])
    m.ellipsoid(0,6.236,0,.222,.227,.222,0xffe6a2,M.lamp,8,6)
  }
  return m
}

function rig(model,t,time){
  const sheet=t.wind*(.223+.464*t.sheet)+.016*Math.sin(time*1.6)
  return mul(model,pose(...pivot,sheet))
}

// La amura y la escota unen la vela orientable a puntos fijos del casco.
function rope(){
  const m=new Mesh()
  m.post(0,0,0,1,.021,shroud,M.iroko,6)
  return m
}
function line([x,y,z],[u,v,w]){
  const dx=u-x,dy=v-y,dz=w-z
  const m=pose(x,y,z,Math.atan2(-dx,dz),Math.atan2(len2(dx,dz),dy))
  m[4]=dx
  m[5]=dy
  m[6]=dz
  return m
}

// En el vuelo y en la cámara de juego sólo se lee la misma instantánea.
export function drawVoyage(list,cached,t,time,eye){
  const {x,z,yaw,speed,rudder,gates,index}=t
  if(len2(x-eye[0],z-eye[2])<647){
    const model=shipPose(t,time)
    const part=(key,make,model,lights)=>list.push({mesh:cached(key,make),model,cast:true,lights})
    part('almariya',()=>faluca(true,false),model,lanterns.map((v,i)=>[...point(model,v),i?1.13:2.74]))
    const canvas=rig(model,t,time)
    part('lateen',lateen,canvas)
    part('rope',rope,line(point(model,[0,2.911,-8.39]),point(canvas,sail(0,0))))
    part('rope',rope,line(point(model,[0,2.514,9.241]),point(canvas,sail(0,1))))
    part('tiller',tiller,mul(model,rudderPose(rudder)))
    const shade=pose(x,.066,z,yaw)
    for(const i of [0,2,8,10])shade[i]*=.816
    list.push({mesh:cached('trawlerShade',()=>waterShadow(false,true)),model:shade,blend:true})
    if(speed>.23){
      const trail=pose(x,.061,z,yaw)
      for(const i of [0,2])trail[i]*=1.264
      for(const i of [8,10])trail[i]*=.834+speed*.097
      list.push({mesh:cached('wake',wake),model:trail})
    }
  }
  for(const [i,mark] of gates.entries())for(const [u,v] of mark.buoys){
    const dist=len2(u-eye[0],v-eye[2])
    if(dist>415)continue
    const a=1.62*time+.083*u+.111*v,lit=i===index
    const model=pose(u,.161*Math.sin(a),v,mark.yaw,.071*Math.cos(a),.067*Math.sin(.631*a))
    list.push({mesh:cached(lit?'pennant':'buoy',()=>buoy(lit)),model,cast:dist<73,
      lights:lit?[[...point(model,[0,6.236,0]),1.089]]:null})
  }
}
