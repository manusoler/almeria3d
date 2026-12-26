import { maquina } from './alzados-escorpio.js'
import { vuelo } from './escaparates-centro.js'
import { pisosSobre } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { along, pose } from './math.js'
import { M } from './mesh.js'
import { misako, williot } from './tiendas-mendez.js'
import { ventana } from './ventanas.js'

const calle='Calle Méndez Núñez',lados=[-1,1]
const marfil=0xf5ecd7,arena=0xcebba5,rosa=0xd49d91,granate=0x753e33
const aluminio=0xc9c5bb,vidrio=0x43505c,negro=0x292630,azul=0x273b6b

function autoescuela(m,t,w,h,detalle){
  const altura=3.032
  paño(m,0,1.357,.034,w,3.407,negro,M.marble)
  ventana(m,0,1.452,.048,w-.264,2.794,0x423e37,0x21242a,detalle,2,true)
  m.box(0,altura-.073,.144,w,.238,.286,negro,M.metal)
  letters(m,'6',[0,altura-.063,.304],[1,0],.334,.232,marfil)
  if(detalle){
    m.box(w*.379,1.237,.185,.312,.503,.163,aluminio,M.chrome)
    m.box(.093,1.124,.179,.038,.512,.077,marfil,M.chrome)
    for(let i=0;i<5;i++)paño(m,w*.379,1.139+i*.061,.275,.204,.039,negro)
  }
  return true
}

// La galería de Carreteras llega hasta el plano de la medianera. A
// continuación queda el garaje, el acceso a la primera planta y el
// antiguo comercio a pie de calle con la persiana metálica echada.
function seis({m,w,y,top,cota,detalle}){
  const x=-1.876,nivel=cota(x)+3.067,h=(top-nivel)/2
  paño(m,0,(y+top)/2,0,w,top-y,arena,M.marble,[0,0,w/3,(top-y)/2.3])
  const garaje=w/2-1.071,base=cota(garaje)
  paño(m,garaje,base+1.068,.038,2.085,2.764,0x343338,M.shutter,[0,0,1.2,2.99])
  const cierre=3.783-w/2,d=6.874
  paño(m,cierre,(y+nivel)/2,.031,d,nivel-y,aluminio,M.shutter,[0,0,d*.5,2.5])
  m.box(cierre,nivel-.182,.166,d+.224,.293,.339,0x68696a,M.metal)
  m.box(cierre+.895,nivel+.301,.217,4.361,.666,.445,azul,M.metal)
  m.box(cierre+.822,nivel+.942,.156,4.417,.548,.311,0xe47529,M.metal)
  letters(m,titulo,[cierre+.822,nivel+.951,.324],[1,0],3.977,.365,marfil)
  letters(m,'CROQUETAS',[cierre+.895,nivel+.299,.456],[1,0],2.927,.34,0xb7bdce)
  for(let i=0;i<2;i++){
    const z=nivel+i*h
    paño(m,x,z+h*.5,.013,7.686,h,0xa6a7a5,M.metal)
    ventana(m,x,z+h*.648,.135,7.113,h*.631,aluminio,vidrio,detalle,7,true)
    ventana(m,3.576,z+h*.515,.048,1.116,h*.652,aluminio,vidrio,detalle,1)
  }
  if(!detalle)return
  paño(m,cierre+.162,nivel-1.095,.071,1.421,.456,0xdd6f24)
  letters(m,'SE VENDE',[cierre+.158,nivel-1.098,.089],[1,0],1.251,.32,negro)
  for(const s of lados)m.box(cierre+s*d*.5,nivel-1.454,.087,.112,3.116,.117,0x5b5751,M.metal)
  for(const u of [-4.755,-3.837])maquina(m,u,nivel+.512)
  maquina(m,x+.872,nivel+h+.467)
  m.box(1.118,nivel+1.386,.691,.117,1.017,.811,0xe98e36,M.metal)
  m.box(1.118,nivel+1.386,.144,.052,.134,.381,negro,M.metal)
  for(const s of lados){
    m.box(1.118+s*.074,nivel+1.413,.689,.022,.638,.595,0x107564,M.metal)
    letters(m,'L',[1.118+s*.091,nivel+1.418,.691],[0,-s],.571,.652,marfil)
    letters(m,'AUTOESCUELA',[1.118+s*.072,nivel+.997,.691],[0,-s],.711,.152,azul)
  }
}

function portal(m,t,w,h,detalle){
  portalRambla(m,t,w,h,detalle)
  const alto=Math.min(2.998,h-.389)
  m.box(0,alto+.073,.227,w+.106,.327,.204,negro,M.metal)
  letters(m,'CONCORDIA 8',[0,alto+.081,.344],[1,0],w-.116,.244,0xe8c06e)
  return true
}

function concordia({m,w,y,nivel,top,detalle}){
  const h=(top-nivel-.341)/3
  paño(m,0,(y+top)*.5,0,w,top-y,0xe9cfb8,M.marble,[0,0,w/3.6,(top-y)/2.6])
  // Dos franjas de piedra rosa enlazan los ventanales de los extremos,
  // con la caja de la escalera ciega en el centro.
  for(const s of lados){
    const u=s*3.579
    for(let j=0;j<3;j++){
      const a=nivel+j*h,d=j===2?3.903:4.901
      paño(m,u,a+.031,.021,d,1.137,rosa,M.marble,[0,0,d/2.5,.57])
      for(const k of lados){
        const x=u+k*(j===2?1.304:1.415),alto=h-(j===2?1.193:.812)
        ventana(m,x,a+h*.497,.067,1.493,alto,granate,0x3c3536,detalle,2)
        if(k===s){
          vuelo(m,x,a+.394,1.843,j===1?.731:.52,0xd2a492,detalle)
          if(detalle){
            const r=j===1?.731:.52
            for(const l of lados)m.box(x+l*.838,a+.857,r,.071,.997,.081,negro,M.metal)
            m.box(x,a+.671,r,1.771,.04,.05,negro,M.metal)
          }
        }
        if(detalle && ((s===1 && j===2) || j===1 && k<0))paño(m,x,a+h*.744,.146,1.275,.725,0x715048,M.shutter)
      }
    }
  }
  m.box(0,top-.116,.062,w,.19,.207,arena,M.marble)
}

const titulo='Autoescuela San Miguel'
export function paresMendez(city,b,galerias){
  const estado=galerias?.frentesCentro?.[9]
  if(typeof estado==='function' && Math.abs(frente(contorno(galerias),9).w-48.37)<.15 &&
    alta(city,galerias,9,7.396,9.212,'office',titulo,'6',autoescuela,calle)){
    // El portal y la fachada del Paseo conservan su propio dintel.
    galerias.frentesCentro[9]=datos=>{
      const {m,w,cota}=datos,corte=11.437,x=(corte-w)/2
      m.at(pose(corte/2,0,0),()=>estado({...datos,w:w-corte}))
      m.at(pose(x,0,0),()=>seis({...datos,w:corte,cota:u=>cota(u+x)}))
    }
  }
  if(b?.name!=='Edificio Concordia 8' || b.facades?.size || contorno(b).length!==4 ||
    Math.abs(frente(contorno(b),3).w-13.58)>.15)return
  const p=contorno(b)
  b.height-=3.194
  b.levels=4
  b.frentesCentro=[,,,concordia]
  const atico=pisosSobre(city,b,[along(p[0],p[1],.154),p[1],p[2],along(p[3],p[2],.173)],1,3.194)
  atico.frentesCentro=[,,,'galerias']
  alta(city,b,3,.153,5.346,'fashion','Misako','8',misako,calle).aliases='Bolsos y complementos local 2'
  const entrada=alta(city,b,3,5.431,7.544,'door','','8',portal,calle)
  entrada.aliases=b.name
  alta(city,b,3,7.608,13.431,'fashion','Williot','8',williot,calle)
}
