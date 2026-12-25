import { M, tint } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { edificio } from './fincas.js'
import { volumen } from './levante-arquitectura.js'
import { agave } from './nature.js'
import { flores, plaza, rueda, solado } from './plazas.js'
import { ribbon } from './suelo.js'
import { panel } from './viviendas.js'
import { vistaBarrio } from './vistas-barrio.js'
import { letrero } from './zapillo-barrio-escaparates.js'

const cal=0xf5f2e8,hormigon=0xe6e1d8,gris=0x94a2a3,aluminio=0xc6ceca
const rojo=0xb43136,metal=0x445859,negro=0x282f32
const p=(u,v)=>offset([1735,658],u,v,-.111)

// Plaqueta en el machón junto a la entrada y siglas de coronación.
function placa(m,x,y){
  m.box(x,y,.084,2.729,.784,.145,0xaf8b51,M.metal)
  panel(m,x,y-.333,.164,2.635,.668,0xe9c878)
  panel(m,x-1.144,y-.341,.173,.144,.681,rojo)
  panel(m,x-1.144,y-.151,.181,.144,.301,0xffcf56)
  letrero(m,'TESORERÍA GENERAL',x+.124,y+.153,.18,1.881,.207,negro)
  letrero(m,'DE LA SEGURIDAD SOCIAL',x+.124,y-.144,.18,2.007,.191,negro)
}

function hormigonVisto(m,w,y,h,detalle){
  if(!detalle)return
  const n=Math.max(1,Math.round(w/5.274)),paso=w/n
  for(let f=1;f<3;f++)panel(m,0,y+(h-y)*f/3,.013,w,.044,gris,M.metal)
  for(let i=1;i<n;i++)panel(m,(i-n/2)*paso,y,.016,.027,h-y,0xb7bbb4,M.metal)
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
    const u=(i+.5-n/2)*paso
    panel(m,u+paso*.362,y+(h-y)*(j+.5)/4,.024,.044,.044,0x848786,M.metal)
  }
}

// Lamas blancas delante de un segundo plano de vidrio. La zona de zócalo
// tiene una celosía más fina, ajustada a la rasante de Fuente Victoria.
function lamas(m,x,w,y,top,detalle){
  const corte=y+2.617
  panel(m,x,y-.266,.025,w,top-y+.264,0x445153,M.window)
  if(!detalle){
    panel(m,x,corte,.041,w,top-corte,cal,M.briseSoleil,[0,0,w/4.2,(top-corte)/3.36])
    return
  }
  const n=Math.max(1,Math.round((top-corte)/.472))
  for(let i=0;i<=n;i++){
    const z=corte+(top-corte)*i/n
    m.box(x,z,.186,w,.124,.373,cal,M.metal)
  }
  for(let j=0;j<12;j++)panel(m,x,y+j*.21,.119,w,.067,aluminio,M.metal)
  const mod=Math.max(2,Math.round(w/3.065))
  for(let j=0;j<=mod;j++){
    const u=x+w*(j/mod-.5)
    panel(m,u,y-.173,.132,.076,corte-y+.178,aluminio,M.metal)
    panel(m,u,corte,.061,.16,top-corte,metal,M.metal)
  }
}

function acceso(m,w,y,top,detalle){
  const r=w*.5,ancho=w-1.016,n=Math.round(ancho/1.717),paso=ancho/n
  const alto=(top-y-.458)/3
  panel(m,0,y-.343,.034,ancho,top-y-.134,0x5c7171,M.window)
  for(let i=1;i<=3;i++){
    const h=y+alto*i
    m.box(0,h,.197,ancho,.293,.407,cal,M.metal)
    if(i===3 || !detalle)continue
    for(const v of [.246,.328,.92])panel(m,0,h+v,.38,ancho,.064,aluminio,M.metal)
  }
  for(let j=0;j<=n;j++){
    const x=(j-n/2)*paso
    panel(m,x,y,.078,.073,top-y-.572,metal,M.metal)
    if(!detalle)continue
    for(const i of [1,2])panel(m,x,y+alto*i+.147,.371,.073,.82,aluminio,M.metal)
    if(j>=n-2)continue
    const u=x+paso/2
    panel(m,u,y+.392,.09,paso-.165,.628,0xdfd5bf,M.plaster)
    panel(m,u,y+1.018,.113,paso-.086,.077,rojo)
    panel(m,u,y+1.146,.09,.561,.391,negro,M.metal)
  }
  const u=(n/2-1)*paso
  panel(m,u,y-.124,.092,paso*2-.092,2.597,metal,M.metal)
  for(const s of [-1,1]){
    panel(m,u+s*paso*.5,y+.071,.108,paso-.127,2.304,0x486063,M.window)
    panel(m,u+s*paso*.5,y+1.28,.116,paso-.133,.067,cal,M.metal)
    if(detalle){
      panel(m,u+s*paso*.5,y+1.403,.124,.423,.389,0x307aae)
      letrero(m,'i',u+s*paso*.5,y+1.607,.13,.188,.328)
    }
  }
  m.box(0,y+alto-.293,.252,w-.176,.544,.549,hormigon,M.metal)
  letrero(m,'SEGURIDAD SOCIAL',0,y+alto-.286,.542,w*.717,.451,rojo)
  if(!detalle)return
  for(const s of [-1,1])m.box(s*(r-.278),y+(top-y)/2,.144,.45,top-y,.298,cal,M.plaster)
}

// La sede es una cuña entre las dos calles. El acceso corto mira a la
// glorieta, la celosía al norte y los equipos de cubierta al aparcamiento.
function tesoreria(m,b,city,detalle,frente){
  const top=b.height,real=!!city.survey
  return volumen(m,b,city,hormigon,({i,w,base,wall})=>{
    wall()
    if(i===frente){
      acceso(m,w,base,top,detalle)
      return
    }
    const norte=real?i===4:i===0 || i===2
    if(norte){
      const margen=real?4.472:.829
      lamas(m,-margen*.5,w-margen-1.753,base,top-.796,detalle)
      if(real && detalle)placa(m,w/2-2.423,base+1.977)
      return
    }
    hormigonVisto(m,w,base,top,detalle)
    if(w<6)return
    if(i===(real?1:3)){
      const x=-w/2+Math.min(w*.236,4.282)
      letrero(m,'TGSS',x,top-1.684,.069,Math.min(w*.35,4.334),1.281,rojo)
      if(detalle && real){
        m.box(-w/2+1.524,top/2,.073,.752,top,.179,cal,M.plaster)
        panel(m,w*.329,base+.273,.034,4.942,2.317,gris,M.shutter,[0,0,4.942,2.317])
      }
    }else{
      lamas(m,-w*.169,w*.522,base,top-.861,detalle)
      if(detalle)for(const d of [1.046,4.913]){
        const x=w*.188+d
        m.box(x,top+.543,-3.872,2.883,1.108,2.42,aluminio,M.metal)
        panel(m,x,top+.209,-2.636,2.417,.714,metal,M.shutter,[0,0,2.417,.714])
      }
    }
  },top,0xe3ded3)
}

function olivo({m,rng,prop,h},x,z){
  const nivel=h(x,z)+.126
  m.at(pose(x,nivel,z),()=>{
    m.post(0,-.163,0,.92,.491,0x674c36,M.bark,8,.296)
    for(let i=0;i<5;i++){
      const a=i*TAU/5,r=1.073+.564*rng()
      const q=(t,v,d)=>[t*r*Math.cos(a+d),v,t*r*Math.sin(a+d)]
      const horquilla=q(.579,1.368,.133)
      m.tube([0,.561,0],horquilla,.226,.139,0x75563a,M.bark,7)
      for(const s of [-1,1]){
        const rama=q(1.142,2.541+rng()*.929,.311*s)
        m.tube(horquilla,rama,.152,.062,0x72583e,M.bark,6,false)
        m.ellipsoid(...rama,1.342,1.072,.97,tint(0x697846,.784+rng()*.388),M.grass,8,5)
        m.ellipsoid(...q(.871,rama[1]+.664,.486*s),.917,.683,.852,0x899158,M.grass,7,4)
        m.ellipsoid(...q(1.649,rama[1]-.177,.571*s),.861,.638,.727,0x7f924e,M.grass,7,4)
      }
    }
  })
  prop(x,z,.439,4.626)
}

function glorieta(site){
  const {m,h,rng,prop}=site
  const borde=rueda(0,0,10.787,48)
  solado(site,borde,0x82a453,M.grass,.102)
  ribbon(site,borde,.303,0xd1c2a8,M.ashlar,.071,true,.063)
  olivo(site,.281,-.647)
  for(const [x,z,r] of [[-5.127,-.724,1.185],[4.337,2.262,.96],[2.477,-5.214,1.178],[-3.178,4.616,.886]]){
    const y=h(x,z)+.101
    m.post(x,y,z,r,.118,0x7a5a38,M.bark,7,.077)
    agave(m,x,y+r,z,r*1.14,rng,true)
    agave(m,x+.618,y,z+.237,r*.684,rng,false)
    agave(m,x-.511,y,z-.312,r*.719,rng,false)
    prop(x,z,.129,r*2.045)
  }
  for(let j=0;j<9;j++){
    const punto=t=>[8.833*Math.cos((j+t)*TAU/9),8.833*Math.sin((j+t)*TAU/9)]
    flores(site,punto(.19),punto(.691),[0xe9a64e,0xd6627c,0xf5e2be][j%3])
  }
}

export function plazaDalias(world){
  const {city}=world,real=!!city.survey
  const sede=edificio(city,{nombre:'Tesorería General de la Seguridad Social',
    real:[1852.315,467.635,0],local:[1841.527,457.997,1],dibuja:tesoreria})
  if(real){
    plaza(world,{real:[...p(85.147,-171.738),-.111]},glorieta,16,307)
    vistaBarrio(city,'Cortijo Grande',{key:'Dalias',description:'Plaza Dalías · Olivo y yucas',
      access:p(99.645,-152.403),face:p(85.112,-171.873),pitch:-.04,hour:15.527})
  }
  if(sede)vistaBarrio(city,'Cortijo Grande',{key:'Tesoreria',description:'Tesorería de la Seguridad Social',
    access:real?p(104.891,-175.734):p(123.537,-174.868),
    face:real?p(109.44,-167.161):p(128.797,-181.036),pitch:-.233,hour:15.956})
}
