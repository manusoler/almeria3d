import { fundicion } from './figuras-fundicion.js'
import { letters } from './lettering.js'
import { pose, TAU } from './math.js'
import { M, UP } from './mesh.js'

const bronce=0x665848,patina=0x38423b,claro=0x9b8052
const marmol=0xe6d9c2,granito=0xac9f8a

function libro(m){
  for(const s of [-1,1])m.at(pose(0,0,0,s*.392),()=>{
    m.box(s*.088,0,0,.181,.247,.037,patina,M.metal)
    m.box(s*.085,0,-.021,.164,.231,.028,claro,M.metal)
    m.box(s*.088,.059,.022,.111,.013,.012,bronce,M.metal)
  })
  m.post(0,-.128,0,.256,.024,bronce,M.metal,8)
}

function alumno(m,{brazo,cabeza},s){
  for(const t of [-1,1]){
    const z=.066*t*s
    m.ellipsoid(t*.096,.054,z+.046,.067,.054,.137,patina,M.metal,8,4)
    m.tube([t*.092,.093,z],[t*.087,.395,z+.039],.041,.066,bronce,M.metal,8)
    m.tube([t*.087,.359,z+.039],[t*.081,.683,0],.08,.102,patina,M.metal,8)
    brazo([t*.144,.989,0],[t*.207,.757,.067],[t*.141,.793,.226],.071)
  }
  m.loft([[.585,.182,.128],[.789,.13,.117],[.99,.179,.104],[1.044,.112,.099],[1.103,.061,.056]],bronce,M.metal)
  m.at(pose(0,1.176,.031,s*.481,s<0?-.265:.321),()=>cabeza(0,0,0,.113))
  m.at(pose(0,.801,.279,0,.723),()=>libro(m))
}

function grupo(m){
  const figuras=fundicion(m,bronce,patina,claro)
  const {brazo,cabeza,habito}=figuras
  habito([[.047,.333,.278],[.63,.24,.209],[1.029,.185,.146],[1.338,.211,.169],
    [1.476,.248,.17],[1.548,.233,.148],[1.632,.087,.11]],.023)
  m.post(.04,1.57,.026,.172,.089,bronce,M.metal,8)
  m.at(pose(.044,1.773,.081,-.421,.36),()=>{
    cabeza(0,0,0,.134)
    for(const s of [-1,1])for(let i=0;i<4;i++)
      m.ellipsoid(s*.127,.046-i*.041,-.021-i*.021,.048,.095,.089,patina,M.metal,7,5)
  })
  for(const s of [-1,1]){
    m.ellipsoid(.143*s,.052,.223-.055*s,.09,.069,.154,patina,M.metal,8,4)
    m.at(pose(.039+.04*s,1.497,.177,0,.21,s*.134),()=>m.box(0,0,0,.077,.212,.021,claro,M.metal))
    m.at(pose(s*.459,0,.133-s*.073,s*.55),()=>alumno(m,figuras,s))
  }
  brazo([-.157,1.489,-.012],[-.387,1.301,-.059],[-.586,1.018,.097],.122)
  brazo([.231,1.485,.023],[.324,1.19,.208],[.353,.928,.437],.114)
  for(let i=0;i<6;i++)m.ellipsoid(.026,1.312-.067*i,.165,.016,.016,.018,claro,M.metal,5,3)
}

// Parterre occidental del andén. La inscripción mira hacia el colegio.
export function centenarioSalle({m,rect,rng}){
  rect(0,0,1.998,1.425,3.892)
  m.box(0,.062,0,1.998,.49,1.425,granito,M.marble)
  m.box(0,.337,0,1.872,.129,1.294,marmol,M.marble)
  m.box(0,1.057,0,1.696,1.394,1.13,marmol,M.marble)
  m.box(0,1.78,0,1.829,.112,1.246,granito,M.marble)
  const texto=(t,y,h)=>letters(m,t,[0,y,.582],[1,0],1.412,h,patina)
  texto('1909 - 2009',1.494,.147)
  texto('ALMERÍA',1.268,.091)
  texto('A SAN JUAN BAUTISTA',1.048,.114)
  texto('DE LA SALLE',.895,.123)
  texto('CENTENARIO',.638,.077)
  m.box(0,1.869,0,1.508,.106,.977,patina,M.metal)
  m.at(pose(0,1.914,-.071),()=>grupo(m))
  for(let i=0;i<22;i++){
    const a=TAU*i/22,x=1.297*Math.cos(a),z=1.061*Math.sin(a)
    m.ellipsoid(x,.189,z,.28,.266,.307,i%3?0x4e6a32:0x688039,M.grass,7,4)
    for(let k=0;k<8;k++){
      const u=x+(rng()-.5)*.417,v=z+(rng()-.5)*.436,y=.402+rng()*.106
      m.tri([u-.049,y-.023,v],[u+.034,y,v-.061],[u+.052,y+.022,v+.057],i%4?0xd54451:0xf7ecc8,M.plaster,UP)
    }
  }
}
