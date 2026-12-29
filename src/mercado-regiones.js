import { M } from './mesh.js'
import { pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { arcadeTop } from './architecture.js'
import { bars, sheet } from './precinct.js'

const ivory=0xfffaeb,white=0xfaf5eb,stone=0xd4c19e,sand=0xc6aa88,iron=0x302f2e
const green=0xa0ad93,lower=0x716f68,plaza=0xc5b6a3,tile=0xbe8d73

// Glazed mosaic drum and the stepped sandstone finial on the east plaza.
function basin(site,u,v){
  const {m,city,point}=site
  city.prop('wall',...point(u,v),0,1.284,.891)
  m.at(pose(u,0,v),()=>{
    for(const [h,y,r,t] of [[.453,-.18,1.307,1.319],[.118,.272,1.347,1.34],[.092,.381,1.292,1.281]])
      m.post(0,y,0,h,r,stone,M.marble,44,t)
    m.post(0,.468,0,.026,1.136,0x68b4b1,M.water,48)
    m.post(0,.408,0,.585,.515,0x387786,M.porcelain,32)
    const p=(u,v)=>[.519*Math.cos(u*TAU/34),v,.519*Math.sin(u*TAU/34)]
    for(let i=0;i<34;i++)for(let j=0;j<4;j++){
      const y=.506+j*.109
      m.quad(p(i+.5,y),p(i+.913,y+.052),p(i+.5,y+.101),p(i+.087,y+.052),
        (i+j)%3===0?0xc09847:(i+j)%3===1?0xead8b8:0x274480,M.porcelain)
    }
    for(const [h,y,r,t] of [[.063,.965,.543,.541],[.24,1.026,.556,.217],[.198,1.249,.217,.151],
      [.096,1.437,.208,.172],[.097,1.533,.139,.161],[.263,1.616,.163,.119]]){
      m.post(0,y,0,h,r,stone,M.marble,22,t)
    }
    m.ellipsoid(0,1.885,0,.138,.184,.138,stone,M.marble,18,8)
    for(let j=0;j<12;j++){
      const a=TAU*j/12,w=r=>[Math.cos(a)*r,r*.81,Math.sin(a)*r]
      const b=w(.513),t=w(.244)
      b[1]=1.067;t[1]=1.251
      m.tube(b,t,.035,.017,sand,M.marble,6)
    }
  })
}

function coffee(m){
  m.post(0,0,0,.094,.291,iron,M.metal,10)
  m.post(0,.076,0,.691,.048,iron,M.metal,6)
  m.post(0,.757,0,.056,.442,iron,M.metal,16)
  m.post(0,.821,0,.024,.416,0x53463b,M.metal,16)
  for(const s of [-1,1]){
    m.post(.18*s,.852,0,.132,.047,white,M.porcelain)
    m.post(.18*s,.983,0,.007,.039,0x744831,M.plain)
    m.at(pose(.054,0,.835*s,s<0?Math.PI:0),()=>{
      m.box(0,.481,0,.423,.04,.48,iron,M.metal)
      m.box(0,.78,.197,.409,.354,.047,0x3c3937,M.metal)
      for(const d of [-1,1]){
        m.box(.219*d,.634,0,.036,.027,.421,iron,M.metal)
        for(const v of [-1,1])
          m.tube([.243*d,0,.226*v],[.193*d,v>0?.944:.633,.188*v],.021,.021,iron,M.metal,5)
      }
    })
  }
}

function yard(site,cap,arcade){
  const {m,city,point,step,block}=site
  m.box(0,.052,0,21.861,.423,37.622,0xcfbeaa,M.tile)
  m.floor(0,.273,0,21.99,37.745,0xdbcab7,M.tile,[0,0,7.63,12.784])
  step(0,0,21.9,37.716,.278)
  // Recessed bays and barred windows face the long whitewashed courtyard.
  for(const s of [-1,1]){
    const x=7.612*s
    m.box(x,1.863,.47,4.653,4.568,29.232,white,M.plaster)
    m.box(x,4.143,.47,5.155,.17,29.618,ivory,M.plaster)
    m.box(x,4.267,.47,4.652,.131,29.138,0xba866c,M.plaster)
    block(x,.47,4.658,29.232,4.28)
    m.at(pose(5.264*s,0,.47,s*Math.PI/2),()=>{
      for(let j=-3;j<=3;j++){
        const u=j*4.062
        sheet(m,u,1.128,.061,2.526,1.819,green,M.plaster)
        arcadeTop(m,u,1.962,.121,1.281,3.319,.072,.062,white,ivory)
        if(j===0 || j===-3){
          sheet(m,u,.268,.17,2.086,2.366,0x303a33,M.metal)
          for(let k=0;k<14;k++)sheet(m,u,1.929+.053*k,.198,2.061,.026,lower)
        }else{
          m.box(u,1.467,.122,2.128,.998,.083,0x325042,M.metal)
          m.at(pose(u,0,.222),()=>bars(m,2.169,.016,1.022,1.127,iron,.092))
          m.box(u,.614,.116,3.996,.769,.252,lower,M.plaster)
        }
        m.box(u+1.528,2.522,.154,.273,.455,.099,stone,M.plaster)
        letters(m,String(4+j+(s<0?0:7)),[u+1.536,2.501,.211],[1,0],.208,.241,iron)
      }
    })
    for(const v of [-12.667,9.729]){
      m.at(pose(3.802*s,.287,v),()=>coffee(m))
      block(3.802*s,v,.747,1.948,.828)
    }
    for(const v of [-9.215,4.915])m.floor(s*4.303,.29,v,.149,10.708,tile,M.tile)
    for(const v of [10.426,11.762,13.16]){
      const [x,z]=point(s*4.567,v)
      city.vendors.push({x,z,y:site.y+.285,yaw:site.a+s*Math.PI/2,style:2+(s>0?3:0)+Math.floor(Math.abs(v-11.34)),phase:v*.43,gait:0,speed:0})
    }
    // A tower and shallow dome flank each end of the arcade.
    m.box(s*8.367,2.611,16.015,5.866,6.553,6.451,white,M.plaster)
    m.box(s*8.366,5.826,16.016,6.197,.242,6.674,ivory,M.plaster)
    m.box(s*8.366,6.129,16.016,5.78,.464,6.217,white,M.plaster)
    cap(m,s*8.367,6.321,16.012,2.745,1.434)
    block(s*8.367,16.014,5.869,6.451,6.324)
    for(let j=0;j<2;j++){
      const x=s*(7.11+2.394*j)
      m.box(x,2.306,19.254,1.339,1.832,.092,0x353d40,M.window)
      m.at(pose(x,0,19.34),()=>bars(m,1.33,0,1.422,1.787,iron,.134))
      m.box(x,1.348,19.386,1.48,.133,.36,stone,M.marble)
      sheet(m,x,4.287,19.265,.847,.67,0x615f5c)
    }
    for(const v of [14.41,17.04])m.at(pose(11.315*s,0,v,-s*Math.PI*.5),()=>{
      sheet(m,0,1.189,.028,1.362,2.017,iron,M.window)
      bars(m,1.368,.116,1.19,2.082,iron,.141)
    })
  }
  block(0,-16.313,21.432,5.657,4.212)
  m.box(0,1.837,-16.31,21.433,4.64,5.655,ivory,M.plaster)
  m.box(0,4.215,-16.31,21.836,.202,5.861,white,M.plaster)
  for(let j=-2;j<=2;j++){
    const u=j*4.188
    m.box(u,1.555,-13.403,2.325,2.547,.167,0x355246,M.metal)
    for(let i=0;i<11;i++)sheet(m,u,2.816-.149*i,-13.293,2.298,.033,lower)
  }
  // The sphere is in the enclosed patio, separate from the public fountain.
  m.floor(0,.284,-1.434,5.445,5.335,tile,M.tile,[0,0,2.576,2.495])
  m.floor(0,.301,-1.434,4.146,4.127,plaza,M.tile)
  for(let j=0;j<3;j++)m.box(0,.415+j*.195,-1.434,1.79-.336*j,.215,1.79-.336*j,stone,M.marble)
  m.post(0,.862,-1.434,.625,.821,stone,M.ashlar,4,.611)
  m.box(0,1.525,-1.434,1.172,.163,1.172,ivory,M.marble)
  m.ellipsoid(0,2.222,-1.434,.624,.624,.624,stone,M.marble,21,10)
  block(0,-1.434,1.719,1.767,2.8)
  m.at(pose(0,.262,17.56),()=>{
    arcade(m,10.898,3,1.559,2.101,4.551,1.813,white,(x,w,d,h)=>block(x,17.561,w,d,h),ivory)
    for(const s of [-1,1]){
      const u=s*3.635
      m.at(pose(u,0,.553),()=>bars(m,3.19,0,0,2.459,iron,.124))
      block(u,18.112,3.147,.042,2.431)
      for(let i=-9;i<=9;i++){
        const top=2.066+Math.sqrt(1.558**2-(i*.16)**2)
        m.box(u+i*.16,(top+2.289)*.5,.544,.029,Math.abs(top-2.289),.031,iron,M.metal)
      }
    }
    m.box(0,4.776,-1.049,11.337,.491,3.924,white,M.plaster)
    m.box(0,5.144,-1.023,11.342,.169,3.997,ivory,M.plaster)
    m.box(0,5.539,-1.033,11.347,.614,3.97,white,M.plaster)
    m.box(0,5.858,-1.04,11.533,.121,4.134,ivory,M.plaster)
    for(let j=-1;j<=1;j++){
      for(let i=0;i<6;i++)for(let k=0;k<2;k++)
        sheet(m,j*3.616+(i-2.5)*.229,5.342+.231*k,.969,.148,.156,lower)
    }
    // Entre las dos cornisas. A media altura lo taparía la inferior.
    letters(m,'MERCADO DE ABASTOS',[0,4.842,.931],[1,0],4.24,.311,0x81766b)
    letters(m,'REGIONES',[0,4.14,.969],[1,0],2.273,.282,0x81766b)
    m.box(-3.699,4.352,1.004,2.107,1.057,.172,0xa64732,M.plaster)
    for(const [j,l] of ['CENTRO','VECINAL','REGIONES'].entries())
      letters(m,l,[-3.708,4.669-j*.316,1.115],[1,0],1.66,.301,ivory)
  })
  for(let i=0;i<2;i++){
    const y=.136*(2-i),v=19.057+.412*i
    m.box(1.327,y-.147,v,7.833,.293,.414,stone,M.marble)
    step(1.327,v,7.831,.419,y+.014)
  }
}

export function regionalMarket(site,cap,arcade){
  const {m,city,tree,point}=site
  m.floor(0,-.041,24.84,24.49,14.346,0xdfd7ca,M.tile,[0,0,8.514,4.82])
  m.floor(0,-.023,23.68,6.714,7.711,0xbfb8a6,M.paving,[0,0,3.311,4.106])
  // El último peldaño desemboca en el pavimento de la fuente, unos
  // centímetros por encima del terreno de la plaza.
  site.step(1.327,20.23,7.831,1.121,-.041)
  for(const s of [-1,1]){
    tree(s*7.781,23.06,'tree',6.986)
    tree(s*6.79,29.439,'tree',7.261)
    tree(s*9.706,27.56,'lamp',6.413)
    tree(s*5.168,23.769,'bench',1.8,s*Math.PI/2)
  }
  basin(site,0,24.59)
  yard(site,cap,arcade)
  const entrance=city.entrances.get(50)
  Object.assign(entrance,{p:point(0,23.22),face:point(2.39,10.17),access:point(-3.741,30.544),pitch:-.119,
    carAccess:point(-4.412,34.898),roadside:[...point(0,17.912),-.136]})
  const transform=entrance.transform
  entrance.transform=(p,variant)=>variant==='Patio'
    ?point(1.834-(p[1]+414.4)*.5,-8.818+(1126-p[0])*1.203)
    :transform(p)
}
