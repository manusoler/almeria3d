import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfff9ea,laton=0xd4a15b,acero=0xa7a8a2,grafito=0x343231,verde=0x168055
const roble=0xb17b53,crema=0xeed6aa,pizarra=0x405463,cristal=0x334857

function marco(m,w,h,detalle,numero,fondo){
  const y=h-.851
  paño(m,0,h*.5-.212,.031,w,h+.425,fondo,M.marble,[0,0,w/3,h/3])
  m.box(0,y+.024,.397,w-.074,.128,.81,fondo,M.metal)
  if(detalle){
    m.box(0,y-.056,.602,w-.356,.062,.093,0xffe6bc,M.lamp)
    for(const s of [-1,1])m.box(s*(w/2-.102),y/2-.069,.082,.201,y+.185,.261,fondo,M.metal)
    const x=-w/2+.134
    m.box(x,y-.209,.231,.243,.201,.054,cal,M.porcelain)
    letters(m,numero,[x,y-.208,.266],[1,0],.209,.151,pizarra)
  }
  return y-.096
}

function puerta(m,u,w,h,c,detalle){
  ventana(m,u,h/2,.095,w,h,c,cristal,detalle,2,true)
  if(!detalle)return
  paño(m,u,1.151,.171,w-.112,.097,c)
  m.box(u,.057,.142,w+.117,.115,.26,acero,M.marble)
  for(const s of [-1,1])m.box(u+s*.134,1.123,.191,.035,.456,.049,laton,M.chrome)
}

// Cocina montada en el escaparate. Frentes de roble, encimera clara
// y campana sobre los fuegos, con el horno bajo el mostrador.
function cocina(m,x,w,h,detalle){
  paño(m,x,h/2,.061,w,h,crema,M.tile,[0,0,w/2,h/2])
  paño(m,x,.478,.084,w,.954,roble,M.iroko,[0,0,w/3,.74])
  m.box(x,.965,.167,w,.066,.235,cal,M.marble)
  const alto=Math.min(.761,h-.941),d=w*.46
  paño(m,x,h-alto/2,.083,w,alto,cal,M.plaster)
  m.box(x,h-alto,.123,w,.076,.148,roble,M.iroko)
  const horno=Math.min(.831,w*.307)
  paño(m,x,.579,.112,horno,.687,acero,M.metal)
  paño(m,x,.526,.126,horno-.083,.456,grafito,M.glass)
  const t=h-alto-.093
  paño(m,x,(t+h)/2,.129,horno*.521,h-t,acero,M.metal)
  m.box(x,t,.184,horno*1.257,.118,.224,acero,M.metal)
  if(!detalle)return
  for(const s of [-1,1]){
    for(const k of [.25,.75]){
      const u=x+d*k*s
      paño(m,u,.443,.104,.033,.88,grafito)
      paño(m,u,h-alto/2,.123,.032,alto,acero)
      m.box(u+s*.156,.836,.144,.179,.035,.056,acero,M.chrome)
    }
    m.box(x+s*horno*.31,.846,.145,.061,.061,.033,grafito,M.metal)
    m.box(x+s*w/2,h*.5,.135,.117,h,.218,grafito,M.metal)
  }
  m.box(x,.742,.143,horno*.84,.034,.053,acero,M.chrome)
}

function gayva(m,t,w,h,detalle){
  const y=marco(m,w,h,detalle,'37',grafito)
  const d=Math.min(w*.298,1.648),izq=-w/2+.245
  puerta(m,izq+d/2,d,y,acero,detalle)
  cocina(m,d/2+.084,w-d-.663,y,detalle)
  m.box(0,h-.398,.747,w-.072,.758,.154,grafito,M.metal)
  letters(m,'GAYVA',[0,h-.398,.835],[1,0],Math.min(3.144,w*.746),.737,cal,null,M.backlit)
  return true
}

function farmacia(m,t,w,h,detalle){
  const y=marco(m,w,h,detalle,'43',0x474036)
  const d=Math.min(2.261,w*.336)
  puerta(m,0,d,y,laton,detalle)
  const ancho=(w-d)/2-.354
  for(const s of [-1,1]){
    const x=s*((w+d)*.25-.058)
    paño(m,x,y/2,.074,ancho,y,0xffecd3,M.services,[.243,.004,.757,.246])
    m.box(x,.181,.137,ancho,.36,.176,0xd1bb97,M.marble)
    if(detalle){
      m.box(x,y-.368,.147,ancho,.441,.093,roble,M.iroko)
      letters(m,s>0?'CAPILAR':'SOLAR',[x,y-.363,.201],[1,0],ancho*.731,.281,cal,null,M.backlit)
      for(let j=0;j<4;j++)paño(m,x,.371+j*.398,.123,ancho,.058,roble,M.iroko)
    }
  }
  // El cartel del pasaje vuela sobre la jamba derecha. Dejar libre
  // ese extremo y adelantar el nombre al canto de la marquesina.
  m.box(-.31,h-.407,.747,w-.724,.752,.154,0x474036,M.metal)
  letters(m,'FARMACIA JIMÉNEZ',[-.213,h-.403,.835],[1,0],w-1.773,.551,0xf5c996,null,M.backlit)
  // Cruz perpendicular a la fachada, legible desde las dos aceras.
  const x=-w/2+.252,z=1.139
  m.box(x,h-.324,.641,.111,.134,.968,grafito,M.metal)
  for(const lado of [-1,1]){
    const a=lado===1?.774:.314,b=lado===1?.312:.776
    m.box(x,h-.401,z,.161,a,b,verde,M.metal)
    m.box(x,h-.401,z,.181,a-.076,b-.076,0x6ee99c,M.backlit)
  }
  return true
}

export function frenteGaleria(city){
  const edificio=city.blocks.cell(702.79,232.03).find(b=>b.pasajeComercial)
  const [muebles,botica]=edificio?.facades?.get(11)||[]
  if(muebles?.title!=='Gayva' || botica?.title!=='Farmacia Jiménez')return
  Object.assign(muebles,{number:'37',modelo:gayva,aliases:'Cocinas y muebles'})
  Object.assign(botica,{number:'43',modelo:farmacia,aliases:'Dermocosmética'})
  for(const t of [muebles,botica])city.fixture(t.face,city.land.base(...t.wall)+2.82,.38)
  return {muebles,botica}
}
