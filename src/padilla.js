import { M } from './mesh.js'
import { pose } from './math.js'
import { fence, precinct, sheet, bars } from './precinct.js'
import { masonry } from './architecture.js'
import { letters } from './lettering.js'
import { classroomBlock, yard } from './institutos.js'
import { entrySign } from './nueva.js'
import { padilla } from './juventud-plan.js'
import { bikeStand } from './bicycle.js'

const ochre=0xffdb91,white=0xf9f8f2,red=0x9e3b30,pine=0x265d4b,deep=0x254048,grey=0x98a3a5

function entrance(site) {
  const {m,block}=site
  // Recessed double doors, transom and the solid central span between
  // the two rows of classrooms. The opening in the fence faces the court.
  m.at(pose(0,0,13.009),()=>{
    for(const s of [-1,1]){
      masonry(m,s*3.786,-.307,.543,1.389,11.632,1.721,ochre,M.buffBrick,4.87)
      m.box(s*3.786,.324,.544,1.409,.9,1.768,red,M.plaster)
      m.box(s*3.786,11.408,.543,1.481,.248,1.818,red,M.metal)
      m.box(s*1.63,1.62,.534,3.319,3.337,.151,pine,M.metal)
      sheet(m,s*1.613,.31,.632,2.875,2.863,deep,M.glass)
      for(const u of [.079,1.569,3.049]){
        m.box(s*u,1.61,.704,.097,3.289,.12,white,M.metal)
      }
      m.box(s*.229,1.204,.777,.058,.667,.128,grey,M.metal)
      m.box(s*1.554,2.54,.719,3.17,.126,.131,white,M.metal)
      sheet(m,s*.785,1.08,.647,.512,.788,s>0?white:0xb1dae7)
    }
    masonry(m,0,3.244,.022,6.553,8.096,.896,ochre,M.buffBrick,4.87)
    for(const y of [5.046,8.54]){
      sheet(m,0,y,.567,4.523,1.675,deep,M.glass)
      bars(m,4.529,.581,y,1.681,white,.194)
      m.box(0,y,.628,4.811,.09,.3,white,M.plaster)
    }
    m.box(0,3.311,1.424,9.732,.304,3.828,white,M.plaster)
    m.box(0,3.526,1.424,9.851,.139,3.959,red,M.metal)
    for(const u of [-2.338,2.338])m.box(u,3.119,2.077,1.324,.08,.314,white,M.lamp)
    m.box(0,4.073,3.021,12.722,1.418,.373,white,M.metal)
    letters(m,'INSTITUTO DE EDUCACIÓN SECUNDARIA',[0,4.447,3.222],[1,0],11.872,.351,deep)
    letters(m,'MAESTRO PADILLA',[0,3.892,3.229],[1,0],10.61,.703,pine)
    m.box(0,11.328,0,9.623,.179,2.81,red,M.metal)
    m.box(0,11,0,56.78,.278,1.04,red,M.metal)
  })
  block(0,13.496,8.919,1.658,11.47)
}

function openGate(site,z,w,title){
  for(const s of [-1,1]){
    const x=s*3.496
    fence(site,[s*4.006,z],[s*w,z],pine,ochre,false,.778,2.322)
    site.part(x,z-.862,.967,2.598,2.83,m=>{
      m.box(0,1.282,.862,.831,3.087,.834,ochre,M.plaster)
      m.box(0,2.812,.862,.985,.217,.974,white,M.marble)
      m.at(pose(-s*.302,0,-.674,Math.PI*.5),()=>{
        bars(m,2.633,0,.089,2.28,pine,.141)
        m.box(0,.542,0,2.72,.839,.079,pine,M.metal)
      })
    })
  }
  site.part(-6.782,z+.552,4.908,.279,2.666,m=>{
    m.box(0,1.862,0,4.938,1.671,.253,white,M.metal)
    sheet(m,0,1.153,.144,4.761,1.416,pine)
    letters(m,title,[0,1.992,.165],[1,0],4.459,.502)
    letters(m,'ALMERÍA',[0,1.479,.165],[1,0],3.218,.298,white)
  })
}

function school(site){
  const {m,tree}=site
  classroomBlock(site,0,5.118,56.262,15.782,3,ochre,white,{main:true,brick:M.buffBrick,roof:true})
  entrance(site)
  for(const s of [-1,1]){
    classroomBlock(site,s*21.478,-13.21,19.92,12.791,3,ochre,white,{angle:Math.PI*.5,brick:M.buffBrick,roof:true})
    fence(site,[s*35.114,-46.893],[s*35.114,51.016],pine,ochre)
    for(let i=0;i<5;i++){
      const v=i*6.616+19.631
      tree(s*29.514,v,'tree',6.26+i*.421)
      if(i%2)tree(s*26.472,v-.547,'bench',1,-s*Math.PI*.5)
    }
    for(const u of [6.82,13.9,21.476,31.613])tree(s*u,47.02,'tree',5.51+u*.061)
    for(const u of [4.996,22.228])tree(s*u,25.233,'lamp',5.673)
  }
  m.floor(0,-.054,31.183,52.07,36.69,white,M.tile,[0,0,15,11])
  for(const side of [-1,1])m.floor(side*3.572,-.047,32.324,.26,35.812,0xae7561,M.paving,[0,0,.08,11.18])
  bikeStand(site,-9.538,20.129,0,8,[0x135c7c,null,0x243b45,null,null,red])
  bikeStand(site,-17.176,20.129,0,8,[null,null,0xe39c2c])
  yard(site,-1.117,-33.112,35.907,16.26,false,0,72)
  openGate(site,51.026,35.14,'IES MAESTRO PADILLA')
  fence(site,[-35.114,-46.92],[35.114,-46.92],pine,ochre)
}

function primary(site){
  const {m,tree}=site
  classroomBlock(site,-3,1.816,53.151,13.914,2,0xf5c864,red,{main:true,roof:true})
  classroomBlock(site,19.042,-8.493,14.962,17.392,2,ochre,red,{brick:true})
  entrySign(m,0,9.223,'CEIP VIRGEN DEL MAR','ALMERÍA',red,9.14,3.317)
  yard(site,-7.861,-15.604,33.131,15.721)
  for(const s of [-1,1]){
    fence(site,[s*34.922,-26],[s*34.922,27],red,ochre,true)
    for(let i=0;i<5;i++)tree(s*(6.644+i*5.869),22.438,'tree',5.115+i*.228)
  }
  fence(site,[-35,-26],[35,-26],red,ochre,true)
  openGate(site,27,34.934,'CEIP VIRGEN DEL MAR')
}

export function padillaSchools(world){
  precinct(world,padilla,[74,103],[0,5.118,56.262,15.782],/maestro padilla/i,72,school,{margin:4.15})
  precinct(world,[1547,1089,-1.69],[73,55],[-3,1.816,53.151,13.914],/virgen del mar/i,null,primary,{margin:4.1})
}
