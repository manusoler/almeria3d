import { letters } from './lettering.js'
import { contorno, paño } from './levante-arquitectura.js'
import { along, pose } from './math.js'
import { pisosSobre } from './fincas.js'
import { M } from './mesh.js'
import { oculo } from './portadas.js'
import { ventana } from './ventanas.js'

const negro=0x1e2021,blanco=0xfffaf3,oro=0xd0ae6f,manteca=0xffedd7
const marco=0x51483e,beige=0xe6c6a9,cristal=0x38424a
const lados=[-1,1]

// Maniquí de sastrería en el rincón acristalado.
export function traje(m,x,tono,corbata){
  const cuello=0xd8bd96
  m.post(x,.206,.36,.065,.204,negro,M.metal,10)
  m.post(x,1.518,.356,.169,.069,cuello,M.iroko,7)
  m.ellipsoid(x,1.789,.365,.124,.173,.147,cuello,M.plaster,9,6)
  m.post(x,.997,.352,.563,.224,tono,M.cloth,9,.208)
  m.ellipsoid(x,1.486,.353,.239,.116,.147,tono,M.cloth,9,4)
  m.tri([x-.094,1.553,.575],[x,1.237,.593],[x+.094,1.553,.575],blanco,M.cloth)
  for(const s of lados){
    const u=x+s*.109
    m.tube([u,.314,.368],[x+s*.093,1.124,.372],.075,.114,tono,M.cloth,8)
    m.ellipsoid(u,.31,.422,.079,.058,.158,negro,M.leather,8,4)
    m.tube([x+s*.208,1.468,.351],[x+s*.281,.976,.39],.083,.062,tono,M.cloth,8)
    m.post(x+s*.281,.945,.393,.038,.061,blanco,M.cloth,7)
    if(corbata)m.tri([x,1.505,.595],[x+s*.043,1.485,.595],[x,1.194,.599],0x742f2a,M.cloth)
    else m.tri([x,1.505,.595],[x+s*.078,1.547,.595],[x+s*.071,1.462,.595],negro,M.cloth)
    m.tri([x+s*.164,1.474,.512],[x+s*.077,1.569,.555],[x,1.183,.59],negro,M.leather)
  }
}

function ceremonia(m,t,w,h,detalle,sport=false){
  const alto=h-.849
  paño(m,0,h*.5-.182,.039,w,h+.391,negro,M.metal)
  paño(m,0,alto*.5,.064,w-.417,alto-.188,0xddd8c4,M.showcase,[.326,.755,.696,.996])
  m.box(0,.162,.321,w-.367,.128,.71,0xebe4da,M.marble)
  m.box(0,h-.422,.326,w,.851,.697,negro,M.glass)
  if(sport){
    letters(m,'JAVIER CAÑIZARES',[0,h-.304,.684],[1,0],w-.74,.362,blanco)
    letters(m,'SUITS & SPORT',[0,h-.656,.684],[1,0],2.549,.213,blanco)
  }else{
    letters(m,'JAVIER CAÑIZARES',[0,h-.612,.684],[1,0],w-.74,.311,oro)
    letters(m,'JC',[0,h-.26,.684],[1,0],.436,.372,oro)
  }
  if(detalle){
    for(const s of lados){
      for(const d of [.708,w/2-.186])m.box(d*s,alto*.5,.64,.06,alto,.105,negro,M.metal)
      const u=s*(.708+w/2-.186)/2
      m.box(u,.267,.641,w/2-.87,.113,.121,negro,M.metal)
      m.box(u,alto-.171,.641,w/2-.87,.085,.133,negro,M.metal)
      paño(m,u+s*.469,alto*.499,.661,.048,alto-.458,0x92a19b,M.glass)
    }
    for(let i=0;i<6;i++)m.box((i-2.5)*.49,alto-.081,.347,.146,.039,.127,manteca,M.lamp)
    traje(m,sport?1.993:1.312,sport?0x4e6769:0x303443,!sport)
    if(t)traje(m,sport?-2.005:-1.34,sport?0x997047:0x665954,false)
  }
  return true
}

export const trajesComillas=(m,t,w,h,detalle)=>ceremonia(m,t,w,h,detalle,true)

function comercios({m,w,y,top,cota,detalle}){
  paño(m,0,(y+top)*.5,0,w,top-y,manteca)
  const l=-w*.5
  const x=l+2.436,pie=cota(x)
  m.at(pose(x,pie,.012),()=>ceremonia(m,null,4.935,top-pie-.037,detalle))
  const u=l+7.204,z=cota(u)
  paño(m,u,(top+z)/2-.112,.028,4.693,top-z+.36,blanco)
  paño(m,u,(top+z)/2-.343,.047,4.183,top-z-1.024,0xf5ebd7,M.showcase,[.148,.254,.663,.493])
  letters(m,'LUCÍA',[u,top-.475,.089],[1,0],2.373,.568,negro)
  for(const s of lados)m.box(u+.696*s,(top+z)/2-.334,.127,.073,top-z-.826,.152,blanco,M.metal)
  const j=l+11.486
  paño(m,j,(top+z)/2,.038,3.319,top-z-.099,marco)
  paño(m,j,(top+z)/2,.062,3.029,top-z-.319,0x686767,M.services,[.368,.757,.633,.996])
  m.box(j,(top+z)/2,.112,.09,top-z-.17,.13,marco,M.iroko)
  m.box(j,top-.551,.114,3.115,.078,.147,marco,M.iroko)
}

function viviendas({m,y,w,top,plantas,detalle}){
  const h=(top-y)/plantas
  paño(m,0,(top+y)/2,0,w,top-y,beige)
  const n=Math.max(1,Math.floor(w/4.18)),paso=w/n
  for(let j=0;j<plantas;j++){
    const pie=y+h*j
    m.box(0,pie,.061,w,.047,.12,0xd4b89c,M.marble)
    for(let k=0;k<n;k++){
      const u=paso*(k+.5)-w*.5,ancho=Math.min(paso*.68,2.946)
      const z=pie+h*.608
      ventana(m,u,z,.036,ancho,h*.485,marco,cristal,detalle,2)
      if(!detalle)continue
      paño(m,u,z+h*.22,.094,ancho+.071,h*.156,0xcdab93,M.shutter,[0,0,1.233,.66])
      if((j+2*k)%3===1){
        const x=u+ancho*.5+.317
        m.box(x,z-.624,.221,.612,.493,.4,0xe6ddca,M.metal)
        m.tube([x,z-.624,.414],[x,z-.624,.434],.203,.203,marco,M.metal,9)
      }
    }
  }
}

function antepecho(m,x,y,w,z,detalle){
  m.box(x,y,z/2,w,.167,z+.071,beige,M.marble)
  m.box(x,y+.817,z,w,.104,.133,manteca,M.marble)
  for(let i=0;i<=3;i++)m.box(x+w*(i/3-.5),y+.421,z,.103,.784,.119,manteca,M.marble)
  if(!detalle)return
  for(let i=0;i<3;i++){
    const u=x+(i-1)*w/3
    for(const s of lados)m.tube([u+s*w/6,y+.111,z],[u-s*w/6,y+.766,z],.05,.05,manteca,M.marble,5)
  }
}

// La finca estrecha entre las dos medianeras ocupa parte de dos
// parcelas del plano. El vuelo de los miradores une sus tres arcos.
function miradores({m,w,y,top,detalle}){
  const d=w/3,h=(top-y)/3
  paño(m,0,(top+y)/2,0,w,top-y,0xf1dfcc)
  for(let j=0;j<3;j++){
    const pie=y+h*j
    for(const i of [-1,0,1]){
      const x=d*i,r=.613,alto=h*.625
      if(j===1)oculo(m,x,pie+alto,.068,r,manteca,marco,detalle,true)
      paño(m,x,pie+alto*.5,.086,2*r,alto,marco,M.iroko)
      paño(m,x,pie+alto*.5,.097,2*r-.155,alto-.165,cristal,M.window)
      if(j===0 && i!==0){
        m.box(x,pie+h*.48,.336,d-.249,h*.975,.778,beige,M.marble)
        paño(m,x,pie+h*.496,.747,d-.429,h*.863,cristal,M.window)
        for(const s of lados)m.box(x+s*d*.155,pie+h*.497,.769,.079,h*.89,.06,marco,M.metal)
      }
      if(j<2)antepecho(m,x,pie+.113,d-.201,j===0?.896:.621,detalle)
    }
    m.box(0,pie+h-.126,.119,w,.217,.411,manteca,M.marble)
  }
  m.box(0,top-.302,.225,w,.181,.688,beige,M.marble)
}

function volumenes(city,b,esquina,vecino){
  // Conservar los locales a pie de calle. En altura se distingue la
  // casa de cuatro plantas de la medianera alta, más al este.
  const [a,d,c,l]=contorno(b),p=contorno(vecino)
  const division=along(l,a,.484),fondo=along(c,d,.487)
  const base=esquina.height+city.land.base(esquina.cx,esquina.cz)-city.land.base(b.cx,b.cz)
  const limite=b.height
  b.height=base
  b.levels=1
  b.frentesCentro=[]
  b.frentesCentro[3]='balcones'
  function cuerpo(points,height,levels,frente){
    const superior=pisosSobre(city,b,points,levels,height-base)
    superior.frentesCentro=[]
    superior.frentesCentro[points.length-1]=frente
  }
  cuerpo([division,fondo,c,p[4],p[3],p[2]],base+10.678,3,miradores)
  cuerpo([a,d,fondo,division],limite,8,'galerias')
}

export function ceremoniaRueda(city,finca){
  const b=finca(139.15,214.96),pisos=finca(136.92,214.29),siguiente=finca(147.95,227.02)
  const tienda=b?.facades?.get(4)?.find(t=>t.title==='Protocolo Novios')
  if(!tienda || b.facades.get(5) || !pisos || contorno(pisos).length!==20)return
  Object.assign(tienda,{aliases:tienda.title,title:'Javier Cañizares · Ceremonia',number:'29',modelo:ceremonia})
  ;(b.frentesCentro??=[])[5]=comercios
  ;(pisos.frentesCentro??=[])[0]=viviendas
  pisos.frentesCentro[1]=viviendas
  if(siguiente && !siguiente.plinth && contorno(siguiente).length===4)
    volumenes(city,siguiente,b,pisos)
}
