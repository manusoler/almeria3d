import { M } from './mesh.js'
import { offset, TAU } from './math.js'
import { nozzle } from './familias.js'
import { arboles, cartel, flores, plaza, rueda, senda, solado, visita } from './plazas.js'
import { ribbon } from './suelo.js'

const piedra=0xf0dcbd,ocre=0xc17b53,azul=0x187577
const plan={
  real:[1767.07,672.65,-.118],
  local:[...offset([1768,671],7.121,15.679,-.118),-.118],
  borde:[[20.713,-25.156],[-21.748,-23.083],[-22.739,29.664],[17.321,31.325],[19.472,15.23]],
  reducido:[[-14.844,-13.297],[13.769,-13.223],[15.948,12.137],[11.816,18.655],[-16.34,17.947]]
}

// El claro de la ortofoto deja ver el borde circular del vaso. Las dovelas,
// la cerámica y el dibujo de las salidas interpretan ese contorno en detalle.
function fuente({city,m,h,p,y,prop}){
  const cota=h(0,0),r=1.96,n=36
  const punto=(i,a,b)=>[a*Math.cos(i*TAU/n),cota+b,a*Math.sin(i*TAU/n)]
  m.post(0,cota-.116,0,.574,r-.041,0xc9ac8b,M.ashlar,n)
  m.post(0,cota+.451,0,.023,r-.187,0x68bbbd,M.water,n)
  for(let i=0;i<n;i++){
    const cara=(a,b,c,d,tono,mat=M.marble)=>m.quad(punto(i,a,b),punto(i+1,a,b),
      punto(i+1,c,d),punto(i,c,d),tono,mat)
    cara(r-.266,.441,r-.266,.611,azul,M.tile)
    cara(r-.266,.611,r-.226,.663,piedra)
    cara(r-.226,.663,r+.056,.663,i%3?piedra:0xdfbe90)
    cara(r+.056,.663,r+.069,.544,0xd7b88c)
    cara(r+.069,.544,r-.024,.502,0xb89569)
    cara(r-.024,.502,r-.024,.278,i%2?azul:0x57a4a1,M.tile)
    cara(r-.024,.278,r+.014,.21,piedra)
    if(i%6)continue
    const chorro=t=>punto(i,.412+t*1.024,.907+.784*t-1.21*t*t)
    m.tube(punto(i,.263,.911),chorro(0),.052,.043,0xba9655,M.metal,6)
    for(let j=0;j<6;j++)m.tube(chorro(j/6),chorro((j+1)/6),.028,.018,0xd4eef3,M.jet,5,false)
    m.ellipsoid(...chorro(1),.093,.031,.083,0xc1f1f3,M.jet,6,3)
  }
  m.post(0,cota+.445,0,.256,.458,azul,M.tile,18,.312)
  m.post(0,cota+.695,0,.277,.273,0xe4ccab,M.marble,18,.324)
  m.post(0,cota+.969,0,.093,.379,piedra,M.marble,18,.302)
  nozzle(m,0,cota+1.061,0,1.363,89,y)
  prop(0,0,r+.069,1.072)
  const [x,z]=p(0,0)
  ;(city.fuentesBarrio??=[]).push({x,z,index:89})
}

function umbria(site,real){
  const {tree}=site
  // Las palmeras y árboles ya presentes quedan en pie. El paso central
  // gira unos metros para dejar libres sus alcorques y rodear la fuente.
  if(real){
    arboles(site,[[-14.27,-15.521,11.413],[12.25,-14.345,11.392],[-14.6,10.951,10.28],
      [7.738,19.147,11.461],[-5.165,19.48,10.821],[12.488,6.472,10.131]],'extendida')
    arboles(site,[[-10.19,7.728,8.514],[-5.931,-13.469,8.915],[1.347,-16.461,9.832]],'jacaranda')
  }else{
    arboles(site,[[-10.845,-8.634,10.629],[.446,-10.362,8.966],[10.207,-9.235,10.272],
      [-9.714,7.663,10.285],[2.605,10.561,9.937],[10.633,9.331,10.976]],'extendida')
    arboles(site,[[4.04,-6.291],[5.711,6.123],[-11.174,-2.576],[-9.563,14.946]],'palm',8.75)
    arboles(site,[[10.717,-2.618],[8.013,15.716],[-5.481,12.477]],'jacaranda',8.13)
  }
  const bancos=[[-7.728,-.964,Math.PI],[-8.26,3.368,0],[6.862,3.463,0],
    [11.314,-.779,Math.PI],[3.507,-4.864,Math.PI],[.934,5.654,0]]
  for(const [x,z,a] of bancos){
    const l=x-1.193,r=x+1.193,frente=z+(a?1.091:-1.091),fondo=z+(a?-.535:.535)
    solado(site,[[l,frente],[l,fondo],[r,fondo],[r,frente]],piedra,M.paving,.031)
    tree(x,z,'bench',.881,a)
  }
  for(const [u,v] of [[-5.597,-1.34],[6.242,-1.324],[-6.27,5.212],[5.873,4.659]])
    tree(u,v,'lamp',5.164)
  if(real)for(const [u,v,a] of [[-9.014,11.919,-1.57],[5.47,12.476,1.44],[-1.402,-13.642,1.59]])
    tree(u,v,'bench',.881,a)
  for(const [x,z,s] of [[-11.064,-2.046,-1],[-6.617,4.74,1],[4.533,-5.921,-1],[7.217,4.346,1]])
    flores(site,[x,z],[x+2.493,z+.587*s],s>0?0xe4ba53:0xd25961)
}

function jardin(site,borde){
  const {city,p}=site,real=city.survey
  solado(site,borde,0x7d9952,M.grass,.009)
  ribbon(site,borde,.223,0xe9dcc9,M.ashlar,.023,true,.029)
  const paseo=(p,ancho,cota)=>senda(site,p,ancho,piedra,M.paving,cota,ocre)
  paseo([[real?-22.31:-15.49,.924],[-8.76,1.198],[8.074,1.358],[real?19.825:15.039,1.084]],3.238,.047)
  paseo(real?[[-4.838,-23.914],[-4.166,-11.296],[-4.656,-6.614],[-2.473,-1.197]]:
    [[-3.654,-13.344],[-3.861,-9.679],[-2.834,-2.204]],2.672,.059)
  paseo(real?[[-1.63,3.11],[-2.187,8.811],[-1.58,15.819],[-4.983,24.673],[-5.012,30.42]]:
    [[-1.63,3.11],[-2.867,8.27],[-1.936,18.432]],2.871,.057)
  if(real){
    paseo([[17.836,22.386],[8.91,23.109],[.412,21.19],[-21.93,19.529]],2.789,.04)
    paseo([[11.833,-24.746],[11.227,-6.277],[10.235,1.684]],2.652,.055)
  }
  solado(site,rueda(0,0,5.476,36),0xf1d3ad,M.tile,.074)
  for(const r of [2.611,5.282])ribbon(site,rueda(0,0,r,36),.174,ocre,M.tile,.091,true)
  fuente(site)
  umbria(site,real)
  cartel(site,real?-18.147:-10.423,3.688,Math.PI,'PLAZA ALBAIDA','CORTIJO GRANDE')
  visita(site,'Cortijo Grande','Albaida','Fuente de la plaza Albaida',[real?-7.943:-8.363,1.56],[.071,.041],
    -.057,15.648,['Marina Española','jardines de Albaida'],real?p(-26.213,11.31):undefined)
}

export function plazaAlbaida(world){
  plaza(world,plan,jardin,42,255)
}
