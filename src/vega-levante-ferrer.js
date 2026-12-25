import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { letters } from './lettering.js'
import { entryFrame } from './academic.js'
import { bars } from './precinct.js'
import { playground, schoolBasket } from './courts.js'
import { arboles, isla, plaza, solado } from './plazas.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'
import { paño, parcela, reja, volumen } from './levante-arquitectura.js'

const origen=[6436.6,-1719.83,-.219]
const verde=0x2a6241,cal=0xf5eddc,ocre=0xedbf72,arena=0xddd2bb,metal=0xa7adb3,azul=0x3c6171
const persiana=0xe0ded3

function aula(m,x,y,detalle,bajada){
  const h=1.316,w=1.308
  paño(m,x,y,.041,w+.199,h+.138,cal)
  paño(m,x,y,.052,w,h,bajada===1?persiana:azul,bajada===1?M.shutter:M.window)
  if(!detalle)return
  m.box(x,y-h*.551,.103,w+.226,.091,.279,arena,M.marble)
  m.box(x,y+h*.515,.093,w+.18,.115,.201,cal,M.metal)
  if(bajada===1)return
  m.box(x,y,.092,.049,h,.096,cal,M.metal)
  if(bajada)paño(m,x,y+h*(1-bajada)*.5,.165,w,h*bajada,persiana,M.shutter)
}

function rotulo(m,nombre,w,y){
  m.box(0,y,.122,w,.766,.192,verde,M.metal)
  paño(m,.213,y,.224,w-.531,.642,cal)
  letters(m,nombre,[.213,y,.234],[1,0],w-.673,.537,verde)
}

function fachada(m,b,city,detalle){
  const principal=b.height>8,niveles=principal?3:b.height>4?2:1
  const altura=b.height/niveles
  return volumen(m,b,city,cal,({i,w,low,base,wall})=>{
    const frente=principal && (i===0 || i===2),entrada=principal?i===0:i===4
    wall()
    m.box(0,b.height,.091,w+.37,.158,.461,metal,M.siding)
    m.box(0,b.height-.205,.093,w+.21,.128,.241,arena,M.plaster)
    paño(m,0,(base+low+.644)/2,.019,w,base+.644-low,principal?0xb7b9ac:ocre)
    if(w<4.337)return
    if(entrada){
      m.at(pose(0,base,.061),()=>entryFrame(m,principal?3.522:2.435,2.447,verde))
      rotulo(m,principal?'CEIP FERRER GUARDIA':'INFANTIL',principal?6.742:3.781,3.126)
    }
    if(!frente && principal){
      for(const s of [-1,1])for(let j=0;j<3;j++)
        aula(m,s*w*.323,altura*j+1.611,detalle,(j+1)*.172)
      return
    }
    if(niveles===1)return
    const n=Math.max(2,Math.floor(w/2.158)),separacion=w/n
    for(let k=0;k<n;k++){
      const x=separacion*(k+.5-n/2)
      if(detalle && k%5===0 && k>0){
        const u=x-separacion*.5
        m.post(u,low,.127,b.height-low-.172,.062,metal,M.metal,6)
        for(let piso=0;piso<niveles;piso++)
          m.post(u,altura*piso+.472,.127,.089,.092,0x687476,M.metal,6)
      }
      for(let j=entrada && Math.abs(x)<2.646?1:0;j<niveles;j++){
        const y=j*altura+1.582
        const estado=(k*43+i*37+j*97)%12
        aula(m,x,y,detalle,estado<2?1:estado<5?.464:estado<8?.23:0)
      }
    }
  },b.height,principal?0xba9285:arena)
}

// El nuevo ascensor del lado oeste y la pasarela al pabellón de
// Infantil dejan libre el camino del portón a las canchas.
function pasarela(site){
  const {m,h,rect,soffit}=site
  const x=-30.999,z=-8.213,y=3.123
  m.box(x,y,z,16.128,.278,3.529,cal,M.ashlar)
  soffit(x,z,16.128,3.529,y-.16)
  for(const s of [-1,1]){
    const v=z+s*1.632
    m.box(x,y+.24,v,16.161,.287,.167,ocre,M.plaster)
    m.at(pose(x,y,v),()=>bars(m,16.064,0,.33,.903,verde))
    for(const u of [-36.691,-30.072,-24.829]){
      const base=h(u,v)-.19
      m.box(u,(base+y)*.5,v,.215,y-base,.215,verde,M.metal)
      rect(u,v,.224,.224,y-base)
    }
  }
  const a=-24.448,b=-3.968
  m.box(a,4.703,b,2.97,10.38,3.535,ocre,M.plaster)
  m.box(a,9.937,b,3.218,.238,3.827,cal,M.metal)
  m.box(a-1.482,5.291,b,.144,8.448,1.313,azul,M.window)
  for(const u of [1.223,4.332,7.408])m.box(a-1.546,u,b,.13,.117,1.647,cal,M.metal)
  rect(a,b,2.977,3.561,9.962)
}

function valla(site,x1,x2,z){
  const {at,rect}=site
  const n=Math.ceil((x2-x1)/3.442),w=(x2-x1)/n
  for(let i=0;i<n;i++){
    const x=x1+(i+.5)*w
    at(x,z,0,()=>murete(site.m,w))
    rect(x,z,w,.314,1.927)
  }
}

function murete(m,w){
  m.box(0,.141,0,w,.969,.28,ocre,M.plaster)
  m.box(0,.608,0,w,.117,.343,arena,M.marble)
  bars(m,w,0,.667,1.267,verde)
  for(const s of [-1,1])m.box(s*w/2,1.248,0,.087,1.482,.108,verde,M.metal)
}

function acceso(site){
  const {m,at,tree,rect}=site
  const z=-28.797
  valla(site,-67.681,-9.376,z)
  valla(site,-6.813,-5.616,z)
  valla(site,.267,27.448,z)
  for(const x of [-9.373,-6.812,-5.616,.264]){
    at(x,z,0,()=>m.box(0,.883,0,.208,2.239,.243,verde,M.metal))
    rect(x,z,.215,.249,2.132)
  }
  for(const x of [-5.389,.034]){
    at(x,z+1.476,Math.PI*.5,()=>{
      reja(m,0,.986,0,2.722,1.889,verde)
      m.tube([-1.336,.099,.034],[1.339,1.864,.034],.028,.028,verde,M.metal,6)
    })
    rect(x,z+1.476,.127,2.733,1.982)
  }
  at(2.281,z,Math.PI,()=>{
    m.box(0,.979,0,3.243,2.366,.41,ocre,M.plaster)
    rotulo(m,'FERRER GUARDIA',2.971,1.484)
  })
  rect(2.281,z,3.243,.419,2.162)
  tree(-6.105,z+1.116,'lamp',4.628)
  arboles(site,[[-21.74,-21.96,9.778],[-16.672,-22.179,8.97],[-11.861,-24.436,7.61],
    [6.551,-23.18,7.523],[12.33,-24.82,8.741],[19.17,-25.424,7.663],[24.443,-25.236,6.312]])
  isla(site,[[-27.09,-26.581],[-10.678,-26.581],[-10.736,-20.347],[-26.704,-20.441]],0x819752,.037)
}

const pistas=[
  [-4.149,21.721,38.48,17.264,0],
  [-45.671,16.741,29.446,14.57,Math.PI/2],
  [-64.184,16.741,29.446,14.57,Math.PI/2]
]

// Las dos pistas gemelas y la pista sur no están a la misma cota.
// Cada aro y cada portería usa su propio suelo y el eje real de la pista.
function pista({m,city,p,h,a,rect},[u,v,ancho,fondo,giro]){
  const [x,z]=p(u,v),yaw=a+giro,y=city.land.base(x,z),w=ancho/2,d=fondo/2
  m.at(pose(u,h(u,v),v,giro),()=>playground(m,ancho,fondo,false,
    {court:0xc5796b,border:0xc8ae96,key:0xa85c51}))
  city.addStep(x,z,ancho+2.32,fondo+1.66,yaw,y+schoolBasket.floor)
  city.courts.push({kind:'school',x,z,yaw,s:1,w,d,y:y+schoolBasket.floor,
    rim:w-schoolBasket.inset,rimY:y+schoolBasket.y})
  for(const s of [-1,1]){
    rect(...offset([u,v],s*(w+.557),0,giro),1.196,3.131,2.137,giro)
    rect(...offset([u,v],s*(w+1.303),0,giro),.227,.221,3.489,giro)
  }
}

function patios(site){
  const {tree,bays}=site
  solado(site,[[-74.724,-28.881],[34.174,-28.881],[34.174,43.578],
    [6.32,45.034],[-74.724,40.973]],0xcbc4b7,M.paving,-.031,5.423)
  bays(16.146,-12.914,0,6,2.511,.547)
  arboles(site,[[-72.663,-16.777],[-72.523,-10.332],[-41.333,-5.75],[-33.559,-1.141],
    [22.973,20.689,7.636],[29.662,32.296,8.886],[26.298,40.478],
    [1.777,39.917],[-14.982,34.536],[-21.08,35.81],[-56.387,38.212],
    [-65.464,38.585],[-74.099,2.721],[-74.387,17.361],[-74.214,28.639]])
  for(const u of [-12.227,-6.615,.182,5.698])tree(u,34.472,'bench',.932)
  for(const v of [3.427,10.367,17.525,26.937])tree(-32.173,v,'bench',.932,-Math.PI/2)
  pasarela(site)
}

export function* ferrer(world){
  const {city}=world,principal=parcela(city,6436.6,-1719.83,'')
  const infantil=parcela(city,6383.22,-1724.72,''),ala=parcela(city,6396.64,-1729.85,'')
  if(!principal || !infantil || !ala)return
  for(const b of [principal,infantil,ala])b.modelo=fachada
  const [,,a]=origen,p=(u,v)=>offset(origen,u,v,a)
  city.land.platform(...p(-54.937,16.741),17.99,17.125,a,3.113)
  city.land.platform(...p(-4.149,21.721),20.818,9.689,a,4.117)
  const plan={real:origen}
  plaza(world,plan,patios,87,333)
  yield
  plaza(world,plan,acceso,76,281)
  yield
  for(const datos of pistas){
    plaza(world,plan,site=>pista(site,datos),86,321)
    yield
  }
  const vista={key:'ColegioFerr',description:'Loma Cabrera · CEIP Ferrer Guardia',
    aliases:'El Charco Boticario Los Llanos La Cañada',
    access:p(-13.389,28.514),face:p(3.682,13.882),pitch:-.124,hour:13.972}
  connectStreet(city,vista,p(-8.028,-29.768),p(-8.028,-18.767),p(-29.041,-15.689),
    p(-28.763,5.484),p(-20.848,12.514))
  vistaBarrio(city,'La Cañada',vista)
}
