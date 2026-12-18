import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { letters } from './lettering.js'
import { frontage } from './facade.js'
import { shoppingBay } from './torre-paseo.js'
import { nozzle } from './familias.js'

const white=0xf5f2e7,cream=0xe7e1d3,silver=0x9ca6a6,steel=0x687073,coal=0x303439
const blue=0x18639f,green=0x81b91b,asphalt=0x777777,black=0x262525

function grain(m,w,lo,hi){
  const n=Math.max(2,Math.round(w*2.15))
  for(let i=0;i<n;i++)
    m.box(w*((i+.5)/n-.5),(hi+lo)*.5,.021,w/n-.018,hi-lo,.102,i%3?0xcad3d6:0xbac7c7,M.metal)
}

// Each short module climbs the gradual slope at the same rate as the
// pavement in front of it. The entire row shares one collision volume.
function retailStrip(site,p,q,stores){
  const {m,h}=site
  frontage(m,p,q,(w,a)=>{
    let used=0
    for(const [name,n] of stores){
      const size=w*n,total=used+size*.5
      const pt=offset([(p[0]+q[0])*.5,(p[1]+q[1])*.5],total-w*.5,.549,a)
      const floor=h(...pt)
      const bays=Math.max(1,Math.floor(size/10.394))
      m.at(pose(total-w*.5,floor,0),()=>{
        m.box(0,4.545,.108,size,12.373,.412,silver,M.metal)
        grain(m,size,5.772,11.233)
        const paint=name==='MEDIA MARKT'?0xbe2431:name==='KIWOKO'?0xee6f20:name==='JOMA'?0x0d579e:coal
        m.box(0,8.678,.326,size-.227,4.344,.251,cream,M.plaster)
        m.box(0,8.465,.485,Math.min(29.415,size-.531),3.131,.114,paint,M.metal)
        letters(m,name,[0,8.488,.564],[1,0],Math.min(size-.87,26.414),2.851,white,null,M.backlit)
        for(let i=0;i<bays;i++)m.at(pose((i+.5)*size/bays-size*.5,0,.305),()=>{
          shoppingBay(m,size/bays,0,5.518,name,i+6)
          m.box(size/bays*.49,2.284,.497,.279,6.902,.461,cream,M.plaster)
        })
        m.box(0,5.936,.957,size+.117,.372,2.393,white,M.plaster)
        m.box(0,5.872,2.191,size,.116,.112,0xffefcf,M.light)
      })
      used+=size
    }
  })
}
function outbuildings(site){
  const {m,volume,h}=site
  volume([[-173.813,52.862],[6.79,52.821],[6.738,68.993],[-22.339,68.868],[-22.438,97.317],[-171.429,97.306]],-7.871,12.414,cream,M.metal,0xbdb9b2)
  retailStrip(site,[6.792,52.775],[-173.811,52.801],[
    ['JUGUETTOS',.097],['MERKAL',.082],['JOMA',.079],['MAXCOLCHON',.067],['MEDIA MARKT',.203],
    ['EGGO',.097],['BED´S',.079],['MILBBY',.106],['KIWOKO',.135],['KIVET',.055]
  ])
  const nw=[-260.198,-72.772],ne=[-191.698,-81.171],se=[-172.516,77.642],sw=[-240.996,85.594]
  volume([nw,ne,se,sw],-7.515,15.962,cream,M.metal,0xced1ce)
  frontage(m,se,ne,(w,a)=>{
    m.box(0,5.069,.135,w,16.767,.519,cream,M.plaster)
    m.box(0,14.038,.246,w,4.056,.961,silver,M.metal)
    for(let i=-16;i<=16;i++)m.box(i*4.771,6.196,.266,.181,15.916,.337,silver,M.metal)
    for(const k of [-1,1]){
      const x=k*40.111
      const pt=offset([(ne[0]+se[0])*.5,(ne[1]+se[1])*.5],x,2.393,a)
      m.at(pose(x,h(...pt),1.046),()=>{
        for(let i=-1;i<=1;i++)m.at(pose(i*12.459,0,-.52),()=>shoppingBay(m,12.357,0,5.893,'LEROY MERLIN',i+3))
        m.box(0,5.914,1.58,37.816,.538,4.81,green,M.metal)
        m.box(0,6.434,2.854,37.64,.714,.955,white,M.plaster)
        m.tri([-8.208,6.897,2.691],[8.208,6.897,2.691],[0,14.437,2.691],green,M.plaster,[0,0,1])
        for(const s of [-1,1]){
          const text=s<0?'LEROY':'MERLIN'
          letters(m,text,[0,0,0],[1,0],10.681,2.041,black,
            (u,v)=>[s*5.272+u*.777+v*.621*s,11.775+v*.777-u*.621*s,2.712])
        }
        m.box(0,3.713,1.765,8.611,1.337,1.215,green,M.plaster)
        letters(m,'ENTRADA',[0,3.718,2.419],[1,0],8.196,1.044,white,null,M.backlit)
      })
    }
    m.box(0,8.832,.637,39.341,3.895,.424,green,M.metal)
    letters(m,'LEROY MERLIN',[0,8.883,.917],[1,0],35.5,3.851,white,null,M.backlit)
  })
  // Frontage by the rectangular fountain on the roadside.
  frontage(m,ne,nw,w=>{
    m.box(0,9.95,.214,w*.847,5.647,.668,green,M.metal)
    letters(m,'LEROY MERLIN',[0,9.954,.621],[1,0],42.663,5.69,white,null,M.backlit)
  })
  volume([[-169.09,-63.72],[-169.09,-95.31],[-110.11,-95.26],[-110.11,-63.733]],-3.501,11.067,silver,M.metal,0xbab9b1)
  retailStrip(site,[-169.044,-63.673],[-110.112,-63.673],[['TORRECÁRDENAS',.494],['DEPORTE',.506]])
  for(const [u,v,w,d,h] of [[-67.114,-82.915,12.849,29.224,7.798],[-51.17,-71.761,5.042,8.025,5.694],[-51.165,-93.933,5.074,8.014,5.694]]){
    const base=site.h(u,v)
    m.box(u,base+h*.5-1.339,v,w,h+2.659,d,cream,M.plaster)
    m.box(u,base+h,v,w+.817,.364,d+.75,coal,M.metal)
    site.rect(u,v,w,d,h)
    m.at(pose(u+w*.5,base,v,-Math.PI*.5),()=>{
      shoppingBay(m,u< -55?13.85:7.934,0,4.907,u< -55?'FOSTER’S HOLLYWOOD':'100 MONTADITOS',2)
      if(u< -55)for(const k of [-1,1]){
        m.box(k*10.564,2.412,.019,7.287,5.017,.09,0x395b69,M.window)
        m.box(k*10.564,5.16,.41,7.499,.226,.938,0x7d302b,M.metal)
      }
    })
  }
}

function ledge({m,h,rect,tree,y}){
  const u=-260.513,v=-85.221,a=-.132,base=h(u,v)
  m.at(pose(u,base,v,a),()=>{
    m.box(0,-.116,0,15.847,1.142,2.573,cream,M.marble)
    m.floor(0,.485,0,15.366,2.171,0x4c8792,M.water)
    for(let i=-1;i<=1;i++)for(let j=0;j<5;j++){
      const phase=j*1.257
      nozzle(m,i*4.868+.088*Math.sin(phase),.528,.061+.087*Math.cos(phase),2-.087*j,i*2.763+j*.055,y+base)
    }
    m.box(0,2.316,1.371,16.276,2.015,.248,coal,M.plaster)
    letters(m,'TORRECÁRDENAS',[0,2.441,1.213],[-1,0],15.624,1.785,white,null,M.backlit)
    for(const k of [-1,1])m.post(6.854*k,-1.23,1.318,2.828,.125,steel,M.metal,6)
  })
  rect(u,v,16.317,2.965,3.271,a)
  for(const x of [-247,-226,-205,-182])tree(x,-92.68,'palm',8.562)
}

function parking(site){
  const {m,bays,tree,patch,at,prop}=site
  patch(-95.04,-5.24,143.607,98.819,asphalt,M.road)
  patch(-97.764,48.95,156.905,5.944,0xc9c4b8,M.tile)
  patch(-17.004,-21.59,6.076,41.823,0xc4bda9,M.tile)
  // Place rows in the physical spaces between the mapped driveways.
  const lanes=[-166.627,-151.857,-135.767,-119.152,-100.792,-87.686,-71.322,-56.027,-39.421,-23.177]
  for(let j=1;j<lanes.length;j++){
    const left=lanes[j-1],right=lanes[j],center=(left+right)*.5
    const n=j===9?29:33,middle=j===9?-10.95:-5.697
    for(const s of [-1,1]){
      const x=j===5?center:center+s*2.466
      if(j===5 && s>0)continue
      bays(x,middle,s*Math.PI*.5,n,2.588,.446+(j%3)*.06)
    }
    if(j!==5)for(const v of [-50.035,37.317]){
      const z=j===9 && v>0?29.061:v
      at(center,z,0,()=>{
        m.box(0,.018,0,2.671,.243,3.063,cream,M.plaster)
        m.floor(0,.147,0,2.423,2.883,0x567943,M.grass)
        m.post(0,0,0,7.849,.105,steel,M.metal,7,.077)
        for(const k of [-1,1]){
          m.tube([0,7.672,0],[k*1.59,7.922,0],.065,.065,steel,M.metal,6)
          m.box(k*1.641,7.797,0,.632,.12,.772,white,M.lamp)
        }
      })
      prop(center,z,.382,7.94)
    }
  }
  for(const v of [-60.479,48.53])for(let i=0;i<6;i++)tree(-156.04+i*22.788,v,'tree',5.417+i%2)
  // The down ramps are indicated at their mouths. The playing area on
  // this site stays on the surface; the covered car park is at Alcampo.
  for(const [u,v,k] of [[-80.211,-85.874,-1],[-65.784,10.476,1],[-128.507,-101.697,0]]){
    at(u,v,k===0?-Math.PI*.5:k>0?Math.PI:0,()=>{
      m.box(0,3.809,0,6.289,.924,.284,blue,M.metal)
      letters(m,'P   TORRECÁRDENAS',[0,3.796,.184],[1,0],5.991,.659,white,null,M.backlit)
      letters(m,'SALIDA',[0,3.798,-.184],[-1,0],5.656,.702,white,null,M.backlit)
      for(const s of [-1,1])m.post(2.856*s,-.468,0,4.219,.096,silver,M.metal,8)
    })
    for(const s of [-1,1])prop(u+(k?2.856*s:0),v+(k?0:2.856*s),.113,3.798)
  }
}

export function shoppingDistrict(site){
  outbuildings(site)
  ledge(site)
  parking(site)
}
