import { numero, porton, toldo, vitrina } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { M } from './mesh.js'

const cal=0xfff6df,polvo=0xd9c7b1,grafito=0x332f36,azul=0x1e4362
const nogal=0x745144,rojo=0xbf403d,laton=0xd99e52,verde=0x7b9276

function pared(m,w,h,c){
  paño(m,0,h*.5-.321,.027,w,h+.642,c,M.marble,[0,0,w/3,(h+.642)/3])
}

// El rótulo largo de Aranda ocupa una casa y las lámparas continúan
// en la siguiente, junto al buzón rojo. Una sola ficha para las dos.
function lampara(m,x,y,h,c,detalle,cristal){
  const filamento=0xffecad
  m.box(x,y+h/2,.172,.022,h,.022,grafito,M.metal)
  if(cristal){
    m.ellipsoid(x,y,.173,.172,.166,.136,filamento,M.backlit,8,4)
    if(detalle)for(const d of [-1,1]){
      const u=x+d*.242
      m.box(u,y+h*.32,.18,.018,h*.621,.018,laton,M.chrome)
      m.ellipsoid(u,y+.12,.166,.078,.099,.063,cal,M.backlit,6,3)
    }
  }else{
    m.tube([x,y+.124,.173],[x,y-.069,.173],.069,.224,c,M.metal,9)
    m.ellipsoid(x,y-.072,.169,.087,.102,.071,filamento,M.backlit,7,3)
  }
}

export function aranda(m,t,w,h,detalle){
  const tienda=t.title!=null,alto=h-.541
  pared(m,w,h,tienda?0xc09482:polvo)
  paño(m,0,alto*.5,.047,w-.216,alto,laton,M.metal)
  paño(m,0,alto*.5,.061,w-.33,alto-.112,0x44404a,M.window)
  const n=tienda?4:3,d=(w-.496)/n
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*d
    if(i)m.box(x-d/2,alto*.504,.329,.046,alto,.036,laton,M.metal)
    if(tienda && i===1){
      m.box(x+d*.31,alto*.47,.35,.041,.491,.039,cal,M.chrome)
      continue
    }
    const l=alto*(i%2?.519:.323)
    lampara(m,x,alto-l-.063,l,[laton,rojo,verde,grafito][i],detalle,i===1 || i===2)
    if(detalle){
      m.box(x,.188,.18,d,.107,.253,polvo,M.marble)
      m.box(x,.479,.173,.033,.501,.036,laton,M.metal)
      m.tube([x,.725,.173],[x,.509,.173],.124,.202,cal,M.backlit,9)
      m.box(x,.255,.17,.181,.074,.178,grafito,M.chrome)
    }
  }
  paño(m,0,h-.253,.346,w,.508,tienda?grafito:0x524847,M.metal)
  letters(m,tienda?'ELECTRICIDAD ARANDA':'ILUMINACIÓN',[0,h-.251,.373],[1,0],w-.157,tienda?.328:.273,cal,null,M.backlit)
  return true
}

export function cocinas(m,t,w,h,detalle){
  const alto=h-.824
  pared(m,w,h,polvo)
  for(const s of [-1,1]){
    const x=s*w*.251,d=w*.439
    paño(m,x,alto/2,.048,d,alto,0x3e3739,M.window)
    paño(m,x,h-.383,.102,d,.792,cal,M.metal)
    letters(m,s>0?'DIS3ÑO':'TR3SS',[x,h-.213,.133],[1,0],d-.253,.329,grafito)
    letters(m,s>0?'BAÑOS':'MUEBLES DE COCINA',[x,h-.577,.137],[1,0],d-.167,.225,rojo)
    for(const j of [-1,0,1]){
      const u=x+j*d/3
      paño(m,u,.502,.123,d*.326,.87,s>0?polvo:verde,M.iroko)
      if(!detalle)continue
      m.box(u,.816,.172,.197,.035,.064,grafito,M.metal)
      paño(m,u,alto-.34,.099,d*.326,.621,s>0?cal:nogal,M.iroko)
      m.box(u,alto-.642,.158,d*.33,.018,.118,cal,M.backlit)
    }
    m.box(x,.977,.149,d,.08,.225,cal,M.marble)
    if(detalle){
      m.box(x,1.164,.131,.045,.346,.044,cal,M.chrome)
      m.box(x+.076,1.313,.132,.197,.042,.044,cal,M.chrome)
      for(const q of [-1,1])m.box(x+d*.49*q,alto/2,.273,.069,alto,.046,grafito,M.metal)
    }
  }
  paño(m,0,h/2,.247,w*.054,h,grafito,M.metal)
  return true
}

export function herbolario(m,t,w,h,detalle){
  pared(m,w,h,0xa9a09b)
  const alto=h-.679
  vitrina(m,-w*.185,.19,w*.563,alto-.216,detalle,azul,M.showcase,3)
  vitrina(m,w*.293,.018,w*.308,alto-.035,detalle,azul,M.showcase,3,.871,true)
  paño(m,0,h-.325,.151,w,.639,cal,M.metal)
  letters(m,'FARMAHERBO',[0,h-.329,.176],[1,0],w*.552,.388,azul)
  if(detalle){
    letters(m,'ÓPTICA',[w*.391,h-.211,.179],[1,0],w*.161,.133,azul)
    letters(m,'LENTES',[w*.391,h-.433,.179],[1,0],w*.161,.119,azul)
    toldo(m,0,alto-.064,w-.054,.837,azul,'',cal)
  }
  return true
}

export function modesto(m,t,w,h,detalle){
  pared(m,w,h,0xc0a086)
  paño(m,0,1.13,.052,w-.175,2.482,0x694636,M.shutter)
  paño(m,0,(h+2.621)/2,.051,w-.219,h-2.621,0x444047,M.rejilla,[0,0,w,1.4])
  m.box(0,2.522,.172,w,.413,.382,0x564f45,M.metal)
  letters(m,'MODESTO',[0,2.526,.386],[1,0],w-.481,.288,0xffd75a)
  if(detalle)for(const d of [-1,1])
    m.box(d*(w/2-.13),1.136,.135,.139,2.53,.172,nogal,M.iroko)
  return true
}

export function puerta59(o){
  const {m,w,cota,nivel,detalle}=o
  const x=w*.257,y=cota(x)
  porton(m,x,y,w*.271,nivel-y-.724,detalle,nogal)
  if(detalle)numero(m,.245,y+2.31,'59')
}
