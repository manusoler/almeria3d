import { M, tint } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { masonry } from './architecture.js'
import { seatHeight } from './mobiliario.js'

const lime=0xfffaeb,cream=0xfff1d8,grit=0xc9ae91,brick=0xffdfae,iron=0x302a2b,gold=0xd4a15b
const oak=0xaa683a,mahogany=0x783c21,stone=0xd2c7af,floor=.042
const glass=[0x087da4,0x195387,0x21a69c,0xed9b36,0xc43936,0xffdc77,0x474787]

// Una cinta de vidrio por encima del ladrillo. Cada paño deja pasar el
// color hacia las dos caras y las juntas dibujan un rombo alrededor del sol.
function lights(m,x,y,z,width,height,count,seed){
  const step=width/count
  m.box(x,y,z,width+.092,height+.102,.118,iron,M.metal)
  for(const s of [-1,1]){
    const v=z+s*.069
    for(let i=0;i<count;i++){
      const u=x+(i+.5-count/2)*step,a=step*.488,b=height*.485
      const p=(j,k,t=0)=>[u+a*j,y+b*k,v+t*s]
      const c=n=>tint(glass[(i+n+seed)%glass.length],s<0?1:.51)
      const n=[0,0,s]
      for(const d of [-1,1]){
        m.tri(p(-1,d),p(-1,0),p(0,d),c(d+2),M.lamp,n)
        m.tri(p(1,d),p(1,0),p(0,d),c(5-d),M.lamp,n)
      }
      m.quad(p(-.93,0),p(0,-.965),p(.93,0),p(0,.965),c(3),M.lamp,undefined,n)
      const centre=s>0?0xc1ac83:i%2?0xffdd97:0xd9f3ea
      m.quad(p(-.37,0,.007),p(0,-.407,.007),p(.37,0,.007),p(0,.407,.007),centre,M.lamp,undefined,n)
    }
  }
  for(let i=1;i<count;i++)m.box(x+step*(i-count/2),y,z,.031,height,.166,iron,M.metal)
}

function leaf(m){
  m.box(0,1.39,0,1.63,2.77,.144,oak,M.iroko)
  for(const s of [-1,1]){
    for(let i=-3;i<=3;i++)m.box(i*.229,1.391,.074*s,.016,2.758,.012,mahogany,M.iroko)
    for(const y of [.288,1.604,2.592]){
      m.box(0,y,.082*s,1.64,.157,.042,mahogany,M.iroko)
      for(let i=-3;i<=3;i++)m.ellipsoid(.226*i,y,.107*s,.032,.032,.022,gold,M.metal,6,3)
    }
    m.box(-.621,1.239,.151*s,.047,.455,.049,gold,M.metal)
  }
}

export function walls({m,rect,soffit}){
  // Tres brazos con testero recto. El del altar se prolonga ocho metros
  // y se estrecha hasta los 13 m en la pared de fondo.
  function wall(x,z,w,turn,front=false){
    const high=3.803
    const block=(u,l,span,d,h)=>rect(...offset([x,z],u,l,turn),span,d,h,turn)
    m.at(pose(x,0,z,turn),()=>{
      const side=(u,width)=>{
        block(u,0,width,.302,high)
        masonry(m,u,-.214,0,width,2.964,.306,brick,M.buffBrick,4.14)
        m.box(u,1.336,-.154,width,2.789,.04,lime,M.plaster)
        m.box(u,.184,0,width,.314,.371,stone,M.marble)
        const height=high-2.99
        lights(m,u,2.762+height/2,0,width-.13,height,Math.ceil(width/.69),2)
        for(const v of [-1,1])m.box(u+v*(width/2-.078),high/2,0,.152,high,.341,brick,M.buffBrick)
      }
      // Remate bajo el alero. Los laterales de cada brazo se inclinan
      // hacia fuera y el cuarto faldón se prolonga hasta la cabecera.
      const rim=u=>{
        const [i,j]=offset([x,z],u,0,turn)
        const d=Math.max(Math.abs(i),Math.abs(j))-9.64
        return 4.346-d*(d<0?.501:.567/(j< -9.64?11.08:5.22))
      }
      const l=-w/2,r=w/2
      for(const v of [-.167,.167])
        m.quad([l,high-.268,v],[r,high-.268,v],[r,rim(r),v],[l,rim(l),v],
          mahogany,M.iroko,[0,0,w/4,.2],[0,0,Math.sign(v)])
      if(!front){side(0,w);return}
      for(const s of [-1,1]){
        side(s*(w/4+.849),w*.5-1.698)
        m.at(pose(1.558*s,0,-.773,s*Math.PI/2),()=>leaf(m))
        block(1.558*s,-.773,.245,1.694,2.85)
        m.box(1.691*s,1.436,0,.168,2.954,.413,mahogany,M.iroko)
        m.box(s*2.345,1.55,.222,.69,.958,.081,iron,M.metal)
        m.box(s*2.345,1.555,.267,.596,.844,.017,lime,M.porcelain)
        for(let i=0;i<5;i++)m.box(s*2.345,1.343+i*.078,.281,.47,.026,.015,mahogany,M.metal)
        m.box(s*2.345,1.811,.281,.119,.201,.015,gold,M.metal)
      }
      m.box(0,3.114,0,3.452,.571,.337,mahogany,M.iroko)
      m.box(0,3.113,.212,9.43,.57,.084,iron,M.metal)
      letters(m,'NTRA. SRA. DE MONTSERRAT',[0,3.112,.264],[1,0],9.248,.537,0xffdd99)
      lights(m,0,3.472,0,3.309,.184,9,5)
    })
  }
  wall(0,13.94,17.8,0,true)
  for(const s of [-1,1]){
    wall(s*13.97,0,17.74,-s*Math.PI/2)
    wall(s*8.9,11.405,5.07,-s*Math.PI/2)
    wall(s*8.9,-10.435,3.13,-s*Math.PI/2)
    for(const t of [-1,1])wall(s*11.435,t*8.87,5.07,t===1?0:Math.PI)
    wall(7.71*s,-16.02,8.35,-s*(Math.PI/2+.289))
  }
  wall(0,-20.04,13.058,Math.PI)
  soffit(0,0,29.52,18.79,3.638)
  soffit(0,-2.83,18.79,35.374,3.638)
  soffit(0,13.84,3.42,.416,2.82)
}

function ribs({m,rect,city,p,y}){
  for(const s of [-1,1])for(const t of [-1,1]){
    const beam=[s*8.376,0,t*8.376]
    rect(beam[0],beam[2],.854,.854,4.7)
    m.box(beam[0],2.228,beam[2],.837,4.48,.837,lime,M.plaster)
    const elbow=[s*3.958,7.039,t*3.958]
    m.tube([beam[0],3.82,beam[2]],elbow,.53,.39,lime,M.plaster,6)
    m.tube(elbow,[1.187*s,14.062,1.187*t],.39,.235,lime,M.plaster,6)
    m.at(pose(beam[0],1.785,beam[2]-.452*t,t>0?Math.PI:0),()=>{
      m.box(0,0,0,.162,.785,.058,mahogany,M.iroko)
      m.box(0,.084,0,.657,.188,.055,mahogany,M.iroko)
      letters(m,t>0?s>0?'JUAN':'LUCAS':s>0?'MARCOS':'MATEO',[0,.089,.033],[1,0],.624,.165,lime)
    })
  }
  m.box(0,14.105,0,2.832,.085,2.832,0xffe6b5,M.lamp)
  for(let i=-2;i<=2;i++){
    m.box(i*.438,14.037,0,.047,.072,2.838,iron,M.metal)
    m.box(0,14.038,i*.438,2.838,.069,.047,iron,M.metal)
  }
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    if(i%3===0)city.fixture(p(1.98*Math.cos(a),1.98*Math.sin(a)),y+4.602,.324)
    m.at(pose(0,0,0,a),()=>{
      const q=TAU/12
      m.tube([1.98,5.078,0],[1.98*Math.cos(q),5.078,1.98*Math.sin(q)],.044,.044,gold,M.metal,7)
      if(i%3===0)m.tube([1.98,5.078,0],[0,12.722,0],.021,.021,iron,M.metal,5)
      m.post(1.98,4.721,0,.372,.036,gold,M.metal,7)
      m.post(1.98,4.541,0,.287,.141,0xffeac3,M.lamp,9,.106)
    })
  }
}

function pew({m,rect,city,p,a,y},x,z,w,yaw=0){
  rect(x,z,w,.604,.967,yaw)
  // El banco ya tiene malla y colisión propias. Reservamos tres sitios
  // en la misma tabla, sin generar otro banco de calle ni un ocupante.
  for(const u of [-1,0,1]){
    const seat=city.prop('wall',...p(...offset([x,z],u*w*.32,0,yaw)),a+yaw,.167,.97)
    seat.y=y+floor
    seat.pew=true
  }
  m.at(pose(x,floor,z,yaw),()=>{
    m.box(0,seatHeight-.041,-.021,w,.082,.472,oak,M.iroko)
    m.box(0,.719,.221,w,.341,.074,mahogany,M.iroko)
    m.box(0,.909,.221,w+.03,.064,.116,oak,M.iroko)
    m.box(0,.622,.302,w-.193,.047,.157,oak,M.iroko)
    for(const s of [-1,1]){
      const u=(w/2-.111)*s
      m.box(u,.221,0,.111,.431,.55,mahogany,M.iroko)
      m.box(u,.481,.21,.103,.794,.098,oak,M.iroko)
      m.box(u,.556,-.026,.127,.218,.526,oak,M.iroko)
    }
  })
}

function sanctuary({m,rect,city,p,a,y}){
  for(let i=0;i<3;i++){
    const z=-9.531-i*.378,width=14.494-1.36*i,h=.14*(i+1),d=19.873+z
    m.box(0,floor+h/2,z-d/2,width,h,d,0xf6e9d8,M.marble)
    m.box(0,floor+h-.03,z,width,.061,.084,grit,M.marble)
    city.addStep(...p(0,z-d/2),width,d,a,y+floor+h)
  }
  m.at(pose(0,floor+.42,-13.31),()=>{
    for(const s of [-1,1])m.box(.827*s,.443,0,.281,.886,.815,lime,M.marble)
    m.box(0,.913,0,3.191,.175,1.164,lime,M.marble)
    m.box(0,1.009,0,3.267,.034,1.197,0xfffcf7,M.cloth)
    rect(0,-13.31,3.264,1.19,1.51)
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const x=s*(2.61+i*.327)
      m.post(x,0,0,.071,.148,gold,M.metal,9)
      m.post(x,.051,0,.969+i*.213,.044,gold,M.metal,8)
      m.post(x,1+i*.213,0,.447,.072,cream,M.plaster,9)
      m.ellipsoid(x,1.5+i*.213,0,.029,.072,.029,0xffcb69,M.lamp,6,4)
      if(i===1)city.fixture(p(x,-13.31),y+floor+.42+1.713,.167)
      rect(x,-13.31,.173,.173,2.47)
    }
    m.box(0,1.875,-5.796,5.44,3.785,.148,mahogany,M.iroko)
    m.box(0,1.94,-5.694,.235,3.472,.083,gold,M.metal)
    m.box(0,2.578,-5.694,1.949,.197,.082,gold,M.metal)
    rect(0,-19.064,5.44,.221,4.23)
    m.box(-3.762,.578,1.844,.659,1.121,.496,lime,M.marble)
    m.at(pose(-3.762,1.19,1.844,0,-.24),()=>m.box(0,0,0,.912,.088,.623,oak,M.iroko))
    rect(-3.762,-11.466,.912,.627,1.708)
  })
}

export function nave(site){
  const {m,city,p,a,y}=site
  ribs(site)
  // El GPS entra en cada fila por el pasillo. En los brazos laterales
  // hay que pasar por detrás del extremo de los bancos para salir.
  const aisles=site.aisles=[[p(0,-11.72),p(0,12)]]
  const slab=(x,z,w,d)=>{
    m.floor(x,floor,z,w,d,stone,M.marble,[0,0,w/3.6,d/3.6])
    city.addStep(...p(x,z),w,d,a,y+floor)
  }
  slab(0,0,27.92,17.716)
  slab(0,11.444,17.8,5.178)
  slab(0,-14.45,17.8,11.19)
  m.floor(0,floor+.004,2.23,2.585,23.41,0xf5ebd7,M.marble,[0,0,1,7])
  for(const s of [-1,1]){
    m.floor(1.22*s,floor+.009,2.23,.077,23.398,mahogany,M.marble)
    for(let i=0;i<12;i++)if(i!==5 && i!==6){
      const z=-7.56+i*1.592
      pew(site,s*4.497,z,5.535)
      aisles.push([p(0,z-.796),p(6.41*s,z-.796)])
    }
    for(let i=0;i<3;i++){
      const x=9.41+1.66*i
      pew(site,s*x,.262,6.972,-s*Math.PI/2)
      aisles.push([p(s*(x-.83),-4.141),p(s*(x-.83),4.663)])
    }
    aisles.push([p(0,.262),p(s*8.58,.262)])
    for(const z of [-4.141,4.663])aisles.push([p(8.58*s,z),p(11.9*s,z)])
  }
  sanctuary(site)
}
