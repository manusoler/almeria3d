import { fundicion } from './figuras-fundicion.js'
import { letters } from './lettering.js'
import { pose, TAU } from './math.js'
import { M, tint } from './mesh.js'

const hierro=0x6e4537,patina=0x4c3730,claro=0x89583e
const piedra=0xd6ac7d,miel=0xe6bf91,cantera=0xc89f71

// Grupo de hierro fundido. La madre lleva a un niño en el brazo y
// el segundo, en el escalón inferior, sujeta el pergamino.
function grupo(m){
  const {brazo,cabeza,habito}=fundicion(m,hierro,patina,claro)
  habito([[.016,.498,.403],[.414,.387,.376],[1.08,.318,.261],[1.479,.279,.197],
    [1.764,.321,.242],[1.897,.283,.219],[2.014,.112,.128]],-.045)
  cabeza(-.052,2.13,.033,.142)
  m.ellipsoid(-.081,2.159,-.075,.193,.206,.187,patina,M.metal,8,6)
  brazo([-.3,1.839,-.016],[-.44,1.434,.098],[-.245,1.432,.346],.138)
  brazo([.17,1.824,.016],[.31,1.512,.062],[.371,1.161,.064],.131)
  cabeza(-.327,1.842,.327,.105)
  m.ellipsoid(-.342,1.593,.332,.173,.238,.126,hierro,M.metal,9,5)
  brazo([-.391,1.69,.314],[-.301,1.645,.426],[-.106,1.782,.272],.065)
  for(const s of [-1,1]){
    brazo([-.36+.054*s,1.461,.319],[-.481+.072*s,1.336,.364],[-.466+.065*s,1.133,.296],.078)
    brazo([.381+s*.092,.416,.237],[.374+s*.095,.248,.232],[.372+s*.089,.081,.271],.074)
  }
  m.ellipsoid(.384,.651,.204,.188,.384,.172,claro,M.metal,8,6)
  cabeza(.391,1.083,.252,.106)
  m.box(.392,.568,.393,.366,.402,.043,claro,M.metal)
  for(const s of [-1,1])m.tube([.189,.561+.216*s,.394],[.594,.561+.216*s,.394],.036,.036,hierro,M.metal,7)
  letters(m,'1891',[.39,.566,.422],[1,0],.326,.148,patina)
  brazo([.516,.871,.224],[.562,.766,.337],[.385,.813,.425],.063)
  brazo([.267,.853,.199],[.191,.894,.283],[.167,1.068,.235],.06)
}

function pedestal(m){
  for(const [y,h,w,c] of [[.477,1.43,2.994,cantera],[1.267,.205,2.718,miel],
    [1.442,.188,2.457,piedra],[3.073,3.349,2.061,miel],[4.461,.152,2.198,cantera],
    [4.862,.633,2.274,piedra],[5.254,.166,2.597,miel],[5.414,.144,2.713,cantera]])
    m.box(0,y,0,w,h,w,c,M.ashlar)
  for(let j=0;j<4;j++)m.at(pose(0,0,0,j*Math.PI*.5),()=>{
    m.box(0,2.996,1.072,1.324,2.198,.097,0x646254,M.metal)
    for(let i=0;i<12;i++)
      m.box(0,3.719-i*.129,1.131,.979-.16*(i%3),.019,.028,0x393e35,M.metal)
    letters(m,j%2?'1891':'ALMERÍA',[0,3.907,1.144],[1,0],.966,.158,0xc1bba4)
    for(const s of [-1,1]){
      for(const d of [-1,1])m.ellipsoid(.573*s,2.964+.944*d,1.133,.06,.06,.032,patina,M.metal,6,4)
      const pos=t=>[s*(1.053+.433*t*t),3.117-t*1.397,.875]
      for(let i=0;i<8;i++)m.tube(pos(i/8),pos((i+1)/8),.129,.134,piedra,M.ashlar,6,false)
      for(const [x,y,r] of [[1.179,3.105,.13],[1.334,1.809,.213]]){
        m.tube([x*s,y,.684],[x*s,y,1.078],r,r,piedra,M.marble,10)
        m.tube([x*s,y,1.078],[x*s,y,1.116],r*.62,r*.488,cantera,M.marble,10)
      }
    }
    for(let i=-2;i<=2;i++)m.box(i*.471,4.804,1.126,.31,.397,.183,miel,M.marble)
    for(let i=-7;i<=7;i++)m.box(i*.159,5.121,1.168,.082,.153,.187,cantera,M.marble)
  })
  m.at(pose(0,0,0,Math.PI/4),()=>m.post(0,5.48,0,.343,1.866,piedra,M.ashlar,4,1.008))
  m.post(0,5.816,0,.164,.692,patina,M.metal,12)
  m.at(pose(0,5.968,0),()=>grupo(m))
}

export function caridad({at,rect,p,city,m,rng,patch}){
  const u=-15.1,v=-12.52
  rect(u,v,3.586,3.586,8.284)
  patch(u,v,4.234,4.234,0x69723d,M.grass,.097)
  at(u,v,-Math.PI/2,()=>{
    pedestal(m)
    for(let i=0;i<36;i++){
      const a=i/36*TAU
      const r=1.564/Math.pow(Math.cos(a)**6+Math.sin(a)**6,1/6)
      const x=r*Math.cos(a),z=r*Math.sin(a)
      m.ellipsoid(x,.652,z,.41,.69,.397,tint(0x434322,.82+rng()*.49),M.grass,7,5)
      m.ellipsoid(x,1.141,z,.324,.219,.348,tint(0x5e6335,.84+rng()*.52),M.grass,6,3)
      const hoja=(t,h,r)=>[x+r*Math.cos(a)-t*Math.sin(a),h,z+r*Math.sin(a)+t*Math.cos(a)]
      for(let j=0;j<20;j++){
        const u=(rng()-.5)*.443,h=.266+rng()*1.162,d=.363+rng()*.105
        const color=[0x747a33,0x572e1f,0x8c973b,0x82482a][j%4]
        m.tri(hoja(u-.064,h,d),hoja(u+.037,h-.156,d+.059),hoja(u+.064,h+.037,d-.061),color,M.grass)
      }
    }
  })
  city.fixture(p(u+1.66,v-.736),city.land.base(...p(u,v))+1.021,.39)
}
