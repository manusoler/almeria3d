import { maquina } from './alzados-escorpio.js'
import { vuelo } from './escaparates-centro.js'
import { pisosSobre, replantear } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { along, offset, pose } from './math.js'
import { M } from './mesh.js'
import { banderola, puntRoma, regalos, viajes } from './tiendas-mendez.js'
import { ventana } from './ventanas.js'

const calle='Calle Méndez Núñez',lados=[-1,1]
const marfil=0xf4ecd8,piedra=0xcab59c,acero=0x9e988e,humo=0x494b4e,bronce=0x65554a
const negro=0x2d2828,purpura=0x86245d,oro=0xecc362

// En el 5 las terrazas vuelan por delante de la medianera. Los dos
// retornos son oblicuos y las carpinterías sólo cierran algunos pisos.
function cinco({m,w,nivel,top,plantas,detalle}){
  const h=(top-nivel)/plantas,d=w/2-1.42
  paño(m,0,(top+nivel)/2,0,w,top-nivel,piedra,M.buffBrick,[0,0,w/3,(top-nivel)/3])
  for(let j=0;j<plantas;j++){
    const y=nivel+h*j,cerrado=j%4!==0,marco=j===1?negro:marfil
    m.box(0,y+.397,.596,d*2,.854,1.253,piedra,M.buffBrick)
    m.box(0,y+.828,1.193,2*d,.083,.162,bronce,M.metal)
    for(const s of lados){
      const u=s*w/2,r=s*d
      m.quad([r,y,0],[r,y,1.222],[u,y,0],[u,y,-.066],piedra,M.marble)
      const [x,z,a,b]=s<0?[u,0,r,1.222]:[r,1.222,u,0]
      m.quad([x,y,z],[a,y,b],[a,y+.826,b],[x,y+.826,z],piedra,M.buffBrick,[0,0,.662,.291])
      m.quad([x,y+.821,z],[a,y+.821,b],[a,y+h,b],[x,y+h,z],cerrado?humo:bronce,M.window)
      if(detalle)m.tube([x,y+.849,z],[a,y+.849,b],.043,.043,bronce,M.metal,5)
    }
    const z=cerrado?1.163:.067
    ventana(m,0,y+.411+h/2,z,2*d,h-.822,marco,humo,detalle,cerrado?6:4,cerrado)
    if(!detalle)continue
    for(const s of lados){
      if(cerrado && (j+s)%3)paño(m,s*d*.493,y+h-.723,z+.122,d-.114,1.318,marfil,M.shutter,[0,0,2,1.4])
      if(!cerrado)m.box(s*(d-.054),y+h/2,1.122,.132,h,.132,bronce,M.metal)
    }
    if(!cerrado)paño(m,0,y+1.013,1.218,2*d,.337,negro,M.rail,[0,0,2*d,.5])
  }
  m.box(0,top-.091,.584,d*2+.18,.176,1.365,piedra,M.marble)
}

// Tres calles de huecos oscuros y toldillos replegados en el 7.
// La casa vecina tiene balcones corridos de aluminio y obra lisa.
function siete(m,x,w,nivel,h,detalle){
  const paso=w/3
  for(let k=-1;k<=1;k++){
    const u=x+paso*k
    ventana(m,u,nivel+h*.478,.061,paso-.701,h*.836,negro,0x353639,detalle,3)
    vuelo(m,u,nivel+.141,paso-.418,.683,piedra,detalle)
    if(detalle){
      m.box(u,nivel+h-.279,.274,paso-.386,.139,.543,0xd1ae74,M.cloth)
      for(const s of lados)m.tube([u+s*paso*.4,nivel+h-.984,.133],
        [u+s*paso*.4,nivel+h-.305,.493],.022,.022,acero,M.metal,4)
    }
  }
}

function pisosSiete({m,w,nivel,top,detalle}){
  paño(m,0,(nivel+top)/2,0,w,top-nivel,0xb4a897,M.marble,[0,0,w/2.5,4])
  const h=(top-nivel-.824)/3
  for(let i=0;i<3;i++)siete(m,0,w,nivel+i*h,h,detalle)
  m.box(0,top-.704,.321,w,.187,.846,marfil,M.marble)
  m.box(0,top-.143,.263,w,.198,.657,piedra,M.marble)
  if(detalle)for(let i=0;i<19;i++)m.box((i-9)*w/19,top-.417,.356,.277,.391,.377,marfil,M.marble)
}

function nueve(m,x,w,y,h,k,detalle){
  const d=w-1.654,u=x-.827
  m.box(x+w/2-.748,y+h/2,.32,1.496,h,.673,0xe5dac7,M.marble)
  ventana(m,x+w/2-.746,y+h*.529,.668,.867,h*.64,acero,humo,detalle)
  const cerrado=k%3!==0,z=cerrado?.717:.074
  m.box(u,y+.129,.351,d,.292,.808,0xd3c5b7,M.marble)
  ventana(m,u,y+h*.55,z,d-.064,h*.846,marfil,humo,detalle,4,cerrado)
  if(!detalle)return
  if(k%2===0)paño(m,u,y+h*.73,z+.124,d-.186,h*.361,marfil,M.shutter,[0,0,3.8,1])
  paño(m,u,y+.618,.934,d-.06,.757,acero,M.rail,[0,0,d*.993,.864])
  for(const a of [.609,1.013])m.box(u,y+a,.936,d,.059,.059,acero,M.metal)
  for(const s of lados)m.box(u+s*(d/2-.128),y+.602,.84,.05,.875,.223,acero,M.metal)
}

function pisosNueve({m,w,nivel,top,plantas,detalle}){
  const h=(top-nivel)/plantas
  paño(m,0,(nivel+top)*.5,0,w,top-nivel,0xded7c6,M.marble)
  for(let k=0;k<plantas;k++)nueve(m,0,w,nivel+k*h,h,k,detalle)
}

const fin5=11.251,fin7=22.643
function entreplanta({m,w,y,nivel,top,cota,detalle}){
  const x=fin5/2-w/2,h=top-nivel
  paño(m,0,(y+top)/2,0,w,top-y,piedra,M.marble,[0,0,w/2.8,2.4])
  paño(m,x,(nivel+top)/2,.035,fin5,h,piedra,M.buffBrick,[0,0,4.619,1.419])
  ventana(m,x,nivel+h*.612,.087,fin5-.284,h*.659,bronce,humo,detalle,8)
  m.box(x-.93,nivel+.615,.319,4.316,.794,.567,purpura,M.metal)
  letters(m,'QUADRO',[x-.93,nivel+.715,.619],[1,0],2.401,.41,marfil)
  letters(m,'ABOGADOS Y ECONOMISTAS',[x-.93,nivel+.39,.619],[1,0],3.357,.202,marfil)
  const u=8.871-w/2,b=cota(u),alto=nivel-b-.471
  ventana(m,u,b+alto/2,.038,4.038,alto,bronce,0x3e5052,detalle,3,true)
  if(detalle){
    maquina(m,x-3.731,nivel+.681)
    banderola(m,x+1.472,nivel+.679,1.308,.83,purpura,'QUADRO','ABOGADOS')
    banderola(m,u-1.639,nivel-.191,1.122,.558,oro,'GALERÍA','DE ARTE',negro)
    // La antigua galería conserva la banderola sobre el local vacío.
    paño(m,u+1.192,b+1.487,.182,.801,.387,oro)
    letters(m,'SE VENDE',[u+1.189,b+1.493,.19],[1,0],.729,.211,negro)
  }
  siete(m,(fin5+fin7-w)/2,fin7-fin5,nivel,h,detalle)
  nueve(m,fin7/2,w-fin7,nivel,h,0,detalle)
}

// Los tres portales y la tienda del chaflán comparten zócalo en el
// extracto. Restituir las medianeras sin mover la puerta de Tuctuc.
export function imparesMendez(city,finca,b,alto,oficinas){
  const p=contorno(b),q=contorno(alto).slice(),f=frente(p,2)
  if(b.facades.has(2) || Math.abs(f.w-36.09)>.1)return
  const punto=u=>along(p[2],p[3],u/f.w)
  q[5]=punto(fin5)
  q[6]=punto(fin7)
  replantear(city,alto,q)
  const lateral=5.816,extremo=punto(f.w-lateral),{yaw}=f
  const torre=pisosSobre(city,alto,[q[6],extremo,offset(extremo,0,-10.761,yaw),offset(q[6],0,-10.761,yaw)],2,6.206)
  torre.frentesCentro=[pisosNueve]
  // La crujía de esquina sigue a la misma altura que la del chaflán.
  const juntoEsquina=pinta=>datos=>{
    const {m,w,cota}=datos,ancho=w-lateral
    m.at(pose(-lateral/2,0,0),()=>pinta({...datos,w:ancho,cota:x=>cota(x-lateral/2)}))
    m.at(pose(ancho/2,0,0),()=>oficinas({...datos,i:2,w:lateral,cota:x=>cota(x+ancho/2)}))
  }
  alto.frentesCentro[5]=pisosSiete
  alto.frentesCentro[6]=juntoEsquina(pisosNueve)
  b.frentesCentro[2]=juntoEsquina(entreplanta)
  const bloque=finca(106.14,145.61)
  if(bloque?.minHeight===b.height && contorno(bloque).length===16)(bloque.frentesCentro??=[])[7]=cinco
  const local=(l,r,tipo,nombre,n,modelo,alias)=>{
    const t=alta(city,b,2,l,r,tipo,nombre,n,modelo,calle)
    if(t && alias)t.aliases=alias
  }
  local(.105,4.814,'store','Don Regalón','5',regalos,'Regalos')
  local(4.884,6.726,'door','','5',portalRambla,'Quadro abogados y economistas')
  local(11.329,21.029,'fashion','Punt Roma','7',puntRoma,'PuntRoma')
  local(21.112,22.621,'door','','7',portalRambla)
  local(22.695,28.412,'office','Viajes El Corte Inglés','9',viajes,'Agencia de viajes')
  local(28.501,30.212,'door','','9',portalRambla)
  const infantil=b.facades.get(3)[0]
  infantil.number='11'
}
