import { chamberi } from './chamberi.js'
import { balconera, escaparates, vuelo } from './escaparates-centro.js'
import { gredecor, retornoGredecor } from './gredecor.js'
import { imparesMendez } from './impares-mendez.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { along, distance, offset } from './math.js'
import { M } from './mesh.js'
import { paresMendez } from './pares-mendez.js'
import { remateMendez } from './remate-mendez.js'

const blanco=0xfffbef,negro=0x323234,bronce=0x655b49,piedra=0xe7bd87,azul=0x159dc2
export function placaCalle(m,x,h,nombre,tipo='CALLE'){
  m.box(x,h,.087,1.165,.454,.093,0x927c62,M.marble)
  paño(m,x,h,.14,1.117,.409,0xf6eacf,M.marble)
  letters(m,tipo,[x,h+.11,.155],[1,0],.418,.118,negro)
  letters(m,nombre,[x,h-.071,.155],[1,0],1.041,.16,negro)
}

// La casa del lado de Minero conserva la esquina cuadrada. El balcón
// corrido dobla por Méndez Núñez y por encima se ven los huecos sueltos.
function esquinaMinero(datos){
  const {m,i,w,y,nivel,top,cota,semilla,detalle}=datos
  paño(m,0,(y+top)/2,0,w,top-y,piedra)
  escaparates(m,w,cota,nivel,retornoGredecor(datos),semilla,detalle)
  const n=Math.max(2,Math.round(w/3.264)),d=w/n,h=(top-nivel-.72)/2
  for(let j=0;j<2;j++){
    const z=nivel+j*h+.211
    m.box(0,z-.2,.064,w,.136,.283,0xd3a975,M.marble)
    const central=i===0 || i===1
    for(let k=0;k<n;k++){
      const x=d*(k+.5)-w*.5
      const cerrado=(k+3*j+i)%5===0 || (i===1 && !k)
      const alto=h*.718
      balconera(m,x,z,1.399,alto,0xffdfad,detalle,true)
      if(cerrado)paño(m,x,z+alto*.5,.221,1.372,alto,0xf1dfc2,M.shutter,[0,0,.7,1.8])
      const esquina=(i===0 && k===n-1) || (i===1 && !k)
      if(!central || j && !esquina)vuelo(m,x,z,2.067,.532,0xf3cb98,detalle)
    }
    if(j && central)vuelo(m,(w/2-d*.5+.297)*(i===0?1:-1),z,d+.631,.648,0xf8d29e,detalle)
    if(!j && central){
      const ext=i===0?1:-1
      vuelo(m,.297*ext,z,w+.631,.648,0xf8d29e,detalle)
      // Los aros cierran la parte inferior de la barandilla de fundición.
      if(detalle)for(let k=0;k<n*4;k++){
        const x=(w+.631)*((k+.5)/(n*4)-.5)+.297*ext
        for(const v of [-1,1])m.tube([x-v*.178,z+.174,.659],[x+v*.178,z+.717,.659],.016,.016,negro,M.metal,4,false)
      }
    }
  }
  for(const [dy,h,d,c] of [[.583,.104,.19,0xcfa26e],[.286,.23,.326,0xffdeb2],[.077,.158,.444,0xf4c891]])
    m.box(0,top-dy,d*.37,w+.154,h,d,c,M.marble)
  if(i===3)return
  const side=i===0?1:-1
  remateMendez(m,side*w/2,top,detalle)
  if(!detalle)return
  const x=side*(w*.5-.3)
  for(let k=0;k<15;k++){
    const z=nivel+.31+(top-nivel-.968)*(k+.5)/15
    m.box(x,z,.043,.583,(top-nivel-.968)/15-.033,.113,0xecc493,M.plaster)
  }
  for(let k=0;k<4;k++)paño(m,x,nivel-.413-k*.527,.081,.608,.025,0x986f49)
  placaCalle(m,x-.405*side,nivel-.371,i?'MÉNDEZ NÚÑEZ':'REYES CATÓLICOS')
}

function entradaInfantil(m,t,w,h,detalle){
  const d=w-.694,z=h-.772
  paño(m,0,h*.5-.228,.044,w,h+.458,blanco,M.marble)
  paño(m,0,z*.5,.072,d,z,0xf2eee6,M.showcase,[.326,.755,.675,.996])
  m.box(0,z+.389,.138,w,.792,.253,blanco,M.marble)
  letters(m,t.title,[0,z+.382,.281],[1,0],2.322,.654,azul)
  if(detalle){
    for(const s of [-1,1]){
      m.box(s*(d*.5+.023),z/2,.132,.093,z,.24,blanco,M.metal)
      m.box(s*.979,.592,.228,.105,1.178,.177,0xb7b9b2,M.metal)
      m.box(s*.979,.952,.228,.107,.094,.18,0x75554a,M.metal)
    }
    m.box(0,.067,.201,d,.114,.404,0xead8c7,M.marble)
  }
  return true
}

function galeria({m,i,b,w,base,top,nivel,detalle}){
  const alto=b.minHeight>0,chaflan=i===3 || i===8
  const ancho=chaflan?w:Math.min(w,i===2 || i===7?8.987:8.331)
  const x=chaflan?0:(w-ancho)/2*(i===2 || i===7?1:-1)
  const h=alto?(top-base)/b.levels:top-nivel,y=alto?base:nivel
  const n=Math.max(2,Math.round(ancho/1.557)),d=ancho/n
  for(let j=0;j<(alto?b.levels:1);j++){
    const z=y+h*j
    m.box(x,z+.131,.26,ancho+.125,.294,.614,bronce,M.metal)
    paño(m,x,z+h*.5,.487,ancho+.168,h-.235,0x586365,M.window)
    for(const s of [-1,1])m.box(x+s*ancho*.5,z+h/2,.264,.141,h,.57,negro,M.metal)
    if(!detalle)continue
    for(let k=1;k<n;k++)m.box(x+(k-n*.5)*d,z+h/2,.516,.094,h,.127,negro,M.metal)
    for(const t of [.331,.826])m.box(x,z+h*t,.532,ancho,.084,.093,negro,M.metal)
    for(let k=0;k<n;k++){
      const u=x+(k+.5-n*.5)*d
      if((j*7+k)%4===3)paño(m,u,z+h*.571,.537,d-.093,h*.432,0x80776a,M.shutter)
      if(k%2===0)paño(m,u,z+h*.196,.554,d-.106,h*.276,negro,M.rail,[0,0,1.839,1])
    }
  }
  if(alto){
    m.box(x,top-.097,.233,ancho+.218,.208,.751,bronce,M.metal)
    return
  }
  m.box(x,y+.109,.506,ancho+.167,.517,.188,negro,M.metal)
  letters(m,'COINBROKER, S.L.',[x,y+.211,.613],[1,0],3.344,.382,blanco)
  if(detalle)letters(m,'CORREDURÍA DE SEGUROS',[x,y-.017,.613],[1,0],2.991,.146,blanco)
}

function oficinas(datos){
  const {m,b,i,w,y,nivel,top,cota,filas,semilla,detalle}=datos
  const alto=b.minHeight>0,chaflan=i===3 || i===8
  paño(m,0,(y+top)/2,0,w,top-y,0xe8dec9)
  if(!alto && !chaflan){
    const l=i===2?Math.max(0,w-8.964):0,r=i===2?w:8.617
    const hueco={l,r}
    escaparates(m,w,cota,nivel,i===2?[hueco]:[hueco,...filas],semilla,detalle)
    const x=(l+r-w)/2,h=nivel-cota(x)
    paño(m,x,nivel-h*.5-.24,.034,r-l,h+.482,blanco,M.marble)
    const vitrina=i===2?r-l-.845:2.673,u=i===2?x:l+1.946-w/2
    paño(m,u,nivel-h*.5-.294,.095,vitrina,h-.849,0xf3eeeb,M.showcase,[.084,.755,.835,.996])
    if(detalle){
      for(const s of [-1,1])m.box(u+s*vitrina*.5,nivel-h*.5-.294,.119,.078,h-.856,.123,0xdedbd6,M.metal)
      if(i===4)letters(m,'TUCTUC',[x+1.537,nivel-h*.5,.062],[1,0],3.511,.798,azul)
    }
  }
  if(!chaflan){
    const extra=w-(i===2 || i===7?8.987:8.331)
    const n=Math.floor(extra/2.566)
    for(let k=0;k<n;k++){
      const x=(i===2 || i===7?1:-1)*(-w/2+extra*(k+.5)/n)
      for(let j=0;j<(alto?b.levels:1);j++){
        const h=(top-nivel)/(alto?b.levels:1)
        balconera(m,x,nivel+j*h+.153,1.202,h*.717,blanco,detalle)
        vuelo(m,x,nivel+j*h+.153,1.763,.331,blanco,detalle)
      }
    }
  }
  galeria(datos)
}

// Las dos parcelas catastrales ya tienen un chaflán en los pisos
// altos. Prolongarlo al bajo y anclar la puerta a la nueva diagonal.
function chaflan(b,alto){
  if(!b || !alto || !b.facades || contorno(b).length!==5 || contorno(alto).length!==23)return
  const fila=b.facades.get(2),portal=b.facades.get(3)
  if(fila?.length!==1 || fila[0].title!=='Tuctuc' || portal?.length!==1)return
  const [a,c,l,o,r]=contorno(b),corte=2.483
  const punto=p=>along(o,p,corte/distance(o,p))
  b.outer=b.points=[a,c,l,punto(l),punto(r),r]
  const p=contorno(alto).slice()
  p.splice(7,2,b.outer[3],b.outer[4])
  alto.outer=alto.points=p
  const {x,z,w,yaw}=frente(b.outer,3)
  const tienda=fila[0]
  Object.assign(tienda,{u:w/2,l:.064,r:w-.064,wall:[x,z],face:offset([x,z],0,.147,yaw),
    dx:Math.cos(yaw),dz:Math.sin(yaw),modelo:entradaInfantil})
  for(const t of portal){
    t.u-=corte
    t.l-=corte
    t.r-=corte
  }
  b.facades=new Map([[3,fila],[4,portal]])
  for(const i of [2,3,4])(b.frentesCentro??=[])[i]=oficinas
  for(const i of [7,8,9])(alto.frentesCentro??=[])[i]=oficinas
}

export function mendezNunez(finca){
  chaflan(finca(119.39,140.85),finca(124.14,141.26))
  const casa=finca(155.7,131.48)
  if(!casa || contorno(casa).length!==4)return
  casa.levels=3
  for(const i of [0,1,3])(casa.frentesCentro??=[])[i]=esquinaMinero
  for(const fila of casa.facades?.values()||[])for(const t of fila)t.colorRotulo=0x69513d
}

export function* comerciosMendez(world,finca,galerias){
  const b=finca(119.39,140.85),alto=finca(124.14,141.26)
  if(b?.frentesCentro?.[2]===oficinas && alto?.frentesCentro?.[7]===oficinas)
    imparesMendez(world.city,finca,b,alto,oficinas)
  yield
  paresMendez(world.city,finca(122.19,166.95),galerias)
  yield
  gredecor(world.city,finca(155.7,131.48))
  chamberi(world,finca(151.64,166.78))
  yield
}
