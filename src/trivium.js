import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { offset, pose, random, TAU, area, distance } from './math.js'
import { fitMesh } from './architecture.js'
import { fitPlot, entrance } from './plots.js'
import { trivium1, trivium2 } from './east-plan.js'

const white=0xf5f3ed,shadow=0x9c9b95,graphite=0x35404b, anthracite=0x242e34
const metal=0x8c9393,rail=0x8db6bc,timber=0xa58357
const story=3.138,plinth=4.114

// Four independently framed shutters with distinct transmittance in the
// evening. A slight inset in the atlas avoids bleeding at lower mip levels.
export function slidingDoor(m,x,y,z,w,h,variant=0,shade=1){
  const u=(variant%2)*.5,v=(variant>1?.5:0)
  m.quad([x-w*.5,y,z],[x+w*.5,y,z],[x+w*.5,y+h,z],[x-w*.5,y+h,z],
    tint(0xffffff,shade),M.terrace,[u+.008,v+.007,u+.492,v+.493],[0,0,1],[.94,.94,.81,.81])
}
function balustrade(m,glass,x,y,z,w){
  const a=x-w*.5,b=x+w*.5,n=Math.round(w/1.53)
  glass.quad([a,y+.147,z],[b,y+.147,z],[b,y+1.055,z],[a,y+1.055,z],rail,M.balustrade)
  m.box(x,y+1.081,z,w,.049,.051,graphite,M.metal)
  m.box(x,y+.094,z,w,.121,.059,metal,M.metal)
  for(let i=1;i<n;i++){
    const u=a+i*w/n
    m.quad([u-.012,y+.13,z+.008],[u+.012,y+.13,z+.008],[u+.012,y+1.051,z+.008],[u-.012,y+1.051,z+.008],metal,M.metal)
  }
}
function terracePot(m,x,y,z,r){
  const soil=r()>.5?0x974f32:0xdfdbca
  m.post(x,y,z,.312,.112,soil,M.plaster,6,.193)
  for(let j=0;j<3;j++){
    const a=TAU*(j+r()*.3)/3
    m.ellipsoid(x+.161*Math.cos(a),y+.453,z+.148*Math.sin(a),.183,.132+r()*.39,.194,j?0x58823a:0x427036,M.grass,5,3)
  }
}
function balconies(m,fine,glass,w,d,floors,i,phase,rand){
  const count=w>40?6:w>25?4:3
  const y=plinth+i*story,v=d*.5
  const unit=w/count
  const wing=phase===2?((i%3+3)%3):0
  for(let j=0;j<count;j++){
    const x=(j-(count-1)*.5)*unit,top=i===floors-1
    const f=j===0 || j===count-1
    const terrace=phase===2?((i+j)%3===1?2.36:1.817):(j%2===0?1.95:1.512)
    const broad=phase===2 && (i+j*2)%4===1
    const c=broad?0x555d61:white
    const floor=y+.177
    // Deep loggias. Glass, railing profiles and slab soffits sit at three
    // different depths so the window is still visible from street level.
    m.box(x,y,v+terrace*.5,unit+.015,.329,terrace+.035,c,M.plaster)
    m.box(x,y-.173,v+terrace*.625,unit-.07,.023,terrace*.74,0xb7b5af,M.metal)
    const variant=Math.floor(rand()*4)
    slidingDoor(m,x-.8,floor,v+.048,Math.min(unit*.527,3.588),2.544,variant,.94)
    slidingDoor(m,x+unit*.274,floor+.13,v+.053,unit*.222,2.38,Math.floor(rand()*4),.974)
    if((j+wing)%3===1 || top){
      m.box(x+unit*.45,floor+1.449,v+terrace*.423,.19,2.963,terrace*.88,c,M.plaster)
    }
    const zh=v+terrace-.055
    if(broad || (phase===1 && (i+j*3)%7===2)){
      m.box(x,floor+.456,zh,unit,.91,.165,white,M.plaster)
      m.box(x,floor+.964,zh,unit,.103,.188,graphite,M.metal)
    }else{
      balustrade(m,glass,x,floor,zh,unit-.021)
      if(rand()<.271)terracePot(fine,x+unit*.388,floor,v+.724,rand)
      if(rand()<.193){
        fine.post(x-.691,floor,v+.851,.694,.042,metal,M.metal,6)
        fine.post(x-.691,floor+.681,v+.851,.057,.414,timber,M.plaster,8)
        fine.box(x+.15,floor+.411,v+.821,.403,.137,.432,0x657376,M.metal)
        fine.box(x+.346,floor+.67,v+.821,.066,.614,.432,0x657376,M.metal)
      }
    }
    if(f){
      const side=j===0?-1:1
      m.at(pose(x+side*unit*.495,floor,v+terrace*.5,-side*TAU*.25),()=>{
        m.box(0,.521,0,terrace,1.063,.139,white,M.plaster)
        if(phase===2 && wing===0)for(let k=0;k<6;k++)fine.box(side*w*.495,floor+1.475,v+k*.311,.119,2.995,.078,graphite,M.metal)
      })
    }
    // Narrow opaque screen conceals the service bay of two adjacent units.
    if(j===count*.5-1 && !top){
      m.box(x+unit*.5,floor+1.404,v+1.146,.619,3.018,2.658,graphite,M.metal)
      for(let k=0;k<3;k++)fine.box(x+unit*.5+(k-1)*.185,floor+1.43,v+2.499,.031,3.08,.06,0x666d6e,M.metal)
    }
  }
}

function tower(m,fine,glass,w,d,floors,phase,rand){
  const top=plinth+story*floors
  const penthouse=phase===1 && floors===8?1:floors>10?2:0
  for(let i=0;i<floors;i++){
    const y=plinth+i*story,atTop=i>=floors-penthouse
    const span=atTop?w*(floors===8?.438:.781):w
    const deep=atTop?d-3.1:d
    m.box(0,y+story*.5,0,span,story+.005,deep,white,M.plaster)
    for(const s of [-1,1]){
      const transform=pose(0,0,0,s===1?0:Math.PI)
      m.at(transform,()=>fine.at(transform,()=>glass.at(transform,()=>balconies(m,fine,glass,span,deep,floors,i,phase,rand))))
      // The darker central stairwell and staggered white fins run continuously
      // up each end wall. The end elevations have smaller bedroom windows.
      m.at(pose(s*(span*.5+.033),y,0,-s*Math.PI/2),()=>{
        const jMax=deep>14?3:2
        m.box(0,1.583,.048,3.576,3.181,.239,graphite,M.metal)
        m.box(0,1.666,.226,2.612,2.278,.121,0x3e5962,M.glass)
        m.box(0,1.62,.304,.104,3.085,.102,0x555e61,M.metal)
        for(const t of [-1,1]){
          m.box(t*1.834,1.57,.196,.241,3.14,.706,white,M.plaster)
          for(let j=0;j<jMax;j++){
            const l=(deep*.5-2.02)/jMax,u=t*(2.08+(j+.5)*l)
            slidingDoor(m,u,.89,.031,l*.677,1.537,Math.floor(rand()*4))
            fine.box(u,.831,.12,l*.742,.068,.299,0xd1d4d0,M.metal)
          }
        }
      })
    }
    if(atTop && i===floors-penthouse){
      m.box(0,y,0,w+.041,.362,d+3.853,white,M.plaster)
      for(const s of [-1,1]){
        m.box(0,y+.706,s*(d*.5+1.835),w,1.081,.181,white,M.plaster)
        m.box(s*w*.5,y+.706,0,.191,1.081,d+3.802,white,M.plaster)
      }
    }
  }
  const span=penthouse?w*(floors===8?.438:.781):w,dep=penthouse?d-3.1:d
  m.box(0,top+.141,0,span+1.117,.658,dep+4.864,white,M.plaster)
  m.box(0,top+.478,0,span-.778,.046,dep+3.653,0xaaa79c,M.metal)
  m.box(-span*.126,top+1.733,-1.069,6.12,3.2,5.156,0xd6d2c7,M.plaster)
  m.box(-span*.126,top+3.378,-1.069,6.53,.152,5.481,white,M.plaster)
  for(let j=0;j<Math.floor(span*.34);j++){
    m.at(pose((j-span*.17)*2.276,top+1.292,dep*.374,0,.339),()=>{
      m.box(0,0,0,2.159,.088,2.4,0x273b4d,M.glass)
      m.box(0,.022,0,.045,.086,2.404,metal,M.metal)
    })
  }
}
function portal(m,w,d,phase,main){
  m.box(0,plinth*.42,0,w,plinth*1.15,d,0x81827f,M.plaster)
  for(const s of [-1,1]){
    for(const [x,z,width,a] of [[0,d*s*.5,w,s===1?0:Math.PI],[s*w*.5,0,d,-s*Math.PI/2]]){
      m.at(pose(x,0,z,a),()=>{
        const n=Math.floor(width/3.09)
        for(let i=0;i<n;i++){
          const span=width/n,u=(i+.5-n*.5)*span
          m.box(u,1.695,.047,span-.14,3.682,.095,0x627170,M.glass)
          m.box(u+span*.5,1.617,.182,.276,4.527,.361,i%3?graphite:white,M.plaster)
        }
        m.box(0,3.897,.304,width+.22,.706,.748,white,M.plaster)
        if(width<32)return
        const title=main?'RESIDENCIAL TRIVIUM '+(phase===1?'I':'II'):'TRIVIUM'
        m.box(0,3.316,.381,12.931,.908,.745,graphite,M.metal)
        letters(m,title,[0,3.312,.768],[1,0],12.31,.865,white)
        m.box(0,1.38,.123,6.49,2.935,.274,0x26373e,M.glass)
        m.box(0,2.862,.777,8.156,.128,2.717,graphite,M.metal)
        for(let j=-1;j<2;j++) {
          m.box(j*1.353,1.34,.322,.088,2.92,.089,white,M.metal)
          m.box(j*2.206,2.766,1.369,1.329,.039,.194,0xffd58f,M.light)
        }
        for(const t of [-1,1]){
          m.box(t*3.23,1.418,.347,.35,2.936,.551,timber,M.plaster)
          m.box(t*.131,1.382,.458,.046,.638,.056,metal,M.metal)
        }
      })
    }
  }
}

function solarium(m,fine,glass,w,d,phase,rand){
  m.floor(0,plinth+.004,0,w,d,0xe2d6c6,M.tile,[0,0,w/3.4,d/3.4])
  const h=plinth+.027
  for(const s of [-1,1]){
    const x=(w*.5-.25)*s
    const a=pose(x,h,0,-s*Math.PI/2)
    m.at(a,()=>glass.at(a,()=>balustrade(m,glass,0,0,0,d)))
    m.box(x-s*1.119,h+.076,0,1.68,.176,d-5.62,0x798c44,M.grass)
  }
  const pool=(x,z,a,b)=>{
    m.box(x,h+.061,z,a+.977,.155,b+.963,white,M.marble)
    m.box(x,h+.139,z,a,.036,b,0x329eae,M.water)
    for(const j of [-1,1]){
      const u=x+j*.279
      fine.post(u,h+.141,z+b*.5+.147,.638,.03,metal,M.chrome,5)
      fine.post(u,h+.141,z+b*.5-.185,.638,.03,metal,M.chrome,5)
      fine.tube([u,h+.771,z+b*.5+.168],[u,h+.771,z+b*.5-.186],.03,.03,metal,M.chrome,6)
    }
  }
  pool(0,0,w*.45,8.317)
  if(phase===2)pool(w*.35,0,4.327,5.23)
  for(const s of [-1,1]) {
    const n=Math.floor(w/4.2)
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*3.294,z=s*6.86
      fine.box(x,h+.246,z,.879,.186,1.952,white,M.metal)
      fine.at(pose(x,h+.617,z+.866*s,0,-.624*s),()=>fine.box(0,0,0,.852,.108,.764,0xf6e9c8,M.cloth))
      if(i%2===0){
        fine.post(x+1.12,h,z,2.466,.034,metal,M.metal,6)
        fine.post(x+1.12,h+2.42,z,.498,1.664,i%4?white:0x43838d,M.cloth,9,.12)
      }
    }
    for(let j=-1;j<2;j++){
      const u=s*(w*.5-1.42),v=6.441*j
      fine.post(u,h,v,2.915,.135,timber,M.bark,7)
      for(let i=0;i<5;i++){
        const a=i/5*TAU
        fine.ellipsoid(u+.491*Math.sin(a),h+3.071+rand()*.453,v+.491*Math.cos(a),.772,.528,.76,i%2?0x618345:0x417035,M.grass,6,4)
      }
    }
  }
}

function complex(world,origin,phase,id){
  const city=world.city,wide=phase===1
  const w=wide?49.41:41.7,d=wide?94:125,rand=random(13897+phase)
  const [ox,oz,yaw]=origin
  const site=fitPlot(city,ox,oz,w,d,yaw,/trivium|dimensur/i)
  if(!site)return
  entrance(city,id,origin,site)
  const [x,z,s,a]=site
  const y=city.land.platform(x,z,s*w*.5,s*d*.5,a,6)
  const body=new LandmarkMesh(),fine=new LandmarkMesh(),glass=new LandmarkMesh()
  const transform=pose(x,y,z,a)
  const build=(u,v,W,D,levels)=>{
    const p=pose(u,0,v)
    body.at(p,()=>fine.at(p,()=>glass.at(p,()=>tower(body,fine,glass,W,D,levels,phase,rand))))
    city.solid(...offset([x,z],u*s,v*s,a),W*s,D*s,a,(levels*story+plinth)*s)
  }
  body.at(transform,()=>fine.at(transform,()=>glass.at(transform,()=>{
    portal(body,w,d,phase,true)
    // 50 homes in the lower southern block. The north block has ten full
    // levels and two recessed ones. Both stand over the communal pool deck.
    if(wide){
      build(0,-32.84,46.94,19.618,12)
      build(0,32.84,46.94,19.618,8)
      solarium(body,fine,glass,w,d,phase,rand)
    }else{
      // The three later phases surround two smaller pools.
      build(0,-50,38.851,18.3,7)
      build(0,-24.86,38.851,17.1,7)
      build(0,46.6,38.851,19.6,11)
      const p=pose(0,0,9.599)
      body.at(p,()=>fine.at(p,()=>glass.at(p,()=>solarium(body,fine,glass,w,51.57,phase,rand))))
    }
  })))
  city.solid(x,z,s*w,s*d,a,s*plinth)
  for(const mesh of [body,fine,glass])fitMesh(mesh,x,y,z,s)
  const radius=d*.604
  world.attachLandmark(x,z,body,radius,928,.208)
  world.attachLandmark(x,z,fine,radius,164,.158,false)
  world.attachLandmark(x,z,glass,radius,533,0,false,true)
}

export function residences(world){
  if(world.city.survey)return mineralResidences(world)
  complex(world,trivium1,1,40)
  complex(world,trivium2,2,41)
}

// The two developments sit on different sides of Carrera de los Minerales.
// Their blocks do not share the same angle. The tall end of each site faces
// the roundabout and the terraces overlook raised, private gardens.
function mineralResidences(world){
  const city=world.city
  const orange=0xc25a19
  function group(id,origin,centre,a,size,corners,blocks,door,access,face,pool,carAccess){
    const phase=id===40?1:2
    const [x,z]=centre
    const lift=Math.max(city.land.base(x,z),...corners.map(([u,v])=>city.land.base(u,v)-1.752))
    const main=new LandmarkMesh(),fine=new LandmarkMesh(),glass=new LandmarkMesh()
    const rng=random(914+id)
    const y=lift+plinth
    city.solidShape(corners,plinth+.08)
    main.polygon(corners,y,0xe3d9c6,M.tile,3.319)
    const reverse=area(corners)>0
    // Let the wall run down to the actual gradient of Monserrat instead of
    // levelling both carriageways to the midpoint of a 160-metre block.
    for(let i=0;i<corners.length;i++){
      const A=corners[i],B=corners[(i+1)%corners.length],w=distance(A,B)
      const yaw=Math.atan2(B[1]-A[1],B[0]-A[0])+(reverse?Math.PI:0)
      const q=pose((A[0]+B[0])*.5,lift,(A[1]+B[1])*.5,yaw)
      main.at(q,()=>fine.at(q,()=>glass.at(q,()=>{
        const tile=phase===1?white:orange
        main.box(0,plinth/2-3.5,-.324,w+.127,plinth+7,.716,tile,M.plaster)
        main.box(0,.222,.056,w+.136,.457,.12,phase===1?shadow:0x9a4828,M.plaster)
        main.box(0,plinth-.091,.107,w+.081,.203,.259,white,M.plaster)
        const num=Math.max(1,Math.floor(w/3.09))
        for(let j=1;j<num;j++)fine.box((j/num-.5)*w,2.079,.052,.027,3.69,.035,phase===1?0xbab9b6:0x893f24,M.plaster)
        const screen=(u,width)=>{
          main.box(u,1.923,.109,width,3.743,.101,anthracite,M.metal)
          const n=Math.floor(width/.09)
          for(let k=0;k<n;k++)fine.box(u+(k/n-.5)*width,1.913,.207,.049,3.693,.128,0x878a85,M.metal)
        }
        if(i===door){
          const width=Math.min(w-1.42,14.01)
          main.box(0,-.572,.171,width,7.815,.214,graphite,M.metal)
          const k=Math.min(3.256,width*.334)
          for(const s of [-1,1]){
            main.box(s*k*.5,.126,.356,k-.045,5.25,.145,0x33515e,M.glass)
            fine.box(s*k,1.427,.427,.182,2.889,.232,metal,M.metal)
            fine.box(s*.221,1.339,.511,.047,.876,.082,metal,M.chrome)
            const d=(width*.5-k-.24)
            if(d>.15)screen(s*(k+.145+d*.5),d)
          }
          main.box(0,3.446,.256,width+.54,1.038,.419,anthracite,M.metal)
          letters(main,'RESIDENCIAL TRIVIUM '+(phase===1?'I':'II'),[0,3.473,.514],[1,0],width-.224,.907,white)
          main.box(0,2.901,1.248,width+.52,.149,2.195,white,M.plaster)
          for(const s of [-1,1])fine.box(s*k*.64,2.798,1.417,1.478,.058,.222,0xffebc2,M.lamp)
        }else if(w>12){
          const n=Math.floor(w/14.42)
          for(let k=0;k<n;k++)screen((k+.5-n*.5)*w/n,Math.min(w/n*.581,6.53))
        }
        if(w>3.1)balustrade(main,glass,0,plinth,-.19,w-.096)
      })))
    }
    for(const [tx,tz,angle,w,d,n] of blocks){
      const tr=pose(tx,lift,tz,angle)
      main.at(tr,()=>fine.at(tr,()=>glass.at(tr,()=>tower(main,fine,glass,w,d,n,phase,rng))))
      city.solid(tx,tz,w,d,angle,plinth+n*story)
    }
    if(phase===1){
      // A triangle with rounded corners between the two non-parallel wings.
      const pent=[[2051.9,-294.85],[2066.97,-283.4],[2067.29,-282.14],[2050.97,-279.28],[2050.25,-280.24],[2050.94,-293.65]]
      main.polygon(pent,y+.12,0x46c3ca,M.water)
      const wall=(p,q)=>main.tube([p[0],y+.112,p[1]],[q[0],y+.112,q[1]],.193,.193,white,M.marble,7)
      for(let i=0;i<pent.length;i++)wall(pent[i],pent[(i+1)%pent.length])
      main.at(pose(2060.33,y,-276.827,-.193),()=>{
        main.box(0,.087,0,7.36,.134,2.563,white,M.marble)
        main.box(0,.167,0,7.039,.061,2.262,0x54c8d1,M.water)
      })
      for(let i=0;i<6;i++)fine.at(pose(2051.46+i*3.47,y,-275.516-i*.674,-.192),()=>{
        fine.box(0,.289,1.908,.854,.31,1.863,0xc0ad83,M.plaster)
        fine.box(.39,1.476,.998,.05,2.97,.052,metal,M.metal)
        fine.post(.39,2.945,.998,.391,1.065,i%2?white:0x6293a6,M.cloth,9,.05)
      })
    }else{
      const tr=pose(pool[0],lift,pool[1],a)
      main.at(tr,()=>fine.at(tr,()=>glass.at(tr,()=>solarium(main,fine,glass,14.26,21.14,phase,rng))))
    }
    entrance(city,id,origin,[x,z,1,a])
    const r=city.entrances.get(id)
    Object.assign(r,{access,face,pitch:phase===1?-.231:-.201,carAccess,roadside:[...face,-.292]})
    const radius=Math.hypot(...size)+6
    world.attachLandmark(x,z,main,radius,960,.401)
    world.attachLandmark(x,z,fine,radius,191,.18,false)
    world.attachLandmark(x,z,glass,radius,510,.09,false,true)
  }
  group(40,trivium1,[2065,-279],.047,[24,39],
    [[2061.65,-316.81],[2092.14,-296.6],[2080.13,-278.47],[2086.07,-249.55],
      [2050.01,-241.74],[2043.85,-275.51],[2045.23,-281.74],[2049.11,-292.36],[2055.83,-304.64]],
    [[2070.97,-299.32,.589,33.13,13.314,12],[2063.11,-258.21,-.197,29.24,19.94,8]],
    3,[2014,-287],[2060,-282],null,[2009,-281.48])
  const base=[1960,-197],a=.552
  const p=(u,v)=>offset(base,u,v,a)
  group(41,trivium2,p(0,-6),a,[18.77,83],
    [[-11.49,-82],[12.38,-82],[16.77,-73.72],[16.77,-16],[12.16,-15.1],[12.16,75.2],
      [-18.39,75.2],[-18.39,-6.11],[-18.39,-44.41],[-16.97,-61.72],[-14,-74.52]].map(([u,v])=>p(u,v)),
    [[...p(1,-73.19),a,24.316,13.762,13],[...p(1,-41.819),a,29.88,12.984,8],
      [...p(-7.279,-21),a+Math.PI*.5,29.14,12.42,8],[...p(-7.184,5.723),a+Math.PI*.5,23.88,12.53,8],
      [...p(-7.233,29.769),a+Math.PI*.5,22.64,12.51,8],[...p(-7.101,65.07),a+Math.PI*.5,19.876,12.49,8]],
    7,[2034,-189],[1974,-229],p(4.681,-20.3),[2035,-198])
}
