import { M } from './mesh.js'
import { TAU, pose } from './math.js'
import { slide, swings } from './columpios.js'
import { ribbon } from './suelo.js'
import { arboles, cartel, flores, isla, pergola, plaza, rueda, senda, solado, visita } from './plazas.js'
import { carabineros, naveros } from './plazas-plan.js'

const mar=0x2186a7,coral=0xdb573d,crema=0xffe6b5,madera=0x994e28,ocre=0xc48e45

// Un barco de muelles. El casco se estrecha en ambas puntas y cada
// uno de los dos asientos tiene un asidero y un par de estribos.
function barca({m,at,rect},x,z,a){
  at(x,z,a,()=>{
    for(const s of [-1,1]){
      for(let j=0;j<20;j++){
        const punto=k=>[s*.515+.104*Math.cos(k*TAU/5),.016+.019*k,.104*Math.sin(k*TAU/5)]
        m.tube(punto(j),punto(j+1),.027,.027,0x243f56,M.metal,5,false)
      }
      const u=s*.537
      m.box(u,.538,0,.421,.079,.477,crema,M.plaster)
      m.tube([u,.332,-.43],[u,.332,.43],.048,.048,coral,M.rubber,7)
      m.tube([u*.5,.763,-.39],[u*.5,.763,.39],.035,.035,crema,M.metal,7)
      for(const d of [-1,1])m.post(u*.5,.481,.174*d,.312,.032,coral,M.metal,6)
      const p=(u,v)=>[u,v,s*(.259-.079*u*u)]
      const l=p(-1.17,.816),r=p(1.17,.816),c=p(0,.52),b=p(-.822,.371),d=p(.822,.371)
      m.tri(l,b,c,mar,M.plaster)
      m.tri(r,d,c,mar,M.plaster)
      m.tri(b,c,d,mar,M.plaster)
      for(const t of [-1,1])m.tube(c,p(1.17*t,.816),.034,.034,coral,M.metal,6)
      m.tube(l,p(.027,.897),.022,.022,mar,M.metal,6)
      m.tri([0,1.272,s*.025],[.316,1.145,s*.025],[0,1.059,s*.025],coral,M.cloth)
    }
    m.tube([0,.508,0],[0,1.304,0],.035,.035,crema,M.metal,6)
  })
  rect(x,z,2.185,.643,1.193,a)
}

function parqueNaveros(site,borde){
  const {m,tree}=site
  solado(site,borde,0xcdb795,M.dirt)
  // El brazo de la L enlaza la entrada de Louis Braille con San Miguel.
  senda(site,[[-16.091,13.61],[-10.62,13.91],[7.74,16.02],[16.4,17.41],[49.663,20.7]],3.6)
  senda(site,[[8.26,16.23],[8.95,9.01],[8.23,-4.43],[7.28,-24.29]],3.34,0xe9ceae,M.paving,.054)
  senda(site,[[-11.193,13.77],[-11.737,-2.852],[-11.937,-17.522],[7.67,-18.942]],3.048)
  const juegos=[[-8.37,-14.6],[3.22,-15.31],[5.16,-12.927],[5.847,8.398],[3.862,11.081],[-7.144,10.031],[-9.066,7.939],[-9.225,-12.7]]
  solado(site,juegos,0x41918f,M.rubber,.066)
  ribbon(site,juegos,.176,0xd1c4a4,M.marble,.084,true)
  for(const [x,z,r,d,col] of [[-2.777,-9.613,5.576,3.951,mar],[1.41,-1.43,3.693,5.458,ocre],
    [-4.02,4.017,3.706,4.075,0xb94c3e]]){
    solado(site,rueda(x,z,r,22,d),col,M.rubber,.077)
  }
  const ola=Array.from({length:24},(_,i)=>[-1.42+.951*Math.cos(i*.79),-6.64+i*.683])
  ribbon(site,ola,.259,crema,M.rubber,.088)
  swings(site,-2.557,-9.821)
  slide(site,1.852,-3.22,{turn:-.044,floor:.077,slats:true})
  barca(site,-4.063,4.067,-.186)
  // Postes de equilibrio a tres alturas, en el remate de la zona de goma.
  for(let i=0;i<5;i++){
    const x=1.481+Math.sin(i*.65)*2.003,z=4.391+.902*i
    const h=.231+.082*(i%3)
    m.post(x,site.h(x,z)+.043,z,h,.214,madera,M.iroko,10)
    m.post(x,site.h(x,z)+h,z,.091,.239,i%2?crema:mar,M.rubber,10)
    site.prop(x,z,.237,h+.103)
  }
  for(const [x,z,turn] of [[-9.78,-10,1.571],[-9.78,-3.5,1.571],[-9.67,4,1.571],
    [6.409,-10.11,-1.571],[6.58,-4.85,-1.571],[6.89,5,-1.571],[-4.8,11.986,.067]])
    tree(x,z,'bench',.84,turn)
  cartel(site,1.576,11.891,.084,'JOSÉ MIGUEL','NAVEROS',mar)
  for(let i=0;i<6;i++){
    const z=-19.73+i*6.002
    arboles(site,[[-14.64,z,7.62+i*.41],[10.911,z-.29,7.918,'palm']])
  }
  arboles(site,[[-8.82,-20.873,7],[-2.06,-21.273,8.72],[4.321,-21.975,8.828]],'extendida')
  for(let j=0;j<=9;j++){
    const x=-13.63+j*6.695
    arboles(site,[[x,20.182+x*.068,7.52+1.013*(j%3)]],j%4?'redonda':'jacaranda')
    if(j>=5)arboles(site,[[x,13.712+x*.056,8.822]],'extendida')
    if(j%2===0)tree(x+2.286,19.818+x*.068,'bench',.84,.086)
  }
  for(const [x,z] of [[-9.72,10.64],[6.618,-16.962],[-9.81,-16.068],[16.441,19.683],[34.537,21.671]])tree(x,z,'lamp',4.982)
  flores(site,[-8.953,-19.45],[4.029,-20.23],coral)
  flores(site,[18.09,14.18],[29.21,14.87],0xffcc66)
  visita(site,'San Miguel','Naveros','Plaza José Miguel Naveros',[8.554,12.359],[-2.051,-1.314],.023,11.41,
    ['Parque de San Miguel','Juegos de Louis Braille'])
}

function jardinCarabineros(site,borde){
  const {m,tree}=site
  solado(site,borde,0xe1ccad)
  const arco=[[9.33,-10.937],[13.828,-7.123],[15.412,-3.863],[15.691,-.172],
    [14.796,2.796],[10.864,7.651],[9.349,11.32],[8.62,15.65]]
  senda(site,arco,2.393,0xefddb6,M.tile,.046,0xb86643)
  isla(site,[[6.46,-6.947],[6.78,13.745],[7.908,9.796],[9.96,5.232],[12.197,2.823],[13.739,.78],
    [13.279,-3.483],[11.396,-6.128],[8.728,-7.578]])
  isla(site,[[13.683,-9.86],[16.61,-6.443],[17.449,-2.91],[17.641,.22],[16.78,3.621],[13.471,7.404],
    [11.77,10.738],[10.73,14.403],[12.166,14.636],[14,10.215],[16.868,7.527],[20.418,5.49],[22.87,-9.912]])
  flores(site,[8.529,-6.531],[12.79,-2.777],0xf1ad42)
  flores(site,[20.01,4.868],[21.253,-8.378],0xe78498)
  arboles(site,[[9.1,-3.3,9.28],[8.145,3.86,8.72],[18.89,1.978,9.522],[19.344,-5.216,7.56]],'extendida')
  // La diagonal de la plantación existente deja una galería cubierta
  // entre la zona de descanso y el paso que da al paseo marítimo.
  const centro=[-9.715,4.198]
  isla(site,[[-9.445,-1.373],[-15.04,5.143],[-9.705,9.946],[-4.268,3.46]],0x98a767)
  for(let i=0;i<7;i++){
    const x=centro[0]+Math.cos(i*TAU/7)*2.867,z=centro[1]+Math.sin(i*TAU/7)*2.612
    tree(x,z,'palm',6.345+(i%3)*1.319)
  }
  pergola(site,-8.68,-6.23,.005,4)
  for(let k=0;k<4;k++)tree(-13.389+3.211*k,-6.936,'bench',.84,Math.PI)
  for(let k=0;k<5;k++)tree(-20.686+k*6.331,11.879+k*.27,'bench',.84,.034)
  for(const [x,z,h] of [[-18.42,-7.23,9.75],[-20.247,.247,7.91],[-20,8.12,8.392],[2.491,-6.13,8.376],
    [-1.12,5.15,7.669],[3.086,11.529,8.717]])arboles(site,[[x,z,h]],'jacaranda')
  for(const x of [-18.239,.17]){
    const z=-2.726
    tree(x,z,'lamp',4.718)
    for(let i=0;i<4;i++)m.at(pose(...site.on(x,z,.034),i*Math.PI/2),()=>{
      m.box(0,0,.748,1.521,.096,.076,0xce7e56,M.marble)
    })
  }
  cartel(site,19.971,10.447,1.202,'CARABINEROS','EL ZAPILLO',0x327798)
  visita(site,'El Zapillo','Carabineros','Plaza de Carabineros',[4.601,8.371],[-11.241,-3.471],-.045,10.08,
    ['Pérgola de Carabineros'])
}

export function* jardinesSanMiguel(world){
  plaza(world,naveros,parqueNaveros,61)
  yield
  plaza(world,carabineros,jardinCarabineros,35)
  yield
}
