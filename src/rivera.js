import { M, UP } from './mesh.js'
import { pathLevel } from './cycleways.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { sheet, precinct, bars } from './precinct.js'
import { basketball, roofStructure } from './courts.js'
import { rivera } from './juventud-plan.js'

const lime=0xf1eddf,red=0xc74737,grey=0x9ca7a9,ink=0x22343a,blue=0x19579c,glass=0x2d4556
const jade=0x176948,timber=0xe6be83
const w=23.571,d=18.375,eave=11.792

function elevation(m){
  // The door on the west opens directly towards the entrance to the oval.
  m.box(0,7.416,0,2*d,8.678,.625,lime,M.plaster)
  m.box(0,3.669,.291,2*d,1.053,.191,jade,M.metal)
  m.box(0,3.061,.841,14.431,.316,2.411,0xd7d5c6,M.plaster)
  for(const s of [-1,1]){
    m.box(s*11.233,1.151,0,14.29,4.573,.672,lime,M.plaster)
    m.box(s*12.628,.376,.39,11.44,1.073,.241,grey,M.marble)
    m.box(s*4.782,1.437,.646,1.382,3.25,1.72,lime,M.plaster)
    m.box(s*4.785,1.741,1.51,.773,.529,.06,jade,M.metal)
    for(let i=0;i<4;i++){
      const u=s*(7.311+2.824*i)
      sheet(m,u,1.29,.34,2.404,1.222,glass,M.glass)
      m.box(u,1.294,.456,2.563,.161,.31,grey,M.metal)
      m.box(u,2.552,.526,2.68,.161,.428,lime,M.plaster)
    }
    for(let j=0;j<3;j++){
      const u=s*(2.448+.56*j)
      m.box(u,1.496,.01,.511,2.957,.082,glass,M.glass)
      m.box(u,1.478,.028,.637,.09,.11,grey,M.metal)
    }
    m.box(s*2.166,1.52,-.96,.128,3.12,2.041,jade,M.metal)
    m.box(s*2.166,1.782,-1.195,.161,1.763,1.387,glass,M.glass)
  }
  for(let i=-6;i<=6;i++){
    const u=i*2.73
    sheet(m,u,6.113,.33,2.395,3.331,glass,M.glass)
    m.box(u,7.813,.38,.085,3.34,.138,grey,M.metal)
    for(let j=0;j<8;j++)m.box(u,6.435+j*.39,.56,2.53,.1,.567,lime,M.plaster)
    m.box(u,10.971,.31,2.669,1.74,.083,grey,M.metal)
  }
  m.box(0,4.683,.486,17.245,1.779,.288,lime,M.plaster)
  letters(m,'PABELLÓN ANTONIO RIVERA',[0,4.815,.638],[1,0],16.87,1.065,0x125644)
  letters(m,'ESTADIO DE LA JUVENTUD',[0,4.019,.64],[1,0],9.54,.399,0x174e40)
  for(let i=-2;i<=2;i++)m.box(i*2.519,2.873,1.185,1.757,.097,.391,0xfff1dc,M.light)
}

function gallery(site,side){
  const {m,block}=site
  block(0,16.566*side,46.6,3.544,4.156)
  block(0,(d-.266)*side,46.98,.668,eave)
  m.at(pose(0,0,0,side>0?0:Math.PI),()=>{
    m.box(0,5.641,d-.189,47.51,12.113,.562,lime,M.plaster)
    m.box(0,.278,16.271,46.72,.657,3.263,0xd7d6cf,M.plaster)
    // Access gangway behind the lower tier and continuous upper gallery.
    for(let i=0;i<6;i++){
      const z=15.023+i*.443,h=.72+i*.342
      m.box(0,h*.5,z,46.7,h,.472,0xc0beba,M.plaster)
      for(let j=-2;j<=2;j++){
        const c=j%2?0x2b6491:i%2?0x407eac:blue
        m.box(j*9.313,h+.12,z,8.12,.241,.42,c,M.metal)
        m.box(j*9.313,h+.363,z+.129,8.12,.421,.069,c,M.metal)
      }
    }
    m.box(0,4.584,d-1.355,46.844,.387,3.862,0xc7c5c0,M.plaster)
    bars(m,46.2,d-3.18,4.772,1.142,ink,.172)
    m.box(0,5.93,d-3.182,46.313,.083,.105,ink,M.metal)
    for(let i=-5;i<=5;i++){
      const u=4.177*i
      m.box(u,6.179,d-.254,.314,11.639,.693,grey,M.plaster)
      m.box(u,8.251,d-.618,3.775,1.886,.112,0xa9d3e2,M.glass)
      m.box(u,8.325,d+.108,3.67,1.714,.146,glass,M.glass)
      m.box(u,9.23,d+.18,3.832,.236,.319,jade,M.metal)
    }
    m.box(0,3.954,d-2.123,46.445,.641,.177,jade,M.metal)
    letters(m,'JUNTA DE ANDALUCÍA',[0,3.966,d-2.226],[-1,0],14.712,.733,lime)
  })
}

const depth=1.575
function lowerLevel(site){
  const {m,city,block,step,point,y,s,a}=site
  const [x,z]=point(0,0)
  city.land.basements.push({x,z,c:Math.cos(a),s:Math.sin(a),w:w*s,d:d*s,y:y-depth*s})
  // Fill the top of the cut as far as the surrounding sidewalk. The shell
  // extends down to the court so no sky or terrain is visible under it.
  for(const side of [-1,1]){
    m.box(side*(w-.164),-depth*.5,0,.263,depth+.026,d*2,grey,M.plaster)
    m.box(0,-depth*.5,side*14.738,2*w,depth+.289,.214,0x184d81,M.plaster)
    m.box(0,-.061,side*14.705,2*w,.215,.324,lime,M.marble)
    const rail=side*2.452
    m.box(-w+2.318,-depth*.5,rail,4.676,depth+.113,.18,lime,M.plaster)
    block(-w+2.318,rail,4.676,.18,2.61)
    m.tube([-w+1.246,1.121,rail],[-w+4.674,1.121-depth,rail],.051,.051,grey,M.metal,6)
    for(let i=0;i<5;i++){
      const u=-w+1.246+i*.857
      m.post(u,-.126-depth*i/4,rail,1.253,.043,grey,M.metal,6)
    }
  }
  // La acera sigue la rasante de la calle, no el rebaje del semisótano.
  const wide=w+6.127,long=d+6.117
  city.addStep(...point(0,0),wide*2*s,long*2*s,a,0,(u,v)=>{
    if(Math.abs(u)<(w-.043)*s && Math.abs(v)<(d-.053)*s)return null
    const q=point(u/s,v/s)
    // Encima pasan la calzada y las aceras del plano, con su propia altura.
    return city.net.surface(...q,0) || pathLevel(city.net,...q)!=null?null:city.land.base(...q)-.068
  })
  // Se dibuja cuando las pendientes de alrededor ya son definitivas.
  const acera=()=>{
    const suelo=new LandmarkMesh()
    for(const [vx,vz,n] of [[1,0,18],[-1,0,18],[0,1,24],[0,-1,24]]){
      const edge=(t,h)=>{
        const u=vx?Math.sign(vx)*(w-.043+h):(w+6.156)*t
        const v=vz?Math.sign(vz)*(d-.053+h):(d+6.156)*t
        const [px,pz]=point(u,v)
        return [px,city.land.base(px,pz)-.068,pz]
      }
      for(let j=0;j<n;j++){
        const t=2*j/n-1,r=t+2/n
        suelo.quad(edge(t,0),edge(t,6.17),edge(r,6.17),edge(r,0),0xe8ddd3,M.tile,[0,0,1.5,.75],UP)
      }
    }
    site.world.attachLandmark(x,z,suelo,44*s,588,.35)
  }
  if(site.world.aplazados)site.world.aplazados.push(acera)
  else acera()
  // The actual depth of the semi-basement is estimated. A short landing
  // and nine treads share their exact heights with the walking surface.
  m.box(-w+.67,-.082,0,1.545,.212,4.943,lime,M.marble)
  step(-w+.68,0,1.59,4.956,.024)
  for(let i=0;i<9;i++){
    const u=-w+1.632+i*.355,h=.023-(i+1)*depth/9
    m.box(u,h-.165,0,.364,.33,4.794,lime,M.marble)
    m.box(u+.139,h,.0,.054,.013,4.747,grey,M.metal)
    step(u,0,.372,4.823,h)
  }
}

function hall(site){
  const {city,m,y,s,a,block}=site,[x,z]=site.point(0,0)
  city.halls.push({name:'Pabellón Antonio Rivera',x,y,z,w:w*s,d:d*s,h:eave*s,cos:Math.cos(a),sin:Math.sin(a),floor:(.042-depth)*s,arena:true})
  city.courts.push({id:71,kind:'basket',x,z,yaw:a,s,w:22,d:15})
  lowerLevel(site)
  m.at(pose(0,-depth,0),()=>{
    m.box(0,-.191,0,2*w,.39,2*d,0xc2bdb2,M.plaster)
    m.floor(0,.026,0,44.064,30.095,timber,M.iroko,[0,80,30,124])
    basketball(m,block,true)
  })
  // Two cross-courts can be marked over the beech sports surface.
  for(const side of [-1,1]){
    gallery(site,side)
    m.at(pose(side*10.863,-depth,0,Math.PI*.5),()=>{
      for(const q of [-1,1]){
        m.floor(0,.059,q*6.48,24.78,.056,red,M.stripe)
        m.floor(q*12.4,.059,0,.056,13.04,red,M.stripe)
        m.floor(q*10.119,.061,0,4.511,.056,red,M.stripe)
        m.floor(q*7.908,.061,0,.056,4.921,red,M.stripe)
        block(side*10.863,q*13.91,1.176,.642,3.144)
        m.box(q*13.912,.931,0,.648,1.847,1.174,blue,M.cloth)
        m.tube([q*13.91,1.93,0],[q*11.497,3.21,0],.094,.088,grey,M.metal,6)
        m.box(q*11.497,3.448,0,.084,.971,1.764,lime,M.glass)
        m.box(q*11.182,3.042,0,.464,.039,.471,red,M.metal)
      }
    })
    block(-w+.116,side*(d+.144)*.5+side*1.013,1.01,d-1.957,eave)
    block(-w+1.116,side*2.166,2.121,.158,3.071)
  }
  block(w-.19,0,.66,2*d,eave)
  m.at(pose(-w,0,0,Math.PI*.5),()=>elevation(m))
  m.box(w,5.59,0,.638,12.432,2*d,lime,M.plaster)
  m.box(w-.34,5.606,0,.139,3.624,8.483,ink,M.metal)
  for(const s of [-1,1])letters(m,'00',[w-.427,5.067,s*2.56],[0,1],2.467,1.576,0xff8051)
  letters(m,'ALMERÍA',[w-.427,6.813,0],[0,1],7.013,.765,0xeaf0e2)
  letters(m,'00.00',[w-.427,5.283,0],[0,1],2.311,.821,0xffd24b)
  roofStructure(m,w,d,eave,0)
  m.box(0,eave+.132,0,w*2+1.044,.384,d*2+1.13,lime,M.metal)
  for(let i=-12;i<=12;i++)m.box(i*1.886,eave+.29,0,.138,.184,d*2+.766,grey,M.metal)
}

export function youthPavilion(world){
  precinct(world,rivera,[w*2+.693,d*2+.79],[0,0,w*2,d*2],/antonio rivera/i,71,hall,{margin:4.7})
}
