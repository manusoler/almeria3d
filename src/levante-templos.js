import { M, tint, UP } from './mesh.js'
import { along, distance, offset, pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { masonry, arcadeTop } from './architecture.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { plant } from './landscape.js'
import { forecourt } from './forecourt.js'
import { ribbon, surface } from './suelo.js'
import { arco, baseLocal, contorno, cuarterones, frente, paño, parcela, volumen } from './levante-arquitectura.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfff9e9,arena=0xefd6ad,miel=0xc27d46,barro=0xb15b3c,
  bronce=0xc68a44,forja=0x343338,teca=0x935028

function cruz(m,x,y,z,t,c){
  m.box(x,y+t*.5,z,t*.091,t,t*.082,c,M.metal)
  m.box(x,y+t*.67,z,t*.61,t*.087,t*.082,c,M.metal)
}

function campana(m,x,y,z,t,detail){
  const perfil=[[0,.543],[.084,.588],[.167,.546],[.313,.433],[.521,.39],[.814,.364],[.954,.257],[1,.073]]
  m.loft(perfil.map(([h,r])=>[y+t*h,r*t,r*t,x,z]),bronce,M.metal,detail?14:8)
  m.post(x,y-.216*t,z,.948*t,.047*t,forja,M.metal,6)
  m.ellipsoid(x,y-.14*t,z,.096*t,.096*t,.096*t,bronce,M.metal,6,4)
  m.box(x,y+1.068*t,z,t*.941,t*.241,t*.282,teca,M.iroko)
  if(detail)for(const h of [.11,.72])m.post(x,y+h*t,z,.052*t,(h<.2?.59:.39)*t,0x96602d,M.metal,14)
}

function vidriera(m,x,y,z,w,h,detail,phase=0){
  const col=[0x304259,0x117493,0x6ab8bd,0xedd17c,0xbd5a32,0xc37840,0x29748c]
  paño(m,x,y,z,w,h,0x223946,M.glass)
  if(!detail)return
  const n=Math.max(2,Math.round(h/.49))
  for(let i=0;i<n;i++){
    const u=w*.459,v=y+h*((i+.5)/n-.5),r=h*.47/n
    const a=[x-u,v-r,z+.013],b=[x+u,v-r,z+.013],c=[x+u,v+r,z+.013],d=[x-u,v+r,z+.013]
    m.tri(a,b,c,col[(n-i+phase)%7],M.backlit)
    m.tri(a,c,d,col[(n-i+phase+1)%7],M.backlit)
  }
}

// Dos cuerpos de distinta altura. La linterna se abre en las cuatro caras
// para que se vean las campanas desde las dos avenidas de El Puche.
function parroquia(m,b,city,detail){
  const p=contorno(b),{x,z,w,yaw}=frente(p,city.survey?1:2)
  const d=distance(p[0],p[city.survey?1:3])
  const base=city.land.base(x,z),tower=-w*.312
  m.at(pose(x,base,z,yaw),()=>{
    const nave=d*.718,anexo=d-nave
    masonry(m,0,-.789,-nave*.5,w,8.018,nave,cal,M.plaster,4.55)
    masonry(m,0,-1.34,-nave-anexo*.5,w,5.566,anexo,0xe7be96,M.brick,4.46)
    m.box(0,7.218,-nave*.5,w+.253,.195,nave+.26,arena,M.marble)
    m.box(0,4.227,-nave-anexo*.5,w+.227,.198,anexo+.114,cal,M.marble)
    m.box(0,.247,-d*.5,w+.203,.683,d+.171,0xba9e80,M.ashlar)
    // El volumen de ladrillo emerge por encima de la nave. Los cuatro
    // pilares alojan la viga que lleva las dos campanas de bronce.
    masonry(m,tower,-.43,-1.82,3.719,9.652,3.988,0xffded0,M.brick,3.061)
    m.box(tower,9.311,-1.82,3.938,.237,4.24,arena,M.marble)
    for(const s of [-1,1])for(const v of [-1,1]){
      m.box(tower+1.554*s,11.291,-1.82+1.691*v,.661,3.812,.663,cal,M.plaster)
    }
    m.box(tower,13.269,-1.82,3.979,.446,4.229,cal,M.marble)
    m.box(tower,13.554,-1.82,4.185,.127,4.44,miel,M.marble)
    m.box(tower,12.137,-.982,3.115,.151,.239,forja,M.metal)
    for(const s of [-1,1])campana(m,tower+s*.625,s<0?10.95:11.19,-.984,s<0?1.063:.833,detail)
    cruz(m,tower,13.588,-.293,2.38,forja)
    m.box(tower,5.419,.202,.636,5.936,.117,0x673c32,M.plaster)
    m.box(tower,6.664,.202,2.357,.529,.117,0x673c32,M.plaster)
    cruz(m,tower,2.847,.314,5.56,0xf6e2af)
    const door=w*.103
    m.box(door,1.71,.135,4.061,3.563,.284,0x524640,M.stone)
    cuarterones(m,door,-.082,.283,2.833,3.057,teca,detail)
    for(const s of [-1,1]){
      vidriera(m,door+1.719*s,1.594,.291,.441,3.139,detail,s+3)
      m.box(door+s*2.118,1.699,.262,.241,3.761,.721,arena,M.marble)
    }
    m.box(door,3.516,.651,5.875,.313,1.961,0xf4deb7,M.marble)
    m.box(door,3.711,.651,5.959,.095,2.011,0xab7248,M.metal)
    m.box(door,3.041,.383,3.88,.159,.229,arena,M.marble)
    letters(m,'SANTA MARÍA MADRE DE DIOS',[door,4.387,.036],[1,0],6.481,.434,0x6a382a)
    m.box(door,4.019,.062,5.228,.054,.102,bronce,M.metal)
    for(let i=0;i<11;i++)vidriera(m,door+(i-5)*.371,5.953,.024,.313,1.537,detail,i)
    for(const s of [-1,1]){
      const x=w*.5*s
      m.at(pose(x,0,-nave*.5,-s*Math.PI/2),()=>{
        const n=Math.round(nave/2.95)
        for(let i=0;i<n;i++){
          const u=nave*((i+.5)/n-.5)
          if(s<0 && u< -nave*.5+3.513)continue
          m.box(u,3.995,.073,1.253,4.192,.174,arena,M.marble)
          vidriera(m,u,3.995,.182,.91,3.968,detail,i)
          m.box(u,1.991,.221,1.298,.162,.522,miel,M.marble)
          if(detail)for(const v of [-.61,.61])m.box(u+v,4.013,.301,.104,4.143,.493,cal,M.plaster)
        }
        m.box(0,6.53,.031,nave,.36,.158,0xe0c49f,M.marble)
      })
      m.at(pose(x,0,-nave-anexo*.5,-s*Math.PI/2),()=>{
        for(const v of [-1,1]){
          const u=v*anexo*.212
          m.box(u,2.446,.072,1.386,1.668,.144,cal,M.plaster)
          paño(m,u,2.429,.163,1.18,1.487,0x38596b,M.glass)
          if(detail)m.box(u,2.446,.187,.041,1.618,.132,cal,M.metal)
        }
      })
    }
    m.at(pose(0,0,-d,Math.PI),()=>{
      cuarterones(m,0,-.118,.115,1.753,2.469,teca,detail)
      for(const s of [-1,1])for(const u of [2.302,4.46])vidriera(m,s*u,2.421,.027,.794,1.31,detail,u>3?1:3)
    })
  })
  return true
}

export function madreDeDios(world){
  const {city}=world,real=city.survey
  const b=real?parcela(city,2791.22,-530.74,'Iglesia de Nuestra Señora Madre de Dios'):parcela(city,2789.88,-523.89,'')
  if(!b || b.points.length!==4)return
  const {x,z,w,yaw}=frente(contorno(b),real?1:2)
  if(w<12 || w>16)return
  b.modelo=parroquia
  b.height=7.32
  const {p,y,level}=baseLocal(city,x,z,yaw)
  city.fixture(p(w*.103,1.184),y+3.314,.817)
  city.fixture(p(-w*.312,1.651),y+5.661,.693)
  if(real){
    const m=new LandmarkMesh()
    // La explanada de losas se adapta al perfil de la acera y deja
    // libres los pasos desde Mare Nostrum, Mary Robinson y Tolerancia.
    m.at(pose(x,y,z,yaw),()=>{
      const pt=(u,v)=>[u,level(u,v)+.028,v]
      for(let i=-9;i<10;i++)for(let j=0;j<14;j++){
        const a=i-.5,c=i+.5
        const stripe=i===-8 || i===9 || j===12 || (i===-2 || i===5) && j<12
        m.quad(pt(a,j+1),pt(c,j+1),pt(c,j),pt(a,j),stripe?barro:0xe9ddb7,M.paving,[0,0,1/3,1/3],UP)
      }
    })
    city.addStep(...p(0,7),19,14,yaw,y,(u,v)=>level(u,v+7)+.028)
    for(const u of [-7.149,7.791]){
      for(const v of [3.62,10.994])plant(city,...p(u,v),'palm',v>8?8.599:6.551)
      plant(city,...p(u,7.327),'bench',.89,yaw+Math.sign(u)*Math.PI/2)
      plant(city,...p(u,13.686),'lamp',4.132)
    }
    for(const u of [10.923,14.231])for(const v of [-20,-11,-4])plant(city,...p(u,v),'tree',6.835)
    world.attachLandmark(x,z,m,27,370,.054,false)
  }
  vistaBarrio(city,'El Puche',{key:'MadreDeDios',description:'Parroquia de Santa María Madre de Dios',
    access:real?p(2.721,17.402):p(3.415,9.94),face:p(-1.273,-1.1),pitch:real?-.243:-.367,hour:9.362})
}

function roseton(m,y,detail){
  const radio=.689
  m.tube([0,y,.034],[0,y,.158],radio+.13,radio+.123,arena,M.marble,24)
  m.tube([0,y,.16],[0,y,.176],radio,radio,0x284f66,M.glass,24)
  if(!detail)return
  const pt=(t,r)=>[Math.cos(t)*r,y+Math.sin(t)*r,.187]
  for(let i=0;i<12;i++){
    const a=(i+.5)*TAU/12
    m.quad(pt(a,.146),pt(a-.19,.28),pt(a,.659),pt(a+.19,.28),i%2?0xa73a22:0x34a096,M.backlit)
    m.tube(pt(a-.262,.131),pt(a-.262,.672),.019,.019,arena,M.marble,5,false)
  }
  m.tube([0,y,.181],[0,y,.199],.13,.13,0xedc570,M.backlit,12)
}

function espadaña(m,y,detail){
  const r=.618
  for(const s of [-1,1]){
    m.box(s*.897,y+.71,-.396,.563,1.948,.887,cal,M.plaster)
    m.box(s*.897,y+1.46,-.399,.687,.152,.977,arena,M.marble)
    m.box(s*.897,y+.018,-.376,.721,.184,1.023,miel,M.marble)
  }
  arcadeTop(m,0,y+1.488,.039,r,y+2.403,.842,.091,cal,arena,14)
  m.at(pose(0,0,-.797,Math.PI),()=>arcadeTop(m,0,y+1.488,0,r,y+2.403,.824,.072,cal,arena,14))
  for(const s of [-1,1])m.box(s*.873,y+2,-.396,.607,.846,.872,cal,M.plaster)
  m.box(0,y+2.432,-.393,2.583,.172,1.033,arena,M.marble)
  m.box(0,y+2.574,-.393,2.209,.138,.872,cal,M.marble)
  m.box(0,y+1.414,-.371,1.371,.11,.119,forja,M.metal)
  campana(m,0,y+.61,-.381,.694,detail)
  cruz(m,0,y+2.611,-.33,1.104,forja)
}

function capilla(m,b,city,detail){
  const p=contorno(b)
  const y=city.land.base(b.cx,b.cz),h=4.26,rise=1.799
  volumen(m,b,city,cal,({i,w,base,wall})=>{
    wall()
    m.box(0,base+.217,.023,w,.831,.071,arena,M.ashlar)
    m.box(0,h-.054,.041,w+.055,.176,.197,miel,M.marble)
    if(i===3 || i===1){
      m.tri([-w/2,h,0],[w/2,h,0],[0,h+rise,0],cal,M.plaster,[0,0,1])
      if(i!==3)return
      for(const s of [-1,1]){
        m.box(s*(w/2-.353),2,.024,.492,4.61,.262,arena,M.marble)
        m.box(s*1.464,base+1.142,.092,.294,2.541,.305,arena,M.ashlar)
        m.box(s*1.464,base+2.25,.126,.442,.167,.414,miel,M.marble)
        m.box(s*1.464,base+.129,.107,.416,.497,.381,miel,M.marble)
        m.box(s*4.169,base+2.09,.103,.921,2.229,.234,arena,M.plaster)
        vidriera(m,s*4.169,base+2.083,.224,.642,1.866,detail,3+s)
      }
      cuarterones(m,0,base-.167,.073,2.723,2.491,teca,detail)
      const point=i=>[1.34*Math.cos(i*Math.PI/16),base+2.271+1.34*Math.sin(i*Math.PI/16),.101]
      for(let j=0;j<16;j++)m.tri([0,base+2.271,.101],point(j),point(j+1),j%2?0x345665:0x2d4556,M.glass)
      arco(m,0,base+2.271,.256,1.328,.301,arena,21)
      if(detail)for(let i=1;i<8;i++)m.tube([0,base+2.271,.149],point(i*2),.037,.037,miel,M.metal,6)
      m.box(0,base+2.273,.164,2.676,.131,.147,arena,M.marble)
      m.box(0,h,.167,4.366,.478,.189,cal,M.marble)
      letters(m,'SAN ISIDRO LABRADOR',[0,h,.271],[1,0],3.763,.331,0x824424)
      roseton(m,h+.911,detail)
      espadaña(m,h+rise-.077,detail)
      if(detail)for(const s of [-1,1]){
        m.box(s*2.416,2.201,.155,.101,.48,.364,forja,M.metal)
        m.box(s*2.416,2.184,.293,.229,.415,.239,0xffdf96,M.lamp)
        m.box(s*2.416,2.453,.293,.308,.112,.313,forja,M.metal)
      }
    }else if(i===2){
      for(const k of [-1,0,1]){
        const u=k*w*.28
        m.box(u,2.263,.059,1.263,2.164,.146,arena,M.ashlar)
        vidriera(m,u,2.241,.151,.978,1.912,detail,4+k)
        m.box(u,1.131,.081,1.363,.11,.294,miel,M.marble)
      }
    }
  },h)
  // Los testeros no son paralelos. La cumbrera une sus puntos medios y
  // cada faldón subdividido sigue el trapecio original de Los Partidores.
  const e=along(p[0],p[3],.5),f=along(p[1],p[2],.5)
  const point=([x,z],v)=>[x,y+h+v,z]
  for(const [a,q] of [[p[0],p[1]],[p[3],p[2]]]){
    const n=detail?38:4
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n
      const l=point(along(a,q,u),.085),r=point(along(a,q,v),.085)
      const c=point(along(e,f,v),rise+.077),d=point(along(e,f,u),rise+.077)
      const tone=tint(barro,.91+.11*(i%2))
      if(a===p[0])m.quad(l,r,c,d,tone,M.tile,[0,0,6/n,4])
      else m.quad(r,l,d,c,tone,M.tile,[0,0,6/n,4])
      if(detail)m.tube(l,d,.079,.063,tint(barro,1.279),M.plaster,6,false)
    }
    m.tube(point(a,.115),point(e,rise+.103),.131,.131,miel,M.plaster,9)
    m.tube(point(q,.115),point(f,rise+.103),.131,.131,miel,M.plaster,9)
  }
  m.tube(point(e,rise+.103),point(f,rise+.103),.161,.161,barro,M.plaster,9)
  return true
}

export function losPartidores(world){
  const {city}=world
  const b=parcela(city,3433.48,-151.57,'Capilla de San Isidro de los Partidores')
  if(!b || b.points.length!==4)return
  b.modelo=capilla
  b.height=5.823
  const {x,z,yaw}=frente(contorno(b),3)
  for(const s of [-1,1]){
    const [u,v]=offset([x,z],s*2.416,.62,yaw)
    city.fixture([u,v],city.land.base(u,v)+2.236,.377)
    plant(city,...offset([x,z],s*6.168,1.93,yaw),'cypress',5.041)
  }
  forecourt(world,[x,z,yaw],site=>{
    const pad=[[-6.58,0],[6.58,0],[6.58,5.183],[-6.58,5.183]]
    site.patch(0,2.591,13.16,5.183,0xe6ccac,M.paving,.021,3.124)
    surface(site,pad,.021)
    ribbon(site,[[-6.22,.13],[-6.22,4.876],[6.22,4.876],[6.22,.13]],.162,barro,M.marble,.044)
    for(let i=0;i<8;i++){
      const a=i*TAU/8,pt=(t,r)=>site.on(Math.cos(a+t)*r,2.71+Math.sin(a+t)*r,.062)
      site.m.quad(pt(0,.162),pt(.363,.713),pt(0,1.546),pt(-.363,.713),i%2?miel:barro,M.marble,undefined,UP)
    }
  },12,219)
  vistaBarrio(city,'La Cañada',{key:'Partidores',description:'Capilla de San Isidro · Los Partidores',
    access:offset([x,z],4.027,5.068,yaw),face:offset([x,z],-.571,.1,yaw),pitch:-.263,hour:9.926})
}
