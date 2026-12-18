import { M } from './mesh.js'
import { offset, pose, TAU, random } from './math.js'
import { letters } from './lettering.js'
import { registerRoom } from './rooms.js'
import { broadleaf } from './forecourt.js'
import { vitrines } from './escaparates.js'
import { rise, passages, galleryHeight, conveyor, galleryCeiling, paintPassages } from './pasarelas.js'

const white=0xf5f2eb,steel=0xa9b0ae,ink=0x202126,granite=0x605752
const wood=0x96432d,copper=0xc25a33,blue=0x15426a,led=0xdbefff
const width=15.722,depth=79.1

function ceiling(m,r,roof){
  for(const s of [-1,1]){
    roof.box(s*(width+4.141)*.5,10.891,0,width-4.141,1.067,158.218,white,M.plaster)
    roof.box(s*4.137,11.377,0,.309,1.975,158.221,white,M.plaster)
    m.box(s*4.289,10.384,0,.298,.087,158.116,0x5386f7,M.light)
    m.box(s*11.241,9.957,0,.866,1.169,158.119,white,M.plaster)
    for(let i=0;i<38;i++){
      const v=i*4.14-76.737
      for(const h of [rise-.628,10.341]){
        for(const x of [6.79,9.344]){
          m.post(x*s,h-.093,v,.121,.189,steel,M.chrome,9)
          m.post(x*s,h-.111,v,.029,.153,0xfff0d7,M.light,9)
        }
      }
    }
    for(let i=1;i<16;i++){
      const v=79.042-i*9.874
      m.post(10.811*s,-.002,v,rise,.245,0xd1c4ab,M.marble,10)
      m.post(10.811*s,.035,v,.28,.284,steel,M.metal,10)
      r.storey=0
      r.block(s*10.811,v,.567,.567,4.659)
    }
    r.storey=null
  }
  roof.box(0,12.473,0,9.336,.125,158.237,0xb7d4e4,M.light)
  for(let i=0;i<42;i++){
    const v=-78.924+i*3.837
    m.box(0,12.134,v,8.289,.581,.231,wood,M.iroko)
    if(i%2===0){
      for(const u of [-2.262,2.262]){
        m.post(u,9.692,v,2.323,.041,steel,M.metal,6)
        m.post(u,9.49,v,.27,.437,steel,M.metal,12,.166)
        m.post(u,9.463,v,.041,.378,white,M.light,12)
      }
    }
  }
  // Timber ribs and blue infill panels over the first shopping arcade.
  const pt=(i,h,z)=>[4.19*Math.sin(i*Math.PI/12),h+.588*Math.cos(i*Math.PI/12),z]
  for(const z of [-32.58,-24.86,8.05,15.77,23.49,66.59,74.31]){
    for(let i=-6;i<6;i++)roof.quad(pt(i,11.52,z-3.85),pt(i+1,11.52,z-3.85),pt(i+1,11.52,z+3.85),pt(i,11.52,z+3.85),0x274769,M.plaster)
    for(const s of [-1,1]){
      const x=4.351*s
      m.post(x,.007,z,9.139,.229,wood,M.iroko,10)
      m.tube([x,6.446,z],[s*3.233,9.74,z],.314,.217,wood,M.iroko,8)
      m.tube([x,8.707,z],[s*3.655,10.89,z],.265,.23,copper,M.iroko,8)
      m.post(x,.024,z,.406,.334,ink,M.metal,12)
      r.block(x,z,.58,.58)
    }
    for(let i=-6;i<6;i++)m.tube(pt(i,11.342,z),pt(i+1,11.342,z),.207,.207,wood,M.iroko,6,false)
  }
}

function vestibule(m,v,s){
  m.at(pose(0,0,v,s>0?Math.PI:0),()=>{
    for(let i=-5;i<=5;i++){
      const u=i*1.715
      m.box(u,2.242,-.177,1.703,4.535,.274,0x657879,M.window)
      m.box(u-.825,2.229,-.05,.076,4.515,.132,silver,M.metal)
      m.box(u,1.047,.042,1.713,.088,.052,0xf0f0d4,M.metal)
      m.box(u,2.892,.042,1.71,.077,.064,steel,M.metal)
    }
    m.box(0,3.713,.122,7.644,.931,.303,0x176744,M.metal)
    letters(m,'SALIDA',[0,3.733,.296],[1,0],6.42,.782,white,null,M.backlit)
    for(const t of [-1,1])m.box(10.376*t,2.366,-.041,2.125,4.821,.198,white,M.marble)
  })
}
const silver=0xdcdedc

function directory(m,r,x,z,a,top=0){
  r.block(x,z,1.761,.566,2.396,a)
  m.at(pose(x,top,z,a),()=>{
    m.box(0,.134,0,1.549,.239,.55,iron,M.metal)
    m.box(0,1.267,0,1.423,2.301,.218,ink,M.metal)
    for(const s of [-1,1]){
      m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
        m.box(0,1.327,.124,1.289,1.974,.043,0xfaf5e9,M.plaster)
        letters(m,'MEDITERRÁNEO',[0,2.147,.151],[1,0],1.198,.161,blue)
        for(const [i,t] of ['ALCAMPO','TIENDAS','CINES','RESTAURACIÓN','APARCAMIENTO'].entries()){
          const h=1.849-i*.292
          m.box(-.424,h,.162,.179,.172,.028,i%2?0xa64e33:blue,M.plaster)
          letters(m,['0','0','1','1','-1'][i],[-.424,h,.186],[1,0],.147,.133,white)
          letters(m,t,[.112,h,.18],[1,0],.813,.115,ink)
          m.box(0,h-.134,.173,1.041,.008,.01,silver)
        }
      })
    }
  })
}
const iron=0x333333

function foodcourt(m,r){
  r.storey=rise
  for(const [u,v] of [[-7.625,-53.62],[-8.23,-48.9],[7.898,-47.27],[7.74,-56.238],
    [-7.624,36.363],[7.716,39.12],[-7.982,29.24],[7.662,32.367]]){
    const y=rise+.031
    m.post(u,y,v,.062,.28,iron,M.metal)
    m.post(u,y,v,.688,.046,steel,M.chrome,7)
    m.post(u,y+.684,v,.091,.677,0xe5c7a6,M.iroko,16)
    m.post(u+.324,y+.774,v,.196,.052,white,M.plaster,8,.077)
    m.post(u-.213,y+.774,v,.035,.163,white,M.marble,12)
    r.block(u,v,1.253,2.521,1.003)
    for(const s of [-1,1]){
      m.box(u,y+.447,v+s*.939,.504,.105,.508,copper,M.iroko)
      m.box(u,y+.749,v+s*1.174,.504,.556,.071,wood,M.iroko)
      for(const a of [-1,1])for(const b of [-1,1]){
        m.post(u+a*.187,y,v+s*.939+b*.187,.448,.026,steel,M.metal,5)
      }
    }
  }
  r.storey=null
}

function playCars(m,r){
  const colors=[0xc02336,0x157b9b,0xf9aa25,0x1e8e62]
  r.storey=0
  for(let i=0;i<4;i++){
    const v=-54.19+i*2.174,u=-4.557
    r.block(u,v,1.998,1.424,1.228)
    m.at(pose(u,0,v,-1.23),()=>{
      const color=colors[i]
      m.box(0,.134,0,1.173,.226,1.64,blue,M.metal)
      m.ellipsoid(0,.566,0,.515,.327,.863,color,M.body,10,5)
      m.box(0,.864,.29,.585,.232,.463,ink,M.rubber)
      m.box(0,1.037,.53,.585,.433,.11,ink,M.rubber)
      for(const s of [-1,1]){
        for(const k of [-1,1])m.tube([.378*s,.396,.489*k],[.531*s,.396,.489*k],.215,.214,ink,M.rubber,9)
        m.ellipsoid(.246*s,.62,-.738,.119,.074,.053,0xffe6aa,M.light,6,3)
      }
      m.box(.506,.81,.459,.17,.266,.214,yellow,M.metal)
    })
  }
  r.storey=null
}
const yellow=0xf9bb25

function cinema(m,r){
  m.box(0,rise+2.493,-78.79,23.318,5.124,.467,0x192f4a,M.metal)
  m.box(0,rise+3.884,-78.368,20.885,1.655,.453,0x1a355a,M.metal)
  letters(m,'KINÉPOLIS',[0,rise+4.014,-78.116],[1,0],12.886,1.624,0xfaf6d6,null,M.backlit)
  letters(m,'C I N E S',[0,rise+3.363,-78.112],[1,0],6.475,.439,white,null,M.backlit)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const u=(i+1)*1.041*s
      m.box(u,rise+1.619,-78.473,.981,2.961,.166,glass,M.window)
      m.box(u+.497*s,rise+1.598,-78.334,.041,3.139,.158,steel,M.metal)
      m.box(u,rise+1.217,-78.26,.981,.085,.061,dove,M.plaster)
    }
    const u=s*7.82
    m.box(u,rise+.648,-77.593,5.015,1.31,1.973,0x863735,M.metal)
    m.box(u,rise+1.234,-77.524,5.276,.106,2.164,ink,M.marble)
    letters(m,s===1?'PALOMITAS':'ENTRADAS',[u,rise+.738,-76.573],[1,0],4.778,.54,white)
    for(let j=-1;j<=1;j++){
      const x=u+j*1.588
      m.box(x,rise+1.573,-77.443,.593,.414,.085,ink,M.metal)
      m.box(x,rise+1.581,-77.386,.515,.313,.04,blue,M.window)
      m.box(x,rise+2.546,-78.256,1.377,.984,.127,0x12161a,M.metal)
      for(let k=0;k<4;k++){
        letters(m,(k+1+j*2+2)+'  '+(16+k)+'.30',[x,rise+2.87-k*.206,-78.167],[1,0],1.224,.146,k%2?0xffbe47:white,null,M.backlit)
      }
    }
    r.storey=rise
    r.block(u,-77.479,5.277,2.158,1.347)
    if(s===1)r.block(0,-78.541,22.26,.761,4.693)
  }
  r.storey=null
  for(let z=-77;z<=-55;z+=3.54){
    m.box(0,10.774,z,20.864,.529,.36,wood,M.iroko)
    for(let u=-4;u<=4;u+=2)m.post(u*1.77,10.447,z,.071,.188,led,M.light,8)
  }
  for(const u of [-8,-4,0,4,8]){
    m.box(u,10.763,-64.921,.367,.531,25.886,wood,M.iroko)
    for(let z=-75;z<-56;z+=4.971){
      m.post(u,9.446,z,1.288,.018,iron,M.metal,5)
      m.post(u,9.128,z,.348,.511,iron,M.metal,10,.071)
      m.post(u,9.11,z,.067,.441,white,M.light,10)
    }
  }
}

const glass=0x36516b,dove=0xe2e1cd
function furnishing(m,r){
  const rng=random(8856)
  for(let i=0;i<15;i++){
    const v=72.343-i*9.927
    for(const s of [-1,1]){
      if(s===-1 && i===2)continue
      const x=s*8.554
      r.storey=0
      r.block(x,v,1.1,1.115,2.58)
      m.at(pose(x,0,v),()=>broadleaf(m,i+274,1.658+rng()*.775,0x95302b))
      r.storey=rise
      if(i%2===0 && v>-39 && (v<25 || v>46)){
        m.at(pose(x,rise,v),()=>broadleaf(m,i+69,1.313+rng()*.51,0x484441))
        r.block(x,v,.96,.96,2)
      }
    }
  }
  r.storey=0
  for(const [u,v,a] of [[-5.027,58.987,.138],[5.075,-24.33,-.547],[-4.981,14.585,2.72],[5.461,29.343,.307]])directory(m,r,u,v,a)
  r.storey=rise
  directory(m,r,3.992,39.375,.15,rise)
  directory(m,r,-3.791,-64.867,2.761,rise)
  for(let i=0;i<2;i++){
    r.storey=i*rise
    for(const [x,v,a,id] of [[9.644,56.72,1.276,4],[-7.474,50.43,-1.386,6],[9.139,32.235,.169,2],
      [-9.491,21.743,-2.433,1],[7.771,11.264,-1.87,5],[9.197,-17.131,2.664,3],[-7.638,-39.088,1.236,6],
      [-9.713,-58.162,-2.05,4],[5.361,-68.956,-.25,1],[5.932,-68.711,-1.948,2],[-7.916,-74.26,-.063,7]]){
      r.person(x,v+i*1.086,a,id)
    }
  }
  r.storey=0
  for(const v of [3.81,10.15,27.54,-8.51,-18.942])r.person(-4.517,v,2.873,Math.floor(rng()*6)+1)
  r.storey=null
}

function draw(m,r,roof,tiles,glazing){
  tiles.floor(0,0,0,31.814,158.745,0xd0cec6,M.porcelain,[0,0,31.814/.894,158.745/.894])
  for(const s of [-1,1]){
    m.floor(10.087*s,.013,0,.745,158.027,granite,M.marble)
    for(const k of [3.425,3.783])m.floor(s*k,.013,0,k>3.7?.147:.081,158.071,granite,M.marble)
    if(s===1)for(const v of [-31,-12,7,26,45,64]){
      m.floor(0,.013,v,6.745,.179,granite,M.marble)
      m.floor(0,.016,v+.426,6.756,.079,granite,M.marble)
    }
    roof.box(width*s,6.532,0,.218,13.191,158.214,ink,M.plaster)
    roof.box(0,6.471,depth*s,31.775,13.024,.175,white,M.plaster)
    vestibule(m,79.052*s,s)
  }
  ceiling(m,r,roof)
  passages(m,r,glazing)
  vitrines(m,r)
  cinema(m,r)
  foodcourt(m,r)
  playCars(m,r)
  furnishing(m,r)
}

export function shoppingGallery(site,porch){
  const {p,city,a}=site
  const [x,z]=p(41.8,28.475)
  const entrance=porch(0,2.549)
  const parking=offset([0,0],city.lift[0]-x,city.lift[1]-z,-a)
  const door=(u,v,r,angle,entry)=>[u-41.8,v-28.475,r,angle,entry]
  const entry=[-.911,73.317,0,-.153],lift=[-6.731,54.293,.153,-.014]
  const north=[3.358,-72.344,Math.PI,-.145]
  registerRoom(city,23,[x,z,1,a],city.land.base(...p(...entrance)),{
    w:width,d:depth,h:13.572,title:'Galería comercial',label:'Mediterráneo',
    entry,exit:[0,78.66],doors:[door(...entrance,4.59,-.75466,entry),door(80.37,-46.41,4.49,0,north),
      [...parking,3.21,0,lift]],
    arrivals:{Cines:[-.974,-66.48,0,-.128,rise],PlantaAlta:[-6.586,-28.143,.066,.059,rise],Tiendas:[2.24,2.949,-.525,-.186]},
    exitAt:(u,v,h)=>u< -8.192 && Math.abs(v-54.357)<4.158?2:h<1 && v>75.253?0:h<1 && v< -75.253?1:null,
    exitLabels:['Salir a la plaza','Salir al paseo','Bajar al aparcamiento'],
    level:galleryHeight,conveyor,ceiling:galleryCeiling,drawPlan:paintPassages,
    polished:true,stacked:true,aim:1.393,reach:.579,draw
  })
}
