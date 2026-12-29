import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const cristal=0x456166,carbón=0x28252b,hueso=0xfffaeb,acero=0xb6b9b7,rojo=0xc6322d
const lados=[-1,1]

export function barIceberg(m,t,w,h,detalle){
  const azul=0x244468,crema=0xe6bfa3,alto=h-.683
  paño(m,0,h/2-.16,.023,w,h+.32,crema,M.marble,[0,0,w/1.49,h/1.176])
  const puerta=-w/2+1.828
  paño(m,puerta,alto/2,.032,2.14,alto,carbón)
  paño(m,puerta-.286,alto*.463,.042,1.346,alto*.926,0x44332a)
  paño(m,puerta+.976,alto/2,.058,.099,alto,acero,M.chrome)
  m.box(puerta,.107,.166,2.171,.079,.341,0x777779,M.marble)
  const x=w*.265,d=w*.411
  paño(m,x,alto*.618,.042,d,alto*.619,carbón)
  paño(m,x,alto*.618,.052,d-.113,alto*.574,cristal,M.glass)
  const letra=Math.min(.461,h*.153)
  letters(m,'ICEBERG',[.346,h-.349,.042],[1,0],3.266,letra,azul)
  if(detalle){
    paño(m,puerta-.527,alto*.529,.053,.843,alto*.754,0x293f47,M.glass)
    m.box(puerta-.083,alto*.478,.061,.041,alto*.841,.053,acero,M.chrome)
    m.box(puerta-.179,1.12,.107,.04,.352,.044,acero,M.chrome)
    for(let i=1;i<5;i++){
      const y=alto*i/4
      paño(m,(puerta+1.081+w/2)/2,y,.035,w/2-puerta-1.081,.018,0xc39f88)
      paño(m,-w/2+.366,y,.035,.732,.018,0xc39f88)
    }
    letters(m,'CAFETERÍA',[x,alto*.599,.061],[1,0],d-.435,.226,hueso)
    for(const s of lados)for(let k=0;k<4;k++)
      paño(m,x+s*(d*.5-.251),alto*.712-k*.081,.063,.361,.035,hueso)
    m.box(x,alto*.318,.104,d+.047,.058,.163,crema,M.marble)
    for(let i=0;i<8;i++)paño(m,puerta,alto-i*.029,.044,2.173,.017,acero,M.metal)
  }
  return true
}

export function ferreteriaJama(m,t,w,h,detalle){
  const cara=0x453e43,letra=h-.365
  paño(m,0,h/2-.155,.022,w,h+.31,cara,M.metal,[0,0,w/2,h])
  letters(m,'FERRETERÍA JAMA',[-w*.139,letra,.037],[1,0],w*.638,.314,hueso,null,M.backlit)
  letters(m,'DULCES',[w*.336,letra+.078,.038],[1,0],w*.22,.144,hueso)
  letters(m,'UTENSILIOS',[w*.336,letra-.081,.038],[1,0],w*.235,.144,hueso)
  const x=-w*.169,d=w*.551
  paño(m,x,h*.429,.056,d,h-.844,acero,M.chrome)
  paño(m,x,h*.429,.063,d-.105,h-.966,cristal,M.glass)
  paño(m,w*.324,(h-.745)*.5,.052,w*.245,h-.745,carbón)
  m.box(w*.326,.093,.093,w*.247,.038,.183,hueso,M.marble)
  if(!detalle)return true
  m.box(w*.326,h-.728,.106,w*.232,.05,.106,hueso,M.lamp)
  paño(m,w*.276,(h-.745)*.526,.062,w*.121,h-.957,0x405a62,M.glass)
  m.box(w*.343,(h-.745)*.5,.081,.047,h-.745,.066,acero,M.chrome)
  m.box(w*.321,1.057,.128,.037,.348,.04,acero,M.chrome)
  letters(m,'20',[w*.155,1.484,.052],[1,0],.186,.152,hueso)
  for(const s of lados)m.box(s*w*.401,letra+.171,.057,.469,.076,.054,carbón)
  const colores=[rojo,0xf5c834,0x306c92,hueso,0x8ec582,0xe68c41]
  for(let i=0;i<4;i++){
    const y=.357+i*(h-1.144)/4
    m.box(x,y,.111,d-.073,.031,.12,acero,M.chrome)
    for(let j=0;j<7;j++){
      const u=x+d*(j-3)/7.37,c=colores[(j*5+i*3)%6]
      if(i===2){
        m.post(u,y+.016,.136,.227,.095,c,M.plaster,8,.117)
        m.tube([u+.09,y+.124,.134],[u+.162,y+.124,.134],.061,.061,c,M.plaster,7)
      }else{
        const alto=.171+.052*((j+i)%4)
        m.box(u,y+alto/2,.132,d/9,alto,.111,c)
        paño(m,u,y+alto*.637,.192,d/11,.042,i===1?carbón:hueso)
      }
    }
  }
  m.box(x,h-.731,.163,d-.101,.041,.134,hueso,M.lamp)
  return true
}

export function donPaco(m,t,w,h,detalle){
  const dorado=0xe4b970,teja=0x9d4333
  paño(m,0,h*.5-.185,.021,w,h+.37,0xf1d3ac,M.plaster)
  m.box(0,h-.406,.104,w,.621,.156,teja,M.metal)
  letters(m,'BAR DON PACO',[0,h-.408,.19],[1,0],w-.42,.349,hueso,null,M.backlit)
  const puerta=-w*.274
  paño(m,puerta,(h-.757)/2,.046,w*.372,h-.757,carbón)
  paño(m,w*.209,h*.457,.036,w*.506,h-.998,0x552c27)
  paño(m,w*.209,h*.458,.057,w*.462,h-1.168,cristal,M.glass)
  if(detalle){
    paño(m,puerta,h*.471,.061,w*.313,h-1.158,0x293f47,M.glass)
    paño(m,puerta,.344,.076,w*.31,.433,0x552c27)
    letters(m,'19',[w*-.05,1.621,.116],[1,0],.145,.132,carbón)
    paño(m,w*.209,h*.379,.068,w*.451,.316,teja)
    letters(m,'TAPAS',[w*.209,h*.382,.072],[1,0],1.103,.181,hueso)
    m.box(puerta+.426,.957,.079,.054,.394,.071,dorado,M.metal)
    for(const x of [-.047,.451])m.box(x*w,1.134,.064,.067,2.237,.088,dorado,M.metal)
    for(const s of lados)paño(m,0,h-.407+s*.244,.188,w-.093,.018,dorado)
  }
  return true
}
