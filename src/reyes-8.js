import { bolsosCarlos, huecoCarlos } from './bolsos-carlos.js'
import { entradaModa, vitrina } from './escaparate-moda.js'
import { balconera, vuelo } from './escaparates-centro.js'
import { alturaZocalo, pisosSobre } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { along, pose } from './math.js'
import { M } from './mesh.js'

const cal=0xfffaee,marfil=0xf5eddb,arena=0xceb190,oscuro=0x443938,azul=0x193e54
const lados=[-1,1]

function gocco(m,t,w,h,detalle){
  const z=h-.864,d=w/2-1.026
  paño(m,0,h*.5-.242,.017,w,h+.484,marfil,M.marble)
  m.box(0,h-.424,.12,w,.872,.284,azul,M.metal)
  letters(m,'GOCCO',[0,h-.419,.27],[1,0],3.24,.836,cal,null,M.backlit)
  paño(m,0,z/2,.063,1.817,z,0x434747,M.glass)
  const ropa=[0x9aafbe,0xe9c389,0xebe6d2,0xbc7e7b,0x52696f]
  for(const s of lados){
    const x=s*(w-d)/2
    paño(m,x,z/2,.048,d,z,0xe6d3bf,M.showcase,[.057,.011,.952,.242])
    vitrina(m,x,0,d,z,detalle)
    if(!detalle)continue
    m.box(s*.116,1.117,.113,.051,.837,.074,arena,M.chrome)
    m.box(s*.926,z/2,.184,.146,z,.396,cal,M.metal)
    m.box(x,.251,.19,d-.112,.316,.329,marfil,M.marble)
    m.box(x,1.79,.187,d-.243,.037,.045,arena,M.chrome)
    for(let i=0;i<5;i++){
      const u=x+(i-2)*d*.189,c=ropa[(i+2+s)%5],v=1.147-.109*((i+1)%3)
      m.box(u,1.689,.184,.014,.214,.018,cal,M.chrome)
      m.loft([[v,.219,.087,u,.171],[1.339,.143,.063,u,.171],[1.531,.181,.074,u,.171],
        [1.587,.063,.071,u,.171]],c,M.cloth,7)
      for(const k of lados)m.tube([u+k*.144,1.495,.177],[u+k*.243,1.317,.164],.064,.051,c,M.cloth,5)
      paño(m,u,1.323,.259,.288,.032,cal,M.cloth)
      for(let j=0;j<3;j++)m.box(u,.455+.068*j,.191,.375,.069,.226,ropa[(i+1+j)%5],M.cloth)
    }
  }
  return true
}

function portal(m,t,w,h,detalle){
  const z=h-.43
  paño(m,0,h/2-.229,.029,w,h+.458,arena,M.marble)
  paño(m,0,z/2,.054,w-.548,z,0x3e4749,M.glass)
  for(const s of lados)m.box(s*(w/2-.253),z/2,.112,.127,z,.238,oscuro,M.metal)
  for(const y of [.23,z-.736,z])m.box(0,y,.128,w-.483,.139,.147,oscuro,M.metal)
  letters(m,'8',[0,h-.214,.137],[1,0],.272,.361,oscuro)
  if(detalle){
    m.box(0,z/2,.092,.073,z,.132,oscuro,M.metal)
    for(const s of lados)m.box(s*.136,1.141,.135,.039,.614,.116,cal,M.chrome)
    m.box(w/2-.134,1.641,.183,.254,.198,.087,azul,M.metal)
    letters(m,'DEA',[w/2-.134,1.641,.235],[1,0],.194,.118,cal)
  }
  return true
}

function esquina({m,i,w,y,nivel,top,detalle,cota,filas}){
  paño(m,0,(y+top)/2,0,w,top-y,cal)
  if(i===0){
    const suelo=cota(0)
    m.at(pose(0,suelo,0),()=>huecoCarlos(m,0,w-.257,nivel-suelo-1.454,4,detalle))
  }
  const n=Math.max(1,Math.round(w/3.657))
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*w/n,h=(top-nivel)*.69
    balconera(m,x,nivel+.141,1.539,h,arena,detalle,true)
    vuelo(m,x,nivel+.143,2.38,.537,marfil,detalle)
    if(detalle)for(const s of lados){
      m.box(x+s*.952,nivel-.042,.218,.173,.314,.536,arena,M.marble)
      m.box(x+s*.952,nivel-.214,.086,.146,.143,.246,arena,M.marble)
    }
  }
  if(i===5){
    // La clínica está en la primera planta, con acceso por el portal.
    const u=filas[1].u-w/2
    m.box(u,nivel+.663,.595,2.237,.547,.103,azul,M.metal)
    letters(m,'DEA DENTISTAS',[u,nivel+.666,.659],[1,0],1.979,.303,cal)
  }
  m.box(0,nivel+.034,.114,w+.166,.183,.342,marfil,M.marble)
  m.box(0,top-.153,.112,w+.165,.268,.406,arena,M.marble)
  m.box(0,top-.039,.142,w+.217,.099,.462,marfil,M.marble)
}

function retranqueo({m,w,y,top,plantas,detalle}){
  const h=(top-y)/plantas,n=Math.round(w/1.26)
  paño(m,0,(top+y)/2,0,w,top-y,marfil)
  for(let j=0;j<plantas;j++){
    const v=y+h*(j+.491)
    paño(m,0,v,.032,w-.717,h-.983,0x47535a,M.window)
    for(const s of lados)m.box(0,v+s*(h-.927)/2,.068,w-.673,.109,.216,oscuro,M.metal)
    if(detalle)for(let k=0;k<=n;k++){
      const x=(w-.75)*(k/n-.5)
      m.box(x,v,.082,.068,h-.94,.106,oscuro,M.metal)
      if(k<n && k%4===0)paño(m,x+(w-.75)/(2*n),v+.564,.063,(w-.75)/n,.956,0xe2dfd2,M.shutter)
    }
  }
  m.box(0,top-.118,.101,w+.175,.241,.413,marfil,M.marble)
}

export function reyesOcho(city,finca){
  const b=finca(122.02,53.46),alto=finca(120.28,54.54)
  const carlos=b?.facades?.get(1),tiendas=b?.facades?.get(5)
  if(!alto?.minHeight || carlos?.length!==1 || carlos[0].title!=='Bolsos Carlos' || tiendas?.length!==3)return
  const [dea,ropa,perfume]=tiendas
  if(dea.number!=='8' || ropa.title!=='Gocco' || perfume.title!=='Bottega Verde')return
  const p=contorno(b),q=contorno(alto)
  if(frente(p,5).w<16.81 || frente(p,1).w<10.967 || q.length!==4)return
  alturaZocalo(city,b,6.913)
  b.frentesCentro=[esquina,esquina,,,,esquina]
  Object.assign(colocar(carlos[0],b,1,.04,10.96),{modelo:bolsosCarlos,number:'12'})
  Object.assign(colocar(ropa,b,5,.107,9.451),{modelo:gocco,number:'8'})
  colocar(dea,b,5,9.56,11.72).modelo=portal
  Object.assign(colocar(perfume,b,5,11.796,16.807),{modelo:entradaModa,number:'8',colorRotulo:0x285742})
  b.facades.set(5,[ropa,dea,perfume])
  alto.frentesCentro=[retranqueo,,,retranqueo]
  // Remate interior del edificio de 2002. La última planta es sólo
  // el cuerpo central del medianil oeste, lejos de la alineación.
  const cubierta=[along(q[1],q[2],.425),along(q[1],q[2],.81),[121.79,59.04],[121.06,53.18]]
  const atico=pisosSobre(city,alto,cubierta,1,3.271)
  atico.frentesCentro=[,,,retranqueo]
}
