import { balconera } from './escaparates-centro.js'
import { dintel } from './fachada-puga.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton } from './huecos-tiendas.js'
import { frente, maceta, paño, reja } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M, tint } from './mesh.js'
import { farolDePub } from './pubs-eduardo.js'

const cal=0xffefda,piedra=0xc4a680,cantera=0xf0cdab,forja=0x302d28
const cerezo=0x73402b,lima=0x9cad52,mostaza=0xd49d51,siena=0xc67160

// El nivel de las cornisas es común a toda la casa. Cada umbral y
// cada reja arranca a su cota en la cuesta que baja hacia Siloy.
function zocalo({m,w,nivel,y,detalle},c){
  const n=7
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    paño(m,x,(nivel+y)*.5,.012,w/n-.009,nivel-y,tint(c,.92+(i*5%7)*.019),M.marble)
  }
  if(detalle)m.box(0,nivel+.034,.047,w,.079,.102,cantera,M.marble)
}

function bajos(o,pintura,tipo,puerta,vanos){
  const {m,w,nivel,detalle,cota}=o
  muro(o,pintura,cal)
  const v=Math.max(cota(-w/2),cota(w/2))
  zocalo({...o,nivel:v+.428},tipo===11?0xb27762:piedra)
  const y=cota(puerta)-.108
  porton(m,puerta,y,1.228,nivel-y-.413,detalle,cerezo)
  const lado=puerta>0?-1:1
  numero(m,puerta+lado*1.084,cota(puerta)+2.062,String(tipo))
  for(const x of vanos){
    const arcos=tipo===11,h=nivel-cota(x)-1.137,t=cota(x)+.674
    const hierros=tipo===15?cal:forja
    if(arcos)dintel(m,x,t,nivel-.357,1.389,detalle)
    else paño(m,x,t+h/2,.034,1.583,h+.326,cal,M.marble)
    paño(m,x,t+h/2,.057,1.351,h,0x444549,M.window)
    if(detalle){
      paño(m,x,t+h*.612,.069,1.285,h*.76,tipo===13?0x593426:0xc2b6a1,M.shutter)
      reja(m,x,t+h/2,.146,1.319,h+.15,hierros)
      for(const f of [.193,.797])paño(m,x,t+h*f,.164,1.386,.033,hierros,M.metal)
    }else paño(m,x,t+h/2,.13,1.319,h,hierros,M.rail,[0,0,1.35,h])
    m.box(x,t-.084,.121,1.581,.107,.253,cal,M.marble)
  }
}

function mirador(o,x,w,pintura,marco,d){
  const {m,nivel,top,detalle}=o
  const y=nivel+.557,h=Math.min(2.148,top-y-.488)
  m.box(x,nivel+.241,d*.5,w,.717,d,pintura,M.plaster)
  m.box(x,nivel-.074,d*.5,w+.108,.178,d+.054,cal,M.marble)
  m.box(x,y+h+.088,d*.5,w+.188,.186,d+.154,cal,M.marble)
  if(detalle)m.box(x,y+h+.21,d*.5,w+.16,.094,d+.165,0xa7523a,M.tile)
  const plano=(ancho,n)=>{
    paño(m,0,h*.5,0,ancho,h,0x454a48,M.window)
    m.box(0,.039,.026,ancho,.12,.111,cal,M.marble)
    if(!detalle)return
    for(let i=0;i<=n;i++)m.box((i/n-.5)*ancho,h*.5,.014,.074,h,.069,marco,M.metal)
    for(const f of [.153,.841])m.box(0,h*f,.038,ancho,.064,.053,marco,M.metal)
    reja(m,0,h*.309,.088,ancho,h*.405,marco)
  }
  m.at(pose(x,y,d),()=>plano(w,Math.ceil(w/.492)))
  for(const s of [-1,1])m.at(pose(x+s*w/2,y,d*.5,-s*Math.PI/2),()=>plano(d,1))
}

function diecisiete(o){
  bajos(o,0x719374,17,2.181,[-2.291,0])
  mirador(o,1.662,3.456,0x719374,forja,.477)
  balconera(o.m,-2.262,o.nivel+.748,1.153,1.877,cal,o.detalle,false)
}

function quince(o){
  bajos(o,lima,15,1.064,[-1.954])
  mirador(o,-.612,5.108,lima,cal,.508)
}

function trece(o){
  const {m,nivel,detalle}=o
  bajos(o,mostaza,13,3.426,[-3.036,-.372])
  mirador(o,1.552,3.119,mostaza,forja,.49)
  for(const x of [-3.046,-1.053])balconera(m,x,nivel+.567,1.083,1.983,cal,detalle,true)
  if(detalle){
    m.box(-1.053,nivel+.521,.186,1.364,.091,.422,cal,M.marble)
    for(const x of [-1.273,-.902])maceta(m,x,nivel+.574,.268,.181)
  }
}

function once(o){
  const {m,nivel,detalle}=o
  bajos(o,siena,11,0,[-3.291,3.291])
  balcones(o,3,1,{curvo:true,salida:.422,marco:cal,ancho:1.291,persiana:cal})
  for(const s of [-1,1]){
    const x=s*1.896
    m.box(x,(o.top+o.y)/2,.078,.204,o.top-o.y,.184,cantera,M.marble)
    if(detalle)paño(m,x,nivel+.764,.175,.057,2.966,piedra,M.marble)
  }
  if(detalle)placaCalle(m,-1.336,nivel-.687,'LA UNIÓN')
}

function enfrente(o){
  const {m,w,nivel,detalle,cota}=o
  muro(o,0xe5ccab,cal)
  zocalo({...o,nivel:cota(0)+.531},piedra)
  for(const s of [-1,0,1]){
    const x=s*w*.316
    balconera(m,x,nivel+.427,1.225,1.879,cal,detalle,false)
    if(!s)continue
    const y=cota(x)+.816,h=nivel-y-.485
    porton(m,x,y,1.225,h,detalle,forja,true)
    if(detalle)for(let j=-4;j<=4;j++){
      const u=x+j*.124
      m.tube([u,y,.173],[u,y+.624,.264],.014,.014,forja,M.metal,4)
      m.tube([u,y+.624,.264],[u,y+h,.163],.014,.014,forja,M.metal,4)
    }
  }
}


// El frente largo del bloque de Ricardos da a la parte más estrecha
// del callejón. Los respiraderos escalonan su base con la pendiente.
export function traseraUnion(m,w,cota,detalle){
  for(let j=0;j<10;j++){
    const x=w*((j+.5)/10-.5),y=cota(x),d=w/10
    paño(m,x,(3.769+y)/2-.34,.041,d-.009,4.449-y,0xd1bc9e,M.ashlar)
    const z=y+.197
    m.box(x,z+.69,.095,d-.027,.132,.197,piedra,M.marble)
    paño(m,x,z+.312,.095,d*.876,.532,0x2d2926,M.metal)
    if(detalle){
      for(const f of [.128,.232,.336,.44,.544])paño(m,x,z+f,.134,d*.871,.039,0x645c56,M.metal)
      for(const s of [-1,0,1])m.box(x+s*d*.377,z+.321,.156,.031,.524,.043,forja,M.metal)
    }
  }
  for(const y of [2.049,3.669])m.box(0,y,.094,w,.136,.203,piedra,M.marble)
}

export function* casasUnion(city){
  const fachada=fachadasEduardo(city)
  function farol(x,z,i,w,dibujo,u){
    const b=fachada(x,z,i,w,o=>{
      dibujo(o)
      farolDePub(o.m,{farol:[u,o.cota(u)+2.992]},o.detalle)
    })
    if(!b)return
    const f=frente(b.outer,i),p=offset([f.x,f.z],u,0,f.yaw)
    city.fixture(offset(p,0,.987,f.yaw),city.land.base(...p)+2.992,.351)
  }
  farol(-112.595,67.94,4,7.363,diecisiete,-1.04)
  fachada(-104.975,69.755,7,7.652,quince)
  yield
  farol(-96.875,69.915,11,9.209,trece,-1.917)
  fachada(-89.58,71.8,14,10.243,once)
  farol(-86.46,55.56,8,10.229,enfrente,.816)
}
