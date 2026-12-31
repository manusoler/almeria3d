import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton } from './huecos-tiendas.js'
import { maceta, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { letrero } from './pubs-eduardo.js'

const cal=0xfff2d8,blanco=0xfffdf1,arena=0xceb08a,piedra=0xeedbc1,hierro=0x312c29,madera=0x784138
const rojo=0xb92930,borde=0x841d24,hoja=0x294a2c,carbon=0x231e21,oro=0xffc571
const acero=0x868485,aluminio=0xdddfde,vidrio=0x7d9198
const par=[-1,1]

function casa(o){
  const {m,w,i,nivel,cota,detalle}=o
  muro(o,piedra,cal,0xcdb091)
  const n=i===4?5:3
  balcones(o,n,1,{marco:cal,salida:.421,ancho:1.168,persiana:hierro,tallado:true})
  const paso=w/n
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*paso
    const puerta=j===1 && i===4,y=cota(x)+(puerta?0:.584)
    porton(m,x,y,puerta?1.671:1.33,nivel-y-.594,detalle,puerta?madera:hierro,!puerta)
  }
  for(const s of par){
    const x=(w/2-.353)*s
    for(let j=0;j<2;j++){
      const pie=j?nivel:cota(x)-.457,h=(j?o.top:nivel)-pie-.278
      m.box(x,pie+h/2,.083,.46,h,.175,piedra,M.marble)
      m.box(x,pie+h-.197,.118,.582,.221,.245,cal,M.marble)
    }
  }
  if(i===4)placaCalle(m,w/2-1.719,nivel-.355,'PADRE LUQUE')
}

function balconRojo(o){
  const {m,w,nivel,top,cota,detalle}=o
  muro(o,0xb04435,cal,0xc69779)
  const h=top-nivel-.855
  for(const x of [-5.42,-.752,5.421]){
    balconera(m,x,nivel+.031,1.173,h,cal,detalle)
    if(detalle){
      m.box(x,nivel+h+.22,.15,.335,.396,.291,blanco,M.marble)
      for(const s of par)m.box(x+s*.517,nivel-.375,.177,.146,.557,.593,cal,M.marble)
    }
  }
  vuelo(m,0,nivel,w-1.117,.616,blanco,detalle)
  if(detalle){
    for(let i=-49;i<=49;i++)
      paño(m,i*.137,nivel+.443,.628,.021,.841,blanco)
    m.box(0,nivel+.903,.619,w-1.096,.047,.095,blanco,M.metal)
    for(const x of [-4.718,-1.774,4.717])maceta(m,x,nivel+.008,.36,.226)
  }
  porton(m,6.182,cota(6.182),1.439,2.967,detalle,madera)
  paño(m,4.587,cota(4.587)+1.326,.039,1.351,2.923,arena,M.shutter)
}

function guacha(m,t,w,h,detalle){
  const pie=h-.896
  paño(m,0,pie*.5-.087,.034,w,pie+.187,hoja,M.plaster)
  paño(m,0,h-.441,.052,w,.913,rojo,M.paint)
  m.box(0,.098,.068,w,.275,.154,borde,M.marble)
  m.box(0,pie,.164,w,.086,.36,borde,M.metal)
  const x=w/2-2.186,a=Math.min(2.671,pie-.125)
  paño(m,x,pie/2,.067,3.073,pie,carbon)
  for(const s of par)for(let j=0;j<9;j++){
    const q=pie/9
    for(let i=0;i<2;i++)if((i+j)%2===0)
      paño(m,x+s*(1.106+i*.276),q*(j+.5),.084,.276,q,blanco)
  }
  for(const s of par){
    const u=x+s*.459
    m.box(u,a*.5,.136,.894,a,.102,rojo,M.paint)
    paño(m,u,a*.621,.194,.739,a*.627,0x44333b,M.window)
    if(detalle){
      for(const k of par)paño(m,u+.132*k,a*.621,.207,.04,a*.638,rojo)
      for(let j=1;j<=4;j++)paño(m,u,a*(.304+.126*j),.212,.741,.041,rojo)
      m.box(x+s*.097,1.122,.236,.057,.334,.095,oro,M.chrome)
      paño(m,u,a*.163,.21,.681,.484,borde)
    }
  }
  m.box(x,.044,.154,2.81,.089,.455,rojo,M.marble)
  paño(m,x,a+.026,.149,1.845,.074,cal,M.lamp)
  numero(m,w/2-.295,2.047,'22',borde)
  m.box(-1.597,pie+.452,.108,5.188,.673,.118,borde,M.paint)
  letrero(m,'LA GUACHA',-1.597,pie+.455,.174,4.639,.491,blanco)
  m.tube([-2.29,1.985,.044],[-2.29,1.985,.118],.771,.771,cal,M.marble,24)
  letrero(m,'CAFE',-2.29,2.197,.141,1.069,.316,borde,M.decal)
  letrero(m,'PUB',-2.29,1.781,.141,1.031,.312,hoja,M.decal)
  if(detalle){
    for(const u of [-3.661,.568,2.252]){
      m.box(u,pie+.81,.363,.072,.077,.61,carbon,M.metal)
      m.post(u,pie+.685,.627,.114,.139,carbon,M.metal,9,.096)
      m.post(u,pie+.669,.627,.027,.134,cal,M.lamp,9)
    }
    for(const u of [-4.476,-.341]){
      m.box(u,1.713,.122,.94,1.374,.129,madera,M.iroko)
      paño(m,u,1.713,.199,.837,1.251,0x303a34)
      letrero(m,u< -2?'CAFE':'TE',u,2.061,.208,.653,.197,cal,M.decal)
      for(let j=0;j<4;j++)paño(m,u-.05,1.783-j*.163,.211,.49+.106*(j%3),.021,blanco)
    }
  }
  return true
}

// La planta baja es una pieza distinta a la de las viviendas. La
// rasante sube por Padre Luque hasta casi tocar la primera imposta.
function bajos(o){
  const {m,i,w,nivel,y,detalle,cota}=o
  muro(o,arena,piedra)
  paño(m,0,(y+nivel)/2,.022,w,nivel-y,0xc0a580,M.marble,[0,0,w/2,(nivel-y)/2])
  m.box(0,nivel-.12,.082,w,.241,.179,piedra,M.marble)
  if(i===1){
    const x=-w/2+1.543
    porton(m,x,cota(x),1.826,nivel-cota(x)-.486,detalle,hierro,true)
    numero(m,x+1.166,cota(x)+2.163,'2')
    return
  }
  for(const s of [-12.7,-8.632,-4.41,-.38,4.114,7.642,12.213]){
    const h=s>3?.366:.592
    paño(m,s,nivel-.379-h*.5,.042,2.351,h+.108,hierro)
    paño(m,s,nivel-.379-h*.5,.056,2.244,h,acero,M.shutter)
    if(detalle)m.box(s,nivel-.444-h,.056,2.413,.052,.186,piedra,M.marble)
  }
  if(detalle){
    for(let j=1;j<=6;j++)paño(m,0,nivel-.284-j*.458,.027,w,.016,0x89735b)
    for(let j=-7;j<=7;j++)paño(m,j*2.091,(nivel+y)*.5,.028,.019,nivel-y,0x957f6d)
  }
}

// Los balcones centrales sobresalen entre bandas de ladrillo. Los
// cierres alternan con terrazas abiertas en la misma línea del forjado.
function viviendas(o){
  const {m,w,nivel,top,plantas,detalle,i}=o
  muro(o,0xc27761,cal)
  const n=i===6?4:7,d=w/n,h=(top-nivel-.283)/plantas
  for(let k=0;k<n;k++){
    const x=(k+.5)*d-w*.5
    const balcon=i===6?k===1||k===2:k===1||k===4
    if(!balcon)paño(m,x,(nivel+top)*.5,.024,d-.565,top-nivel,0xeccd9c,M.brick,[0,0,d/3,(top-nivel)/3])
    for(let j=0;j<plantas;j++){
      const pie=nivel+j*h
      const cerrado=balcon && (j+2*k)%5===0
      const b=balcon?d-.786:d-1.487,y=pie+(balcon?.246:.81),alto=balcon?h-.627:h-1.181
      paño(m,x,y+alto/2,.063,b+.144,alto+.141,cal)
      paño(m,x,y+alto/2,.079,b,alto,vidrio,M.window)
      if(detalle){
        paño(m,x,y+alto/2,.101,.076,alto,aluminio)
        const l=alto*[.146,.328,.714,.512,.987][(k+3*j)%5]
        paño(m,x,y+alto-l/2,.139,b,l,0xbeaba0,M.shutter,[0,0,b*.776,l])
      }
      if(!balcon)continue
      m.box(x,pie+.037,.417,d-.172,.173,.875,cal,M.marble)
      m.box(x,pie+.564,.754,d-.327,.919,.166,0xb56a56,M.brick)
      if(cerrado){
        paño(m,x,pie+1.031+(h-1.1)*.5,.764,d-.331,h-1.1,0x6a6d6c,M.window)
        if(detalle)for(const s of [-1,0,1])paño(m,x+s*(d-.332)/3,pie+(h+1)/2,.775,.046,h-1.067,aluminio)
      }
    }
  }
  if(i===6)placaCalle(m,w/2-1.212,nivel+.469,'SAN PEDRO')
}

function maracas(m,t,w,h,detalle){
  const x=-1.477,p=w*.213
  paño(m,0,h*.5-.072,.042,w,h+.16,0x5c3031,M.marble)
  paño(m,0,h*.5,.059,w-.238,h-.204,0xae804e,M.marble,[0,0,3.124,1.418])
  const sello=-w*.378,cy=h*.526
  m.tube([sello,cy,.076],[sello,cy,.108],.841,.841,oro,M.chrome,18)
  m.tube([sello,cy,.109],[sello,cy,.133],.795,.795,0x63282a,M.marble,18)
  for(const s of par){
    m.tube([sello-.289*s,cy-.376,.148],[sello+.316*s,cy+.34,.148],.034,.029,oro,M.backlit,6)
    m.ellipsoid(sello+.297*s,cy+.309,.166,.144,.184,.046,oro,M.backlit,10,6)
  }
  const vidrio=h-.646
  for(const s of par){
    const u=x+s*.552
    m.box(u,vidrio*.5,.117,1.094,vidrio,.093,hierro,M.metal)
    paño(m,u,vidrio*.5,.171,.968,vidrio-.143,0xbfc6bf,M.glass)
    m.tube([u,1.413,.175],[u,1.413,.194],.256,.256,0x752622,M.metal,18)
    for(const k of par)m.tube([u+.182*k,1.508,.197],[u,1.331,.197],.014,.014,oro,M.chrome,5)
    letrero(m,'MARACAS',u,1.05,.203,.719,.093,hierro,M.decal)
    if(detalle){
      m.box(x+s*.092,.93,.251,.041,.417,.114,acero,M.chrome)
      m.box(u,.079,.119,1.09,.117,.13,acero,M.chrome)
    }
  }
  m.box(p,h*.536,.093,4.376,h-.454,.056,0x571e25,M.paint)
  const y=h*.571
  letrero(m,'MARACAS',p,y,.13,3.967,.582,oro)
  letrero(m,'ALMERIA',p,y-.588,.13,1.794,.208,cal)
  m.box(0,h-.196,.149,w-.059,.263,.236,carbon,M.metal)
  paño(m,-w*.251,h-.196,.273,4.062,.046,0xe05290,M.lamp)
  if(detalle){
    for(const u of [x-1.161,x+1.161,p-2.252,p+2.252])
      m.box(u,h/2,.157,.093,h-.062,.193,acero,M.chrome)
    paño(m,0,h-.34,.177,w-.289,.037,oro,M.lamp)
  }
  return true
}

export function* bajosPadreLuque(city){
  const fachada=fachadasEduardo(city)
  const b=fachada(-85.87,117.595,1,13.911,bajos)
  const fila=b?.facades?.get(1),t=fila?.[0]
  if(fila?.length!==1 || t.title!=='Cuore' || t.modelo)return
  fachada(-85.87,117.595,2,31.689,bajos)
  fachada(-85.46,117.61,6,18.102,viviendas)
  fachada(-85.46,117.61,7,31.496,viviendas)
  t.anterior={p:t.wall,nombre:facadeLabel(t)}
  colocar(t,b,1,3.702,13.782)
  Object.assign(t,{modelo:maracas,title:'Maracas',kind:'pub',number:'2',
    nombres:['Cuore','Pub Cuore','Maracas Almería','Discoteca Maracas']})
  city.fixture(t.face,city.land.base(...t.wall)+2.768,.396)
  yield
  fachada(-70.51,101.75,4,16.721,casa)
  fachada(-70.51,101.75,5,10.933,casa)
  const rojo=fachada(-85.21,96.525,11,15.015,balconRojo)
  if(!rojo)return
  const cafe=alta(city,rojo,11,.267,10.817,'pub','La Guacha','22',guacha,'Calle Padre Luque')
  if(!cafe)return
  cafe.nombres=['Café Pub La Guacha','La Guacha Cafetería Pub']
  city.fixture(cafe.face,city.land.base(...cafe.wall)+2.899,.469)
  return {t,cafe}
}
