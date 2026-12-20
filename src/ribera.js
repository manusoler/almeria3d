import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { clamp, heading, mix, offset, pose, TAU } from './math.js'
import { M } from './mesh.js'
import { districtView } from './parcelas.js'
import { hoist, jib, sheave } from './pluma.js'
import { telescope } from './prismaticos.js'

const yellow=0xf6b922,bright=0xffd956,ochre=0xb77414,iron=0x323d42,navy=0x1e4859
const silver=0xd1dad9,white=0xfff4da,glass=0x3b5964,wood=0x925132
const deck=7.832,half=4.692,depth=4.132,axis=-1.43,span=2.372
const count=22,tread=.273,flight=tread*count,landing=1.469
const bottom=-half-2*flight-landing

function truss(m){
  for(const s of [-1,1]){
    const v=s*2.941
    m.box(-1.362,.037,v,12.832,.137,.134,iron,M.metal)
    for(let i=0;i<15;i++)m.box(i*.866-7.369,.001,v,.18,.108,.774,0x77523c,M.iroko)
    for(const t of [-1,1]){
      const x=t*3.017
      // Ruedas y zapatas sobre carriles, pies de perfiles remachados.
      for(const d of [-1,1]){
        const u=x+d*.524
        m.tube([u,.455,v-.183],[u,.455,v+.183],.362,.362,iron,M.metal,14)
        m.tube([u,.455,v-.22],[u,.455,v+.22],.134,.134,ochre,M.metal,10)
      }
      m.box(x,.841,v,2.411,.622,.859,yellow,M.metal)
      m.box(x,1.176,v,1.469,.139,1.066,ochre,M.metal)
      for(const d of [-1,1]){
        m.box(x,.943,v+d*.424,2.542,.143,.073,bright,M.metal)
        m.tube([x+d*.316,1.084,v],[t*1.912+d*.316,6.311,s*1.973],.167,.167,yellow,M.metal,5)
      }
      m.tube([x,1.105,v],[t*1.912,6.311,s*1.973],.296,.296,ochre,M.metal,4)
      for(let j=0;j<7;j++){
        const a=j/6,b=mix(x,t*1.912,a),z=mix(v,s*1.973,a)
        m.box(b,1.426+4.58*a,z,.993,.116,.681,yellow,M.metal)
        for(const d of [-1,1])m.box(b+.35*d,1.426+4.58*a,z+.346*s,.071,.071,.061,iron,M.metal)
      }
      m.tube([x,1.537,v],[1.729*t,5.559,-1.834*s],.133,.118,yellow,M.metal,6)
      m.tube([x,1.537,v],[-1.729*t,5.559,1.834*s],.133,.119,yellow,M.metal,6)
      m.box(x,1.309,v,.482,.149,.534,iron,M.metal)
      m.box(x,1.397,v,.383,.059,.399,0xffdc7b,M.lamp)
    }
    m.box(0,5.683,s*2.01,5.657,.723,.224,yellow,M.metal)
    m.box(s*2.01,5.683,0,.224,.723,4.853,yellow,M.metal)
    for(const y of [5.307,6.077]){
      m.box(0,y,s*2.01,5.768,.115,.441,bright,M.metal)
      m.box(s*2.01,y,0,.441,.115,4.998,bright,M.metal)
    }
  }
  m.post(0,6.105,0,1.223,2.58,ochre,M.metal,32,1.84)
  m.post(0,6.967,0,.279,2.571,iron,M.metal,32)
  for(let i=0;i<36;i++)m.at(pose(0,0,0,i*TAU/36),()=>{
    m.box(0,7.127,2.553,.246,.209,.242,0x6a695d,M.metal)
    m.box(0,6.49,2.283,.122,.727,.184,yellow,M.metal)
  })
}

function cabin(m){
  m.box(0,deck+.216,-1.31,4.147,.432,2.511,iron,M.metal)
  m.box(0,deck+1.611,-1.31,3.951,2.448,2.337,yellow,M.metal)
  m.box(0,deck+2.874,-1.31,4.16,.137,2.478,ochre,M.metal)
  for(const s of [-1,1]){
    for(let i=0;i<13;i++)m.box(s*2.014,deck+1.096+i*.084,-1.19,.067,.041,1.404,iron,M.metal)
    m.box(s*1.91,deck+.72,-2.631,.414,.61,.179,ochre,M.metal)
  }
  m.at(pose(0,deck+1.651,-2.506,Math.PI),()=>{
    m.box(0,0,0,3.334,.824,.103,navy,M.metal)
    letters(m,'RIBERA I',[0,0,.065],[1,0],3.02,.58,white)
  })
  // Cabina revestida de madera y montantes de la cristalera.
  m.at(pose(-1.559,deck,.977),()=>{
    m.box(0,1.14,0,1.571,2.28,1.878,wood,M.iroko)
    m.box(0,2.352,0,1.843,.16,2.101,yellow,M.metal)
    m.box(0,.141,0,1.766,.268,1.976,iron,M.metal)
    for(let j=0;j<4;j++)m.at(pose(0,0,0,j*Math.PI/2),()=>{
      const w=j%2?1.871:1.571,z=j%2?.791:.945
      for(let i=0;i<3;i++){
        const u=w*(i-1)/3
        m.box(u,1.465,z,w/3-.055,1.349,.051,glass,M.glass)
        m.box(u,.521,z,w/3-.065,.396,.052,0xb36a37,M.iroko)
      }
      for(const h of [.748,2.196])m.box(0,h,z+.053,w+.087,.066,.136,0xe29d5c,M.iroko)
      for(const s of [-1,1])m.box(w*s*.5,1.483,z,.083,1.496,.139,wood,M.iroko)
    })
    m.box(-.893,2.234,0,.054,.058,1.762,0xffdc98,M.lamp)
    m.box(0,.527,.987,1.159,.426,.053,navy,M.metal)
    letters(m,'25 T',[0,.525,1.024],[1,0],1.041,.318,white)
  })
}

function mechanism(m){
  const reach=16.547,rise=10.302,base=deck+1.52,head=base+rise
  for(const s of [-1,1]){
    const x=1.123*s+.759
    m.tube([x,base+.14,-1.883],[x,15.557,-.824],.17,.179,yellow,M.metal,6)
    m.tube([x,base,.279],[x,15.557,-.824],.203,.163,yellow,M.metal,6)
    for(let j=0;j<5;j++){
      const z=1.091-.168*j
      m.tube([x,base+.635+1.099*j,-.806-z],[x,base+1.373+1.099*j,-.806+z],.056,.054,yellow,M.metal,5)
    }
    sheave(m,x,15.484,-.824,.438,ochre)
    m.tube([x,15.859,-.824],[.759+.473*s,head+.13,reach+.881],.036,.036,iron,M.metal,7)
    m.tube([x,15.481,-1.227],[x,deck+2.207,-2.25],.045,.045,iron,M.metal,7)
  }
  m.box(.759,15.411,-.824,2.802,.337,.39,yellow,M.metal)
  m.box(.759,deck+.773,.922,2.72,1.552,1.651,ochre,M.metal)
  m.at(pose(.759,base,.881,0,-Math.atan2(rise,reach)),()=>jib(m,Math.hypot(reach,rise),12,1.124,.473,yellow))
  for(const s of [-1,1]){
    m.tube([.759+s*.473,head,reach+.881],[.759+s*.281,12.102,reach+.881],.036,.036,iron,M.metal,6)
    m.tube([.759+s*.473,head+.205,reach+.881],[.759+s*.278,12.46,-1.26],.029,.029,iron,M.metal,6)
  }
  hoist(m,.759,12.102,reach+.881,yellow)
}

function deckRail(city,m,point,yaw){
  m.box(0,deck-.337,0,2*half,.541,2*depth,yellow,M.metal)
  m.box(0,deck-.067,0,2*half,.134,2*depth,0x687579,M.metal)
  for(let i=-6;i<=6;i++)m.box(i*.748,deck-.65,0,.237,.416,2*depth,ochre,M.metal)
  // Valla inferior de la zona de máquinas. El mismo perímetro protege
  // el paseo superior. Sólo hay una abertura, en el rellano de la escalera.
  function rail(x,z,w,a){
    const n=Math.ceil(w/1.316)
    city.solid(...point(x,z),w,.136,yaw+a,1.273)
    m.at(pose(x,0,z,a),()=>{
      for(let i=0;i<=n;i++){
        const u=w*(i/n-.5)
        m.post(u,deck,0,1.196,.044,navy,M.metal,7)
        m.post(u,-.158,0,1.91,.039,iron,M.metal,6)
      }
      for(let i=1;i<6*n;i++)m.box(w*(i/(6*n)-.5),.854,0,.025,1.632,.027,navy,M.metal)
      for(const y of [.071,.835,1.679])m.box(0,y,0,w,.061,.057,iron,M.metal)
      for(const y of [.084,.432,.803,1.162])m.box(0,deck+y,0,w,.063,.078,y>1?bright:navy,M.metal)
      m.box(0,deck-.281,0,w,.074,.137,0xffd363,M.lamp)
      if(w>7){
        m.box(0,deck-.379,.077,3.723,.531,.149,navy,M.metal)
        letters(m,'RIBERA I',[0,deck-.379,.164],[1,0],3.517,.383,white)
      }
    })
  }
  for(const s of [-1,1])rail(0,s*depth,2*half,s===1?0:Math.PI)
  rail(half,0,depth*2,-Math.PI/2)
  for(const s of [-1,1]){
    const edge=axis+s*span/2
    rail(-half,(s*depth+edge)/2,depth-s*edge,Math.PI/2)
  }
  city.solid(...point(0,-1.31),4.159,2.523,yaw,11.06)
  city.solid(...point(-1.559,.977),1.586,1.892,yaw,10.38)
  city.solid(...point(.759,.922),2.749,1.681,yaw,10.11)
}

// Dos tramos rectos y un rellano. Una sola función fija la altura de
// cada huella de chapa y la que se apoya bajo los pies del visitante.
function craneStair(u){
  const x=u-bottom
  const i=x<flight?Math.floor(x/tread)+1:x<flight+landing?count:
    count+Math.floor((x-flight-landing)/tread)+1
  return clamp(i,0,count*2)*deck/(count*2)
}
function stairs(city,m,point,base,yaw){
  const w=-half-bottom,cx=bottom+w*.5
  city.addStep(...point(cx,axis),w+.002,span,yaw,base,u=>craneStair(u+cx))
  city.addStep(...point(0,0),2*half,2*depth,yaw,base+deck)
  m.at(pose(0,0,axis),()=>{
    const mid=bottom+flight+landing/2
    m.box(mid,deck*.5-.109,0,landing,.218,span,0x63767b,M.metal)
    for(let i=0;i<2;i++){
      const x=bottom+i*(flight+landing)
      for(let j=0;j<count;j++){
        const u=x+tread*(j+.5),y=craneStair(u)
        m.box(u,y-.033,0,tread+.021,.066,span,0x586365,M.metal)
        m.box(u-tread*.5,y-.027,0,.034,.057,span+.006,bright,M.metal)
        if(j%4===0)m.box(u-tread*.5-.01,y-.055,0,.043,.029,1.21,0xffe6a8,M.lamp)
      }
    }
    for(const s of [-1,1]){
      const z=s*span/2
      city.solid(...point(cx,axis+z),w,.103,yaw,1.255)
      for(const x of [mid-landing/2,mid+landing/2,-half]){
        const h=craneStair(x-.011)
        m.box(x,(h-.197)/2,z,.138,h+.291,.174,navy,M.metal)
      }
      for(const [a,b,y,h] of [[bottom,bottom+flight,0,deck/2],[mid-landing/2,mid+landing/2,deck/2,deck/2],
        [mid+landing/2,-half,deck/2,deck]]){
        for(const k of [-.106,.544,1.112])m.tube([a,y+k,z],[b,h+k,z],k<0?.153:.044,k<0?.153:.044,k>1?yellow:navy,M.metal,7)
        const n=Math.ceil((b-a)/1.113)
        for(let i=0;i<n;i++){
          const t=i/n
          m.post(mix(a,b,t),mix(y,h,t)-.095,z,1.226,.042,navy,M.metal,7)
        }
      }
      // El cerramiento bajo los peldaños impide entrar por el lateral.
      for(let i=0;i<55;i++){
        const x=bottom+.132+w*i/55,h=craneStair(x)-.278
        if(h>.06)m.box(x,h*.5,z,.042,h,.043,iron,M.metal)
      }
      m.box(cx,.031,z,w,.071,.08,iron,M.metal)
    }
  })
}

export function ribera(world){
  const {city}=world,local=city.map.source==='local'
  if(!city.survey && !local)return
  const origin=[-153.13,857.78],yaw=local?-1.202:.722,point=(u,v)=>offset(origin,u,v,yaw)
  const base=city.land.base(...origin)-.093
  if(!city.site(...origin,9.42,8.322,yaw,0) || !city.site(...point((bottom-half)*.5,axis),-half-bottom,span,yaw,0))return
  const m=new LandmarkMesh()
  m.at(pose(origin[0],base,origin[1],yaw),()=>{
    truss(m)
    deckRail(city,m,point,yaw)
    cabin(m)
    mechanism(m)
    stairs(city,m,point,base,yaw)
  })
  const access=point(bottom-2.534,axis),face=point(-half-.026,axis)
  const angles=[
    {key:'Escalera',access,face,pitch:-.252,description:'Escalera de la grúa'},
    {key:'Mirador',access:point(-3.528,2.572),face:point(-31,98),pitch:.121,description:'Pasarela de Ribera I'}
  ]
  const [x,z]=point(local?1.574:2.141,3.477),look=local?[-141,1060]:[-561,935]
  const scope=telescope(city,m,x,base+deck,z,heading([x,z],look),-.004)
  if(scope)angles.push(scope)
  city.ribera={point,base,yaw,deck,bottom,axis,half,depth,span}
  world.attachLandmark(...origin,m,37,2215,.38)
  districtView(city,'Puerto de Almería','Grúa amarilla de Ribera I',point(-27.46,4.83),point(-1.26,-1.187),-.3,{
    aliases:'puerto ribera muelle levante grua amarilla mirador patrimonio',angles})
}
