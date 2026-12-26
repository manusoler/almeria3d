import { balconera, vuelo } from './escaparates-centro.js'
import { edificio } from './fincas.js'
import { letters } from './lettering.js'
import { arco, cuarterones, frente, contorno, paño, volumen } from './levante-arquitectura.js'
import { pose, TAU, offset } from './math.js'
import { M, tint } from './mesh.js'
import { columna, cruz, farolDePared, oculo } from './portadas.js'

const cal=0xfff2de,arena=0xdfc5a6,crema=0xf5ddb7,travertino=0xe2cbae
const sombra=0x49372b,vidrio=0x41403c,hierro=0x35312d,madera=0x583322
const lados=[-1,1]

// Dos arcos de circunferencia de centros desplazados. Usar el mismo
// intradós para el fondo, las arquivoltas y la moldura exterior.
function ojiva(m,x,y,z,r,ancho,flecha,color,fondo,detalle){
  const n=detalle?9:5,c=(flecha*flecha-r*r)/(2*r),radio=r+c
  const p=(s,i,d,v)=>{
    const a=i/n*Math.acos(c/(radio+d))
    return [x+s*((radio+d)*Math.cos(a)-c),y+(radio+d)*Math.sin(a),z+v]
  }
  for(const s of lados)for(let i=0;i<n;i++){
    const a=p(s,i,0,0),b=p(s,i+1,0,0)
    if(fondo)m.tri(a,b,[x,y,z],fondo,M.plaster,[0,0,1])
    const q=p(s,i,0,.115),t=p(s,i+1,0,.115)
    m.quad(a,b,t,q,tint(color,.753),M.marble)
    const u=p(s,i,ancho,.14),v=p(s,i+1,ancho,.14)
    m.quad(q,t,v,u,i%2?color:tint(color,.943),M.marble,undefined,[0,0,1])
    if(detalle)m.tube(u,v,.028,.028,crema,M.marble,5,false)
  }
}

function vidriera(m,x,y,z,h,r,detalle){
  paño(m,x,y+h*.5,z,r*2,h,vidrio,M.window)
  ojiva(m,x,y+h,z,r,.118,1.44*r,arena,vidrio,detalle)
  for(const s of lados){
    m.box(x+s*(r+.069),y+h/2,z+.048,.153,h,.202,crema,M.marble)
    m.box(x+s*r,y+h,z+.067,.208,.124,.236,arena,M.marble)
  }
  m.box(x,y-.054,z+.081,r*2+.263,.123,.234,crema,M.marble)
  if(!detalle)return
  for(let i=0;i<6;i++)for(const s of lados){
    const c=[0x745338,0x59645f,0x39464d,0x715048][(i+(s>0?1:0))%4]
    paño(m,x+r*s*.492,y+h*(i+.5)/6,z+.019,r*.879,h/6-.035,c,M.window)
  }
  paño(m,x,y+h*.529,z+.041,.047,h*1.058,0x403931,M.metal)
}

function portada(m,detalle){
  const r=1.008,y=2.616
  cuarterones(m,0,.098,.118,2*r,y-.098,madera,detalle)
  ojiva(m,0,y,.124,r,.173,1.473,crema,madera,detalle)
  ojiva(m,0,y,.218,r+.178,.135,1.697,arena,0,detalle)
  const d=1.76
  m.tri([-d,4.14,.229],[d,4.14,.229],[0,5.235,.229],crema,M.plaster,[0,0,1])
  for(const s of lados){
    const x=s*1.436
    m.box(x,2.185,.104,.567,4.312,.255,arena,M.marble)
    m.box(x,.349,.23,.661,.718,.488,travertino,M.marble)
    columna(m,s*1.203,.659,.32,1.954,.107,crema,detalle)
    m.box(x,y-.025,.261,.658,.171,.525,crema,M.marble)
    const a=[s*d,4.127,.37],b=[0,5.157,.37]
    m.tube(a,b,.136,.136,crema,M.marble,6)
    if(detalle){
      m.tube([s*(d+.044),4.268,.461],[0,5.356,.461],.051,.051,arena,M.marble,5)
      farolDePared(m,s*1.919,2.769,hierro)
    }
  }
  m.box(0,.064,.305,2.314,.162,.597,0xf1dfc2,M.marble)
  m.box(0,2.641,.201,1.97,.121,.156,0x382820,M.iroko)
  if(detalle){
    letters(m,'JMJ',[0,4.511,.386],[1,0],.515,.297,0xac8d6a)
    paño(m,1.883,1.235,.282,.346,.468,crema,M.marble)
    letters(m,'40',[1.886,1.272,.294],[1,0],.229,.191,0x36332f)
    for(let i=0;i<5;i++){
      const a=i*Math.PI/4
      m.ellipsoid(.204*Math.cos(a),4.604+.218*Math.sin(a),.292,.063,.078,.062,cal,M.marble,5,3)
    }
  }
}

function torre(m,detalle){
  // Los vanos se cierran con lamas horizontales oscuras. El remate
  // semicircular de cada frente se repite debajo de la cúpula de ocho gajos.
  const w=2.917,r=w/2,h=3.352
  m.box(0,h/2,0,w,h,w,0xf6e0bf,M.plaster)
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2
    m.at(pose(-Math.sin(a)*r,0,Math.cos(a)*r,a),()=>{
      paño(m,0,1.226,.038,1.485,2.075,0x231e1c)
      oculo(m,0,2.25,.04,.739,crema,0x231e1c,detalle,true)
      for(const s of lados){
        m.box(s*.849,1.208,.084,.173,2.277,.145,crema,M.marble)
        m.box(s*1.216,1.589,.049,.186,3.187,.153,cal,M.plaster)
        m.box(s*.845,2.231,.082,.268,.127,.244,arena,M.marble)
      }
      if(detalle){
        for(let j=0;j<20;j++){
          const y=.293+j*.132,v=Math.max(0,y-2.25)
          paño(m,0,y,.087,2*Math.sqrt(.74**2-v*v),.043,0x504840,M.metal)
        }
        for(const x of [-1.226,-.78,.78,1.226])m.box(x,3.181,.119,.191,.259,.296,arena,M.marble)
      }
      m.box(0,h,.067,w+.267,.164,.401,crema,M.marble)
      oculo(m,0,h,.193,.528,crema,0xe8cda4,detalle,true)
      if(detalle)oculo(m,0,h+.197,.218,.088,cal,0xad875b,false)
    })
  }
  m.post(0,h+.035,0,.194,1.467,arena,M.marble,8)
  const gajo=(i,a)=>[1.386*Math.sin(i*TAU/8)*Math.cos(a),h+.186+1.297*Math.sin(a),1.386*Math.cos(i*TAU/8)*Math.cos(a)]
  for(let i=0;i<8;i++){
    const n=detalle?6:3
    for(let j=0;j<n;j++){
      const a=Math.PI*j/(n*2),b=Math.PI*(j+1)/(n*2),p=gajo(i,a),q=gajo(i,b)
      if(j===n-1)m.tri(p,gajo(i+1,a),q,cal,M.marble)
      else m.quad(p,gajo(i+1,a),gajo(i+1,b),q,cal,M.marble)
      if(detalle)m.tube(p,q,.035,.035,0xe2c69c,M.marble,5,false)
    }
  }
  cruz(m,0,h+1.466,0,.897,hierro)
}

function fachada(m,w,detalle){
  const h=10.61
  for(const s of lados){
    const x=s*3.778
    const zocalo=w/2-1.065
    m.box(s*(w-zocalo)/2,.333,.016,zocalo,1.235,.296,travertino,M.marble)
    if(detalle)for(let i=2;i<=5;i++)paño(m,s*i*1.013,.406,.171,.011,1.072,0xb19d83)
    for(const a of [2.236,w/2-.224]){
      m.box(a*s,h/2,.081,.423,h,.231,crema,M.plaster)
      m.box(a*s,.343,.072,.46,1.234,.32,0xd3b898,M.marble)
    }
    vidriera(m,x,5.622,.049,2.669,.52,detalle)
    oculo(m,x,3.719,.042,.417,arena,vidrio,detalle)
    for(const y of [2.673,5.231]){
      m.box(x,y,.063,2.78,.114,.181,0xe2c8a9,M.marble)
      if(detalle)m.box(x,y-.077,.071,2.78,.047,.142,travertino)
    }
    vidriera(m,s*.489,5.83,.123,2.521,.321,detalle)
    m.box(s*1.217,7.277,.083,.237,3.432,.263,crema,M.marble)
    if(detalle)for(let k=0;k<12;k++)m.ellipsoid(s*1.236,5.811+k*.276,.239,.045,.045,.042,cal,M.marble,5,3)
    const ancho=w/2-1.42
    for(const [dy,d,c] of [[-.581,.217,arena],[-.229,.359,crema],[-.091,.478,arena]])
      m.box(s*(w/2-ancho/2),h+dy,d*.283,ancho+.164,.168,d,c,M.marble)
    m.box(s*4.137,h+.083,.055,2.498,.266,.367,crema,M.marble)
  }
  ojiva(m,0,9.027,.073,1.11,.223,1.342,crema,0xf5dfbc,detalle)
  oculo(m,0,9.383,.218,.193,crema,sombra,detalle)
  oculo(m,0,10.497,.124,1.231,crema,0xf6e3c4,detalle,true)
  arco(m,0,10.497,.233,1.229,.092,arena)
  oculo(m,0,10.885,.203,.337,arena,cal,detalle)
  portada(m,detalle)
  m.at(pose(0,h-.07,-1.494),()=>torre(m,detalle))
}

function capilla(m,b,city,detalle,puerta){
  const f=frente(contorno(b),puerta),base=city.land.base(f.x,f.z)-city.land.base(b.cx,b.cz)+.117
  return volumen(m,b,city,cal,({i,w,wall})=>{
    wall()
    if(i===puerta)m.at(pose(0,base,0),()=>fachada(m,w,detalle))
  },base+10.61,0xd1ae8d)
}

// Antigua casa de las Damas Catequistas. La imposta separa el piso
// de balcones de los huecos enrejados a nivel de la acera.
function casaContigua({m,w,y,top,nivel,detalle,cota}){
  const ocre=0xf4d388,piedra=0xe8d8ba
  paño(m,0,(y+top)/2,0,w,top-y,ocre)
  m.box(0,cota(0)+.125,.037,w,1.52,.207,piedra,M.marble)
  for(const z of [nivel-.163,nivel,top-.253,top-.078])
    m.box(0,z,.092,w,.133,.323,piedra,M.marble)
  for(const s of lados)m.box(s*(w/2-.224),(top+y)/2,.038,.374,top-y,.161,crema,M.plaster)
  for(let i=-2;i<=2;i++){
    const x=i*w*.188,pie=cota(x)+.11
    balconera(m,x,nivel+.097,1.209,2.52,crema,detalle,i!==1)
    vuelo(m,x,nivel+.097,1.69,.418,crema,detalle)
    if(i===0){
      paño(m,x,pie+1.577,.166,2.185,3.239,crema,M.marble)
      cuarterones(m,x,pie,.211,1.81,2.978,madera,detalle)
      for(const s of lados)paño(m,s*1.415,pie+1.578,.196,.421,.292,0xbe9d64,M.metal)
    }else{
      const z=pie+1.949
      paño(m,x,z,.154,1.549,1.97,crema,M.marble)
      paño(m,x,z,.178,1.266,1.741,0x414446,M.window)
      m.box(x,z-.921,.118,1.686,.111,.304,piedra,M.marble)
      if(detalle){
        for(let j=-4;j<=4;j++)paño(m,x+.133*j,z,.232,.029,1.781,hierro)
        for(const s of lados)paño(m,x,z+s*.624,.245,1.269,.043,hierro)
      }
    }
  }
}

export function sanNicolas(city,finca){
  const b=edificio(city,{barrio:'Centro',key:'SanNicolas',nombre:'Iglesia de San Nicolás',
    descripcion:'Capilla de la Sagrada Familia · San Nicolás',aliases:['San Nicolás de Bari','Calle Reyes Católicos 40'],
    real:[116.88,287.58,3,[8.46,6.219,-.491,.319,0,[128.27,291.31]]],dibuja:capilla,hora:10.47})
  if(!b)return
  const f=frente(contorno(b),3),p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
  const casa=finca(114.52,273.51)
  if(casa && !casa.facades?.size)casa.frentesCentro=[casaContigua]
  city.addStep(...p(0,.305),2.314,.597,f.yaw,city.land.base(f.x,f.z)+.262)
  for(const s of lados){
    const l=p(s*1.919,.914)
    city.fixture(l,city.land.base(...l)+2.816,.287)
  }
  const pos=p(3.392,1.966)
  if(!city.collision(...pos,.702) && !city.net.surface(...pos,.467,true)){
    const banco=city.prop('bench',...pos,f.yaw,.438,.813)
    banco.y=city.land.base(...pos)+.096
    banco.finish={family:'reyes',paint:hierro}
  }
}
