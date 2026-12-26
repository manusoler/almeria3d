import { edificio } from './fincas.js'
import { lateralAlianza } from './cafes-paseo.js'
import { M } from './mesh.js'
import { paño, volumen } from './levante-arquitectura.js'
import { balconera, escaparates, vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'

const cal=0xfff1de,ocre=0xc6a881,piedra=0xe6d4be,hierro=0x333333

// Desde la fuente se ven dos fachadas distintas. El hotel de Tenor
// Iribarne mantiene la balconada de la plaza, con el ático retranqueado.
export function ho(m,b,city,detalle,frente){
  const h=b.height,terraza=h-3.117
  return volumen(m,b,city,0xf5ebda,({wall,w,base,low,i})=>{
    wall()
    if(city.survey && i!==frente && !(b.name && i===1))return
    const n=Math.max(2,Math.round(w/3.934)),d=w/n,placa=!b.name && i===frente
    paño(m,0,(low+4.137)*.5,.018,w,4.137-low,0xbf977c,M.marble)
    const filas=b.facades?.get(i),fin=filas?.at(-1)?.r
    if(i===1 && w-fin>5.5 && b.facades.get(frente)?.some(t=>t.title==='La Dulce Alianza'))
      lateralAlianza(m,w,base,fin,detalle)
    else escaparates(m,w,()=>base,4.072,filas,b.seed,detalle)
    const paso=(terraza-4.23)/2
    for(let k=0;k<2;k++){
      const y=4.23+k*paso
      if(!k)vuelo(m,0,y,w-.389,.567,piedra,detalle)
      for(let j=0;j<n;j++){
        const x=d*(j-(n-1)*.5),ancho=Math.min(1.48,d*.455)
        balconera(m,x,y+.087,ancho,paso*.721,piedra,detalle,false)
        if(k)vuelo(m,x,y,ancho+.639,.406,piedra,detalle)
        if(detalle){
          const t=y+paso*.721+.187
          m.box(x,t,.165,.267,.317,.367,ocre,M.marble)
          for(const s of [-1,1])m.tube([x,t+.319,.219],[x+s*(ancho*.5+.225),t+.146,.219],
            .068,.063,ocre,M.marble,5,false)
        }
      }
    }
    for(const s of [-1,1])m.box(s*(w-.315)/2,(4.071+terraza)/2,.086,.306,terraza-4,.201,piedra,M.ashlar)
    for(const [dy,t,z] of [[-.519,.101,.179],[-.278,.207,.311],[-.051,.109,.578]])
      m.box(0,terraza+dy,z*.41,w+.131,t,z,piedra,M.marble)
    const ancho=w*.869
    m.box(0,terraza+1.516,-3.562,ancho,3.073,3.846,0xf1dfcb,M.plaster)
    m.box(0,h-.065,-3.47,ancho+.26,.202,4.324,cal,M.marble)
    for(let j=0;j<n-1;j++){
      const x=ancho*((j+.5)/(n-1)-.5)
      paño(m,x,terraza+.951,-1.621,ancho*.744/(n-1),1.697,0x354956,M.window)
    }
    paño(m,0,terraza+.463,-.171,w-.395,.974,hierro,M.rail,[0,0,w,1])
    if(placa)letters(m,'OLIVENCIA',[w*.278,h-.68,-1.584],[1,0],4.138,.524,hierro)
    if(i===frente && b.name)letters(m,'HO',[w*.39,3.942,.345],[1,0],1.266,.581,hierro)
  },terraza)
}

export function esquinaPurchena(city,b){
  if(!b || !city.survey)return
  const anexo=city.blocks.cell(-17,-141).find(a=>Math.hypot(a.cx+17.46,a.cz+141.21)<.2 &&
    !a.modelo && !a.modelled && !a.minHeight && !a.facades)
  if(!anexo)return
  anexo.height=b.height+city.land.base(b.cx,b.cz)-city.land.base(anexo.cx,anexo.cz)
  anexo.modelo=(m,b,city,detalle)=>ho(m,b,city,detalle,6)
}

// La curva entre el Paseo y Orberá es de piedra clara y ventanas altas
// de aluminio oscuro. Una visera negra corona el restaurante de la esquina.
export function aguaviva(m,b,city,detalle,frente){
  const h=b.height
  return volumen(m,b,city,0xe9ceb0,({wall,w,base,low,i})=>{
    wall()
    if(city.survey && (i===6 || i===7))return
    const curvo=w<3,n=curvo?1:Math.round(w/2.624),d=w/n
    paño(m,0,(low+4.352)/2,.022,w,4.352-low,0xbf9e7d,M.marble)
    if(curvo && i!==frente){
      paño(m,0,(low+3.911)/2,.049,w-.278,3.911-low,0x343633,M.window)
      m.box(0,3.814,.071,w-.269,.416,.171,hierro,M.metal)
    }else escaparates(m,w,()=>base,4.16,b.facades?.get(i),b.seed,detalle)
    m.box(0,4.241,.077,w+.083,.157,.334,0xead8b9,M.marble)
    if(w>1.17)for(let k=0;k<3;k++){
      const y=4.423+(h-4.681)*(k+.5)/3,alto=(h-4.681)*.239
      for(let j=0;j<n;j++){
        const x=d*(j-(n-1)/2),t=d*.517
        paño(m,x,y,.067,t+.15,alto+.179,0xb19877)
        paño(m,x,y,.089,t,alto,0x252b30,M.window)
        if(detalle){
          paño(m,x,y-alto*.23,.11,t,.078,hierro,M.metal)
          paño(m,x,y,.127,.046,alto,hierro,M.metal)
          paño(m,x-d/2,y,.041,.018,(h-4.681)/3,0xba9d76)
        }
      }
      if(detalle)for(let j=0;j<4;j++)paño(m,0,y+alto*(j-1.5)/3,.051,w,.017,0xceb185)
    }
    m.box(0,h-.123,.091,w+.264,.16,.424,cal,M.marble)
    m.box(0,h+.64,.019,w+.413,.239,1.219,0x272828,M.metal)
    for(let j=0;j<n;j++)m.box(d*(j-(n-1)/2),h+.265,.231,.109,.603,.107,hierro,M.metal)
  })
}

// Al oeste del Cañillo los escaparates ocupan un único zócalo. La
// planta de las viviendas por encima no comparte su perímetro.
function tiendas(m,b,city,detalle,frente){
  return volumen(m,b,city,piedra,({i,w,base,wall})=>{
    wall()
    if(i!==frente)return
    const d=w/5
    for(let j=0;j<5;j++){
      const x=d*(j-2),blanco=j<3
      const fila=[.75,0,.75,.25,.25][j],u=j%2?.378:.046
      paño(m,x,1.321,.037,d,5.276,blanco?0xfffaed:0xdfc095,M.marble,[0,0,1.09,1.17])
      paño(m,x,base+1.428,.067,d-.589,3.082,blanco?0xeedbc0:0xe9ded2,M.showcase,[u,fila+.005,u+.564,fila+.247])
      if(detalle){
        const c=blanco?0x5c564e:0xf4eee2
        m.box(x,base+1.572,.083,.05,3.143,.064,c,M.metal)
        m.box(x,base+3.038,.106,d-.517,.064,.148,c,M.metal)
      }
      if(blanco)letters(m,'ALE-HOP',[x,3.361,.137],[1,0],2.239,.382,hierro)
    }
    m.box(w*.3,3.409,.119,2*d-.362,.886,.209,0xc6577c,M.metal)
    letters(m,'BAO NAILS',[w*.3,3.415,.249],[1,0],4.375,.597,cal)
  })
}

function viviendas(m,b,city,detalle){
  return volumen(m,b,city,0xdaaa6d,({w,i,low,wall})=>{
    wall()
    if(i!==2 && i!==3)return
    const n=i===2?5:3,d=w/n
    for(let k=0;k<3;k++){
      const y=low+3.693*k
      for(let j=0;j<n;j++){
        const x=d*(j-(n-1)/2)
        if(i===2 && j>=3)paño(m,x,y+1.689,.017,d,3.711,0xf1dfc5)
        if(k===2){
          paño(m,x,y+1.114,.062,1.513,1.832,0x353639,M.window)
          m.box(x,y+.97,.111,1.514,.067,.145,cal,M.metal)
        }else{
          balconera(m,x,y+.269,1.458,2.652,cal,detalle,false)
          vuelo(m,x,y+.269,2.094,.388,piedra,detalle)
        }
      }
      m.box(0,y+.045,.119,w+.015,.181,.423,piedra,M.marble)
    }
    m.box(0,b.height-.152,.123,w+.083,.233,.711,cal,M.marble)
    paño(m,0,b.height+.254,.148,w,.666,cal,M.rail,[0,0,w,1])
  })
}

export function tiendasPurchena(city){
  edificio(city,{nombre:'',real:[-30.15,-157.74,0],dibuja:tiendas,plantas:viviendas})
}
