import { M, tint } from './mesh.js'
import { pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'

const blanco=0xfff9e9,laton=0xd4ac70,acero=0x465257,cristal=0x31434b
const terracota=0xb15238,madera=0x9d6943,oliva=0x356344,rojo=0xa2282a

// Los objetos del escaparate quedan entre la trasera y los cercos de
// la puerta. La lona empieza encima del dintel para no ocupar la acera.
function toldo(m,w,h,c){
  const n=Math.ceil(w/.628)*2+1
  for(let i=0;i<n;i++){
    const x=(i/n-.5)*w,u=x+w/n,color=i%2?blanco:c
    m.quad([x,h-.361,1.249],[u,h-.361,1.249],[u,h,.229],[x,h,.229],color,M.cloth)
    m.quad([x,h-.017,.229],[u,h-.017,.229],[u,h-.38,1.249],[x,h-.38,1.249],color,M.cloth)
    paño(m,(x+u)/2,h-.451,1.249,w/n,.185,color,M.cloth)
  }
  for(const s of [-1,1]){
    const x=s*(w/2-.078)
    m.tube([x,h-.799,.212],[x,h-.389,1.213],.021,.021,acero,M.metal,4)
  }
}

export function vitrina(m,t,w,h,detalle,{fondo,marco,texto,rotulo=blanco,lona,entrada=0,muestra}){
  const f=Math.min(.827,h*.222),alto=h-f,tono=marco||fondo
  paño(m,0,h/2-.224,.034,w,h+.458,tono,M.plaster)
  paño(m,0,alto*.5,.051,w-.126,alto-.052,cristal,M.window)
  m.box(0,h-f*.5,.153,w,f,.277,fondo,M.metal)
  letters(m,texto||t.title,[0,h-f*.5,.302],[1,0],w-.258,Math.min(f*.922,1.74*w/(texto||t.title).length),rotulo)
  const puerta=Math.min(1.321,w*.318),x=entrada*(w*.5-puerta*.5-.166),borde=w*.5-.121
  for(const s of [-1,1]){
    const v=x+s*puerta*.5,luz=Math.abs(s*borde-v)
    m.box(v,alto*.5,.165,.078,alto,.24,tono,M.metal)
    if(luz<.334)continue
    const u=(s*borde+v)*.5
    paño(m,u,alto*.538,.069,luz,alto*.906,0x263336,M.glass)
    m.box(u,.136,.161,luz,.291,.205,tono,M.marble)
    if(detalle)m.at(pose(u,0,0),()=>muestra(m,luz-.146,alto,t,s))
  }
  if(!detalle)return true
  m.box(x,1.103,.132,puerta-.077,2.088,.116,0x334950,M.glass)
  m.box(x,.13,.166,puerta,.165,.217,tono,M.marble)
  m.box(x,Math.min(alto-.055,2.133),.159,puerta,.063,.193,tono,M.metal)
  m.box(x+.381,1.124,.212,.037,.597,.115,laton,M.chrome)
  m.box(0,alto-.045,.147,w,.086,.298,tono,M.metal)
  for(const s of [-1,1])m.box(s*borde,alto*.5,.156,.134,alto,.258,tono,M.metal)
  if(lona && alto>2.612)toldo(m,w-.088,alto-.018,lona)
  return true
}

export function expositor(m,w,pisos,ancho,producto,hueco=.482,base=.427){
  const n=Math.max(1,Math.floor(w/ancho))
  for(let j=0;j<pisos;j++){
    const h=base+j*hueco
    m.box(0,h-.031,.192,w,.061,.266,madera,M.iroko)
    for(let i=0;i<n;i++)producto((i+.5-n/2)*w/n,h,i+j*n,i,j)
  }
}

function fruta(m,w){
  const colores=[0xe3952b,0x9bb047,0xce493a,0xd3c537,0xc45c28,0x74a13e]
  expositor(m,w,3,.637,(u,y,k)=>{
    const c=colores[k%colores.length]
    m.box(u,y+.076,.211,.61,.151,.208,0xd9bd76,M.iroko)
    for(let j=0;j<5;j++){
      const x=u+(j%3-1+(j>=3?.5:0))*.167,h=y+(j<3?.163:.276)
      m.ellipsoid(x,h,.217,.089,.092,.085,tint(c,.87+.054*j),M.plaster,5,3)
    }
    paño(m,u-.097,y+.073,.322,.198,.087,blanco)
  })
}

export function fruteria(m,t,w,h,detalle){
  return vitrina(m,t,w,h,detalle,{fondo:oliva,marco:0xf5dfbe,texto:'FRUTAS JUAN',lona:oliva,muestra:fruta,entrada:-1})
}

export function ramo(m,u,y,k){
  const colores=[0xf1ba39,0xdf3974,blanco,0xb46abc,0xe75033]
  m.post(u,y,.202,.281,.093,k%2?0xc88054:0xac5534,M.plaster,8,.121)
  m.post(u,y+.244,.202,.046,.128,0xbb6845,M.plaster,8)
  for(let i=0;i<5;i++){
    const x=u+.146*Math.cos(i*TAU*.4),v=y+.479+.184*Math.sin(i*TAU*.4)
    m.tube([u,y+.245,.185],[x,v,.197],.021,.013,oliva,M.metal,4,false)
    m.ellipsoid(x,v,.213,.093,.092,.073,colores[(k+(i===2?2:0))%5],M.cloth,5,3)
  }
  for(const s of [-1,1])m.tri([u,y+.245,.237],[u+s*.201,y+.358,.217],[u+s*.317,y+.591,.163],0x50854a,M.grass)
}

export function floristeria(m,t,w,h,detalle){
  return vitrina(m,t,w,h,detalle,{fondo:0x264f40,marco:0xb6bda1,lona:oliva,muestra:(m,w,alto)=>{
    expositor(m,w,2,.663,(u,y,k)=>ramo(m,u,y,k),.843,.339)
    for(const s of [-1,1])m.box(s*(w/2-.034),alto/2,.168,.042,alto,.152,oliva,M.metal)
  }})
}

export function dulces(m,w,alto,t){
  const panes=/guila/i.test(t.title),n=Math.max(1,Math.floor(w/.637))
  expositor(m,w,3,.637,(x,y,k,i,j)=>{
    if(panes || j===1){
      for(const s of [-1,1]){
        m.ellipsoid(x+s*.146,y+.118,.196,.13,.118,.098,0xc78643,M.plaster,6,3)
        m.ellipsoid(x+s*.146,y+.181,.256,.086,.032,.037,0xe7c279,M.plaster,5,2)
      }
    }else{
      m.post(x,y,.19,.176,.141,k%3===0?0x733d26:0xf2bc9e,M.plaster,9)
      m.post(x,y+.162,.19,.041,.148,blanco,M.plaster,9)
      m.ellipsoid(x,y+.216,.218,.048,.045,.038,rojo,M.plaster,5,3)
    }
  },.368,.519)
  for(const s of [-1,1])m.box(s*w/2,1.064,.23,.041,1.209,.165,laton,M.metal)
  m.box(0,1.648,.213,w,.049,.223,laton,M.metal)
  if(n>1)m.box(0,alto-.257,.152,w*.837,.042,.043,0xffd184,M.lamp)
}

export function pasteleria(m,t,w,h,detalle){
  const rex=/rex/i.test(t.title),pan=/guila/i.test(t.title)
  const fondo=rex?0x84283d:pan?0x854d24:0x272729
  return vitrina(m,t,w,h,detalle,{fondo,marco:rex?laton:fondo,lona:pan?terracota:null,
    texto:rex?'CONFITERÍA REX':pan?'PANADERÍA DEL ÁGUILA':'DULCES YEMADI',muestra:dulces})
}

function guitarra(m,x,y,c){
  const perfil=[[.048,-.407],[.193,-.372],[.248,-.28],[.239,-.171],[.138,-.017],
    [.145,.063],[.191,.154],[.175,.257],[.078,.32],[.052,.32]]
  for(const s of [-1,1]){
    for(let j=1;j<perfil.length;j++){
      const [x0,y0]=perfil[j-1],[x1,y1]=perfil[j]
      const a=[x+s*x0,y+y0,.217],b=[x+s*x1,y+y1,.217]
      const p=[x,y+y0,.217],q=[x,y+y1,.217]
      if(s===1)m.quad(p,a,b,q,c,M.iroko)
      else m.quad(a,p,q,b,c,M.iroko)
      m.quad(a,b,[b[0],b[1],.129],[a[0],a[1],.129],0x773923,M.iroko)
    }
  }
  m.ellipsoid(x,y+.084,.221,.082,.082,.013,0x2d2726,M.rubber,9,3)
  m.box(x,y+.521,.229,.087,.711,.042,0x583f30,M.iroko)
  m.box(x,y+.967,.215,.119,.243,.059,madera,M.iroko)
  m.box(x,y-.176,.229,.161,.044,.023,0x342729,M.plaster)
  for(let j=0;j<6;j++)paño(m,x,y+.269+j*.091,.254,.085,.012,laton,M.metal)
  for(let j=-1;j<=1;j++)paño(m,x+j*.028,y+.351,.257,.007,1.065,blanco,M.metal)
}

export function instrumentos(m,t,w,h,detalle){
  return vitrina(m,t,w,h,detalle,{fondo:0x2a3641,marco:0x6a4834,rotulo:0xf1d091,muestra:(m,w,alto,t,s)=>{
    const tonos=[0xe2a04b,0xae542d,0xc57e3d,0xf2c981]
    expositor(m,w,1,.71,(x,y,k)=>guitarra(m,x,y+.546,tonos[(k+(s<0?0:2))%4]))
    m.box(0,alto-.168,.132,w*.9,.076,.067,0xffd697,M.lamp)
  }})
}

export function papeleria(m,t,w,h,detalle){
  return vitrina(m,t,w,h,detalle,{fondo:0x2b5982,marco:0xe9ddc9,texto:'PAPELERÍA FRAMA',muestra:(m,w)=>{
    const c=[0xaf3b3b,0x375364,0xddb675,0x6a94b4,0x468565]
    expositor(m,w,3,.369,(x,y,k)=>{
      const h=.231+(k*17%7)*.028
      m.box(x,y+h/2,.17,.284,h,.117,c[(k*7)%c.length],M.cloth)
      paño(m,x,y+h*.811,.237,.189,.044,blanco)
    })
  }})
}

export function muebles(m,t,w,h,detalle){
  return vitrina(m,t,w,h,detalle,{fondo:0x9b4436,marco:0xdec99d,muestra:(m,w,alto,t,s)=>{
    const c=s<0?0xc9a477:0x569990
    m.box(0,.867,.159,w*.795,.802,.129,c,M.cloth)
    for(const t of [-1,1]){
      m.box(t*w*.188,.658,.245,w*.369,.137,.152,tint(c,1.097),M.cloth)
      m.box(t*w*.231,.937,.227,.427,.381,.111,t<0?0xeeead6:terracota,M.cloth)
      m.box(t*w*.41,.758,.235,.151,.538,.197,tint(c,.817),M.cloth)
      m.box(t*w*.38,.396,.18,.091,.224,.183,madera,M.iroko)
    }
    m.post(0,1.815,.161,.346,.173,0xffdc94,M.lamp,8,.094)
    m.post(0,2.135,.161,Math.max(.115,alto-2.136),.011,laton,M.metal,5)
  }})
}

function botellas(m,w){
  expositor(m,w,3,.388,(x,y,k)=>{
    const c=k%3?0x264538:0x672b27
    m.post(x,y,.219,.294,.077,c,M.glass,6)
    m.post(x,y+.275,.219,.048,.079,c,M.glass,6,.037)
    m.post(x,y+.318,.219,.077,.034,c,M.glass,6)
    m.post(x,y+.054,.219,.144,.082,k%3===2?laton:blanco,M.cloth,6)
  },.439,.504)
}

export function bodega(m,t,w,h,detalle){
  const fondo=0x512937,rotulo=0xedd1a7
  // En la Carrera del Mamí la acera tiene muy poco fondo. La banderola
  // se lee en las dos direcciones y deja más de 2,35 m de paso bajo ella.
  m.at(pose(.247-w/2,Math.max(2.823,h-.567),.852,Math.PI/2),()=>{
    m.box(-.081,.523,0,1.533,.076,.083,acero,M.metal)
    m.box(0,0,0,1.171,.883,.095,laton,M.metal)
    for(const s of [-1,1]){
      m.box(s*.386,.478,0,.033,.153,.045,acero,M.metal)
      m.box(0,0,s*.049,1.119,.831,.026,fondo,M.metal)
      letters(m,'GÁLVEZ',[0,-.224,s*.066],[s,0],.988,.235,rotulo)
      if(detalle){
        for(let i=0;i<3;i++)for(let j=0;j<=i;j++)
          m.ellipsoid((j-i/2)*.122,i*.109-.026,.071*s,.062,.059,.028,rotulo,M.metal,6,3)
        m.tube([0,.216,.072*s],[s*.066,.361,.072*s],.021,.014,laton,M.metal,5)
        m.ellipsoid(-.081*s,.308,.071*s,.097,.046,.026,0x829e51,M.metal,6,3)
      }
    }
  })
  return vitrina(m,t,w,h,detalle,{fondo,marco:0x8c5a36,rotulo,
    texto:'BODEGA GÁLVEZ',muestra:botellas})
}

export function cafeteria(m,t,w,h,detalle){
  const c=/mora|fortuna/i.test(t.title)?0x296555:/agua/i.test(t.title)?0x26597c:0x7d382d
  return vitrina(m,t,w,h,detalle,{fondo:c,lona:c,marco:0x694331,muestra:(m,w,alto,t,s)=>{
    m.box(0,.724,.129,w,.924,.127,madera,M.iroko)
    m.box(0,1.184,.216,w,.085,.221,0xd4b898,M.marble)
    for(let j=-1;j<=1;j++){
      const x=j*w*.32
      m.post(x,alto-.396,.183,.367,.012,acero,M.metal,4)
      m.post(x,alto-.528,.183,.186,.142,0xffde9d,M.lamp,8,.064)
      m.post(x,1.218,.219,.114,.071,blanco,M.marble,7,.085)
      m.post(x,1.331,.219,.006,.064,0x3e241e,M.plaster,7)
    }
    if(s<0){
      const x=w*.228
      paño(m,x,.748,.209,.676,.841,laton)
      paño(m,x,.748,.217,.603,.772,0x283831)
      letters(m,'MENÚ',[x,.967,.228],[1,0],.523,.189,blanco)
      for(let j=0;j<4;j++)paño(m,x-.043,.463+j*.094,.232,.311+.072*(j%2),.016,blanco)
    }
  }})
}

export function estanco(m,t,w,h,detalle){
  return vitrina(m,t,w,h,detalle,{fondo:0x771b2b,rotulo:0xf2b934,marco:0x844535,muestra:(m,w)=>{
    expositor(m,w,3,.453,(x,y,j)=>{
      const c=[0xd5a45d,0x994841,0xc0b29d,0x876457][j%4]
      m.box(x,y+.119,.198,.409,.236,.127,c,M.plaster)
      paño(m,x,y+.122,.269,.211,.124,blanco)
    },.418,.52)
    const n=Math.ceil(w/.185)
    for(let j=1;j<n;j++)paño(m,w*(j/n-.5),1.032,.301,.019,1.779,acero,M.metal)
  }})
}

export function taller(m,t,w,h,detalle){
  const c=0x275782,v=Math.min(.733,h*.213),z=h-v
  paño(m,0,h*.5-.173,.034,w,h+.367,c,M.plaster)
  paño(m,0,z*.5,.064,w-.291,z-.088,0xbac0c1,M.metal)
  m.box(0,h-v*.5,.183,w,v,.297,blanco,M.metal)
  letters(m,t.title,[0,h-v*.5,.341],[1,0],w-.378,v,c)
  if(detalle){
    for(let y=.191;y<z;y+=.152)paño(m,0,y,.077,w-.29,.028,0x69787c,M.metal)
    for(const s of [-1,1])m.box(w*.237*s,z*.5,.096,.083,z,.117,c,M.metal)
    for(let i=-1;i<=1;i++)paño(m,0,1.092+i*.164,.087,w-.292,.162,i===0?rojo:c,M.metal)
    m.box(-w*.372,.993,.146,1.094,2.043,.134,c,M.metal)
    paño(m,-w*.372,1.367,.223,.876,1.014,cristal,M.glass)
  }
  return true
}
