import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const zocalo=0xe7ded4,cal=0xf9f3ea,melocoton=0xd7987c,cuero=0xc68364
const carbon=0x323234,gris=0x7d7a74,hierro=0x292a2b

export function bajoMarmia({m,w,nivel,y,cota}){
  paño(m,0,(y+nivel)/2,0,w,nivel-y,0xc68969,M.buffBrick,[0,0,w/3,(nivel-y)/3])
  const base=cota(0)+.942
  paño(m,0,(base+y)/2,.019,w,base-y,zocalo,M.marble,[0,0,w/3,.486])
  paño(m,0,base,.03,w,.058,cal,M.marble)
  m.box(0,nivel-.056,.046,w,.126,.159,0x966347,M.marble)
}

function estudio(m,x,y,w,h,detalle,abierta){
  const alto=h-.807
  paño(m,x,y+h/2-.117,.048,w,h+.234,melocoton,M.plaster)
  ventana(m,x,y+h/2+.116,.059,w-.24,alto-1.144,cal,0x3c5059,detalle,w<2.9?2:4)
  const d=(alto-1.266)*abierta
  const tope=y+h-.884
  paño(m,x,tope-d/2,.196,w-.299,d,0xcdbca4,M.shutter,[0,0,w,d*1.467])
  m.box(x,tope,.112,w+.119,.084,.257,0xad8065,M.marble)
  m.box(x,y+.262,.09,w,.121,.133,cal,M.marble)
  if(!detalle)return
  for(const s of [-1,1]){
    const a=x+s*.426
    paño(m,a,y+h-.396,.079,.477,.316,0x782d25,M.metal)
    paño(m,a,y+h-.396,.091,.419,.258,0x434b4c,M.shutter,[0,0,.32,.71])
  }
}

export function ondaCero(m,t,w,h,detalle){
  const d=w/3
  for(const s of [-1,0,1])estudio(m,s*d,0,d*(s===0?.81:.639),h,detalle,s===0?.452:.564)
  const y=h-.418
  m.box(0,y,.145,2.351,.554,.184,0x212327,M.metal)
  paño(m,-.967,y,.246,.178,.371,0x7abe37,M.metal)
  letters(m,'ONDA CERO',[.106,y,.253],[1,0],1.867,.406,cal)
  return true
}

export function berenguel(datos){
  bajoMarmia(datos)
  const {m,w,nivel,cota,detalle}=datos
  for(let k=0;k<4;k++){
    const x=(k-1.5)*w/4,y=cota(x)
    estudio(m,x,y,2.713,nivel-y-.106,detalle,k%2?.821:.677)
  }
}

function numero(m,x,y,n,z=.304){
  paño(m,x,y,z,.457,.287,0x413b36,M.metal)
  letters(m,n,[x,y,z+.019],[1,0],.387,.262,cal)
}

export function cancela(m,t,w,h,detalle){
  const r=w/2-.349,arranque=h-1.548
  const punto=(a,z)=>[Math.cos(a)*r,arranque+Math.sin(a)*.631,z]
  const n=detalle?16:8
  paño(m,0,arranque/2,.036,2*r,arranque+.021,0x19191b,M.metal)
  // El arco queda adelantado sobre la cancela. Las dovelas vuelven
  // hasta el enrejado para conservar el intradós desde la acera.
  for(let k=0;k<n;k++){
    const a=punto((k+1)*Math.PI/n,.283),b=punto(k*Math.PI/n,.283)
    const p=punto((k+1)*Math.PI/n,.036),q=punto(k*Math.PI/n,.036)
    m.quad(a,b,[b[0],h-.792,.283],[a[0],h-.792,.283],cuero,M.marble)
    m.quad(p,q,b,a,0x765040,M.marble)
    m.tri(p,[0,arranque-.033,.036],q,0x19191b,M.metal)
  }
  for(const s of [-1,1]){
    m.box(s*(w/2-.175),h/2-.396,.14,.351,h-.792,.287,melocoton,M.marble)
    m.box(s*r/2,arranque-.112,.09,r,.065,.044,0x493f3a,M.metal)
    if(detalle)m.box(s*.062,1.103,.153,.045,.354,.092,0xc59b63,M.chrome)
  }
  m.box(0,h-.409,.15,w+.217,.793,.326,melocoton,M.marble)
  m.box(0,h-.773,.167,w+.279,.08,.374,0xe5b69a,M.marble)
  letters(m,'MARMÍA',[0,h-.4,.336],[1,0],1.592,.312,0x573d30)
  numero(m,w/2-.171,2.082,t.number)
  if(detalle){
    for(let k=-6;k<=6;k++){
      const alto=arranque+.601*Math.sqrt(1-(k/7)**2)
      m.box(k*r/7,alto/2,.076,.032,alto,.062,0x413e39,M.metal)
    }
    m.box(0,.728,.078,2*r,.056,.076,0x534a43,M.metal)
    m.box(-w/2+.182,1.496,.308,.181,.428,.071,gris,M.metal)
    paño(m,-w/2+.182,1.443,.354,.118,.24,hierro,M.shutter)
  }
  return true
}

export function puerta101(m,t,w,h,detalle){
  const y=h-.729
  paño(m,0,y/2,.052,w,y,0x493830,M.marble)
  ventana(m,0,y/2+.088,.064,w-.739,y-.441,carbon,0x25282c,detalle)
  for(let i=0;i<3;i++){
    const x=(i-1)*w*.327
    paño(m,x,y+.318,.023,.541,.488,zocalo,M.metal)
    paño(m,x,y+.318,.042,.493,.438,0x4c494a,M.shutter)
  }
  for(const s of [-1,1])m.box(s*(w/2-.157),y/2,.161,.312,y,.301,0xb47c5e,M.marble)
  m.box(0,.151,.208,w-.536,.176,.398,zocalo,M.marble)
  m.box(0,.289,.147,w-.598,.126,.301,gris,M.marble)
  numero(m,w/2+.253,2.112,t.number,.04)
  if(detalle)m.box(-w/2+.183,1.48,.327,.174,.26,.061,gris,M.metal)
  return true
}

const violeta=0x663491,rosa=0xefcbdd

// Las dos siluetas de las placas se repiten en los extremos del rótulo.
function perfil(m,x,y,z,d,s){
  const c=s<0?violeta:0x242439
  const p=(u,v,t=0)=>[x+u*d*s,y+v*d,z+t]
  const bandas=(curva,t,color)=>{
    for(let i=1;i<curva.length;i++){
      const [a,l,r]=curva[i-1],[b,q,v]=curva[i]
      m.quad(p(l,a,t),p(r,a,t),p(v,b,t),p(q,b,t),color,M.plaster,undefined,[0,0,1])
    }
  }
  if(s<0){
    bandas([[-.527,-.229,-.206],[-.337,-.386,.217],[-.153,-.471,.344],[.104,-.46,.417],
      [.247,-.442,.413],[.355,-.361,.304],[.445,-.228,.172],[.484,-.145,.017]],0,c)
    bandas([[-.483,-.22,-.136],[-.335,-.206,.197],[-.16,-.209,.271],[-.074,-.197,.333],
      [.053,-.183,.294],[.153,-.119,.302],[.244,-.088,-.047]],.009,cal)
    m.tri(p(-.342,.193,.018),p(.278,.349,.018),p(-.097,.326,.018),rosa,M.plaster)
    m.tri(p(-.251,-.338,.018),p(-.179,.215,.018),p(-.255,.03,.018),violeta,M.plaster)
  }else{
    bandas([[-.345,-.211,-.127],[-.202,-.279,-.013],[-.059,-.344,.213],[.231,-.336,.327],
      [.331,-.253,.469],[.43,-.097,.346],[.492,-.031,.076]],0,c)
    bandas([[-.202,-.136,.211],[-.057,-.199,.379],[.003,-.129,.31],[.218,-.122,.318],
      [.264,.026,.228]],.009,cal)
    bandas([[-.447,.099,.156],[-.394,-.043,.236],[-.308,-.159,.277],[-.13,-.166,.315],
      [-.076,-.155,.044],[.069,-.161,-.126]],.017,c)
  }
  m.tri(p(.087,.073,.023),p(.286,.114,.023),p(.191,.035,.023),c,M.plaster,[0,0,1])
}

function cartel(m,x,y,h){
  m.box(x,y,.111,.876,h,.187,carbon,M.metal)
  paño(m,x,y,.219,.816,h-.079,0xfcf3f6,M.metal)
  paño(m,x,y-.26,.237,.816,.473,rosa,M.metal)
  paño(m,x,y-.417,.256,.816,.107,violeta,M.metal)
  letters(m,'PELUQUERÍA',[x,y-.224,.268],[1,0],.734,.139,carbon)
  for(const s of [-1,1])perfil(m,x+s*.181,y+.251,.239,.446,s)
}

export function antolin(m,t,w,h,detalle){
  const a=h-.838,d=w-2.502
  paño(m,0,a/2,.081,d,a,0x211e23,M.metal)
  paño(m,0,a/2,.099,d-.175,a-.142,0xcac1b9,M.services,[.113,.254,.882,.496])
  m.box(0,h-.419,.192,w,.791,.312,carbon,M.metal)
  paño(m,0,h-.419,.362,w-.081,.714,0xf5ebf1,M.metal)
  paño(m,0,h-.618,.381,w-.111,.191,rosa,M.metal)
  letters(m,'Mª ISABEL ANTOLÍN',[0,h-.33,.398],[1,0],w-1.812,.446,0x343243)
  letters(m,'PELUQUERÍA UNISEX',[0,h-.61,.398],[1,0],2.655,.194,0x7d5773)
  for(const s of [-1,1]){
    perfil(m,-s*(w/2-.543),h-.405,.401,.643,s)
    if(detalle)cartel(m,s*(d/2+.528),a/2+.519,a-1.101)
  }
  if(detalle){
    m.box(0,2.284,.131,d,.078,.099,carbon,M.metal)
    m.box(d*.087,a/2,.139,.076,a,.119,carbon,M.metal)
    m.box(-d*.226,.162,.18,d*.555,.148,.376,zocalo,M.marble)
    paño(m,d*.286,1.171,.138,d*.372,2.137,0x86817e,M.services,[.549,.313,.859,.495])
    m.box(d*.138,1.071,.201,.044,.618,.081,cal,M.chrome)
    paño(m,d*.283,2.475,.147,.38,.204,zocalo,M.metal)
    letters(m,t.number,[d*.283,2.475,.17],[1,0],.353,.22,carbon)
    for(let i=0;i<3;i++){
      const x=-.513+i*.054,y=.436+i*.333
      paño(m,x,y,.184,.491-i*.048,.34,zocalo,M.metal)
      paño(m,x,y,.196,.409-i*.048,.261,0x373743,M.metal)
    }
  }
  return true
}
