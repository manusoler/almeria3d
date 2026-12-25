import { M, tint } from './mesh.js'
import { pose, TAU } from './math.js'
import { masonry, arcadeTop } from './architecture.js'

const ivory=0xf5e3bf,sand=0xdfbd8b,stone=0xc4a16b,shade=0x9b7147
const marble=0xeedbc0,ebony=0x442f27,walnut=0x734423,iron=0x282521,gold=0xd49d42
const spring=11.26,crown=16.718,pearl=0xfff1d8
const bays=[-25.988,-20.17,-12.9,-5.63,5.63,12.9,20.17,25.988]
const naves=[-12.878,-5.63,5.63,12.878]
const strip=(m,a,b,r,c,mat=M.plaster)=>m.tube(a,b,r,r,c,mat,6,false)

// A web is a patch of two intersecting barrel vaults. The ridge follows
// the diagonal of each rectangle, even where an outer aisle is narrower.
function vault(m,w,d,central){
  const pos=(u,v,down=0)=>{
    const t=Math.min(Math.abs(u),Math.abs(v))
    const rise=(.76*Math.sqrt(Math.max(0,1-t*t))+.24*(1-t))*(crown-spring)
    return [w*u,spring+rise-down,d*v]
  }
  const rib=(u,v,x,z,r,n=6)=>{
    let a=pos(u,v,.084)
    for(let i=1;i<=n;i++){
      const t=i/n,b=pos(u+(x-u)*t,v+(z-v)*t,.084)
      strip(m,a,b,r,stone)
      a=b
    }
  }
  for(const s of [-1,1])for(const q of [-1,1]){
    for(let j=0;j<7;j++){
      const u=Math.sin(j*Math.PI/14),v=Math.sin((j+1)*Math.PI/14)
      for(const lateral of [false,true]){
        const a=pos(s*u,q*u),b=pos(s*v,q*v)
        const c=lateral?pos(s*u,q):pos(s,q*u)
        const e=lateral?pos(s*v,q):pos(s,q*v)
        const col=tint(ivory,1-.133*u)
        const uv=[0,u*d*.28,w*.29,v*d*.28]
        if(j===6)m.tri(a,b,c,col,M.plaster)
        else m.quad(c,a,b,e,col,M.ashlar,uv)
        strip(m,c,e,.148,sand)
      }
      strip(m,pos(s*u,q*u,.08),pos(s*v,q*v,.08),.109,sand)
    }
    const a=central?.537:.446
    rib(s,q,s*a,0,.074)
    rib(s,q,0,q*a,.074)
    rib(s*a,0,0,q*a,.107)
    if(central){
      rib(s*.347,q*.347,s*.697,0,.078)
      rib(s*.347,q*.347,0,q*.697,.078)
      rib(0,0,s*.697,0,.086)
      rib(0,0,0,q*.697,.086)
      const [x,y,z]=pos(s*.347,q*.347)
      m.post(x,y-.273,z,.31,.171,stone,M.plaster,8)
    }
    const [x,y,z]=pos(s*a,0)
    if(q>0){
      m.post(x,y-.243,z,.31,.218,sand,M.plaster,8)
      m.post(x,y-.294,z,.064,.148,gold,M.metal,8)
    }
  }
  for(const [dy,h,r,c] of [[.33,.342,.347,sand],[.456,.121,.4,stone],[.502,.152,.298,gold]])
    m.post(0,crown-dy,0,h,r,c,M.plaster,12)
}

function pier(m) {
  m.post(0,0,0,.63,1.098,stone,M.plaster,8)
  m.post(0,.63,0,.247,1.021,sand,M.plaster,8,.95)
  m.post(0,.874,0,9.633,.883,0xeecc9a,M.ashlar,8)
  for(let i=0;i<8;i++){
    const a=i*TAU/8,dx=Math.sin(a),dz=Math.cos(a)
    const r=i%2?.115:.201
    m.at(pose(dx*.873,0,dz*.873,-a),()=>{
      m.post(0,.754,0,9.37,r,ivory,M.plaster,7)
      for(const h of [.9,1.05,9.72,10.05])m.post(0,h,0,.081,r*1.41,sand,M.plaster,8)
      m.post(0,9.89,0,.635,r*1.08,sand,M.plaster,8,r*1.77)
      for(const q of [-1,1]){
        strip(m,[0,9.99,r],[q*r,10.435,r*1.79],.063,ivory)
        m.ellipsoid(q*r,10.404,r*1.717,.132,.093,.092,stone,M.plaster,6,3)
      }
    })
  }
  for(const [y,h,r,c] of [[10.49,.18,1.226,stone],[10.67,.077,1.267,ivory],[10.75,.22,1.162,sand],[10.97,.106,1.27,ivory],[11.066,.194,1.392,sand]])
    m.post(0,y,0,h,r,c,M.plaster,8)
}
function painting(m,x,y,z,w,h,which,frame=gold){
  const u=(which%2)*.5,v=Math.floor(which/2)*.5
  const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5
  m.box(x,y,z-.078,w+.206,h+.205,.118,ebony,M.iroko)
  m.quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],0xffffff,M.painting,[u+.009,v+.011,u+.49,v+.488])
  for(const s of [-1,1]){
    m.box(x+s*w/2,y,z+.016,.092,h+.102,.091,frame,M.metal)
    m.box(x,y+h*s/2,z+.026,w+.1,.082,.089,frame,M.metal)
  }
}

// The five bays wrap around the presbytery. Their openings lead into
// the ambulatory, which remains connected on both sides of the sanctuary.
function apse(m,room){
  const radius=5.614,w=2*radius*Math.tan(Math.PI/8)
  const center=-12.9
  for(let i=-2;i<=2;i++){
    const a=i*Math.PI/4,x=radius*Math.sin(a),z=center-radius*Math.cos(a)
    m.at(pose(x,0,z,a),()=>{
      arcadeTop(m,0,3.55,.222,1.687,5.935,.59,.22,marble,sand,15)
      for(const q of [-1,1]){
        const u=(w/2+1.687)*.5*q
        m.box(u,2.911,-.088,w/2-1.687,5.992,.602,ivory,M.marble)
        m.post(q*1.83,.08,.28,3.41,.148,ivory,M.marble,8)
        m.post(q*1.83,0,.28,.49,.224,stone,M.marble,8)
        m.box(q*1.837,3.491,.274,.583,.222,.629,sand,M.marble)
        room.block(x+Math.cos(a)*u,z+Math.sin(a)*u,w/2-1.62,1.01,5.91,a)
      }
      m.box(0,7.919,-.103,w+.036,4.27,.64,0x985e3b,M.marble)
      for(const h of [5.824,6.105,9.755,10.044])
        m.box(0,h,.067,w+.123,.167,.822,h>9.9?marble:sand,M.marble)
      for(const q of [-1,1]) {
        m.post(q*1.791,6.126,.429,3.37,.158,0xeccd8e,M.marble,10)
        m.post(q*1.791,9.427,.429,.31,.162,gold,M.metal,10,.288)
        m.box(q*2.087,7.887,.16,.295,3.776,.672,marble,M.marble)
        m.post(q*1.928,10.09,0,.723,.158,marble,M.marble,6,.042)
        m.ellipsoid(q*1.928,10.846,0,.118,.145,.118,gold,M.metal,6,3)
      }
      painting(m,0,7.924,.327,2.854,3.308,[1,2,0,1,2][i+2])
      for(const q of [-1,1]){
        strip(m,[q*1.726,10.077,.166],[0,i?10.882:11.414,.166],.13,sand)
        strip(m,[q*1.617,10.128,.291],[0,i?10.852:11.395,.291],.056,gold,M.metal)
      }
      if(!i){
        m.box(0,11.488,.112,.127,2.647,.11,ebony,M.iroko)
        m.box(0,12.113,.112,1.681,.131,.11,ebony,M.iroko)
        m.box(0,11.516,.19,.07,2.479,.11,gold,M.metal)
        m.box(0,12.151,.19,1.59,.069,.11,gold,M.metal)
      }
    })
  }
  // Marble canopy with eight Corinthian shafts around the tabernacle.
  const tan=0xa77865,cream=0xeedecb
  const altar=-14.716
  room.block(0,altar,3.77,3.77,6.97)
  m.at(pose(0,0,altar),()=>{
    for(const [h,r,c] of [[.06,2.382,cream],[.19,2.182,tan],[.31,1.922,cream]])
      m.post(0,h-.071,0,.142,r,c,M.marble,8)
    m.post(0,.35,0,1.264,1.174,tan,M.marble,8,.997)
    m.post(0,1.554,0,.22,1.136,cream,M.marble,8)
    m.post(0,1.748,0,1.125,.61,gold,M.metal,12)
    m.post(0,2.837,0,.417,.641,gold,M.metal,12,.206)
    m.post(0,3.286,0,.634,.045,gold,M.metal,6)
    m.box(0,3.682,0,.422,.073,.067,gold,M.metal)
    for(let i=0;i<4;i++)for(const s of [-1,1]){
      const a=i*Math.PI/2+Math.PI/4+s*.124,u=Math.sin(a)*1.61,v=Math.cos(a)*1.61
      m.post(u,.34,v,.838,.232,tan,M.marble,8)
      m.post(u,1.1,v,2.871,.146,cream,M.marble,10,.121)
      m.post(u,3.831,v,.349,.137,gold,M.metal,8,.253)
      m.post(u,1.187,v,.148,.192,marble,M.marble,8)
      m.post(u,4.682,v,.712,.158,cream,M.marble,6,.067)
    }
    for(const [h,r,c] of [[4.176,1.953,cream],[4.377,1.808,tan],[4.531,1.984,cream],[4.66,1.696,gold]])
      m.post(0,h,0,.167,r,c,M.marble,8)
    m.ellipsoid(0,4.81,0,1.522,1.51,1.522,0xb28160,M.marble,18,8)
    for(let i=0;i<8;i++){
      const a=i*TAU/8,point=t=>[Math.cos(a)*1.56*Math.cos(t),4.81+1.56*Math.sin(t),Math.sin(a)*1.56*Math.cos(t)]
      for(let j=0;j<7;j++)strip(m,point(j*.222),point((j+1)*.222),.063,gold,M.metal)
    }
    m.post(0,6.26,0,.565,.281,marble,M.marble,8,.21)
    m.ellipsoid(0,6.913,0,.294,.31,.294,gold,M.metal,8,4)
    m.box(0,7.483,0,.081,.886,.074,gold,M.metal)
    m.box(0,7.628,0,.558,.089,.092,gold,M.metal)
  })
  room.block(0,-8.836,4.39,1.42,1.174)
  m.box(0,.52,-8.836,3.872,1.04,1.212,tan,M.marble)
  m.box(0,1.091,-8.836,4.44,.165,1.42,cream,M.marble)
  m.box(0,.883,-8.116,4.43,.471,.044,0xf6f0e2,M.cloth)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const u=(1.708-i*.243)*s,v=-8.696
      m.post(u,1.17,v,.236,.056,gold,M.metal)
      m.post(u,1.406,v,.536,.063,pearl,M.plaster,6)
      m.ellipsoid(u,1.988,v,.043,.097,.043,0xffd57b,M.light,6,3)
    }
    for(const q of [-1,1])m.post(s*1.693,.1,-8.839+.502*q,.94,.17,cream,M.marble)
  }
}

function organ(m) {
  m.box(0,7.372,0,6.724,5.69,.874,ebony,M.iroko)
  for(const s of [-1,1]){
    m.box(s*3.188,7.329,.346,.158,5.628,.452,gold,M.metal)
    m.box(0,7.53+s*2.381,.516,6.751,.147,.359,gold,M.metal)
  }
  for(let i=-2;i<=2;i++){
    const u=i*1.268,h=[3.241,2.799,4.382,2.799,3.241][i+2]
    m.box(u,5.824+h,.574,1.246,.486,.272,walnut,M.iroko)
    m.box(u,6.025+h,.619,1.421,.126,.408,gold,M.metal)
    m.post(u,6.082+h,.653,.644,.178,gold,M.metal,6,.042)
    for(const s of [-1,1])m.post(u+s*.622,5.416,.682,h+.249,.079,gold,M.metal,6)
    for(let j=-3;j<=3;j++){
      const v=.663+.046*(3-Math.abs(j)),y=5.691
      const length=h-.12-.466*Math.abs(j)/3
      m.post(u+j*.155,y,v,length,.071,0xccc6a9,M.chrome,8)
      m.post(u+j*.155,y-.27,v,.275,.023,0xd1cdbc,M.metal,7,.077)
      m.box(u+j*.155,y+.211,v+.067,.067,.053,.074,iron,M.metal)
      const reach=i?1.02:1.381
      m.tube([u+j*.155,5.178,.611],[u+j*.155,5.292,reach-.049*Math.abs(j)],.029,.064,0xbfb8ab,M.chrome,6)
    }
  }
}

function choir(m,room) {
  room.block(0,19.594,10.836,1.153,6.436)
  m.box(0,3.147,19.594,10.91,6.27,1.156,marble,M.marble)
  m.box(0,6.191,19.594,11.216,.38,1.364,sand,M.marble)
  for(const s of [-1,1]){
    room.block(s*4.116,12.407,2.438,12.946,5.115)
    m.at(pose(s*4.82,0,12.407,s*Math.PI/2),()=>{
      m.box(0,2.203,0,13.114,4.396,.768,sand,M.ashlar)
      m.box(0,4.328,.088,13.176,.224,1.026,walnut,M.iroko)
      m.box(0,.307,.69,13.011,.616,1.115,ebony,M.iroko)
      m.box(0,.397,1.428,12.81,.788,.739,walnut,M.iroko)
      m.box(0,1.261,.692,12.981,1.237,.52,walnut,M.iroko)
      for(let j=-6;j<=6;j++){
        const u=j*.964
        painting(m,u,2.931,.473,.81,2.206,3,walnut)
        for(const v of [.929,1.548]){
          m.box(u-.462,v>.94?.985:1.656,v,.089,.641,.587,ebony,M.iroko)
          m.box(u-.462,v>.94?1.346:2.022,v,.118,.098,.636,walnut,M.iroko)
          m.box(u,v>.94?.815:1.44,v,.937,.115,.599,walnut,M.iroko)
        }
        m.post(u-.464,1.728,.538,2.469,.067,walnut,M.iroko,7)
        m.ellipsoid(u,1.211,1.053,.202,.215,.056,0xae7951,M.iroko,8,4)
        m.post(u-.41,4.286,.653,.832,.028,iron,M.metal,5)
      }
      for(const h of [4.49,5.144])m.box(0,h,.713,13.183,.074,.083,gold,M.metal)
      organ(m)
    })
    m.at(pose(s*3.62,0,5.787),()=>{
      room.block(s*3.62,5.787,4.161,.202,3.94)
      for(let j=-9;j<=9;j++){
        const x=j*.215
        m.post(x,0,0,3.73,.024,iron,M.metal,6)
        m.post(x,3.714,0,.26,.061,gold,M.metal,6,.011)
      }
      for(const h of [.171,1.267,3.317,3.581])m.box(0,h,0,4.062,.056,.065,iron,M.metal)
    })
    // An open centre gate keeps the passage between the choir stalls walkable.
    for(const u of [1.476,4.332]){
      m.post(s*u,0,5.764,4.038,.106,iron,M.metal)
      m.post(s*u,3.955,5.764,.283,.143,gold,M.metal,6,.04)
      m.post(s*u,0,20.358,5.812,.208,0xb9816d,M.marble,10)
      m.post(s*u,5.525,20.358,.394,.225,gold,M.marble,8,.385)
    }
    strip(m,[5.45*s,6.29,20.276],[0,7.914,20.276],.166,ivory,M.marble)
    strip(m,[5.45*s,6.09,20.276],[0,7.714,20.276],.074,gold,M.metal)
  }
  painting(m,0,3.869,20.263,2.237,3.495,2)
  m.box(0,1.064,20.443,3.59,.189,1.034,pearl,M.marble)
  m.box(0,.49,20.435,2.723,.972,1.013,stone,M.marble)
  room.block(0,20.543,3.57,1.022,1.217)
  // Asientos del testero y basas del trascoro.
  room.block(0,18.64,8.571,.85,1.58)
  for(const s of [-1,1])room.block(s*4.332,20.358,.43,.43,5.9)
  m.at(pose(0,0,18.994,Math.PI),()=>{
    for(let j=-3;j<=3;j++)painting(m,j*.956,2.88,.113,.84,2.224,3,walnut)
    m.box(0,.754,.257,8.52,1.519,.609,ebony,M.iroko)
    m.box(0,1.53,.252,8.571,.084,1.05,walnut,M.iroko)
  })
}

function pew(m,w){
  for(const s of [-1,1]){
    m.box(s*(w/2-.133),.284,0,.108,.568,.613,ebony,M.iroko)
    m.box(s*(w/2-.133),.719,.243,.129,.591,.156,walnut,M.iroko)
  }
  m.box(0,.448,0,w,.087,.477,walnut,M.iroko)
  m.box(0,.738,.232,w,.359,.079,walnut,M.iroko)
  m.box(0,.926,.219,w+.059,.071,.149,ebony,M.iroko)
  m.box(0,.158,.483,w-.252,.072,.118,walnut,M.iroko)
}
function rose(m,x,y,z,r){
  const p=(a,rad,depth=0)=>[x+Math.sin(a)*rad,y+Math.cos(a)*rad,z+depth]
  for(let i=0;i<32;i++){
    const a=TAU*i/32,b=TAU*(i+1)/32
    m.tri(p(0,0),p(a,r),p(b,r),[0xe9c288,0x93afc1,0x89b1c8,0xc68a77][i%4],M.light)
    strip(m,p(a,r,.052),p(b,r,.052),r*.114,stone)
    if(i%2===0)strip(m,p(a,r*.119,.071),p(a,r,.071),.037,sand)
    for(const rad of [.22,.781])strip(m,p(a,r*rad,.086),p(b,r*rad,.086),.041,iron)
  }
}

function chapel(m,w,index){
  const r=Math.min(w*.32,1.96)
  m.box(0,2.981,.067,2*r+.428,5.962,.121,shade,M.plaster)
  arcadeTop(m,0,4.52,.343,r,7.127,.254,.196,ivory,sand,12)
  for(const s of [-1,1]){
    m.post(s*(r+.18),0,.237,4.54,.242,sand,M.plaster)
    m.post(s*(r+.18),4.371,.237,.16,.303,stone,M.marble)
  }
  painting(m,0,3.546,.184,2.377,3.511,index%3)
  m.box(0,.481,.337,3.11,.962,.681,sand,M.marble)
  m.box(0,1.014,.375,3.499,.142,.801,ivory,M.marble)
  m.box(0,.639,.712,1.669,.623,.06,0xa37c5a,M.marble)
  for(let j=-10;j<=10;j++){
    m.post(j*.221,.11,.921,2.162,.018,iron,M.metal,6)
    m.post(j*.221,2.182,.921,.236,.053,gold,M.metal,5,.008)
  }
  for(const h of [.188,1.194,2.183])m.box(0,h,.921,4.484,.072,.074,iron,M.metal)
}
function gate(m,w){
  m.box(0,2.849,.073,w,5.71,.192,ebony,M.iroko)
  for(let i=0;i<8;i++){
    const x=(i-3.5)*w/8
    for(let j=0;j<7;j++){
      m.box(x,.409+j*.771,.184,w*.116,.718,.113,walnut,M.iroko)
      m.box(x,.409+j*.771,.245,w*.097,.578,.063,0x553320,M.iroko)
    }
  }
  for(const h of [.666,2.235,4.559,5.554])
    m.box(0,h,.295,w,.123,.071,iron,M.metal)
  arcadeTop(m,0,4.931,.369,w*.5,8.441,.122,.28,ivory,stone,16)
}
function side(m,room,s){
  for(let k=0;k<bays.length-1;k++){
    const v=(bays[k]+bays[k+1])/2,length=bays[k+1]-bays[k],u=s*room.w
    m.at(pose(u,0,v,s*Math.PI/2),()=>{
      masonry(m,0,0,-.565,length+.014,17.1,1.13,ivory,M.ashlar)
      if(k===3){
        gate(m,5.621)
        room.block(s*(room.w-.204),v,.384,5.82,5.212)
      } else {
        chapel(m,length,k+(s>0?1:0))
        room.block(s*(room.w-.483),v,1.11,4.712,3.13)
      }
      m.box(0,10.502,.092,length,.251,.298,sand,M.marble)
      m.box(0,10.876,.143,length,.139,.317,stone,M.marble)
      rose(m,0,12.898,.087,k===3?1.622:1.074)
    })
  }
}

// The room's longitudinal axis points east. The public portal is centred
// on the north wall, across the transept from the cloister.
export const cathedralHall={
  w:12.878,d:25.988,h:16.719,title:'Naves y girola',label:'Catedral',
  front:Math.PI,rotate:Math.PI/2,doors:[[0,-19.86,4.41]],exit:[-12.65,0,Math.PI/2],
  entry:[-.841,2.053,.009,-.224],
  draw(m,r,roof){
    m.floor(0,0,0,r.w*2,r.d*2,0xe4d6c1,M.porcelain,[0,0,36,72])
    for(const x of [-10.87,-7.41,-5.63,-1.827,1.827,5.63,7.41,10.87])
      m.floor(x,.003,0,.163,r.d*2,0x785849,M.marble)
    for(const z of bays.slice(1,-1))m.floor(0,.005,z,r.w*2,.119,0x795b46,M.marble)
    for(const s of [-1,1]){
      side(m,r,s)
      m.at(pose(0,0,s*r.d,s>0?Math.PI:0),()=>{
        masonry(m,0,0,-.397,25.89,17.14,.783,ivory,M.ashlar)
        rose(m,0,11.601,.031,2.067)
        if(s>0)gate(m,5.216)
        else chapel(m,8.432,2)
        for(const q of [-1,1])m.at(pose(q*8.831,0,0),()=>chapel(m,7.23,1+(q>0?1:0)))
      })
      for(const z of bays.slice(1,-1)){
        const u=s*5.63
        m.at(pose(u,0,z),()=>pier(m))
        r.block(u,z,2.136,2.151,11.26)
        m.at(pose(s*r.w,0,z),()=>pier(m))
        r.block(s*(r.w-.5),z,1.198,2.167,11.26)
      }
      for(const u of [-8.831,0,8.831])r.block(u,s*(r.d-.525),5.24,1.026,3.22)
      for(let j=0;j<9;j++){
        const x=s*8.859,z=5.985+j*1.382
        m.at(pose(x,0,z),()=>pew(m,3.468))
        r.block(x,z,3.482,.603,1.06)
      }
      for(const z of [-3.759,-2.496,1.853,3.114]){
        const x=s*2.88
        m.at(pose(x,0,z),()=>pew(m,3.118))
        r.block(x,z,3.12,.608,1.011)
      }
    }
    for(let j=0;j<bays.length-1;j++)for(let i=0;i<3;i++){
      const x=(naves[i]+naves[i+1])*.5,z=(bays[j]+bays[j+1])*.5
      roof.at(pose(x,0,z),()=>vault(roof,(naves[i+1]-naves[i])/2,(bays[j+1]-bays[j])/2,i===1 || j===3))
    }
    roof.box(0,16.98,0,26.01,.162,52.07,sand,M.ashlar)
    choir(m,r)
    apse(m,r)
    for(const [x,z,a,id] of [[-8.5,-15.27,-.84,3],[-9.14,1.19,1.326,4],[8.143,-4.43,-1.24,2],[9.151,-3.93,-1.19,6],[1.046,14.4,1.02,5]])r.person(x,z,a,id)
  }
}
