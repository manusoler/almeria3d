import { M } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { glazing } from './academic.js'
import { masonry } from './architecture.js'
import { fence, sheet } from './precinct.js'
import { flag } from './brisa.js'

const ivory=0xf6efdc,white=0xfbf9ef,sand=0xf3d4ad,night=0x26373e,frame=0x333e47
const red=0xc3232f,copper=0xab6746,stone=0xb6aea1,steel=0xa9aeb1

export function banner(m,x,z,color,name,h){
  m.box(x,h*.602,z,3.362,h*.773,.19,color,M.cloth)
  for(const s of [-1,1])m.box(x,h*(.602+s*.384),z+.025,3.648,.098,.184,steel,M.metal)
  m.at(pose(x,h*.545,z+.119,0,0,Math.PI*.5),()=>{
    letters(m,name,[0,0,0],[1,0],h*.569,1.421)
  })
  // Emblema del conservatorio en la parte alta de la lona.
  for(const s of [-1,1]){
    m.ellipsoid(x+s*.491,h*.874+s*.194,z+.157,.412,.311,.043,white,M.plain,11,5)
    sheet(m,x+s*.491+.352,h*.884+s*.194,z+.152,.119,1.26,white)
  }
  m.tube([x-.15,h*.884+1.038,z+.17],[x+.843,h*.884+1.417,z+.17],.124,.116,white,M.plain,5)
}

// El mirador triangular estaba separado unos centímetros de la fachada.
// Las dos caras acristaladas parten del mismo plano que el muro norte.
export function bay(m,x,z){
  const r=1.832
  m.at(pose(x,0,z),()=>{
    for(const y of [9.3,12.4,15.5]){
      for(const h of [-.09,.09])m.tri([-r-.067,y+h,-.11],[0,y+h,r+.06],[r+.067,y+h,-.11],
        h<0?night:steel,M.metal,[0,Math.sign(h),0])
    }
    for(const s of [-1,1])m.at(pose(s*r/2,0,r/2,-s*Math.PI/4),()=>{
      const span=r*Math.SQRT2
      for(const y of [9.3,12.4])glazing(m,span,y+3.1,3,y,frame,0x405463)
      for(const y of [9.3,12.4,15.5])m.box(0,y,.057,span+.16,.178,.218,night,M.metal)
      m.box(0,9.063,.004,span,.31,.095,frame,M.metal)
    })
    m.box(0,12.39,r+.078,.121,6.422,.12,night,M.metal)
    for(const s of [-1,1])m.tube([s*1.52,8.154,-.131],[s*.27,9.211,1.434],.096,.092,frame,M.metal,6)
  })
}

export function canopyLight(site,x,z,u,v,h){
  const {m,city,point,y,s,survey}=site
  m.box(u,h-.037,v,1.913,.093,.373,steel,M.metal)
  m.box(u,h-.094,v,1.817,.028,.287,0xfff0d7,M.lamp)
  city.fixture(point(x+(survey?-u:u),z+(survey?-v:v)),y+(h-.14)*s,.384)
}

function tower({m,block,soffit}){
  const front=-46.734
  // El zaguán continúa hasta el patio por el lateral de la sala.
  block(5.96,-39.877,10.86,13.714,18.6)
  soffit(-.455,-39.877,1.97,13.714,3.073)
  masonry(m,5.96,-.72,-39.877,10.86,3.816,13.714,sand,M.buffBrick,4.63)
  m.box(-.455,3.096,-39.877,1.97,.046,13.714,ivory,M.plaster)
  masonry(m,4.975,3.092,-39.877,12.83,15.508,13.714,sand,M.buffBrick,4.63)
  masonry(m,1.745,18.46,-43.641,6.37,3.24,6.186,sand,M.buffBrick,4.63)
  m.box(1.745,21.704,-43.641,6.834,.183,6.671,ivory,M.plaster)
  m.box(8.13,18.633,-39.946,7.44,.247,15.624,ivory,M.plaster)
  m.floor(8.13,18.762,-39.946,5.796,13.113,stone)
  m.at(pose(0,0,front,Math.PI),()=>{
    banner(m,-2.671,.151,red,'CONSERVATORIO',21.642)
    bay(m,-7.18,.024)
    m.at(pose(.385,0,.049),()=>{
      for(let i=0;i<5;i++)glazing(m,1.35,6.2+3.1*i,1,3.1+3.1*i,frame)
      m.box(0,18.68,.22,1.873,.204,.968,ivory,M.plaster)
      m.box(0,3.119,.12,1.579,.244,.727,stone,M.marble)
    })
    m.at(pose(-7.93,0,.064),()=>glazing(m,5.726,3.042,6,0,frame,0x324150,true))
    for(const h of [3.36,6.47,15.84])for(let i=0;i<6;i++)sheet(m,-5.347-i*.966,h,.021,.41,.437,night)
    for(const s of [-1,1])m.box(-7.886+s*2.813,1.554,.258,.204,3.228,.521,stone,M.marble)
  })
  // Las cristaleras de las escaleras siguen alrededor de la esquina.
  for(const s of [-1,1])m.at(pose(4.975+6.415*s,0,-39.877,-s*Math.PI/2),()=>{
    const u=s*1.291
    for(let i=0;i<5;i++)m.at(pose(u,0,s<0 && !i?-1.905:.065),()=>glazing(m,5.947,3.1*(i+1),4,3.1*i,frame))
    for(let i=0;i<4;i++)sheet(m,-s*4.44,4.532+3.1*i,.044,.694,1.427,frame)
    m.box(u,15.619,.413,6.661,.206,1.274,ivory,M.plaster)
    for(let i=0;i<4;i++)sheet(m,-3.872+2.041*i,17.46,.036,.48,.455,night)
  })
  m.at(pose(.6,0,-33.02),()=>{
    for(let i=1;i<=5;i++)glazing(m,3.671,3.1*(i+1),3,3.1*i,frame)
  })
}

function wing({m,block}){
  // La crujía baja mira al patio. Al este, paños de ladrillo y franjas
  // estrechas de vidrio separan los tramos de las aulas.
  const start=-33.02,span=47.54,x=7.035,z=start+span/2
  block(x,z,8.71,span,9.3)
  masonry(m,x,-.5,z,8.71,9.8,span,sand,M.buffBrick,4.63)
  m.box(x,9.31,z,10.842,.215,47.79,ivory,M.plaster)
  m.floor(x,9.423,z,8.11,46.76,stone)
  for(const s of [-1,1])m.at(pose(x+4.355*s,0,z,-s*Math.PI/2),()=>{
    for(let i=0;i<6;i++){
      const u=(i-2.5)*7.92
      if(s>0){
        m.at(pose(u-2.68,0,.055),()=>{
          for(let j=0;j<3;j++)glazing(m,1.43,(j+1)*3.1,1,j*3.1,frame)
        })
        for(let j=0;j<3;j++)sheet(m,u+j*1.541,7.927,.022,.49,.431,night)
      }else{
        m.at(pose(u,0,.05),()=>{
          glazing(m,7.322,2.924,6,i===2?.06:.591,frame,0x354854,i===2)
          for(const y of [3.88,6.98])glazing(m,7.322,y+1.896,6,y,frame)
          for(const y of [.42,3.77,6.89])if(i!==2 || y>.5)m.box(0,y,y<1?.036:.136,7.527,.128,.445,ivory,M.plaster)
        })
      }
    }
  })
}

// Galerías curvas de la fachada lateral. El frente del forjado y las
// tres barras de la baranda siguen la misma planta.
function balcony(m){
  for(const y of [6.234,9.334]){
    const p=(j,h)=>[(j-5)*.564,y+h,.386+.904*Math.sin(Math.PI*j/10)]
    for(let i=0;i<10;i++){
      const left=p(i,0),right=p(i+1,0)
      for(const h of [0,-.196])m.quad([left[0],y+h,0],p(i,h),p(i+1,h),[right[0],y+h,0],stone,
        M.plaster,undefined,[0,h<0?-1:1,0])
      m.quad(p(i,-.196),p(i+1,-.196),right,left,ivory,M.plaster)
      for(const h of [.353,.698,1.076])m.tube(p(i,h),p(i+1,h),.028,.028,steel,M.metal,5)
    }
    for(let i=0;i<=10;i+=2)m.tube(p(i,0),p(i,1.1),.032,.032,frame,M.metal,6)
    m.post(0,y,.722,3.102,.089,steel,M.metal,8)
  }
  for(const i of [-1,0,1]){
    const x=i*1.41
    const colors=i<0?[0x173c86]:i>0?[0x187646,white,0x187646]:[red,0xf5c62c,red]
    m.tube([x,6.411,1.069],[x,8.767,3.001],.034,.024,steel,M.metal,6)
    flag(m,x,8.728,2.968,1.232,.784,colors,{slope:.82,stars:i<0,stripe:i===0?.25:1/3})
  }
}

function gallery(site){
  const {m,block,soffit,point:p,city,y}=site
  const post=(x,z)=>{
    m.box(x,1.458,z,.467,3.46,.467,ivory,M.plaster)
    m.box(x,.104,z,.532,.431,.532,stone,M.marble)
    block(x,z,.532,.532,3.11)
  }
  // Las dos alas se comunican en altura. En planta baja se conservan
  // los pasos del plano y un corredor que atraviesa el patio de lado a lado.
  for(const [z,top] of [[19.435,12.4],[33.38,15.5]]){
    const w=23.21,d=9.976
    m.box(0,3.149,z,w+.14,.223,d+.14,ivory,M.plaster)
    soffit(0,z,w,d,3.037)
    masonry(m,0,3.16,z,w,top-3.16,d,sand,M.buffBrick,4.63)
    m.box(0,top+.02,z,24.38,.202,10.994,ivory,M.plaster)
    m.floor(0,top+.13,z,22.64,9.317,stone)
    m.box(0,top+.716,z,8.558,1.194,6.73,sand,M.buffBrick)
    m.box(0,top+1.348,z,8.833,.191,7.194,ivory,M.plaster)
    for(const s of [-1,1]){
      m.at(pose(0,0,z+s*d/2,s>0?0:Math.PI),()=>{
        for(let l=1;l<top/3.1;l++)for(const u of [-7.311,0,7.311]){
          if(z>30 && s===1 && !u)continue
          const h=3.1*l+.973
          m.at(pose(u,0,.068),()=>glazing(m,6.776,h+1.728,5,h,frame))
          m.box(u,h-.065,.151,6.937,.137,.456,ivory,M.plaster)
        }
      })
      m.at(pose(s*w/2,0,z,-s*Math.PI/2),()=>{
        if(s===1 && z>30){
          for(let l=1;l<4;l++)m.at(pose(0,0,.064),()=>glazing(m,5.646,3.1*(l+1),4,3.1*l+.18,frame))
          balcony(m)
        }else for(let i=0;i<4;i++)sheet(m,(i-1.5)*1.354,top-1.419,.048,.464,.487,frame)
        m.at(pose(3.88,0,.083),()=>glazing(m,1.147,top-.76,1,3.33,frame))
      })
      for(const u of [-10.12,-4.21,4.21,10.12])post(u,z+s*4.224)
    }
    post(-10.12,z)
    const sign=z>30?-1:1
    block(2.077*sign,z,15.136,5.673,top)
    m.box(2.077*sign,1.362,z,15.136,3.487,5.673,sand,M.buffBrick)
    for(const s of [-1,1]){
      m.at(pose(2.077*sign,0,z+s*2.888,s>0?0:Math.PI),()=>{
        glazing(m,13.82,2.713,10,.036,frame,0x39505c,true)
        m.box(0,2.97,.993,1.576,.085,.275,0xffefcf,M.lamp)
      })
      city.fixture(p(2.077*sign,z+s*3.881),y+2.882,.392)
    }
  }
  // Pasarela acristalada entre los dos cuerpos y torre de escalera
  // junto al acceso por el este.
  const link=(x,z,w,d,top)=>{
    soffit(x,z,w,d,3.036)
    m.box(x,3.133,z,w,.194,d,ivory,M.plaster)
    m.box(x,(top+3.18)/2,z,w,top-3.18,d,frame,M.metal)
    for(const s of [-1,1])m.at(pose(x+s*w/2,0,z,-s*Math.PI/2),()=>{
      for(let l=1;l<top/3.1;l++)glazing(m,d,3.1*(l+1)-.13,4,3.1*l+.283,frame)
    })
    m.box(x,top+.018,z,w+.699,.207,d+.013,ivory,M.plaster)
  }
  link(-5.154,26.398,4.94,4.063,12.4)
  link(7.84,26.398,1.714,4.063,12.4)
  for(const x of [-7.61,8.231])post(x,26.398)
  link(0,40.571,9.873,4.537,15.5)
  block(0,44.267,19.97,3.522,18.6)
  masonry(m,0,-.233,44.267,19.97,18.833,3.522,sand,M.buffBrick,4.63)
  m.box(0,18.62,44.267,20.64,.177,3.757,ivory,M.plaster)
  for(const s of [-1,1])post(s*4.491,40.415)
  m.at(pose(0,0,42.458,Math.PI),()=>{
    for(const s of [-1,1]){
      for(let l=0;l<5;l++)m.at(pose(s*7.442,0,.015),()=>glazing(m,3.816,l*3.1+2.742,3,l*3.1+.866,frame))
    }
  })
}

function courtyard({m,point:p,block,step,tree,city,y}){
  // La vía de servicio discurre al oeste de las aulas. El paso de
  // acceso y la fila de árboles se mantienen fuera del asfalto.
  const path=-4.198
  m.box(path,-.121,-11.22,5.86,.212,49.94,0xdecdb8,M.marble)
  m.floor(path,.013,-11.22,5.81,49.938,0xeddcca,M.tile,[0,0,2,16.372])
  step(path,-11.22,5.861,49.94,.013)
  for(const s of [-1,1])m.floor(path+s*2.637,.019,-11.22,.119,49.87,copper)
  for(const v of [-31.522,-24.82,-18.48,-12.217,-5.816,1.014]){
    const u=-.182
    m.box(u,.161,v,1.876,.545,3.116,stone,M.marble)
    m.floor(u,.437,v,1.498,2.776,0x6a543c)
    block(u,v,1.876,3.116,.44)
    const palm=city.prop('palm',...p(u,v),0,.237,8.12+.921*Math.sin(v))
    palm.y=y+.426
    for(const s of [-1,1])m.ellipsoid(u,.521,v+s*.963,.613,.348,.555,0x63914d,M.plain,9,5)
  }
  for(const v of [-28.36,-15.27,-2.262]){
    const bench=tree(-.12,v,'bench',1.734,-Math.PI/2)
    if(bench)block(-.12,v,1.884,.546,.943,-Math.PI/2)
  }
  for(const v of [-33.615,-18.572,-3.69])tree(-13.611,v,'lamp',6.02)
}

export function padreMusic(site){
  const {m,point:p,block,tree,city,soffit}=site
  const visit=city.entrances.get(49)
  Object.assign(visit,{p:p(0,0),access:[1001.1,38.39],face:p(-5.4,-42),pitch:-.212,
    carAccess:p(-7,-65.91),roadside:[...p(-5.4,-45.78),-.256]})
  m.floor(-1,-.05,0,24.7,93.63,0xe6d9c2,M.tile,[0,0,8,27])
  tower(site)
  wing(site)
  gallery(site)
  courtyard(site)
  const x=-6.234,z=-43.996
  soffit(x,z,10.388,7.144,4.265)
  m.at(pose(x,0,z,Math.PI),()=>{
    m.box(0,4.524,0,10.388,.518,7.144,ivory,M.plaster)
    m.box(0,5.316,3.07,10.939,1.72,1.04,copper,M.plaster)
    letters(m,'REAL CONSERVATORIO',[0,5.706,3.61],[1,0],10.633,.772)
    letters(m,'DE MÚSICA JULIÁN ARCAS',[0,4.988,3.61],[1,0],10.583,.635)
    // La vía de servicio gira en diagonal bajo el rótulo. Retranquear
    // los dos apoyos interiores de la curva y alinear los de atrás con
    // los extremos de la sala, dejando libres el giro y la puerta.
    for(const [u,v] of [[4.452,2.628],[-4.452,.864],[1.196,-2.996],[-4.452,-2.996]]){
      m.post(u,-.19,v,4.615,.263,ivory,M.plaster,12)
      block(x-u,z-v,.556,.556,4.612)
      canopyLight(site,x,z,Math.sign(u)*2.328,Math.sign(v)*2.105,4.265)
    }
  })
  tree(-13.46,-46.421,'palm',11.566)
  for(const a of [-12.22,8.231])tree(a,-49.274,'lamp',6.279)
  for(const s of [-1,1])fence(site,[s>0?-1.108:-9.37,-49],[s>0?10.94:-14.36,-49],night,stone,false,.362,2.417)
}
