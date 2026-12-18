import { M, UP, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { ellipse, sections } from './estadio-piel.js'
import { offset, pose } from './math.js'

const red=0xc51d27,claret=0x9f151d,white=0xf2f1e9,ivory=0xe5e5e0
const steel=0x747c82,dark=0x252731,slate=0x45535d

function surround(m){
  // Remnant of the original athletics track between the pitch apron and
  // the lower bowl. At the ends the first rows sit over this surface.
  const radial=(i,r)=>{
    const [u,v]=ellipse(i,0)
    return [u*r,-.025,v*r]
  }
  for(let i=0;i<sections;i++){
    const a=radial(i,1.012),b=radial(i+1,1.012)
    const start=m.n
    for(const q of [[0,-.025,0],a,b])m.vertex(q,UP,0xab625a,M.rubber,q[0]*.11,q[2]*.115)
    m.index(start,start+1,start+2)
    if(i>10 && i<37 || i>59 && i<85){
      const p=[a[0],.004,a[2]],q=[b[0],.004,b[2]]
      const pt=(s,r)=>[s[0]*r,.004,s[2]*r]
      for(const r of [.892,.913,.934,.955])m.quad(pt(p,r),pt(q,r),pt(q,r+.0008),pt(p,r+.0008),0xd6ac9c,M.stripe,undefined,UP)
    }
  }
  m.floor(-41.725,.012,0,4.632,97.125,0x346953,M.rubber)
  m.floor(0,.022,0,80.514,118.278,0x497e40,M.grass,[0,0,20,30])
  for(const s of [-1,1]){
    m.floor(0,.016,s*59.153,74,.681,0x44694f,M.rubber)
    for(const u of [-1,1]){
      const at=s*43.048,z=u*11.335
      m.floor(at,.031,z,2.918,.044,white,M.stripe)
      m.floor(s*44.419,.026,z,.123,7.752,0x8e8179,M.metal)
    }
  }
}

function board(m,w,msg,n=2){
  const width=w/n
  m.box(0,.477,0,w,.913,.212,dark,M.metal)
  for(let i=0;i<n;i++){
    const l=width*i-w/2+.033,r=l+width-.066
    m.quad([l,.114,.122],[r,.114,.122],[r,.913,.122],[l,.913,.122],
      0xaf242c,M.stadiumLED,[i*.19,0,i*.19+2.031,1])
    letters(m,msg[i%msg.length],[(l+r)/2,.519,.145],[1,0],width-.811,.897,white,null,M.backlit)
    m.box(l+.261,.514,.163,.137,.762,.043,white,M.light)
    m.box(l+.427,.514,.163,.032,.762,.044,ivory,M.light)
    for(const x of [l+.211,r-.231])m.box(x,.082,-.228,.061,.099,.654,slate,M.metal)
  }
}

function perimeter(site){
  const {m,solid}=site
  const ad=['ALMERÍA','JUEGOS MEDITERRÁNEOS','UD ALMERÍA','COSTA DE ALMERÍA']
  for(const s of [-1,1])for(const dir of [-1,1]){
    // Keep an opening at every axial tunnel, including behind the goals.
    const z=dir*57.713,u=s*21.629
    m.at(pose(u,0,z,dir>0?Math.PI:0),()=>board(m,37.022,ad,4))
    solid(u,z,37.029,.367,1.018)
    const x=s*40.443,l=s===1?4.371:19.433,r=53.23
    const v=dir*(l+r)/2
    m.at(pose(x,0,v,s*Math.PI/2),()=>board(m,r-l,ad,s>0?5:3))
    solid(x,v,.36,r-l,1.016)
    const k=dir*54.863
    m.at(pose(s*40.413,0,k,Math.PI*.5*s),()=>{
      m.box(0,.494,0,2.488,.917,.249,0xeee9da,M.plaster)
      letters(m,'UDA',[0,.506,.139],[1,0],1.896,1.027,red)
    })
    solid(s*40.413,k,.377,2.477,1.014)
  }
}

function paddedSeat(m){
  m.box(0,.224,0,.446,.357,.491,dark,M.plaster)
  m.box(0,.43,.031,.511,.172,.606,0x242931,M.cloth)
  m.at(pose(0,.921,-.267,0,.173),()=>{
    m.box(0,0,0,.521,.863,.128,0x2d303a,M.cloth)
    m.box(0,.427,0,.412,.246,.151,red,M.cloth)
    m.box(0,.236,.093,.379,.104,.033,red,M.cloth)
    m.box(0,.016,.083,.392,.262,.064,0x272d37,M.cloth)
    letters(m,'UDA',[0,.409,.084],[1,0],.321,.207,white)
    for(const s of [-1,1])m.box(.217*s,-.053,.099,.086,.537,.106,0x831528,M.cloth)
  })
  for(const s of [-1,1]){
    m.box(.237*s,.557,0,.049,.289,.199,slate,M.metal)
    m.box(.237*s,.715,.079,.065,.061,.377,dark,M.cloth)
  }
}

function dugout(m,glass){
  const r=1.068
  m.box(0,.089,0,10.483,.219,2.263,0x564744,M.plaster)
  m.box(0,.244,1.078,10.702,.214,.149,red,M.metal)
  for(let i=0;i<16;i++){
    const u=(i-7.5)*.623
    m.at(pose(u,.182,-.22),()=>paddedSeat(m))
  }
  const cover=(x,j)=>{
    const a=j*Math.PI/16
    return [x,.836+r*Math.sin(a),-r*Math.cos(a)]
  }
  const rib=(a,b)=>m.tube(a,b,.043,.043,red,M.metal,6,false)
  for(let i=-5;i<=5;i++){
    const x=i*1.042
    m.post(x,.086,-r,.806,.044,red,M.metal,7)
    for(let j=0;j<12;j++){
      rib(cover(x,j),cover(x,j+1))
      if(i<5)glass.quad(cover(x,j),cover(x+1.042,j),cover(x+1.042,j+1),cover(x,j+1),0x6a8b9b,M.balustrade)
    }
  }
  m.box(0,1.598,.747,10.68,.232,.119,red,M.metal)
  m.box(0,1.13,-1.035,10.507,.076,.064,red,M.metal)
  m.box(0,.437,-1.068,10.521,.095,.073,red,M.metal)
  m.box(0,.161,-1.073,10.541,.123,.123,claret,M.metal)
  letters(m,'ALMERÍA',[0,1.613,.827],[1,0],1.612,.233,white)
  for(const s of [-1,1]){
    const x=s*5.211
    rib([x,.124,.684],cover(x,12))
    glass.quad([x,.107,.698],[x,.107,-r],[x,.849,-r],[x,1.557,.725],0x7694a6,M.balustrade)
    m.box(x,.375,0,.099,.482,2.097,red,M.metal)
  }
}
function benches(site){
  const {m,glass,solid}=site
  const x=-41.521
  for(const s of [-1,1]){
    const v=s*9.336,rot=pose(x,0,v,-Math.PI/2)
    m.at(rot,()=>glass.at(rot,()=>dugout(m,glass)))
    solid(x,v,2.118,10.633,1.966)
    for(const delta of [4.23,14.4])m.floor(-38.814,.071,delta*s,4.28,.071,white,M.stripe)
    for(let i=0;i<7;i++)m.floor(-36.671,.069,(4.856+1.479*i)*s,.065,1.041,white,M.stripe)
    const z=s*16.157
    m.box(x,.361,z,.784,.737,1.422,0xb02b2d,M.plaster)
    m.box(x,.748,z,.825,.093,1.47,white,M.plaster)
    letters(m,'AGUA',[x+.413,.42,z],[0,-1],1.032,.364,white)
    for(let i=0;i<4;i++){
      const v=z+(i-1.5)*.209
      m.post(x,.797,v,.242,.043,0x6ca3bf,M.glass,7,.034)
      m.post(x,1.027,v,.035,.027,0xe3dbd1,M.plaster,6)
    }
    solid(x,z,.843,1.43,.821)
  }
}

function video(m,x,z,yaw,height,width){
  const h=width>22?5.253:4.421
  m.at(pose(x,height,z,yaw),()=>{
    const w=width*.5
    m.box(0,0,0,width+.56,h+.547,.445,dark,M.metal)
    m.quad([-w,-h*.5,.249],[w,-h*.5,.249],[w,h*.5,.249],[-w,h*.5,.249],0xb02530,M.stadiumLED)
    for(const s of [-1,1]){
      for(let j=1;j<=3;j++)m.box(s*(w-.486*j),0,.278,.156,h-.374,.031,0xeecfca,M.light)
      const u=s*w*.728
      m.box(u,.184,-.489,.184,9.12,.154,slate,M.metal)
      m.tube([u,-h*.5,-.46],[u,h*.5,-2.36],.105,.105,steel,M.metal,6,false)
    }
    letters(m,'ALMERÍA',[0,h*.124,.299],[1,0],width*.646,h*.814,white,null,M.backlit)
    letters(m,'UNIÓN DEPORTIVA',[0,-h*.279,.301],[1,0],width*.632,h*.213,white,null,M.backlit)
  })
}
export function gameField(m,city,world,x,y,z,a){
  const glass=new LandmarkMesh()
  const p=(u,v)=>offset([x,z],u,v,a)
  const solid=(u,v,w,d,h,turn=0)=>city.solid(...p(u,v),w,d,a+turn,h)
  const site={m,glass,city,p,y,a,solid}
  surround(m)
  perimeter(site)
  for(const s of [-1,1])m.at(pose(0,0,0,s===1?0:Math.PI),()=>goalStand(site,s))
  glass.at(pose(x,y,z,a),()=>benches(site))
  video(m,78.411,0,Math.PI*.5,22.556,26.133)
  for(const s of [-1,1])video(m,0,s*110.21,s>0?Math.PI:0,21.431,17.4)
  world.attachLandmark(x,z,glass,61.91,179,0,false,true)
  return site
}

const first=60.374,depth=.813,stepHeight=.417,hall=2.753
function section(m,left,right,rows){
  const pitch=.488,span=right-left,n=Math.round(span/pitch)
  const center=(left+right)*.5
  const chair=0xdd202e
  for(let i=0;i<rows;i++){
    const y=stepHeight*(i+1),z=first+i*depth
    m.box(center,y*.5-.041,z+depth*.5,span,y+.074,depth+.005,0xa59585,M.plaster,false)
    const paint=tint(chair,.936+.045*(i%3))
    m.box(center,y+.149,z+.445,span-.057,.168,.485,claret,M.plaster)
    const strip=(a,b,h,k,c,ao)=>m.quad([left,y+h,z+a],[right,y+h,z+a],
      [right,y+k,z+b],[left,y+k,z+b],c,M.seat,[0,0,n,1],null,ao)
    strip(.202,.208,.107,.323,paint,[.769,.769,1,1])
    strip(.208,.591,.323,.269,paint)
    strip(.589,.725,.252,.69,paint)
    strip(.725,.768,.692,.674,paint)
    m.box(center,y+.642,z+.742,span,.058,.061,paint,M.plaster)
  }
  m.box(center,.304,first-.119,span,.677,.171,0x837872,M.metal)
  const h=stepHeight*rows+.956,v=first+depth*rows
  const pole=(x,z,a,b)=>{
    m.post(x,a,z,b-a,.036,steel,M.metal,6)
  }
  const steelRod=(a,b)=>m.tube(a,b,.037,.037,steel,M.metal,6,false)
  for(const x of [left+.035,right-.035]){
    steelRod([x,1.228,first],[x,h,v])
    for(let i=0;i<=rows;i+=3)pole(x,first+i*depth,stepHeight*i,stepHeight*i+1.231)
  }
  steelRod([left,1.134,first-.155],[right,1.134,first-.155])
  const nt=Math.ceil(span/2.132)
  for(let j=0;j<=nt;j++)pole(left+span*j/nt,first-.155,.569,1.134)
}
function climb(site,s,aisle,rows){
  const {m,p,city,a,y}=site
  const len=rows*depth,top=stepHeight*rows
  const treads=rows*2,pitch=depth*.5,height=stepHeight*.5
  const width=1.592
  for(let j=0;j<treads;j++){
    const v=first+j*pitch,h=height*(j+1)
    m.box(aisle,h*.5-.032,v+pitch*.5,width,h+.061,pitch+.001,ivory,M.plaster,false)
    m.floor(aisle,h+.009,v+.049,width,.083,j%2?white:0xd9d8d1,M.stripe)
  }
  const center=first+len*.5
  city.addStep(...p(aisle*s,center*s),width+.031,len+.011,a,y,(x,d)=>{
    const meter=d*s+len*.5
    return height*Math.max(1,Math.min(treads,1+Math.floor(meter/pitch)))
  })
  const rear=first+len
  const walk=1.74
  m.box(aisle,top*.5,rear+walk*.5,width,top,walk,0xe4ddcd,M.plaster)
  city.addStep(...p(aisle*s,(rear+walk*.5)*s),width+.01,walk+.012,a,y+top)
  m.box(aisle,top+.781,rear+walk,.094,.743,.114,steel,M.metal)
  m.box(aisle,top+.635,rear+walk,width,.964,.155,claret,M.metal)
  letters(m,s>0?'SUR':'NORTE',[aisle,top+.611,rear+walk-.108],[-1,0],1.382,.421)
  site.solid(aisle*s,(rear+walk)*s,width,.16,top+1.19)
  for(const side of [-1,1]){
    const x=aisle+side*(width*.5-.043)
    m.box(x,top+.417,rear+walk*.5,.13,.966,walk,ivory,M.plaster)
    m.box(x,top+.934,rear+walk*.5,.153,.081,walk+.071,steel,M.metal)
    site.solid(x*s,(rear+walk*.5)*s,.13,walk,top+1.06)
  }
}
function goalStand(site,s){
  const {m,solid}=site
  for(const sign of [-1,1]){
    let start=hall
    for(const [j,end] of [5.361,14.444,23.527,32.61,41.43].entries()){
      const rows=j<=1?16:j===2?15:10
      const finish=j===4?end:end-.796
      const [l,r]=sign>0?[start,finish]:[-finish,-start]
      section(m,l,r,rows)
      const u=(l+r)*.5,v=first+rows*depth*.5
      solid(u*s,v*s,r-l,rows*depth+.335,rows*stepHeight+.736)
      if(j<4)climb(site,s,end*sign,j<2?16:10)
      m.box(u,rows*stepHeight+.396,first+rows*depth,r-l,.754,.123,claret,M.metal)
      m.box(u,rows*stepHeight+.779,first+rows*depth,r-l,.091,.143,ivory,M.metal)
      start=end+.796
    }
    const a=sign*hall
    m.box(a,2.088,68.962,.226,4.421,7.88,0x922226,M.plaster)
    m.box(a-.058*sign,.292,68.966,.146,.36,7.913,white,M.plaster)
  }
  m.box(0,4.426,71.031,hall*2,.221,4.461,0xaaa19b,M.plaster)
  m.box(0,5.052,68.882,hall*2+.16,1.518,.312,claret,M.metal)
  m.box(0,5.796,68.856,hall*2+.16,.11,.342,white,M.metal)
  letters(m,s>0?'FONDO SUR':'FONDO NORTE',[0,5.074,68.689],[-1,0],4.6,.951,white)
  for(let j=0;j<3;j++)m.box(0,4.275,69.541+j*1.526,1.287,.081,.159,0xfff6ea,M.light)
}
