import { broadleaf, forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { porche } from './porche-pakyta.js'
import { paving, ribbon, surface } from './suelo.js'

const cal=0xffeed9,piedra=0xc39c73,nogal=0x533024,ladrillo=0xb46241
const cota=.036

// Mampostería, pilastras de ladrillo rematadas en blanco y una celosía
// de madera. El perímetro sigue la pendiente y gira hacia la Circular.
function valla(site,x,z,u,v,n,trasera=false){
  const {m,h,rect}=site
  const a=Math.atan2(v-z,u-x),l=Math.hypot(u-x,v-z)/n
  const p=t=>[x+(u-x)*t/n,z+(v-z)*t/n]
  for(let i=0;i<n;i++){
    const [q,r]=p(i+.5),y=h(q,r)
    m.at(pose(q,y,r,a),()=>{
      if(trasera){
        m.box(0,.841,0,l+.017,2.218,.286,cal,M.plaster)
        m.box(0,1.982,0,l+.079,.144,.423,ladrillo,M.tile)
        return
      }
      m.box(0,.284,0,l+.014,1.085,.31,piedra,M.ashlar)
      m.box(0,.841,0,l+.016,.098,.377,ladrillo,M.brick)
      for(const borde of [.987,1.504])m.box(0,borde,0,l,.069,.113,nogal,M.iroko)
      const count=Math.floor(l/.165)
      for(let j=1;j<count;j++)m.box(l*(j/count-.5),1.186,0,.052,j%2?.567:.743,.064,nogal,M.iroko)
    })
    rect(q,r,l,.315,trasera?2.061:1.524,a)
  }
  if(trasera)return
  for(let i=0;i<=n;i++){
    const [q,r]=p(i),y=h(q,r)
    rect(q,r,.386,.421,1.924,a)
    m.at(pose(q,y,r,a),()=>{
      m.box(0,.693,0,.387,1.841,.419,ladrillo,M.brick)
      m.box(0,1.683,0,.418,.191,.463,cal,M.plaster)
      m.tube([0,1.745,-.229],[0,1.745,.229],.204,.204,cal,M.plaster,10)
    })
  }
}

function cancela(site,x,z,w,s){
  const {h,m,rect}=site
  for(const d of [-1,1]){
    const u=x+d*(w*.5-.236),y=h(u,z)
    rect(u,z-s*w*.236,.12,w*.455,1.63)
    m.at(pose(u,y,z-s*w*.236,Math.PI/2),()=>{
      m.box(0,.327,0,w*.45,.572,.124,nogal,M.iroko)
      for(const a of [.631,1.459])m.box(0,a,0,w*.45,.122,.114,nogal,M.iroko)
      for(let j=-4;j<=4;j++)m.box(w*j*.051,1.072,0,.075,.887,.082,nogal,M.iroko)
    })
  }
}

function placa({m,at},x,z){
  at(x,z,0,()=>{
    m.box(0,1.322,.242,.53,.648,.061,cal,M.metal)
    letters(m,'MUSEO DE ARTE',[0,1.545,.28],[1,0],.491,.082,nogal)
    letters(m,'DOÑA PAKYTA',[0,1.451,.28],[1,0],.492,.095,nogal)
    for(let i=0;i<5;i++)m.box(0,1.323-.049*i,.278,.324,.016,.018,0xa58469,M.metal)
  })
}

function rotulo({m,at,rect}){
  const x=-9.688,z=8.762
  rect(x,z,1.229,.234,4.633)
  at(x,z,0,()=>{
    m.box(0,2.292,0,1.212,4.758,.18,0x806454,M.metal)
    for(const s of [0,Math.PI])m.at(pose(0,2.924,0,s,0,Math.PI/2),()=>{
      letters(m,'MUSEO DE ARTE',[0,.246,.143],[1,0],3.212,.468,cal)
      letters(m,'DOÑA PAKYTA',[0,-.246,.143],[1,0],3.056,.514,cal)
    })
  })
}

function jardin(site){
  const {m,h,tree,p,city}=site
  const limite=[[-23.018,11.629],[-18.433,-2.61],[-13.968,-9.288],[-12.419,-9.155],
    [-11.822,-3.779],[12.417,-2.033],[12.467,5.63],[15.44,6.021],[15.384,13.512],[-21.812,11.63]]
  paving(site,limite,0xded0b7,M.tile,cota,3.6)
  surface(site,limite,cota)
  valla(site,-18.68,6.892,-15.977,9.966,2)
  valla(site,-18.68,6.892,-20.636,.124,3)
  valla(site,-20.636,.124,-13.918,-9.642,4)
  valla(site,-11.703,9.966,15.354,11.081,9)
  cancela(site,-13.84,9.966,4.274,1)
  placa(site,-11.703,9.966)
  rotulo(site)
  const parterres=[
    [[-11.842,6.38],[-9.067,5.811],[-5.888,6.873],[-5.338,9.867],[-11.693,9.564]],
    [[-1.026,9.928],[-.81,6.69],[5.863,5.256],[6.687,.223],[12.108,.039],[12.384,5.669],
      [15.091,6.354],[15.076,10.631]],
    [[-18.397,6.397],[-20.278,.293],[-17.493,-3.457],[-16.228,.12],[-16.371,8.398]]
  ]
  for(const path of parterres){
    paving(site,path,0x668039,M.grass,.107,1.5)
    surface(site,path,.107)
    ribbon(site,path,.134,0xdbc0a0,M.marble,.117,true,.117)
  }
  for(const [x,z,altura] of [[-17.518,4.012,8.9],[-7.542,8.57,13.905],[2.857,8.791,15.849],
    [6.031,6.282,9.042],[10.078,3.781,13.728]]){
    const t=tree(x,z,'palm',altura)
    if(t)t.y=city.land.base(...p(x,z))+.094
  }
  for(const [x,z] of [[-19.28,1.921],[12.889,8.519]]){
    const t=tree(x,z,'tree',9.385)
    if(t)Object.assign(t,{copa:'redonda',anchoCopa:3.076})
  }
  for(const [x,z] of [[-10.771,8.526],[-9.08,7.618],[-6.392,8.882],[.88,8.577],[4.859,8.294],
    [7.737,9.252],[9.291,6.608],[10.449,8.883],[-17.618,1.545]]){
    m.at(pose(x,h(x,z)+.097,z),()=>broadleaf(m,x*91,1.182,0))
  }
}

function trasera(site){
  const {tree}=site
  const z=-32.724
  valla(site,-10.738,z,-1.936,z,3,true)
  valla(site,1.936,z,13.469,z,4,true)
  cancela(site,0,z,3.872,-1)
  valla(site,13.469,z,15.365,-25.23,3,true)
  const suelo=[[-11.078,-11.862],[-10.09,z],[13.463,z],[15.383,-25.226],[15.593,-11.873]]
  paving(site,suelo,0x70834a,M.grass,-.032,2.538)
  surface(site,suelo,-.032)
  const paso=[[-1.956,z],[-1.547,-11.721],[1.566,-11.721],[1.962,z]]
  paving(site,paso,0xdebea3,M.paving,.021,3.461)
  surface(site,paso,.021)
  for(const [u,v] of [[-7.821,-16.478],[-5.784,-22.927],[-6.978,-28.223],[4.812,-17.78],
    [7.693,-27.838],[10.821,-23.194],[9.291,-15.317],[12.328,-30.519]]){
    const t=tree(u,v,'tree',7.49+.08*u)
    if(t)t.copa='redonda'
  }
}

export function patioMontoya(world,b,{x,z,yaw},suelo){
  const base=world.city.land.base(b.cx,b.cz)
  forecourt(world,[x,z,yaw],site=>{
    jardin(site)
    porche(site,base+suelo-site.y,base+b.height-site.y-.259)
    site.city.fixture(site.p(-3.771,-1.746),base+3.578,.496)
  },27,199)
  forecourt(world,[x,z,yaw],trasera,39,187)
}
