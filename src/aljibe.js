import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { districtRooms, registerRoom } from './rooms.js'

// Dos vasos longitudinales separados por un paseo de inspección. La
// retícula de pilares fija también el borde del agua y de las pasarelas.
const span=5.2,pitch=5.06,w=4.5*span,d=3*pitch,water=-.242
const ashlar=0xc49b72,brick=0xb46943,cream=0xeccba3,iron=0x323d38,lantern=0xffd184
const spring=2.415,ceiling=4.976

function arch(m,length){
  const radius=(length-.737)/2
  const p=(j,r,z)=>[Math.cos(j*Math.PI/14)*r,spring+Math.sin(j*Math.PI/14)*r,z]
  for(let i=0;i<14;i++){
    const color=tint(i===6||i===7?cream:i%2?brick:0xdc9465,.938+.033*((i+2)%3))
    for(const s of [-1,1]){
      const z=s*.327
      const a=p(i,radius+.279,z),b=p(i+1,radius+.279,z)
      m.quad(p(i+.015,radius,z),p(i+.985,radius,z),b,a,color,M.plaster)
      m.quad(a,b,[b[0],ceiling,z],[a[0],ceiling,z],0xfde5cb,M.brick,[i*.1,0,(i+1)*.1,.38])
    }
    m.quad(p(i,radius,-.327),p(i,radius,.327),p(i+1,radius,.327),p(i+1,radius,-.327),color,M.plaster)
  }
}

function vault(m){
  const a=span/2,b=pitch/2
  // Cuatro paños curvos que ascienden hasta el respiradero.
  const corner=(s,t,k)=>[s*a*k,ceiling+.738*(1-k*k),t*b*k]
  for(const s of [-1,1])for(let i=1;i<=5;i++){
    const p=i/5,q=(i-1)/5
    for(const x of [true,false]){
      const edge=(t,k)=>x?corner(s,t,k):corner(t,s,k)
      if(i===1)m.tri(edge(-1,p),edge(1,p),edge(0,0),0xeed4b7,M.plaster)
      else m.quad(edge(-1,p),edge(1,p),edge(1,q),edge(-1,q),0xeed4b7,M.plaster)
    }
  }
  m.post(0,5.522,0,.19,.376,iron,M.metal,10)
  m.post(0,5.514,0,.024,.274,0xacc7c2,M.light,10)
  for(const v of [-.114,0,.114])m.box(v,5.507,0,.024,.036,.506,iron,M.metal)
}

function structure(m,r){
  for(const s of [-1,1]){
    m.box(s*w,2.569,0,.518,6.239,d*2,0xe5c098,M.ashlar)
    m.box(0,2.569,s*d,w*2,6.239,.518,0xe5c098,M.ashlar)
  }
  for(let i=0;i<=9;i++)for(let j=0;j<=6;j++){
    const x=i*span-w,z=j*pitch-d
    if(r)r.block(x,z,.923,.923,ceiling)
    m.at(pose(x,0,z),()=>{
      m.box(0,.981,0,.751,2.792,.751,0xebc19c,M.ashlar)
      m.box(0,.031,0,.931,.752,.931,0x926b4b,M.stone)
      m.box(0,.437,0,.872,.13,.872,ashlar,M.plaster)
      m.box(0,spring-.092,0,.942,.221,.942,cream,M.plaster)
      m.box(0,spring+.071,0,1.036,.135,1.036,ashlar,M.plaster)
      if(i===4 || i===5 || j===1 || j===5){
        const s=i<5?1:-1
        m.box(.412*s,1.677,0,.138,.652,.263,iron,M.metal)
        m.box(.499*s,1.657,0,.065,.51,.174,lantern,M.light)
      }
    })
    if(i<9)m.at(pose(x+span/2,0,z),()=>arch(m,span))
    if(j<6)m.at(pose(x,0,z+pitch/2,Math.PI/2),()=>arch(m,pitch))
    if(i<9 && j<6)m.at(pose(x+span/2,0,z+pitch/2),()=>vault(m))
  }
}

function paving(m,x,z,width,depth){
  m.floor(x,0,z,width,depth,0xbda288,M.ashlar,[0,0,width/3.25,depth/3.25])
  m.box(x,-.351,z,width,.675,depth,0x866548,M.stone)
}

function handrail(m,x,z,length,angle=0){
  m.at(pose(x,0,z,angle),()=>{
    m.box(0,.055,0,length,.11,.214,cream,M.marble)
    const n=Math.round(length/1.26)
    for(let i=0;i<=n;i++)m.post(length*(i/n-.5),0,0,1.104,.031,iron,M.metal,6)
    for(const y of [.292,.662,1.095])m.box(0,y,0,length,y>1?.079:.031,.058,iron,M.metal)
  })
}

function draw(m,r,roof,tiles,glazing){
  structure(roof,r)
  paving(m,0,0,span,pitch*4)
  for(const s of [-1,1]){
    paving(m,0,s*pitch*2.5,w*2,pitch)
    paving(m,s*span*4,0,span,pitch*4)
    const x=s*2*span
    r.block(x,0,3*span+.094,4*pitch+.1,1.133)
    glazing.floor(x,water,0,span*3,pitch*4,0x468f89,M.balustrade,[0,0,span*3,pitch*4])
    for(const t of [-1,1]){
      handrail(m,x,t*pitch*2,3*span)
      handrail(m,x+t*1.5*span,0,4*pitch,Math.PI/2)
    }
    for(let i=1;i<5;i++){
      const u=i*span*s
      m.box(u,.145,s*2.182*pitch,1.11,.293,.916,0x927c60,M.stone)
      m.post(u,.281,s*2.182*pitch,.367,.064,iron,M.metal,8)
      m.tube([u-.174,.646,s*2.182*pitch],[u+.174,.646,s*2.182*pitch],.053,.053,brick,M.metal,7)
      r.block(u,s*2.182*pitch,1.145,.946,.73)
    }
  }
  r.block(0,-d+.4,4.087,.23,2.46)
  r.block(0,d-.35,3.073,.38,3.18)
  m.box(0,1.812,-d+.4,4.087,1.274,.174,0x294641,M.metal)
  letters(m,'SANTA ISABEL',[0,1.958,-d+.502],[1,0],3.64,.627,cream)
  letters(m,'1888',[0,1.432,-d+.502],[1,0],2.116,.537,cream)
  m.at(pose(0,0,d-.331,Math.PI),()=>{
    m.box(0,1.591,0,3.073,3.182,.315,0x295449,M.iroko)
    for(let i=-5;i<=5;i++)m.box(.276*i,1.581,.171,.041,3.167,.044,iron,M.metal)
    letters(m,'SALIDA',[0,2.679,.202],[1,0],2.293,.641,cream)
  })
  r.person(-9.57,-12.682,2.82,5)
  r.person(1.364,-7.788,1.44,6)
}

export function cisternRoom(city,point,y,yaw){
  registerRoom(city,districtRooms.cistern,[...point(0,-d),1,yaw],y-4.1,{
    name:'Depósitos de Santa Isabel',label:'Depósitos',title:'Galería de los aljibes',
    w:w-.261,d:d-.267,h:5.639,pool:water,doors:[[0,d+1.747,3.847]],entry:[-.68,8.994,.067,-.051],
    exit:[0,d-.4],exitAt:(x,z)=>Math.abs(x)<2.315 && z>d-2.615?0:null,exitLabels:['Salir a la avenida'],
    draw
  })
}
