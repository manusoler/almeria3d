import { joyeria } from './casa-pedro-plaza.js'
import { accesoComercial } from './edificios-comerciales-portales.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { terminal } from './tiendas.js'

const cal=0xfffcf4,plata=0xcbcdcd,verde=0x11854b,hoja=0x313638
const mar={nombre:'Cajamar',fondo:0x128695,tinta:cal,acento:0xf2eee2}

function banderola(m,x,y){
  m.box(x,y,.598,.073,.085,1.176,hoja,M.metal)
  m.box(x,y,.931,.142,.771,.878,mar.fondo,M.metal)
  for(const s of [-1,1]){
    m.tube([x,y+.107,.932],[x+s*.083,y+.107,.932],.176,.176,0xd94736,M.light,12)
    letters(m,'Cajamar',[x+s*.094,y-.179,.932],[0,-s],.687,.157,cal,null,M.backlit)
  }
}

export function cajamar(m,t,w,h,detalle){
  accesoComercial(m,w,h,detalle,mar,0,true)
  banderola(m,w/2-.543,h-.293)
  return true
}

// La banda turquesa envuelve la esquina, desde la sucursal de Murcia
// hasta los ventanales de la Rambla. Los cajeros miran al andén.
export function lateralOficina(m,w,h,detalle,esquina){
  const n=esquina?2:6,d=w/n,a=h-.734
  paño(m,0,h*.5-.164,.042,w,h+.332,plata,M.metal)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*d
    if(!esquina && i===4){
      if(detalle)for(const s of [-1,1])terminal(m,x+.684*s)
      continue
    }
    paño(m,x,(a+.173)/2,.072,d-.233,a-.173,0xe4eeed,M.services,[.02,.755,.98,.994])
    if(detalle){
      paño(m,x,a*.501,.113,d-.201,1.391,0x879597,M.glass)
      paño(m,x,a*.541,.135,d-.201,.069,cal,M.metal)
      m.box(x,a/2,.137,.064,a,.147,plata,M.metal)
    }
  }
  m.box(0,h-.352,.098,w,.711,.251,mar.fondo,M.metal)
  if(esquina){
    m.tube([0,h-.348,.197],[0,h-.348,.248],.242,.242,0xc34036,M.light,12)
  }else{
    for(const s of [-1,1]){
      const x=s*w*.246
      letters(m,'Cajamar',[x,h-.347,.239],[1,0],4.776,.592,cal,null,M.backlit)
      m.tube([x-1.534,h-.349,.191],[x-1.534,h-.349,.252],.217,.217,0xe1493c,M.light,12)
    }
  }
}

export function fruta(m,t,w,h,detalle){
  const d=w*.622,a=h-.599
  paño(m,0,h*.5-.19,.041,w,h+.382,0xe7d2b7,M.ashlar,[0,0,w/2.5,h/2])
  paño(m,0,a*.5,.062,d+.149,a,cal,M.metal)
  paño(m,0,a*.5,.076,d,a-.087,0xf5ebd7,M.grocers,[.222,.505,.681,.749])
  m.box(0,a*.5,.134,.072,a,.073,cal,M.metal)
  m.box(0,h-.333,.137,w,.532,.251,0x774230,M.iroko)
  const colores=[0xe6a43b,0x87a22a,0xd84734,0xf4c654,0xd58432,0xadca4c]
  for(let i=0;i<13;i++){
    const x=(i-6)*w/13
    m.tube([x,h-.328,.26],[x,h-.328,.272],.153,.153,colores[i%6],M.plaster,8)
    if(detalle)paño(m,x+.088,h-.152,.284,.118,.074,verde)
  }
  if(detalle){
    m.box(.121,1.263,.187,.041,.412,.092,hoja,M.metal)
    paño(m,-d*.239,1.617,.168,.543,.251,cal)
    letters(m,'FRUTA',[-d*.239,1.617,.177],[1,0],.49,.152,verde)
    for(const s of [-1,1]){
      const x=s*(d*.5+.214)
      m.tube([x,h-.073,0],[x,h+.019,1.131],.027,.027,hoja,M.metal,5)
      m.tube([x,a,.084],[x,a,.921],.022,.022,hoja,M.metal,5)
    }
  }
  return true
}

function cruzFarmacia(m,x,y){
  m.box(x,y,.431,.116,.274,.842,verde,M.metal)
  for(const [a,d] of [[.391,1.134],[1.134,.391]]){
    m.box(x,y,1.032,.176,a,d,0x1a503c,M.metal)
    for(const s of [-1,1])m.box(x+s*.098,y,1.032,.034,a-.046,d-.046,0x55fc80,M.light)
  }
}

// La farmacia ocupa la última crujía del 84 y el primer hueco de la
// finca del 78. Los dos edificios comparten rasante y alineación.
export const vueltaFarmacia=3.463
export function robles(m,t,w,h,detalle){
  const a=h-.747
  const ancho=w+vueltaFarmacia,x=vueltaFarmacia/2,d=ancho*.386
  paño(m,x,h/2-.178,.047,ancho,h+.381,cal,M.marble,[0,0,ancho*.377,1])
  m.box(x,h-.406,.147,ancho-.086,.751,.263,plata,M.metal)
  paño(m,x,h-.406,.284,ancho-.184,.694,verde,M.metal)
  letters(m,'FARMACIA',[x,h-.405,.299],[1,0],ancho*.784,.778,cal,null,M.backlit)
  for(const s of [-1,1]){
    const u=x+s*ancho*.246
    paño(m,u,a*.5,.087,d,a-.134,0xfffcf5,M.services,[s<0?.02:.512,.007,s<0?.49:.986,.244])
    m.box(u,a*.5,.126,.069,a,.067,plata,M.chrome)
    if(detalle)for(const k of [-1,1])m.box(u+k*.129,1.139,.182,.049,.721,.085,plata,M.chrome)
  }
  cruzFarmacia(m,x-ancho*.453,h+.322)
  if(!detalle)return true
  paño(m,x,1.672,.113,.624,1.081,0xedf6f1,M.metal)
  letters(m,'ROBLES',[x,1.686,.138],[1,0],.612,.241,verde)
  for(const s of [-1,1]){
    const u=x+ancho*.353*s
    m.tube([u,h,.134],[u,h+.063,.719],.032,.032,hoja,M.metal,5)
    m.box(u,h+.024,.693,.413,.094,.143,hoja,M.metal)
    m.box(u,h-.037,.693,.357,.043,.114,cal,M.lamp)
  }
  const u=x+ancho*.463
  m.box(u,1.352,.126,.322,.752,.159,plata,M.metal)
  paño(m,u,1.439,.219,.246,.052,hoja,M.metal)
  m.post(u,1.008,.208,.356,.092,plata,M.chrome,8)
  return true
}

export function joyasMurcia(m,t,w,h,detalle){
  return joyeria(m,w,h,detalle,0,'Joyería')
}
