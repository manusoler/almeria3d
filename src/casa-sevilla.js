import { broadleaf, forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, reja } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { offset, pose } from './math.js'
import { cafePair, table } from './merenderos.js'
import { M } from './mesh.js'
import { freeTable } from './terraza.js'
import { cristalera, ventana } from './ventanas.js'

const almagre=0xb24933,azulejo=0xffdda1,albero=0xf6c482,cal=0xf8edd4
const forja=0x252326,caoba=0x6a392a,vidrio=0x42545b,barro=0xbc643e
const lados=[-1,1]

// Azulejos crema con un abanico pintado, junto a la primera reja.
function mosaico(m,x){
  const y=1.768
  m.box(x,y,.056,2.117,1.681,.102,azulejo,M.marble)
  const punto=a=>[x-.64+1.231*Math.sin(a),y-.259+1.027*Math.cos(a),.111]
  for(let i=0;i<9;i++){
    const a=-.28+i*.227
    m.tri([x-.64,y-.259,.111],punto(a+.226),punto(a),i%2?0xc66841:0xe98e56,M.marble)
  }
  for(let j=1;j<5;j++)paño(m,x,y+(j-2.5)*.334,.114,2.117,.012,0xaf794a)
  for(let i=1;i<6;i++)paño(m,x+(i-3)*.353,y,.114,.011,1.683,0xaf794a)
  letters(m,'Casa Sevilla',[x,y-.523,.126],[1,0],1.953,.359,0x382627)
}

function aplique(m,x,doble){
  m.box(x,2.515,.113,.113,.25,.147,forja,M.metal)
  for(const s of doble?lados:[0]){
    const u=x+s*.178
    m.tube([x,2.481,.149],[u,2.421,.376],.038,.029,forja,M.metal,6)
    m.post(u,2.392,.376,.125,.061,forja,M.metal,7,.096)
    m.ellipsoid(u,2.633,.376,.144,.158,.144,0xffefd0,M.lamp,10,6)
  }
}

function comedor(m,t,w,h,detalle){
  paño(m,0,h*.5-.184,.029,w,h+.376,almagre)
  paño(m,0,.206,.036,w,1.126,0xc79974,M.ashlar,[0,0,w/1.53,.653])
  m.box(0,.761,.042,w,.07,.131,albero,M.marble)
  m.box(0,h-.107,.113,w+.077,.173,.319,cal,M.marble)
  for(const x of [-2.276,.817]){
    m.box(x,1.777,.068,1.63,1.871,.118,albero,M.plaster)
    ventana(m,x,1.777,.139,1.382,1.611,caoba,vidrio,detalle,2,true)
    if(detalle){
      reja(m,x,1.777,.234,1.395,1.644,forja)
      for(const s of lados)m.box(x,1.777+s*.536,.244,1.431,.034,.054,forja,M.metal)
    }
  }
  const u=4.168
  m.box(u,1.314,.064,2.073,2.91,.132,albero,M.plaster)
  paño(m,u,1.238,.141,1.833,2.68,caoba,M.iroko)
  for(const s of lados){
    const x=u+s*.437
    paño(m,x,1.477,.157,.741,1.978,0x938071,M.grocers,[s<0?.396:.503,.257,s<0?.497:.604,.489])
    if(detalle){
      reja(m,x,1.471,.172,.72,1.966)
      m.box(u+s*.097,1.076,.221,.038,.435,.086,0xd3a452,M.chrome)
    }
  }
  m.box(u,2.877,.187,2.378,.458,.403,caoba,M.iroko)
  letters(m,'Casa Sevilla',[u,2.88,.405],[1,0],2.186,.371,cal,null,M.backlit)
  if(detalle){
    mosaico(m,-4.869)
    for(const x of [-4.805,-.717,2.569,5.752])aplique(m,x,x< -4 || x>5)
    m.box(-1.754,3.126,.223,8.695,.178,.389,0x913520,M.cloth)
  }
  return true
}

function lateral({m,w,y,top,cota,detalle,i}){
  const base=cota(0)
  paño(m,0,(y+top)/2,0,w,top-y,i===6?cal:almagre)
  m.box(0,top-.121,.091,w,.182,.258,cal,M.marble)
  if(i===4)return
  if(i===5){
    paño(m,0,base+.213,.025,w,1.076,0xc79974,M.ashlar)
    return
  }
  m.at(pose(0,base,0),()=>{
    cristalera(m,-2.472,.064,6.263,2.538,forja,vidrio,detalle)
    for(const x of [2.614,5.529]){
      ventana(m,x,1.58,.088,2.114,1.294,forja,vidrio,detalle)
      if(detalle)reja(m,x,1.58,.204,2.163,1.371)
    }
    m.box(-2.479,2.923,.106,6.592,.558,.258,0x44403a,M.metal)
    letters(m,'La Cuchara de Casa Sevilla',[-2.479,2.923,.246],[1,0],5.647,.36,cal,null,M.backlit)
  })
}

function mesa({m,p,a,y,rect,city},x,cota,pareja){
  const ang=-Math.PI*.5,z=.982
  m.at(pose(x,cota,z,ang),()=>{
    table(m,0x55595a,0,2,0x4f5659)
    for(const s of lados){
      m.box(-s*.205,.789,s*.187,.229,.011,.162,0x267d97,M.cloth)
      m.box(0,.719,s*.967,.456,.291,.045,0x55595a,M.plaster)
    }
  })
  rect(x,z,.951,2.041,pareja?1.57:1.04,ang)
  if(pareja)cafePair(city,p(x,z),y+cota,a+ang,pareja,1.453*pareja)
  else freeTable(city,p(x,z),y+cota,a+ang)
}

function terraza(site){
  const {m,p,a,y,prop,city}=site,cota=.079
  m.box(-1.152,cota-.092,.891,7.364,.184,1.54,0x799154,M.grass)
  city.addStep(...p(-1.152,.891),7.364,1.54,a,y+cota)
  mesa(site,-3.526,cota)
  mesa(site,-1.152,cota,4)
  mesa(site,1.222,cota)
  for(const u of [2.818,5.708]){
    prop(u,.544,.242,1.599)
    m.post(u,.029,.544,.387,.17,barro,M.plaster,9,.251)
    m.post(u,.402,.544,.092,.274,barro,M.plaster,9)
    m.post(u,.494,.544,.917,.056,caoba,M.iroko,6)
    m.ellipsoid(u,1.517,.544,.412,.397,.407,0x4a793b,M.grass,9,6)
    m.ellipsoid(u+.158,1.593,.624,.261,.294,.307,0x78914c,M.grass,7,5)
  }
}

// En la calleja lateral las dos mesas se nivelan por separado. Los
// maceteros flanquean el acristalamiento y dejan libre la esquina.
function cuchara(site){
  const {m,p,h,a,y,prop,city,at}=site
  for(const [i,x] of [2.403,4.811].entries()){
    const cota=h(x,.982)+.073
    m.box(x,cota-.088,.891,2.41,.176,1.54,0x799154,M.grass)
    city.addStep(...p(x,.891),2.41,1.54,a,y+cota)
    mesa(site,x,cota,i?7:0)
  }
  for(const u of [-6.537,.523,6.665]){
    prop(u,.735,.495,1.835)
    at(u,.735,0,()=>broadleaf(m,Math.floor(u*401),1.246,0x65514a))
  }
}

export function casaSevilla(world,finca,entrada){
  const b=finca(199.7,278.7),t=b?.facades?.get(4)?.find(t=>t.title==='Casa Sevilla')
  if(!t)return
  const p=contorno(b),{x,z,yaw,w}=frente(p,4),sur=frente(p,6)
  colocar(t,b,4,.038,w-.038)
  Object.assign(t,{modelo:comedor,street:'Calle Rueda López',number:'14',
    aliases:'Restaurante La Cuchara de Casa Sevilla Marqués de Comillas',
    arrival:{...entrada,access:offset([x,z],4.155,4.386,yaw),face:offset([x,z],.398,.726,yaw),pitch:-.063}})
  ;(b.frentesCentro??=[])[4]=lateral
  b.frentesCentro[5]=lateral
  b.frentesCentro[6]=lateral
  forecourt(world,[x,z,yaw],terraza,9,162)
  forecourt(world,[sur.x,sur.z,sur.yaw],cuchara,9,162)
}
