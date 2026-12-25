import { M, tint } from './mesh.js'
import { offset, TAU } from './math.js'
import { edificio } from './fincas.js'
import { contorno, volumen } from './levante-arquitectura.js'
import { panel } from './viviendas.js'
import { flatRoof } from './azoteas.js'
import { elevationUV } from './balcones.js'
import { drawFronts } from './tiendas.js'
import { plaza } from './plazas.js'
import { paving, ribbon, surface } from './suelo.js'
import { hueco, portales, vivienda } from './cortijo-grande-viviendas.js'
import { escaparate, letrero, personalizar } from './zapillo-barrio-escaparates.js'
import { vistaBarrio } from './vistas-barrio.js'

const marfil=0xfffaeb,hierro=0x293736,arena=0xecceaa,laton=0xd6ac53
const p=(u,v)=>offset([-1080,268],u,v,-.24)

function electrodomesticos(m,t,w,h,detalle){
  const azul=0x165878,aluminio=0xbcc9c8
  const [,y]=escaparate(m,w,h,detalle,azul,marfil,0x293d49,(x,a,alto,s)=>{
    if(!detalle)return
    const n=Math.max(2,Math.floor(a/.704)),paso=a/n
    for(let i=0;i<n;i++){
      const u=x+paso*(i+.5-n*.5)
      const c=i%2?marfil:aluminio
      if(s>0){
        panel(m,u,.226,.059,paso-.068,1.881,c,M.metal)
        panel(m,u,.89,.074,paso-.069,.026,hierro)
        panel(m,u-paso*.304,1.126,.074,.036,.573,0x869699,M.metal)
      }else{
        panel(m,u,.226,.059,paso-.068,.928,c,M.metal)
        panel(m,u,1.018,.069,paso*.468,.057,0x485b69,M.glass)
        const q=(j,r)=>[u+Math.cos(j*TAU/14)*r,.646+Math.sin(j*TAU/14)*r,.088]
        for(let j=0;j<14;j++){
          m.tri(q(j,.196),q(j+1,.196),[u,.646,.085],0x293945,M.glass)
          m.quad(q(j,.246),q(j+1,.246),q(j+1,.196),q(j,.196),0x92a4b2,M.metal)
        }
      }
      panel(m,u+.129,s>0?1.796:.85,.099,.156,.176,0xffd865)
    }
    if(s<0 && alto>2.475){
      panel(m,x,1.34,.067,a*.628,1.036,0x0d1521,M.metal)
      panel(m,x,1.397,.076,a*.601,.94,0x4ca3ba,M.glass)
      for(let j=0;j<3;j++)panel(m,x,1.464+.131*j,.084,a*.601,.083,0x31769a,M.glass)
    }
  })
  letrero(m,'ELECTRODOMÉSTICOS',-w*.183,y,.166,w*.467,.378)
  letrero(m,'EL ANCLA',w*.23,y,.168,w*.372,.584)
  return true
}

function bazar(m,t,w,h,detalle){
  const c=0x176958
  const [,y]=escaparate(m,w,h,detalle,c,0xc6aa76,0x503b2b,(x,a,alto,s)=>{
    if(!detalle)return
    const n=Math.floor(a/.787)
    const ancho=a/n
    for(let j=0;j<n;j++){
      const u=x+ancho*(j+.5-n*.5)
      const tono=[0x983733,0xb27443,0x3e6479,0x6d382b][(j+s+4)%4]
      const altoTela=alto-.542
      panel(m,u,.261,.083,ancho-.048,altoTela,tono,M.cloth)
      for(const v of [.306,alto-.413])panel(m,u,v,.089,ancho-.087,.087,laton,M.cloth)
      for(const k of [-1,1])panel(m,u+k*ancho*.401,.261,.088,.054,altoTela,laton,M.cloth)
      const centro=.261+altoTela*.5
      for(let i=-1;i<=1;i++){
        const v=centro+i*altoTela*.287,r=ancho*.237,z=.091
        m.quad([u-r,v,z],[u,v-r,z],[u+r,v,z],[u,v+r,z],i?marfil:laton,M.cloth)
        m.quad([u-r*.58,v,z+.01],[u,v-r*.58,z+.01],[u+r*.58,v,z+.01],[u,v+r*.58,z+.01],tono,M.cloth)
      }
    }
    for(const k of [-1,1]){
      const u=x+k*a*.269
      m.post(u,.176,.173,.315,.101,0xad6e3f,M.metal,8,.183)
      m.post(u,.49,.173,.056,.191,laton,M.metal,8)
    }
  })
  letrero(m,'BAZAR AL MANSOR',0,y,.169,w*.693,.52,marfil)
  for(const s of [-1,1]){
    const u=s*w*.42
    m.quad([u-.237,y,.168],[u,y-.237,.168],[u+.237,y,.168],[u,y+.237,.168],laton,M.metal)
  }
  return true
}

function fachada(m,w,nivel,n,paso,k,tono,detalle,principal){
  if(w<1.871)return
  if(!detalle || !principal){
    const mat=principal?M.veranda:M.lime
    panel(m,0,nivel+.034,.046,w-.192,paso*n-.114,0xffe6c8,mat,elevationUV(mat,w,n,k))
    return
  }
  const huecos=Math.max(2,Math.round((w-.612)/3.418)),modulo=(w-.593)/huecos
  for(let i=0;i<huecos;i++){
    const x=modulo*(i+.5-huecos*.5)
    const mirador=i===1 || huecos>4 && i===huecos-2
    if(mirador)for(const s of [-1,1])m.box(x+s*modulo*.5,nivel+n*paso*.5,.249,
      .245,n*paso,.573,tono,M.buffBrick)
    for(let j=0;j<n;j++){
      const y=nivel+j*paso,r=k+i*39+j*11
      if(!mirador){
        hueco(m,x,y+.823,modulo*.499,1.591,r,true)
        if(i%3===0)panel(m,x,y+.821,.138,modulo*.519,.647,hierro,M.rail,[0,0,1.735,1])
        continue
      }
      const ancho=modulo-.191
      panel(m,x,y,.018,ancho,paso,tint(tono,.614),M.plaster)
      hueco(m,x,y+.171,modulo*.731,paso*.707,r,true)
      m.box(x,y+.051,.295,ancho,.168,.663,marfil,M.marble)
      m.box(x,y+.48,.564,ancho,.627,.091,tono,M.buffBrick)
      panel(m,x,y+.828,.619,ancho,.084,marfil,M.marble)
      if(r%5<2){
        panel(m,x,y+.923,.489,ancho,paso-1.024,0x507183,M.window)
        for(const q of [-1,0,1])panel(m,x+q*modulo*.226,y+.923,.516,.046,paso-1.024,marfil)
      }
      m.box(x,y+1.031,.618,ancho,.055,.062,hierro,M.metal)
    }
  }
  m.box(0,nivel+n*paso-.203,.125,w,.396,.316,tono,M.plaster)
  m.box(0,nivel+n*paso-.412,.132,w,.038,.314,marfil,M.marble)
}

function torre(tono,tienda){
  return (m,b,city,detalle,frente)=>vivienda(m,b,city,detalle,0xddd2bb,0xb37552,
    ({i,w,base,nivel,n,paso,k})=>{
      portales(m,b,i,w,base,nivel,detalle,i===frente && tienda,i===frente)
      fachada(m,w,nivel,n,paso,k,tono,detalle,i===frente || i===4 && !!city.survey)
    })
}

// Los dos inmuebles de la hilera oriental tienen cuerpo superior propio.
// Las puertas y comercios se conservan en la parte baja, a cota de acera.
function local(m,b,city,detalle,frente){
  const y=city.land.base(b.cx,b.cz),h=b.height
  volumen(m,b,city,0xcac1b2,({i,w,base,wall})=>{
    wall()
    if(i!==frente)return
    const nivel=Math.min(h,base+4.209)
    portales(m,b,i,w,base,nivel,detalle,null)
    if(h-nivel>.183){
      panel(m,0,nivel,.088,w,h-nivel,0xe9ddc9,M.ashlar)
      m.box(0,nivel+.027,.106,w,.065,.222,hierro,M.metal)
    }
  })
  for(const rows of b.facades?.values()||[])drawFronts(m,rows,city,y+h,y+h,detalle)
  return true
}

function plantas(iCalle,tono){
  return (m,b,city,detalle)=>{
    const n=b.levels,paso=(b.height-b.minHeight)/n
    volumen(m,b,city,marfil,({i,w,wall})=>{
      wall()
      if(i===iCalle || w>5.821)fachada(m,w,b.minHeight,n,paso,i*7,tono,detalle,i===iCalle)
    })
    flatRoof(m,b,city,[contorno(b)],city.land.base(...b.datum)+b.height,0xbb785a,marfil,false,detalle)
    return true
  }
}

function acera(site){
  const franja=[[13.22,-1.734],[15.38,1.176],[37.334,-1.709],[59.216,-3.768],[83.831,-5.199]]
  // El barrido de la baldosa se hace en el sentido largo del acerado.
  const q=([x,z])=>[z+1,49-x]
  const suelo=[...franja,[83.307,-.652],[59.387,1.223],[36.483,3.284],[13.112,5.463]].map(q)
  paving(site,suelo,0xd3be9f,M.tile,.046,3.521,[],1.32)
  surface(site,suelo,.046)
  ribbon(site,franja.slice(1).map(([x,z])=>q([x,z+.653])),.162,0x9f6848,M.ashlar,.065)
}

export function comerciosDelAncla(world){
  const {city}=world
  const real=city.survey
  if(real){
    plaza(world,{real:[...p(49,-1),Math.PI/2-.24]},acera,39,209)
    personalizar(city,[[-1027.581,251.877,'Electrodomésticos El Ancla',electrodomesticos],
      [-1003.404,244.251,'Bazar Al Mansor',bazar]])
    edificio(city,{nombre:'',real:[-1056,256.79,1],portalPropio:true,dibuja:torre(arena)})
    edificio(city,{nombre:'',real:[-1111.4,272.9,3],dibuja:torre(0xc38567)})
    edificio(city,{nombre:'',real:[-1034.115,246.975,0],portalPropio:true,dibuja:local,plantas:plantas(8,0x91b3ad)})
    edificio(city,{nombre:'',real:[-1013.295,236.215,0],portalPropio:true,dibuja:local,plantas:plantas(20,0xc48865)})
  }else{
    edificio(city,{nombre:'',local:[-1048.868,219.338,2],dibuja:torre(arena)})
    edificio(city,{nombre:'',local:[-1030.416,216.898,3],dibuja:torre(0x91b3ad,{modelo:electrodomesticos})})
    edificio(city,{nombre:'',local:[-1013.758,214.583,3],dibuja:torre(0xc48865,{modelo:bazar})})
  }
  vistaBarrio(city,'La Chanca',{key:'Escaparates',description:'Escaparates junto al Parque Viejo',
    access:real?p(62.973,1.858):p(68.676,-17.525),face:real?p(54.871,-3.324):p(67.375,-32.13),
    pitch:real?-.066:-.087,hour:15.432,carAccess:real?p(75.449,6.35):p(53.26,-29.12)})
}
