import { M, tint } from './mesh.js'
import { clamp, pose, random } from './math.js'
import { arcadeTop, masonry } from './architecture.js'
import { grandPiano } from './piano.js'
import { rehearsal } from './teclado.js'
import { letters } from './lettering.js'

const garnet=0x6a1723,ebony=0x31241f,sienna=0xb87840,wood=0x93492b,gold=0xd2a153
const ivory=0xf9dfaa,salmon=0xc47856,brass=0xb38545,oak=0xd38f55,black=0x1e1b21
const bend=.0135,front=-10.28,second=6.33,step=.923
const aWidths=[4,5,6,6,7,8,8,8,8,8,8,8,8,7,6,6]
const bWidths=[5,6,6,7,8,8,8,8,8,8,7,6,5]
const rise=(x,z)=>{
  if(z<=-13.316)return clamp(Math.floor((-13.316-z)/.286)+1,0,7)*.164
  const p=z+bend*x*x
  return .108*clamp((p-front+.46)/step,0,16)+.272*clamp((p-second+.46)/step,0,13)
}

// Contoured backs, wood shell, velvet pad, arm rests and folding seat.
// Separate curved strips keep the visible folds without thousands of boxes.
export function chair(m,x,y,z,a,c) {
  m.at(pose(x,y,z,a),()=>{
    const p=(u,v,d)=>[u,.318+.687*v-.056*(u/.261)**6,.115+.116*v-.049*(u/.261)**2+d]
    for(let i=0;i<4;i++){
      const l=-.261+.1305*i,r=l+.1305
      m.quad(p(l,0,0),p(r,0,0),p(r,1,0),p(l,1,0),tint(wood,1.162),M.plaster,[i*.25,0,(i+1)*.25,1])
      m.quad(p(l,1,0),p(r,1,0),p(r,1,-.114),p(l,1,-.114),tint(c,1.11),M.cloth)
      m.quad(p(r,0,-.114),p(l,0,-.114),p(l,1,-.114),p(r,1,-.114),c,M.cloth)
    }
    for(const s of [-1,1]){
      const u=s*.261
      m.quad(p(u,0,0),p(u,1,0),p(u,1,-.114),p(u,0,-.114),c,M.cloth)
    }
    m.box(0,.29,-.032,.389,.24,.231,ebony,M.plaster,false)
    m.box(.264,.323,-.071,.063,.601,.203,ebony,M.iroko,false)
    m.box(.264,.619,-.065,.079,.077,.482,wood,M.iroko,false)
    m.box(0,.428,-.132,.474,.144,.415,c,M.cloth,false)
  })
}

function parterre(m,r,rng){
  // The floor follows the same camber as the aisles and the rows.
  const floor=(x,z,dy=0)=>[x,rise(x,z)+dy,z]
  const pt=(x,v)=>floor(x,v-bend*x*x)
  const sections=[front-.46,front+step*15.51,second-.46,second+step*12.51]
  for(let i=-16;i<16;i++){
    const x=i*.82,l=x+.82
    const a=pt(x,sections[0]),b=pt(l,sections[0])
    m.quad(a,b,[l,0,-13.328],[x,0,-13.328],0x83503c,M.cloth)
    for(let k=0;k<3;k++){
      const u=sections[k],v=sections[k+1]
      m.quad(pt(x,u),pt(l,u),pt(l,v),pt(x,v),k===1?0x722334:0x682130,M.cloth)
    }
    m.quad(pt(x,sections[3]),pt(l,sections[3]),floor(l,22.189),floor(x,22.189),0x6a202d,M.cloth)
  }
  for(const [which,widths] of [aWidths,bWidths].entries()){
    const origin=which?second:front
    for(let j=0;j<widths.length;j++) {
      const row=origin+j*step,small=widths[j]
      // Three blocks of seats, separated by two through aisles.
      for(const s of [-1,1]){
        for(const [offset,n] of [[.28,8],[6.269,small]]){
          const x=(offset+(n-1)*.28)*s
          r.block(x,row-bend*x*x,n*.56,.612,1.012,-Math.atan(x*2*bend))
          for(let i=0;i<n;i++){
            const u=(offset+i*.56)*s,z=row-bend*u*u,y=rise(u,z)
            chair(m,u,y,z,-Math.atan(u*2*bend),tint(sienna,.927+rng()*.159))
          }
        }
        // Brass stair nosings and low amber safety lights.
        const u=s*5.237,z=row-bend*u*u,a=-Math.atan(u*2*bend)
        m.at(pose(u,rise(u,z)+.022,z,a),()=>{
          m.box(0,0,0,1.19,.028,.052,brass,M.metal)
          m.box(-s*.525,.021,0,.148,.025,.08,0xffce73,M.light)
        })
      }
    }
  }
}

function balcony(m,level,v) {
  const aperture=2.978,q=5.498
  m.box(0,-.128,0,q,.274,2.966,0xb48461,M.iroko)
  m.box(0,.397,1.274,q,.969,.234,salmon,M.plaster)
  m.box(0,.412,1.43,q-.274,.647,.072,0xb46843,M.iroko)
  m.box(0,.78,1.394,q,.109,.177,brass,M.metal)
  m.box(0,.901,1.413,q,.168,.184,ebony,M.iroko)
  m.box(0,-.116,1.5,q,.178,.148,ivory,M.marble)
  m.box(0,-.245,1.494,q,.048,.118,0xf5c777,M.light)
  m.box(0,1.496,-1.346,q,aperture,.232,0x51362b,M.iroko)
  for(const s of [-1,1]){
    m.box(s*2.661,1.449,0,.207,2.974,2.851,salmon,M.plaster)
    m.box(s*2.597,1.625,1.313,.192,2.701,.231,ivory,M.marble)
    m.box(s*2.597,2.598,1.349,.279,.272,.314,gold,M.metal)
  }
  // Shallow stepped reveals over each box.
  for(let i=0;i<12;i++){
    const a=i/6-1,b=(i+1)/6-1,p=t=>[t*2.536,2.456+.386*Math.sqrt(Math.max(0,1-t*t)),1.44]
    const l=p(a),h=p(b)
    m.quad(l,h,[h[0],3.02,1.44],[l[0],3.02,1.44],salmon,M.plaster)
    m.tube(l,h,.048,.048,brass,M.metal,6,false)
  }
  for(const s of [-1,0,1])chair(m,s*.731,.229,.127,Math.PI,sienna)
  letters(m,String(level*8+v),[0,.417,1.482],[1,0],.72,.372,ivory)
  m.box(0,2.831,0,1.151,.112,.273,0xffdba1,M.light)
}

function curtain(m,x,z,w,h,color,forward=.19,top=11.94) {
  const n=Math.ceil(w*16)
  const p=(u,v)=>{
    const t=u/n,d=(.5-t)*w,fold=Math.cos(d*12.23+.6*v+Math.sin(d*3.4))
    const y=top-v*h+.078*fold*v
    return [x-d,y,z+forward*fold*(.91+.13*v)+.067*Math.sin(d*4.29)]
  }
  for(let i=0;i<n;i++){
    const a=p(i,0),b=p(i+1,0),c=p(i+1,1),d=p(i,1)
    const col=tint(color,.732+.327*Math.cos((.5-(i+.5)/n)*w*12.3))
    m.quad(a,b,c,d,col,M.cloth,[i*.1,0,(i+1)*.1,2.4],null,[.6,.6,1,1])
  }
}
function stage(m,r) {
  m.box(0,.546,-18.611,27.23,1.204,6.617,0xba7d46,M.iroko)
  for(let i=0;i<7;i++){
    const z=-13.459-i*.286,h=.164*(i+1)
    m.box(0,h*.5,z,27.317,h,.287,tint(oak,1-i*.012),M.iroko)
    m.box(0,h-.028,z+.137,27.35,.055,.049,gold,M.metal)
    for(const s of [-1,1])m.box(7.494*s,h-.074,z+.142,.482,.061,.048,0xffdb9e,M.light)
  }
  r.block(0,-21.096,28,2.651,13.8)
  m.box(0,7.828,-21.895,28,15.813,.23,black,M.plaster)
  curtain(m,0,-20.264,18.79,11.012,0xb32b3c,.211,11.97)
  // Portal framed in warm wood with narrow bands of polished brass.
  for(const s of [-1,1]){
    r.block(11.329*s,-18.12,5.092,7.07,15)
    r.block(8.094*s,-17.214,2.481,.6,11.2)
    m.box(11.681*s,7.39,-18.772,5.534,15.56,6.864,black,M.plaster)
    m.box(11.664*s,7.178,-15.27,5.41,14.61,.438,wood,M.iroko)
    m.box(9.648*s,6.098,-14.989,1.472,11.85,.518,brass,M.metal)
    for(let i=0;i<8;i++){
      const u=(8.86+i*.1636)*s
      m.box(u,6.146,-14.692,.094,12.266,.214,i%2?gold:ivory,M.metal)
      m.box(u,12.626,-14.711,.094,.864,.189,brass,M.metal)
    }
    for(let i=0;i<5;i++){
      const u=(10.619+i*.566)*s
      m.box(u,6.477,-14.989,.326,12.936,.146,salmon,M.iroko)
    }
    curtain(m,8.094*s,-17.214,2.481,10.18,garnet,.23,11.164)
    for(let j=0;j<4;j++)m.box(11.316*s,4.319+.678*j,-14.68,1.318,.646,.852,black,M.metal)
    for(let j=0;j<2;j++) {
      const vx=(6.706+j*1.164)*s
      m.box(vx,1.474,-16.663,1.064,.566,.699,black,M.rubber)
      m.box(vx,1.512,-16.295,.841,.39,.033,0x353236,M.cloth)
      r.block(vx,-16.663,1.08,.738,.59)
    }
    // Suspended loudspeakers and front-of-house light bars.
    for(const u of [8.14,9.12])m.box(u*s,12.438,-14.066,.034,5.634,.032,black,M.metal)
    for(let i=0;i<5;i++)m.box(8.639*s,10.321-i*.39,-14.1-.01*i*i,1.092,.378,.736,black,M.metal)
  }
  m.box(0,13.087,-17.461,19.812,4.565,3.994,wood,M.iroko)
  for(let i=0;i<7;i++)m.box(0,11.101+i*.198,-14.815,20.585,.182,.479,i%2?gold:ivory,M.metal)
  m.box(0,13.419,-15.24,28.12,2.17,.426,salmon,M.iroko)
  curtain(m,0,-16.01,17.509,1.572,0x75152b,.159,11.436)
  letters(m,'MAESTRO PADILLA',[0,13.078,-14.939],[1,0],9.03,.814,ivory)
  // A floor microphone and lectern, clear of the stairway.
  for(const [x,z] of [[-2.723,-17.15],[2.723,-17.15]]) {
    m.post(x,1.146,z,.046,.179,black,M.metal)
    m.post(x,1.172,z,1.318,.019,black,M.metal)
    m.tube([x-.132,2.266,z],[x+.25,2.628,z],.017,.017,black,M.metal,6)
    m.ellipsoid(x+.254,2.627,z,.05,.058,.081,0x616362,M.metal,6,3)
    r.block(x,z,.124,.125,1.42)
  }
  m.box(-4.986,1.786,-17.91,.612,1.154,.44,oak,M.iroko)
  m.box(-4.986,2.361,-17.91,.912,.081,.679,sienna,M.iroko)
  m.box(-4.986,1.849,-17.66,.541,.537,.052,garnet,M.cloth)
  letters(m,'ALMERÍA',[-4.986,1.857,-17.628],[1,0],.48,.133,ivory)
  r.block(-4.986,-17.91,.912,.684,1.34)
}

function ceiling(m){
  m.box(0,15.934,0,31.29,.492,46.761,0x563325,M.iroko)
  for(let i=0;i<11;i++){
    const z=-13.933+3.46*i,height=14.661+.471*Math.sin(i*.47)
    m.box(0,height,z,25.995,.289,3.187,i%2?0xb87a53:0xbd8158,M.iroko)
    for(const s of [-1,1]) {
      m.box(0,height-.194,z+1.548*s,26,.093,.092,0xf5c793,M.light)
      for(let j=0;j<5;j++){
        const x=s*(1.304+j*2.589)
        m.post(x,height-.196,z,.1,.266,black,M.metal,8)
        m.post(x,height-.241,z,.059,.175,0xffd69a,M.light,10)
      }
    }
  }
  for(const z of [-11.831,-3.381,6.418]){
    m.tube([-12.749,12.941,z],[12.749,12.941,z],.081,.081,black,M.metal,8)
    for(const s of [-1,1])m.box(s*9.161,14.028,z,.071,2.284,.073,black,M.metal)
    for(let i=-6;i<=6;i++){
      const u=i*1.72
      m.box(u,12.771,z,.267,.441,.251,black,M.metal)
      m.tube([u,12.729,z+.289],[u,12.277,z-.224],.181,.242,black,M.metal,10)
      m.tube([u,12.294,z-.213],[u,12.234,z-.278],.204,.208,0xffe3af,M.light,10)
    }
  }
}
function wings(m,r){
  for(const s of [-1,1]){
    masonry(m,s*15.476,-.5,0,.334,16.527,45.006,salmon,M.brick,8.664)
    m.box(s*15.419,7.36,0,.32,16.812,45.013,wood,M.iroko)
    m.box(s*12.854,.512,0,.48,1.261,44.931,salmon,M.iroko)
    r.block(s*13.067,0,.797,44.44,15.6)
    for(let i=0;i<4;i++){
      const v=-10.223+i*6.272
      for(let j=0;j<4;j++){
        const y=1.431+i*.582+2.931*j
        m.at(pose(s*13.832,y,v,s*Math.PI*.5),()=>balcony(m,j,2*i+(s<0?1:2)))
      }
      m.box(s*12.534,7.55,v+3.109,.911,15.719,.716,salmon,M.iroko)
      m.box(s*12.031,7.594,v+3.109,.142,15.749,.169,gold,M.metal)
      m.box(s*12.058,3.918+i*.471,v+3.11,.146,1.482,.293,ivory,M.light)
      r.block(s*12.146,v+3.112,1.044,.814,15)
      const base=1.245+i*.582
      m.box(s*13.324,base*.5,v,1.759,base,6.206,salmon,M.plaster)
      r.block(s*12.443,v,.456,6.247,15)
    }
    for(let i=0;i<5;i++){
      const z=13.118+i*1.91
      m.at(pose(s*12.966,0,z,s*Math.PI/2),()=>{
        m.box(0,7,0,1.852,16.119,.776,salmon,M.iroko)
        m.box(0,9.918,.462,.814,5.566,.172,0xa04d32,M.iroko)
        m.box(0,10.431,.627,.083,2.791,.153,0xffdba8,M.light)
      })
    }
    r.block(s*12.281,19.513,.883,.896,15)
    m.box(s*12.353,6.639,19.513,.88,13.43,.884,wood,M.iroko)
    m.box(s*12.21,6.639,19.513,.88,13.43,.206,gold,M.metal)
  }
  // Timber panelling and glazed control booth at the back of the amphitheatre.
  m.box(0,7.666,22.218,28.758,16.15,.571,salmon,M.iroko)
  m.box(0,8.026,21.761,11.081,3.156,.267,ebony,M.iroko)
  for(let i=-3;i<=3;i++)m.box(i*1.544,8.161,21.518,1.473,2.299,.17,0x46525b,M.glass)
  r.block(0,21.724,11.482,.781,4.271)
  for(const s of [-1,1]){
    m.at(pose(9*s,0,21.789,Math.PI),()=>{
      arcadeTop(m,0,8.32,.224,1.791,10.823,.41,.153,salmon,brass,12)
      m.box(0,7.561,.071,3.574,4.483,.136,0x3c2422,M.iroko)
      for(const q of [-1,1])m.box(q*.826,7.146,.182,1.558,3.474,.167,wood,M.iroko)
      m.box(0,7.016,.299,3.267,.083,.073,brass,M.metal)
      m.box(0,9.162,.166,1.62,.414,.157,0x308c72,M.light)
      letters(m,'SALIDA',[0,9.145,.257],[1,0],1.28,.377,ivory)
    })
    r.block(s*9,21.736,3.712,.855,4.84)
  }
}
export const padillaHall={
  ...rehearsal,
  w:12.672,d:21.895,h:14.163,level:rise,
  title:'Patio de butacas',label:'Auditorio',
  doors:[[0,28.3,4.82],[-6.478,28.3,4.682],[6.478,28.3,4.682],[-11.702,28.3,3.827],[11.702,28.3,3.827]],
  aim:2.146,reach:.46,
  entry:[-5.265,15.445,0,.183],exit:[-8.97,21.457],
  draw(m,r,roof){
    const rng=random(90)
    parterre(m,r,rng)
    stage(m,r)
    grandPiano(m,r)
    wings(m,r)
    ceiling(roof)
  }
}
