import { letters } from './lettering.js'
import { inside, pose } from './math.js'
import { M } from './mesh.js'
import { paving, ribbon } from './suelo.js'
import { shop } from './tiendas.js'
import { panel } from './viviendas.js'

const blanco=0xf9f8f2,arena=0xefe9d9,perfil=0xb3bab8,tinta=0x233640,azul=0x005888
const cobre=0xaf5930,verde=0x006a58,oeste=Math.PI/2,nivel=.067
const texto=(m,msg,x,y,z,w,h,color=blanco)=>letters(m,msg,[x,y,z],[1,0],w,h,color,null,M.backlit)

// Conservar la cota de cada una de las seis puertas. En el plano
// incluido la esquina del café está más alta que las dársenas.
function solado(m,s){
  const {city,p,h,y,a,escala,puntos}=s
  const inicio=puntos.findIndex(([u,v])=>u< -12 && v> -7)
  const borde=[[0,45.24],[0,-4],[-11.8,-4],[-11.8,-5.75],...puntos.slice(inicio)]
  const site={m,on:s.on}
  paving(site,borde,0xcbc8bb,M.porcelain,nivel,.938,[],2.784)
  city.addStep(...p(-14,28),38*escala,74*escala,a,y,(x,z)=>{
    const u=x/escala-14,v=z/escala+28
    return inside(u,v,borde)?h(u,v)+nivel:null
  })
  for(const [u,v] of [[-21.061,-19.79],[-8.35,-7.24]]){
    const path=[[u,1.36],[v,48.663]]
    ribbon(site,path,.344,0xe3c68d,M.tactile,nivel+.031)
  }
  for(const [u,x,v] of [[-31.29,-.46,1.31],[-19.79,3.349,48.663]])
    ribbon(site,[[u,v],[x,v]],.338,0xe3c68d,M.tactile,nivel+.043)
}

// Las cabinas de expedición forman dos baterías. Entre ambas quedan
// libres la salida central del vestíbulo y la circulación trasera.
function taquillas(m,s,inicio,fin,num){
  const z=(inicio+fin)/2,w=fin-inicio,x=-4.741,paso=w/7
  s.solid(x+1.232,z,2.966,w,3.86)
  const y=s.h(x,z)+nivel
  m.at(pose(x,y,z,oeste),()=>{
    m.box(0,1.346,-1.303,w,3.986,2.527,arena,M.plaster,false)
    m.box(0,3.373,-1.077,w+.081,.17,3.112,perfil,M.metal)
    m.box(0,2.831,.027,w,.703,.136,tinta,M.metal)
    for(let i=0;i<7;i++){
      const u=(i-3)*paso
      const color=i<2?azul:i<4?cobre:verde
      panel(m,u,2.542,.112,paso-.061,.563,color,M.metal)
      texto(m,String(i+num).padStart(2,'0'),u,2.83,.129,paso-.15,.635)
      panel(m,u,.939,.017,paso-.107,1.575,0x354f60,M.window)
      panel(m,u,2.266,.071,paso-.117,.069,perfil,M.metal)
      m.box(u,.914,.135,paso-.112,.102,.492,0xf5ebd7,M.marble)
      panel(m,u+.462,1.064,.097,.526,.338,0xe1e5d6,M.plaster)
      for(let j=0;j<3;j++)
        panel(m,u+.462,1.131+j*.086,.106,j===2?.416:.312,.027,azul,M.metal)
      m.box(u-paso*.5,1.178,.038,.084,2.638,.157,perfil,M.metal,false)
    }
    m.box(w*.5,1.178,.038,.084,2.638,.157,perfil,M.metal,false)
    m.box(0,.154,.011,w,.363,.129,tinta,M.metal,false)
    panel(m,0,3.167,.107,w-.159,.053,0xffe6b1,M.lamp)
    panel(m,0,1.689,-2.576,w-.112,.068,azul,M.metal)
  })
}

// Bancada en ménsula de cuatro plazas, con chapa doblada en el asiento.
export function bancada(m,s,x,z,vuelta,color){
  const h=s.h(x,z)+nivel
  s.solid(x,z,2.716,.749,1.14,vuelta)
  m.at(pose(x,h,z,vuelta),()=>{
    m.box(0,.314,0,2.471,.118,.098,perfil,M.metal)
    for(const lado of [-1,1]){
      m.box(lado*.927,.126,0,.123,.601,.215,tinta,M.metal,false)
      m.box(lado*.927,.042,0,.157,.142,.544,tinta,M.metal,false)
    }
    const perfilSilla=[[-.354,1.018],[-.231,.559],[-.147,.454],[.26,.482],[.309,.426]]
    for(let k=0;k<4;k++){
      const u=.672*(k-1.5)
      for(let i=1;i<perfilSilla.length;i++){
        const [v,y]=perfilSilla[i-1],[q,r]=perfilSilla[i]
        m.quad([u-.283,y,v],[u-.283,r,q],[u+.283,r,q],[u+.283,y,v],color,M.metal)
      }
    }
    for(const u of [-1.33,0,1.33]){
      m.box(u,.523,-.113,.056,.415,.077,perfil,M.metal)
      m.box(u,.72,-.028,.058,.072,.417,perfil,M.metal)
    }
  })
}

function letrero(m,s,x,z,y,w,a,nombre,vuelta){
  const girado=a!==0
  s.techo(x,z,girado?.19:w,girado?w:.19,y-.436)
  m.at(pose(x,y,z,a),()=>{
    for(const k of [-1,1])m.box(k*w*.408,(7.24-y)*.5,0,.035,7.24-y,.035,tinta,M.metal)
    m.box(0,0,0,w,.872,.189,0x1d343e,M.metal)
    m.box(0,-.418,0,w,.056,.201,0xc28b47,M.metal)
    texto(m,nombre,0,0,.107,w-.23,.683)
    m.at(pose(0,0,0,Math.PI),()=>texto(m,vuelta,0,0,.107,w-.23,.683))
  })
}

function comercios(m,s){
  // El café de la plaza tiene un segundo frente hacia la galería.
  // Disponer cada local a su cota para salvar la pendiente de la sala.
  for(const [z,title,kind,seed] of [[9,'PRENSA','store',164],[16,'VIAJES','office',95],
    [32,'REGALOS','decor',73],[42.28,'CAFÉ ESTACIÓN','cafe',313]]){
    const x=-25.634,w=kind==='cafe'?7.782:5.927,h=s.h(x,z)+nivel
    s.solid(x-1.519,z,3.169,w,3.591)
    m.at(pose(x,h,z,-oeste),()=>{
      m.box(0,1.457,-1.499,w,4.189,3.061,arena,M.plaster,false)
      shop(m,{kind,title,seed},w,3.445,true)
      m.box(0,3.516,-1.281,w+.147,.123,3.223,perfil,M.metal)
    })
  }
}

export function vestibulo(m,s){
  solado(m,s)
  s.solid(-5.892,-4.253,11.851,.517,7.24)
  m.at(pose(-5.892,0,-4.012),()=>{
    m.box(0,3.27,-.23,11.851,7.94,.459,arena,M.plaster,false)
    shop(m,{kind:'office',title:'INFORMACIÓN',seed:407},7.349,3.375,true)
  })
  taquillas(m,s,4.59,22.335,1)
  taquillas(m,s,27.623,44.806,8)
  comercios(m,s)
  for(const z of [8.12,15.863,29.61,38.44]){
    bancada(m,s,-23.648,z,-oeste,0x426585)
    bancada(m,s,-10.433,z,oeste,0x648c9b)
  }
  letrero(m,s,-14.932,5.697,3.921,7.124,0,'SALIDA · TAXIS','TAQUILLAS · TRENES')
  letrero(m,s,-14.932,45.742,4.752,7.124,0,'TAQUILLAS · SALIDA','ANDENES')
  letrero(m,s,-5.637,25.062,3.765,5.163,oeste,'DÁRSENAS','VESTÍBULO')
  letrero(m,s,-14.855,19.549,4.025,7.76,0,'INFORMACIÓN · TAXIS','CAFÉ · DÁRSENAS')
  for(const x of [-21.26,-8.332]){
    m.box(x,7.163,24.008,.531,.142,51.363,perfil,M.metal)
    for(let j=0;j<12;j++)m.box(x,7.074,.744+j*4.288,.336,.061,2.232,0xffefc8,M.lamp)
  }
}
