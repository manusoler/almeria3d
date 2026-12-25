import { M, UP } from './mesh.js'
import { offset, TAU } from './math.js'
import { letters } from './lettering.js'
import { ribbon } from './suelo.js'
import { arboles, cartel, flores, plaza, rueda, senda, solado, visita } from './plazas.js'
import { adolfo } from './plazas-plan.js'

// La rosa forma parte del pavimento. El norte coincide con -Z del mundo
// aunque cambie la orientación de la parcela del parque.
function rosa(site,x,z,r){
  const {m,a,on}=site
  const mar=0x1e6e7c,costa=0xb85839,caliza=0xf5dfb8
  const q=(t,d,h=.102)=>on(...offset([x,z],0,-r*d,t-a),h)
  solado(site,rueda(x,z,r,48),caliza,M.marble,.084)
  for(const [d,c] of [[.983,mar],[.78,costa],[.597,mar]])
    ribbon(site,rueda(x,z,r*d,48),r*.034,c,M.tile,.095,true)
  for(let i=0;i<16;i++){
    const t=i*TAU/16,l=i%2?.498:i%4?.658:.761
    for(const s of [-1,1]){
      m.tri(q(t,0),q(t,l),q(t+s*TAU/32,.296),s<0?mar:costa,M.tile,UP)
      m.tri(q(t,l),q(t+s*TAU/32,.296),q(t+s*TAU/32,.353),s<0?0x194651:0xcf7a55,M.tile,UP)
    }
    if(i%4)continue
    const [u,,v]=q(t,.882)
    letters(m,'NESO'[i/4],null,null,r*.115,r*.126,mar,
      (dx,dy)=>on(...offset([u,v],dx,-dy,t-a),.122))
  }
}

function pradera(site,borde){
  const {city,tree}=site,grande=city.survey
  const sx=grande?1:.75,sz=grande?1:.36
  const p=(u,v)=>[u*sx,v*sz]
  const traza=camino=>camino.map(([u,v])=>p(u,v))
  solado(site,borde,0x899e54,M.grass,.009,3.664)
  const arena=0xe6cf9e,franja=0xc89971
  // El paseo central se abre en una explanada hacia la avenida. Dos
  // trazados en curva la enlazan con el andén arbolado de poniente.
  const largos=[
    [[16.1,-86.62],[16.36,-47.18],[17.71,-13.919],[20.269,-4.711],[31.934,12.113],
      [40.083,28.093],[44.316,39.377],[47.234,86.095]],
    [[-27.53,-88.73],[-20.62,-78.391],[-18.623,-72.504],[-18.82,-66.42],[-24.113,-56.646],
      [-28.134,-46.76],[-29.894,-36.754],[-29.701,-21.027],[-26.853,-10.751],[-22.92,-3.284],
      [-18.651,.86],[-13.139,3.689],[7.661,2.964],[26.54,8.64]],
    [[-48.549,15.854],[-37.766,10.122],[-27.018,6.69],[-13.139,3.689]],
    [[-30.688,64.712],[-19.644,58.497],[-5.199,49.418],[3.214,42.736],[9.037,35.702],
      [13.095,29.241],[18.569,23.72],[25.714,20.22]]
  ]
  for(const [i,t] of largos.entries())senda(site,traza(t),i===0?grande?7.334:4.7:grande?3.326:2.518,
    arena,M.dirt,.026+i*.009,franja)
  if(grande)senda(site,[[-9.758,-85.35],[-13.524,-77.184],[-15.553,-71.38],[-18.82,-66.42]],3.06,
    arena,M.dirt,.053,franja)
  solado(site,traza([[20.439,2.618],[38.526,-6.14],[54.888,-1.34],[53.826,12.238],[49.948,30.612],
    [42.826,44.56],[30.13,30.157],[24.634,26.057],[20.34,22.228],[19.1,14.478]]),arena,M.dirt,.063)
  const [x,z]=p(41.45,-.822)
  solado(site,rueda(x,z,grande?13.64:7.924,40),0xe5ccac,M.paving,.073)
  ribbon(site,rueda(x,z,grande?12.083:7.146,40),.26,0xcd815f,M.tile,.087,true)
  rosa(site,x,z,grande?7.51:4.316)
  for(let i=0;i<8;i++){
    const t=TAU*(i+.54)/8
    if(i===2 || i===3)continue
    const r=grande?10.682:6.251
    tree(x+r*Math.cos(t),z+r*Math.sin(t),'bench',.892,t-Math.PI/2)
    tree(x+r*Math.cos(t+.341),z+r*Math.sin(t+.341),'lamp',5.417)
  }
  for(const [u,v,a] of [[-33.142,-35.546,1.485],[-25.419,-13.152,-1.128],[-9.098,6.236,.042],
    [13.797,-32.512,1.584],[18.752,-58.162,-1.563],[-7.431,47.73,.928],[42.391,60.296,1.544]]){
    tree(...p(u,v),'bench',.86,a)
  }
  if(grande){
    for(let i=0;i<14;i++){
      const v=-83.411+10.133*i
      arboles(site,[[-46.236+i*.366,v,8.86+site.rng()*2.9]],i%2?'redonda':'extendida')
    }
    for(let i=0;i<7;i++)arboles(site,[[-16.957+8.8*i,78.29+i*.676]],'extendida',9.71)
  }
  arboles(site,traza([[-39.12,-80.166],[-32.024,-65.823],[-36.16,-46.743],[-37.761,-18.54],
    [-39.602,-8.512],[-21.45,-43.27],[-14.279,-58.32],[-13.861,-9.613],[-26.674,24.614],
    [-19.821,36.16],[-16.527,19.316],[-7.392,24],[4.981,14.254],[11.177,49.803],
    [5.67,63.26],[21.21,60.37],[34.116,48.458],[35.761,64.613],[5.075,-64.589],
    [3.571,-38.749],[4.891,-16.679],[25.88,-55.425],[26.741,-31.648],
    [43.241,-67.964],[42.464,-39.893],[53.05,-28.02],[-30.798,50.747]]),'redonda',grande?8.673:6.67)
  for(const [i,v] of [-62.124,-35.49,-12.068,19.868,51.57,77.605].entries()){
    const u=i<3?16.436:i===3?32.8:46.34
    tree(...p(u+(i%2?5.773:-5.87),v),'lamp',6.572)
    arboles(site,[[...p(u+(i%2?-6.886:7.375),v),9.35]],'palm')
  }
  flores(site,p(-13.383,9.71),p(-1.928,10.36),0xf09641)
  flores(site,p(-2.024,-4.594),p(9.659,-4.765),0xee5379)
  cartel(site,...p(27.714,-7.77),-.216,'PARQUE','ADOLFO SUÁREZ')
  visita(site,'Vega de Acá','Adolfo','Paseos del parque Adolfo Suárez',p(-29.546,-21.377),p(-26.271,-56.62),
    -.053,16.566,['pradera','paseos de la Vega'])
  visita(site,'Vega de Acá','Rosa','Rosa de los vientos',p(39.321,grande?13.647:23.886),[x,z],.234,13.553,
    ['plaza del parque Adolfo Suárez','brújula','mosaico'])
}

export function parqueAdolfo(world){
  return plaza(world,adolfo,pradera,world.city.survey?117:68,355)
}
