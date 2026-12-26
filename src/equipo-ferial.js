import { guitar } from './guitarra.js'
import { paño } from './levante-arquitectura.js'
import { pose, TAU } from './math.js'
import { M } from './mesh.js'
import { keyboard } from './teclado.js'

// Instrumentos de la prueba de luces. Toda la geometría se coloca una
// sola vez sobre el suelo de la tarima, sin acciones ni eventos de audio.
const goma=0x161b23,negro=0x252930,gris=0x48515a,acero=0xb3bfc3,laton=0xd2a454
const loneta=0x333944,azul=0x147d84,rojo=0xc34934,marfil=0xffefd9

function pie(m,x,z,h,color=acero,r=.313){
  m.post(x,.069,z,h-.069,.016,color,M.metal,6)
  m.post(x,h*.48,z,.063,.029,goma,M.rubber,6)
  for(let i=0;i<3;i++){
    const a=TAU*i/3,u=x+Math.sin(a)*r,v=z+Math.cos(a)*r
    m.tube([x,.212,z],[u,.023,v],.014,.016,color,M.metal,5,false)
    m.post(u,0,v,.034,.022,goma,M.rubber,5)
  }
}

function bateria(m){
  // Bombo horizontal, con el parche y los aros hacia el público.
  const bomb=(a,b,r,c,mat=M.metal)=>m.tube([0,.31,a],[0,.31,b],r,r,c,mat,20)
  bomb(-.31,.187,.283,azul)
  for(const z of [-.326,.173])bomb(z,z+.03,.293,acero)
  bomb(.204,.209,.266,negro,M.rubber)
  for(let i=0;i<8;i++){
    const a=i*TAU/8,x=Math.cos(a)*.281,y=.31+Math.sin(a)*.281
    m.tube([x,y,-.326],[x,y,.201],.009,.009,acero,M.metal,5,false)
  }
  for(const s of [-1,1]){
    m.tube([s*.23,.233,.124],[s*.377,.005,.176],.014,.014,acero,M.metal,6)
    m.tube([s*.241,.562,.057],[s*.13,.439,.031],.018,.02,acero,M.metal,6)
  }
  for(const [x,y,z,r,h,c] of [[-.19,.568,.021,.157,.234,azul],[.154,.636,.015,.136,.213,azul],
    [-.49,.304,-.354,.203,.342,azul],[.347,.524,-.391,.183,.129,acero]]){
    if(z<0)pie(m,x,z,y,acero,r)
    m.post(x,y,z,h,r,c,M.metal,12)
    m.post(x,y-.009,z,.022,r+.008,acero,M.metal,12)
    m.post(x,y+h-.014,z,.024,r+.008,acero,M.metal,12)
    m.post(x,y+h,z,.012,r,marfil,M.plaster,12)
    for(let i=0;i<5;i++){
      const a=i*TAU/5
      m.post(x+Math.sin(a)*r,y,z+Math.cos(a)*r,h,.009,acero,M.metal,4)
    }
  }
  for(const [x,z,h,r,a] of [[-.749,-.035,.989,.26,.194],[-.355,.295,1.278,.194,.076],
    [.608,.271,1.228,.226,-.169],[.698,-.423,.929,.181,-.091]]){
    pie(m,x,z,h+.073)
    m.at(pose(x,h,z,0,.108,a),()=>{
      m.post(0,0,0,.039,r,laton,M.metal,16,.059)
      m.post(0,.039,0,.019,.062,0xffd18a,M.metal,10,.027)
      if(z<-.4)m.post(0,-.055,0,.024,.064,laton,M.metal,12,r)
    })
  }
  pie(m,0,-.844,.506,acero,.196)
  m.post(0,.498,-.844,.074,.178,goma,M.leather,12)
}

function tecladoEscena(m){
  for(const s of [-1,1]){
    m.tube([-.449*s,.026,.025*s],[.449*s,.972,.025*s],.026,.026,negro,M.metal,6)
    for(const y of [.026,.957])
      m.tube([.441*s,y,-.179],[.441*s,y,.191],.026,.026,negro,M.metal,6)
  }
  m.box(0,1.013,0,1.413,.098,.377,rojo,M.metal)
  m.box(0,1.084,.07,1.416,.062,.243,rojo,M.metal)
  m.box(0,1.119,.061,.874,.017,.156,negro,M.metal)
  for(let i=-6;i<=6;i++)m.post(i*.062,1.128,.074,.018,.014,i%3?gris:marfil,M.rubber,5)
  for(const {x,black} of keyboard){
    if(black)m.box(x,1.094,-.115,.013,.024,.097,goma,M.plaster,false)
    else m.box(x,1.071,-.149,.0216,.023,.174,marfil,M.plaster,false)
  }
}

function amplificador(m,x,y,z,w,h){
  m.box(x,y+h*.5,z,w,h,.455,goma,M.rubber)
  paño(m,x,y+h*.47,z+.235,w-.076,h*.783,loneta,M.cloth)
  for(const s of [-1,1])for(const v of [.064,h-.065])
    m.box(x+s*(w/2-.022),y+v,z+.22,.043,.115,.039,acero,M.metal)
  for(let i=-3;i<=3;i++)
    m.tube([x+i*.062,y+h-.057,z+.226],[x+i*.062,y+h-.057,z+.25],.014,.014,i===3?rojo:acero,i===3?M.lamp:M.metal,6)
}

function cuerdas(m){
  amplificador(m,-.578,.02,-.251,.804,.752)
  amplificador(m,-.578,.772,-.251,.707,.167)
  pie(m,.231,.144,.749,negro,.219)
  for(const s of [-1,1]){
    m.tube([.23,.118,.181],[.23+s*.14,.128,.339],.023,.024,negro,M.rubber,6)
    m.tube([.23,.72,.127],[.23+s*.059,.722,.253],.018,.018,goma,M.rubber,6)
  }
  m.at(pose(.231,.136,.291,0,-.14),()=>guitar(m))
}

function micro(m,x,z){
  pie(m,x,z,1.482,acero,.37)
  m.tube([x-.31,1.321,z+.147],[x+.352,1.586,z-.15],.012,.012,acero,M.metal,6)
  m.tube([x+.251,1.64,z-.215],[x+.44,1.561,z-.109],.023,.018,negro,M.metal,8)
  m.ellipsoid(x+.251,1.64,z-.215,.034,.033,.036,acero,M.metal,8,4)
}

function monitor(m,x,z){
  m.at(pose(x,0,z),()=>{
    for(const s of [-1,1]){
      const r=s*.413
      m.quad([r,0,-.339],[r,.137,-.339],[r,.385,.252],[r,0,.252],negro,M.rubber)
    }
    m.box(0,.068,-.041,.811,.136,.579,negro,M.rubber)
    m.quad([-.413,.137,-.339],[.413,.137,-.339],[.413,.385,.252],[-.413,.385,.252],loneta,M.cloth)
    paño(m,0,.1925,.252,.826,.385,goma,M.rubber)
    paño(m,0,.194,.256,.388,.082,gris,M.metal)
  })
}

export function equipoFerial(m){
  // La tarima de la batería tiene un zócalo de lona con canto metálico.
  m.box(0,.249,-1.222,3.519,.498,2.411,negro,M.cloth)
  m.box(0,.497,-1.222,3.587,.057,2.479,gris,M.metal)
  m.at(pose(0,.525,-1.073),()=>bateria(m))
  m.at(pose(-4.379,0,.994,.358),()=>tecladoEscena(m))
  m.at(pose(4.526,0,.226,.103),()=>cuerdas(m))
  amplificador(m,-6.105,.024,-.032,1.141,1.157)
  for(const s of [-1,1]){
    for(const v of [3.831,6.127])monitor(m,s*v,6.762)
    micro(m,4.782*s,3.697)
    const puntos=[[4.782,3.697],[5.171,3.274],[6.679,3.015],[6.954,4.04],[6.565,6.233],[6.231,6.771]]
    for(let i=1;i<puntos.length;i++){
      const p=([x,z])=>[x*s,.014,z]
      m.tube(p(puntos[i-1]),p(puntos[i]),.013,.013,goma,M.rubber,4,false)
    }
  }
  micro(m,.756,5.246)
  m.floor(1.088,.009,5.089,.211,.297,marfil)
}
