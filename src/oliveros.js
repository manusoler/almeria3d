import { M, UP } from './mesh.js'
import { TAU } from './math.js'
import { nozzle } from './familias.js'
import { mixedSwings, slide } from './columpios.js'
import { ribbon } from './suelo.js'
import { arboles, cartel, flores, isla, plaza, rueda, senda, solado, visita } from './plazas.js'
import { oliveros } from './plazas-plan.js'

const granito=0xc6b4aa,ocre=0xc48756,claro=0xe6d6c7,verde=0x5d843b

function fuente(site,x,z){
  const {m,h,y,prop,p}=site
  const r=4.46,n=40,agua=h(x,z)+.648
  // El agua queda a nivel aunque el anillo de grava siga la pendiente.
  const q=(i,radio,t)=>[x+radio*Math.cos(i*TAU/n),agua+t,z+radio*Math.sin(i*TAU/n)]
  solado(site,rueda(x,z,r+.716,n),0x92603e,M.dirt,.079)
  prop(x,z,r+.693,.798)
  m.post(x,agua-.862,z,.842,r,granito,M.ashlar,n)
  m.post(x,agua-.024,z,.026,r-.212,0x68cadd,M.water,n)
  for(let i=0;i<n;i++){
    const tramo=(a,b,c,d,tono)=>m.quad(q(i,a,b),q(i+1,a,b),q(i+1,c,d),q(i,c,d),tono,M.marble)
    tramo(r+.091,-.064,r+.091,.092,0xb4a097)
    tramo(r+.091,.092,r-.257,.092,i%2?granito:0xd3c0ac)
    tramo(r-.257,.092,r-.257,-.039,0xad9891)
    const u=q(i,r+.658,-.053),v=q(i+1,r+.658,-.053)
    m.tube(u,v,.026,.026,0x798486,M.metal,5,false)
    for(let k=0;k<3;k++){
      const [a,b,c]=q(i+k/3,r+.658,-.052)
      m.tube([a,h(a,c),c],[a,b,c],.016,.016,0x788783,M.metal,4,false)
    }
    if(i%2)continue
    // Chorros radiales y un grupo de surtidores verticales en el centro.
    const arco=t=>q(i,r-.576-1.833*t,.023+2.886*t*(1-t))
    for(let j=0;j<7;j++)m.tube(arco(j/7),arco((j+1)/7),.019,.022,0xd1f2f4,M.jet,5,false)
    const [a,b,c]=arco(0)
    m.post(a,b-.041,c,.065,.044,0xb4b69e,M.metal,6)
    const [u0,,v0]=arco(1)
    m.ellipsoid(u0,agua+.014,v0,.181,.036,.152,0xc0ebe9,M.jet,6,3)
    const [u1,,v1]=q(i+.5,r+.391,0)
    m.ellipsoid(u1,h(u1,v1)+.181,v1,.372,.204,.331,i%8?verde:0x888d3d,M.grass,7,3)
  }
  for(let j=0;j<8;j++){
    const [a,b,c]=q(5*j,.977,.013)
    nozzle(m,a,b,c,1.249,13+j,y)
  }
  nozzle(m,x,agua+.011,z,2.184,12,y)
  const [u,v]=p(x,z)
  ;(site.city.fuentesBarrio??=[]).push({x:u,z:v,index:12})
}

function zonaInfantil(site){
  const {m,on,tree}=site
  const suelo=[[-44.65,18.652],[-45.794,20.39],[-45.52,32.37],[-44.35,33.928],
    [-28.329,33.83],[-26.852,25.622],[-33.589,18.373]]
  solado(site,suelo,0xd59467,M.rubber,.077)
  ribbon(site,suelo,.216,claro,M.marble,.096,true)
  solado(site,rueda(-39.25,22.69,5.707,24,3.719),0x349eaa,M.rubber,.087)
  solado(site,rueda(-33.34,28.739,5.162,24,4.39),0x72a846,M.rubber,.087)
  mixedSwings(site,-39.62,22.368,0x346683,0xb66133,.087)
  slide(site,-34.127,27.832,{turn:-1.394,floor:.087})
  const r=2.69
  for(let i=0;i<8;i++){
    const u=-40.66+Math.cos(i*TAU/8)*r,v=29.54+Math.sin(i*TAU/8)*r
    const q=(dx,dz)=>on(u+dx,v+dz,.101)
    m.quad(q(-.42,.42),q(.42,.42),q(.42,-.42),q(-.42,-.42),i%2?0x286a84:0xffe6ad,M.rubber,undefined,UP)
  }
  for(const z of [21.535,25.85,30.526])tree(-47.331,z,'bench',.84,Math.PI*.5)
  cartel(site,-30.33,20.391,2.274,'OLIVEROS','ZONA DE JUEGO',0x327589)
}

function parterres(site,largo){
  const {tree}=site
  const oeste=largo?-66:-49.7,este=largo?26.4:22.3
  isla(site,[[-44.19,-17.083],[-11.193,-16.771],[-10.192,-8.631],[-11.701,-5.51],[-15.46,-5.187],
    [-38.211,-5.364],[-39.5,-8.209],[-45.162,-12.34]])
  isla(site,[[3.121,-17.214],[este-1.09,-17.514],[este-1.23,-4.891],[11.367,-4.856],[8.501,-9],
    [6.164,-11.138],[2.943,-13.271],[2.167,-15.473]])
  isla(site,[[-21.475,1.963],[-21.123,7.452],[-15.911,12.827],[-4.627,13.419],[-3.211,10.135],
    [-5.633,8.205],[-9.721,5.47],[-11.242,.622],[-19.882,.582]])
  isla(site,[[-32.288,13.002],[-39.999,12.896],[-43.812,11.878],[-44.113,7.884],[-43.46,6.17],
    [-42.553,5.398],[-28.237,4.794],[-26.984,7.198],[-27.984,9.888]])
  isla(site,[[10.332,12.561],[este-.647,12.191],[este-.647,.37],[11.61,.377],[5.581,8.646]])
  flores(site,[-35.401,-6.212],[-16.29,-6.214],0xeea096)
  flores(site,[12.748,-6.143],[este-2.52,-6.616],0xffda41)
  flores(site,[-14.157,11.961],[-5.446,12.47],0xd6436a)
  arboles(site,[[-38.918,-12.86,8.74],[-31.64,-11.15,10.327],[-23.822,-12.694,9.003],
    [-16.46,-11.621,10.303],[7.814,-14.108,8.507],[14.322,-10.926,9.253],[19.85,-13.527,9.783]],'extendida')
  arboles(site,[[-39.707,8.522,8.286],[-34.221,7.464],[-29.51,8.006],[-17.411,4.526],[-11.01,8.327],
    [10.513,7.817,8.18],[16.227,4.044,9.566],[19.802,8.529,8.23]],'redonda')
  for(const u of [-36.19,-28.11,-19.02,-11.789])tree(u,-1.333,'bench',.874,.023)
  for(const u of [-37.15,-29.531,-19.948,-11.353])tree(u,18.033,'bench',.874,.047)
  for(const [x,z] of [[-43.332,-7.341],[-23.163,-1.342],[-8.87,4.911],[9.934,-.173],[15.021,-18.9],
    [-23.347,14.18],[-43.671,17.392],[-27.015,21.633]])tree(x,z,'lamp',5.38)
  if(largo){
    for(const z of [-17,.98,19.086,28.468])arboles(site,[[-60.147,z,8.527],[-54.907,z-1.334,6.083]],'jacaranda')
    isla(site,[[-65.107,17.862],[-53.661,18.076],[-52.839,19.071],[-52.09,30.412],[-64.816,30.72]])
    isla(site,[[-65.74,1.01],[-57.632,1.104],[-56.163,4.082],[-51.444,4.121],[-51.601,11.623],[-65.147,12.21]])
    solado(site,rueda(-48.286,-2.047,3.106),0x75864a,M.grass,.059)
    arboles(site,[[-48.286,-2.047,9.735],[-48.226,-16.033,8.625]],'palm')
    isla(site,[[-43.127,41.674],[-39.143,40.628],[-32.217,41.725],[-21.59,39.056],[-9.09,39.302],[-15.612,54.031]])
    arboles(site,[[-35.191,42.037],[-29.471,43.128],[-24.006,45.98],[-18.708,49.57],[-16.769,41.552]],'extendida')
  }
  senda(site,[[oeste,14.452],[-47.227,15.061],[-23.613,16.101],[-.762,15.618],[1.046,8.487]],3.39,claro,M.paving,.032,ocre)
  senda(site,[[-47.227,15.061],[-45.265,4.383],[-41.776,-4.205],[-27.18,-3.591],[-7.685,-3.472],[-5.944,1.465],[1.046,8.487]],
    2.842,claro,M.paving,.041,ocre)
  senda(site,[[1.046,8.487],[10.113,-2.916],[este,-2.73]],3.294,claro,M.paving,.049,ocre)
}

function parque(site,borde){
  const largo=site.city.survey
  solado(site,borde,0xe3c699,M.dirt,.008)
  parterres(site,largo)
  fuente(site,.327,-2.34)
  const outline=rueda(.327,-2.34,7.319,48)
  ribbon(site,outline,.292,ocre,M.marble,.072,true)
  zonaInfantil(site)
  const arriate=[[-16.77,20.45],[-11.879,21.965],[-6.373,19.667],[-6.31,26.06],[-11.403,28.134],
    [-14.14,32.506],[-20.774,32.154],[-21.352,25.098]]
  isla(site,arriate)
  arboles(site,[[-17.197,27.499,9.253],[-10.326,23.047,8.818]],'jacaranda')
  for(const [x,z,a] of [[-3.277,-11.659,Math.PI],[3.598,-11.316,Math.PI],[10.774,3.376,-.697]])
    site.tree(x,z,'bench',.716,a)
  cartel(site,13.614,-.122,1.582,'PARQUE DE','OLIVEROS')
  visita(site,'Oliveros','FuenteOliveros','Fuente del parque de Oliveros',[-.793,9.783],[.56,-2.197],-.057,15.212,
    ['Rafael Alberti','Fuente de Oliveros'])
  visita(site,'Oliveros','JuegosOliveros','Parque infantil de Oliveros',[-25.812,16.397],[-40.354,25.137],.021,12.38)
}

export function parqueOliveros(world){
  return plaza(world,oliveros,parque,81,356)
}
