import { pisosSobre } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { cristalera, ventana } from './ventanas.js'

const caliza=0xe6e1d4,blanco=0xfffcf4,oro=0xe6ac31,gris=0x46534f,cristal=0x586165
const lados=[-1,1]
const hueco=2.683,fondo=2.456,techo=2.918

function rotulo(m,t,w,h,detalle){
  const u=w*.218,alto=Math.min(h,3.575)
  paño(m,-w*.301,1.956,.136,.293,.204,0x334a36)
  letters(m,'11',[-w*.301,1.958,.15],[1,0],.253,.231,blanco)
  m.box(-w*.207,1.491,.146,.668,.232,.057,0xc0a164,M.metal)
  letters(m,'ONCE',[-w*.207,1.532,.179],[1,0],.386,.161,gris)
  letters(m,'DELEGACIÓN ALMERÍA',[-w*.207,1.442,.18],[1,0],.618,.068,gris)
  for(const [i,l] of [...'ONCE'].entries()){
    const y=alto-.887-i*.326
    letters(m,l,[u+.022,y-.023,.139],[1,0],.332,.51,0x765627)
    letters(m,l,[u,y,.154],[1,0],.332,.51,oro)
  }
  if(!detalle)return true
  const cabeza=alto-.431
  m.post(u,cabeza-.046,.154,.092,.046,oro,M.metal,8)
  for(const s of lados){
    const pie=u+.092*s
    m.tube([u,cabeza-.073,.154],[pie,cabeza-.246,.154],.041,.033,oro,M.metal,5)
  }
  m.tube([u+.067,cabeza-.136,.154],[u+.189,cabeza-.246,.154],.013,.011,oro,M.metal,5)
  m.box(u,1.363,.144,.664,.397,.088,0xd7d5c9,M.metal)
  paño(m,u,1.439,.201,.598,.184,0xf5c321)
  letters(m,'ONCE',[u,1.445,.222],[1,0],.532,.212,0x19773a)
  for(const s of lados)paño(m,u+.151*s,1.257,.201,.238,.126,s>0?0xb5312b:0x468541)
  return true
}

function puerta(m,t,w,h,detalle){
  paño(m,0,1.993,0,w+.022,4.522,gris,M.metal)
  cristalera(m,0,.104,w-.065,2.669,0x29302d,cristal,detalle)
  letters(m,'SALIDA',[0,2.563,.139],[1,0],.502,.148,blanco)
  return true
}

function basamento({m,b,i,w,y,top,detalle}){
  if(i===3){
    const suelo=b.umbralOnce
    m.box(0,suelo-.174,fondo/2,hueco,.348,fondo+.373,caliza,M.marble)
    m.box(0,(top+suelo+techo)/2,fondo/2,hueco,top-suelo-techo,fondo+.032,caliza,M.marble)
    m.box(0,suelo+techo-.038,fondo+.02,hueco,.106,.157,gris,M.metal)
    if(detalle)for(const d of [.563,1.91])
      m.post(0,suelo+techo-.022,d,.024,.113,blanco,M.lamp,10)
    return
  }
  paño(m,0,(y+top)/2,0,w,top-y,caliza,M.marble,[0,0,w/3,(top-y)/3])
  if(i===2 || i===4)return
  const n=Math.ceil(w/1.125)
  if(detalle){
    for(let i=1;i<n;i++)paño(m,(i/n-.5)*w,(y+top)/2,.009,.012,top-y,0xbfb8ab)
    for(let i=1;i<6;i++)paño(m,0,top-.768*i,.009,w,.014,0xbfb8ab)
  }
  const izq=i===1,l=izq?.261:2.238,r=izq?w-.896:w-.338
  const x=(l+r-w)/2,ancho=r-l
  ventana(m,x,top-2.123,.042,ancho,2.109,gris,cristal,detalle,Math.ceil(ancho/1.427))
  if(detalle){
    const k=Math.round(ancho/.196)
    for(let j=0;j<k;j++){
      const u=x+ancho*((j+.5)/k-.5)
      paño(m,u,top-2.123,.173,.066,2.105,gris,M.metal)
    }
    for(const s of lados){
      m.box(x,top-2.123+s*.762,.165,ancho,.136,.085,gris,M.metal)
      m.box(x,top-2.123+s*.949,.165,ancho,.047,.085,gris,M.metal)
    }
    if(!izq)m.box(-w*.5+1.651,top-.548,.205,.226,.183,.309,0x1d282c,M.metal)
  }
  m.box(0,top-.163,.126,w,.297,.382,blanco,M.marble)
}

function oficinas({m,w,y,top,plantas,detalle}){
  const alto=(top-y-.346)/plantas,n=3,d=(w-.716)/n
  paño(m,0,(y+top)/2,0,w,top-y,caliza,M.marble,[0,0,w/3,(top-y)/3])
  for(let i=0;i<plantas;i++){
    const u=y+i*alto
    m.box(0,u+.122,.079,w,.243,.283,blanco,M.marble)
    for(let j=-1;j<=1;j++){
      const x=j*d
      ventana(m,x,u+alto*.533,.059,d-.494,alto*.553,gris,cristal,detalle,4)
      if(!detalle)continue
      const h=(((j+3)*11+i*7)%6)*.244
      if(h)paño(m,x,u+alto*.81-h/2,.132,d-.587,h,0xd9d8cd,M.shutter,[0,0,d,h])
      m.box(x,u+alto*.825,.151,d-.288,.147,.287,caliza,M.marble)
    }
  }
  m.box(0,top-.207,.092,w,.179,.324,blanco,M.marble)
}

// La sede tiene cinco plantas a la calle, dos patios de luces y dos
// núcleos más altos en el interior de la manzana. El acceso ocupa la
// primera crujía y conserva el portal 11 en el fondo del entrante.
export function sedeOnce(city,finca){
  const b=finca(154,67.57),fila=b?.facades?.get(1),portal=fila?.[0]
  if(b?.name!=='ONCE' || b.facades?.size!==1 || fila?.length!==1 ||
    portal.number!=='11' || contorno(b).length!==4)return
  const p=contorno(b),{x,z,yaw,w}=frente(p,1)
  const pos=(u,v)=>offset([x,z],u,v,yaw)
  const u=portal.u-w/2,l=u-hueco/2,r=u+hueco/2
  const acceso=pos(u,-fondo/2),nivel=city.land.base(...pos(u,0))+.116
  b.umbralOnce=nivel
  b.points=b.outer=[p[0],p[1],pos(l,0),pos(l,-fondo),pos(r,-fondo),pos(r,0),p[2],p[3]]
  b.facades=new Map([[3,[colocar(portal,b,3,.019,hueco-.019)]]])
  portal.modelo=puerta
  const t=alta(city,b,5,.029,2.144,'office','ONCE','11',rotulo)
  t.aliases='Dirección Administrativa de la ONCE Organización Nacional de Ciegos Españoles'
  b.height=4.134
  b.levels=1
  b.frentesCentro=[]
  for(let i=1;i<=5;i++)b.frentesCentro[i]=basamento
  city.addStep(...acceso,hueco,fondo+.373,yaw,nivel)
  city.addCeiling(...acceso,hueco,fondo,yaw,nivel+techo)
  city.fixture(acceso,nivel+techo-.172,.268)
  const altos=pisosSobre(city,b,p,4,13.813,'office')
  altos.frentesCentro=[]
  altos.frentesCentro[1]=oficinas
  const planta=perfil=>perfil.map(q=>pos(...q))
  altos.holes=[planta([[-6.396,-13.761],[-6.396,-18.938],[-5.341,-18.938],[-5.341,-17.832],
    [-3.623,-17.832],[-3.623,-15.08],[-5.341,-15.08],[-5.341,-13.761]]),
    planta([[-6.679,-25.266],[-6.679,-28.134],[-5.473,-28.134],[-5.473,-25.266]])]
  const sexto=pisosSobre(city,altos,planta([[-6.538,-7.213],[.781,-7.394],[.106,-25.174],
    [1.672,-25.184],[1.495,-30.944],[-7.046,-30.944],[-6.824,-21.975]]),1,3.274,'office')
  sexto.holes=altos.holes
  for(const v of [-10.941,-17.951])
    pisosSobre(city,sexto,planta([[-5.18,v],[-2.544,v],[-2.544,v-3.972],[-5.18,v-3.972]]),1,2.491,'office')
}
