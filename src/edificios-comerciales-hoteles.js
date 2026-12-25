import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { tramosCerrados } from './pasajes.js'
import { contorno } from './levante-arquitectura.js'
import { letrero } from './edificios-comerciales-portales.js'

const blanco=0xf5f2e9,gris=0xb5b7b3,negro=0x32353a,vidrio=0x465d6a
const marfil=0xe7d1b3

// Los vuelos de las tres fachadas principales se apoyan a más de
// tres metros. Ninguno introduce pilares nuevos en el itinerario.
function marquesina(o,x,y,w,d,color,nombre){
  const {m,detalle}=o
  m.at(pose(x,y,0),()=>{
    m.box(0,0,d*.5,w,.271,d,color,M.metal)
    m.box(0,.224,d-.088,w,.611,.197,color,M.metal)
    letrero(m,nombre,0,.235,d+.043,w*.936,.539,blanco)
    if(!detalle)return
    const n=Math.max(2,Math.floor(w/1.28))
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      m.box(u,-.151,d*.737,.121,.046,.128,0xffe6be,M.lamp,false)
    }
    for(const s of [-1,1])m.tube([s*w*.458,.062,d*.916],[s*w*.422,.916,.039],.036,.036,gris,M.metal,5)
  })
}

function vestíbulo(o,x,ancho,y){
  const {m,panel,ya,yb,detalle}=o
  const pie=Math.min(ya,yb)-.081
  const l=x-ancho*.5,r=x+ancho*.5
  panel(l,r,pie,y,.148,0x293d45,M.window)
  if(!detalle)return
  const n=6
  for(let i=0;i<=n;i++){
    const u=l+ancho*i/n
    panel(u-.037,u+.037,pie,y,.161,gris,M.metal)
  }
  for(const s of [-1,1]){
    const u=x+s*(ancho*.5+.116)
    m.box(u,(pie+y)*.5,.112,.313,y-pie,.251,negro,M.marble,false)
    m.box(x+s*.146,pie+1.348,.223,.051,.837,.089,gris,M.metal,false)
  }
  for(const v of [.871,1.396])panel(l,r,pie+v,pie+v+.063,.174,0xd7d5ca,M.metal)
}

function ventana(o,l,r,y,h,tono,balcon=false){
  const {m,panel,detalle}=o
  if(r-l<.374 || h<.766)return
  if(detalle)panel(l-.058,r+.058,y-.082,y+h+.073,.033,tono,M.metal)
  panel(l,r,y,y+h,.046,vidrio,M.window)
  if(!detalle)return
  const x=(l+r)/2
  panel(x-.034,x+.034,y,y+h,.065,tono,M.metal)
  panel(l,r,y+h*.803,y+h*.803+.047,.058,tono,M.metal)
  if(balcon){
    const borde=Math.min(h*.413,.936)
    m.box(x,y-.093,.201,r-l+.468,.119,.486,marfil,M.marble)
    const n=Math.max(4,Math.ceil((r-l)/.164))
    for(let i=0;i<=n;i++){
      const u=l-.116+(r-l+.232)*i/n
      panel(u-.016,u+.016,y-.05,y+borde,.43,0x443832,M.metal)
    }
    m.box(x,y+borde,.427,r-l+.327,.049,.05,negro,M.metal,false)
    for(const u of [l-.119,r+.119])m.box(u,y+borde,.227,.039,.037,.427,negro,M.metal,false)
  }else{
    panel(l-.103,r+.103,y-.086,y-.028,.098,gris,M.metal)
  }
}

function ciudad(o,inicio,plantas,y){
  const {ancho:w,alto,detalle,panel,m}=o
  const h=(alto-inicio)/plantas
  const lados=w<24||o.forma.entrada?.i===o.i
  const junta=lados?.273:.129
  panel(0,w,inicio,alto,.013,0xe3baa3,M.brick,[0,0,w/3,(alto-inicio)/3])
  const vidrioAzul=(a,f)=>{
    panel(a,f,inicio,alto-.138,.038,0x546d7b,M.window)
    for(let i=1;i<=plantas;i++){
      const u=inicio+i*h
      panel(a,f,u-.406,u,.049,0x314654,M.metal)
    }
    const n=detalle?Math.ceil((f-a)/1.613):2
    for(let i=0;i<=n;i++){
      const x=a+(f-a)*i/n
      panel(x-.048,x+.048,inicio,alto,.062,negro,M.metal)
    }
  }
  if(lados){
    vidrioAzul(.063,w*junta);vidrioAzul(w*(1-junta),w-.063)
    const altoMarca=Math.min(1.47,(alto-inicio)*.169)
    letrero(m,'Ciudad',w/2,alto-altoMarca-.633,.194,w*.341,altoMarca,blanco)
    letrero(m,'de Almería',w/2,alto-1.742*altoMarca-.689,.194,w*.314,.438*altoMarca,blanco)
    if(detalle)for(const s of [-1,1])m.box(w*(.5+s*.184),(inicio+alto)*.5,.136,.206,alto-inicio,.245,0x814f37,M.brick,false)
  }else{
    const n=Math.max(2,Math.round(w/3.631))
    for(let j=0;j<n;j++){
      const x=w*(j+.5)/n,a=w*.293/n
      for(let i=0;i<plantas;i++)ventana(o,x-a,x+a,inicio+h*(i+.22),h*.566,0x674938)
    }
  }
  if(!o.filas&&!o.forma.entrada && y<inicio-.517){
    const n=Math.max(2,Math.round(w/2.381))
    panel(.081,w-.081,y-.119,inicio,.033,vidrio,M.window)
    if(detalle)for(let i=0;i<=n;i++){
      const x=.119+(w-.238)*i/n
      panel(x-.058,x+.058,y-.135,inicio,.05,negro,M.metal)
    }
    if(lados && o.i===1 && w>14){
      vestíbulo(o,w*.5,6.655,inicio)
      marquesina(o,w*.5,inicio-.264,w*.801,1.485,negro,'Ciudad de Almería')
    }
  }
}

function catedral(o,y,h){
  const {m,panel,detalle,ancho:w,alto}=o
  panel(0,w,y,alto,.012,0xdec7ab,M.ashlar,[0,0,w/4.5,h/4.5])
  const n=Math.max(1,Math.round(w/3.382)),vano=Math.min(1.591,w*.61/n)
  for(let i=0;i<n;i++){
    const x=(i+.5)*w/n,a=y+h*.137,d=h*.608
    if(detalle){
      for(const s of [-1,1])m.box(x+s*(vano*.5+.111),a+d*.5,.087,.164,d+.293,.173,marfil,M.marble,false)
      m.box(x,a+d+.143,.123,vano+.623,.209,.245,marfil,M.marble)
      const ancho=vano*.5+.283,c=a+d+.227
      m.tri([x-ancho,c,.135],[x+ancho,c,.135],[x,c+.521,.135],0xe9dcc9,M.marble)
    }
    ventana(o,x-vano/2,x+vano/2,a,d,blanco,true)
  }
  if(detalle){
    for(let j=0;j<=n;j++){
      const x=.273+(w-.546)*j/n
      m.box(x,y+h*.5,.084,.269,h,.149,marfil,M.ashlar,false)
      for(const v of [y+.161,alto-.658])m.box(x,v,.154,.436,.272,.281,0xddc4a0,M.ashlar,false)
    }
    m.box(w*.5,alto-.332,.144,w,.233,.385,marfil,M.marble)
    m.box(w*.5,alto-.087,.177,w,.188,.456,0xe7d8c3,M.marble)
  }
}

function elba(o,inicio,n,h){
  const {ancho:w,panel,m,detalle,alto}=o
  const bandas=Math.max(1,Math.round(w/3.236))
  for(let i=0;i<bandas;i++){
    const a=w*i/bandas,f=w*(i+1)/bandas
    const liso=i%3!==1
    panel(a,f,inicio,alto,.014,liso?0xf0f0eb:0x986e58,M.porcelain,[0,0,(f-a)/3,(alto-inicio)/3])
    const borde=(f-a)*(liso?.101:.135)
    for(let j=0;j<n;j++){
      const y=inicio+(j+.239)*h
      ventana(o,a+borde,f-borde,y,h*.431,liso?gris:0x665144)
      if(detalle&&liso){
        const x=(a+f)*.5
        for(const s of [-1,1])panel(x+s*(f-a)*.181-.022,x+s*(f-a)*.181+.022,y,y+h*.431,.067,gris,M.metal)
      }
    }
    if(detalle && liso)m.box((a+f)*.5,inicio+.049,.108,f-a,.147,.235,blanco,M.marble,false)
  }
  if(o.b.passages && o.i===2 && o.filas)marquesina(o,w/2,inicio+.121,w-.117,1.633,negro,'Elba Almería')
  if(w>12 && o.b.passages){
    const p=contorno(o.b)
    for(const [a,f] of tramosCerrados(o.b,p[o.i],p[(o.i+1)%p.length])){
      if(f-a<1.38)continue
      const l=a+.168,r=f-.168
      const suelo=Math.max(o.ya,o.yb)+.151
      if(inicio-suelo<1.463)continue
      panel(l,r,suelo,inicio-.085,.023,vidrio,M.window)
      const t=Math.max(1,Math.ceil((r-l)/1.795))
      for(let j=0;j<=t;j++){
        const x=l+(r-l)*j/t
        panel(x-.054,x+.054,suelo,inicio-.062,.057,negro,M.metal)
      }
      if(detalle)for(let j=0;j<t;j+=4){
        const x=l+(r-l)*j/t
        panel(x-.121,x+.121,suelo-.112,inicio-.062,.089,0x8e8075,M.ashlar)
      }
      panel(l,r,inicio-.764,inicio-.688,.056,negro,M.metal)
    }
  }
  if(w>12 && o.b.passages && (o.i===0 || o.i===4)){
    panel(0,w,inicio,inicio+.353,.091,negro,M.metal)
    if(o.i===0)letrero(m,'Hotel Elba Almería',w*.477,alto-.813,.119,w*.859,.731,0x4c4946)
  }
}

function avenida(o,inicio,n,h){
  const {ancho:w,panel,m,detalle,alto}=o
  const lado=w>=12
  const banda=lado?Math.min(4.899,w*.226):0
  if(o.i===5 && w>27 && w<29){
    vestíbulo(o,w*.463,6.498,inicio)
    marquesina(o,w*.463,inicio-.054,7.408,1.637,0x665549,'Avenida Hotel')
  }
  if(lado){
    panel(.116,w-.121,inicio,alto,.014,0xf2eee6,M.porcelain,[0,0,w/3,(alto-inicio)/3])
    panel(.116,banda,inicio,alto,.026,0xbc8265,M.brick,[0,0,banda/3,(alto-inicio)/3])
    if(detalle)m.box(banda+.098,(alto+inicio)/2,.083,.194,alto-inicio,.198,0xeddfcf,M.marble,false)
    const x=banda*.5
    panel(.165,banda-.028,alto-2.073,alto+.082,.054,0x454b50,M.metal)
    letrero(m,'ah',x,alto-.647,.079,banda*.566,1.363,blanco)
    letrero(m,'Avenida',x,alto-1.599,.079,banda*.841,.541,blanco)
  }
  const pares=Math.max(1,Math.floor((w-banda)/3.939))
  for(let j=0;j<n;j++){
    const y=inicio+h*(j+.264)
    if(lado)ventana(o,.587,banda-.447,y-.603,h*.772,blanco)
    for(let i=0;i<pares;i++){
      const x=banda+(i+.5)*(w-banda)/pares,a=Math.min(1.016,(w-banda)*.279/pares)
      ventana(o,x-a,x+a,y,h*.348,blanco)
      if(detalle)panel(x-a-.129,x+a+.129,y-.241,y-.097,.126,0xd1cdc2,M.marble)
    }
  }
}

function fama(o,inicio,n,h){
  const {ancho:w,panel,m,detalle,alto}=o
  const hueco=Math.min(1.273,w*.167)
  if(o.b.plinth && o.i===3 && w>16){
    vestíbulo(o,w*.511,11.616,inicio)
    marquesina(o,w*.511,inicio+.016,13.644,2.139,0x8a472f,'Sercotel Gran Fama')
  }
  panel(0,w,inicio,alto,.011,0xd4bea6,M.porcelain,[0,0,w/3.7,(alto-inicio)/3.7])
  panel(.089,hueco,inicio,alto,.035,0x2d3f4b,M.window)
  for(let j=0;j<n;j++){
    const y=inicio+h*j
    if(w>7.72){
      const a=hueco+1.566,r=w-.761
      panel(a,r,y+h*.284,y+h*.716,.043,0x233541,M.metal)
      const salas=Math.max(2,Math.floor((r-a)/2.481))
      if(detalle)for(let i=0;i<salas;i++){
        const l=a+(r-a)*i/salas,f=a+(r-a)*(i+1)/salas
        panel(l+.091,f-.105,y+h*.288,y+h*.712,.054,i%2?0x51677a:0x445667,M.window)
      }
    }else ventana(o,w*.448,w*.759,y+h*.241,h*.416,negro)
  }
  if(detalle && w>7.72){
    m.box(w*.5,alto-.173,.41,w,.279,.977,marfil,M.marble)
    m.box(hueco+.163,(inicio+alto)*.5,.14,.302,alto-inicio,.313,0xa48d76,M.marble,false)
  }
}

export function habitaciones(o){
  const {forma,b,ancho:w,base,alto,plantas,panel,detalle,m,nivel}=o
  const estilo=forma.tono?.estilo||'hostal'
  const elevada=!!(b.minHeight||b.clearance)
  const inicio=elevada?base:nivel
  const pisos=elevada?plantas:plantas-1
  const h=(alto-inicio)/Math.max(1,pisos)
  if(!detalle && estilo!=='fama' && estilo!=='catedral'){
    if(!elevada && !o.filas)panel(.127,w-.127,base+.345,inicio-.137,.035,vidrio,M.window)
    if(estilo==='ciudad' && w<24)return ciudad(o,inicio,pisos,base)
    const lado=estilo==='avenida'?Math.min(w*.226,4.899):0
    if(lado)panel(0,lado,inicio,alto,.024,0xb37a57,M.brick)
    if(estilo==='ciudad')panel(0,w,inicio,alto,.017,0xe3baa3,M.brick,[0,0,w/3,(alto-inicio)/3])
    if(estilo==='elba'){
      const n=Math.max(1,Math.round(w/8.71))
      for(let j=0;j<n;j++)panel(w*(j+.246)/n,w*(j+.535)/n,inicio,alto,.021,0x986e58,M.porcelain)
    }
    for(let i=0;i<pisos;i++){
      if(estilo==='embajador')panel(0,w,inicio+h*(i+.083),inicio+h*(i+.679),.011,0xc2523f,M.plaster)
      panel(lado+.296,w-.297,inicio+h*(i+.247),inicio+h*(i+.621),.059,vidrio,M.window)
    }
    return
  }
  if(!elevada && !o.filas && forma.entrada?.i!==o.i && estilo!=='ciudad'){
    const n=Math.max(1,Math.round(w/4.162))
    for(let j=0;j<n;j++){
      const x=w*(j+.5)/n,a=w*.31/n
      const y=o.ya+(o.yb-o.ya)*(j+.5)/n+.338
      if(inicio-y>1.317)ventana(o,x-a,x+a,y,Math.min(2.309,inicio-y-.34),estilo==='catedral'?0x584734:gris)
    }
  }
  if(!elevada||b.passages)panel(0,w,inicio-.078,inicio+.123,.081,estilo==='embajador'?negro:gris,M.metal)
  if(!pisos || h<1.722)return
  if(estilo==='ciudad')return ciudad(o,inicio,pisos,base)
  if(estilo==='catedral')return catedral(o,inicio,alto-inicio)
  if(estilo==='elba')return elba(o,inicio,pisos,h)
  if(estilo==='avenida')return avenida(o,inicio,pisos,h)
  if(estilo==='fama')return fama(o,inicio,pisos,h)
  const n=Math.max(1,Math.round(w/3.023))
  const embajador=estilo==='embajador'
  const pared=embajador?0xc2523f:estilo==='albergue'?0xe9d2b2:blanco
  for(let j=0;j<pisos;j++){
    const y=inicio+j*h
    if(embajador)panel(0,w,y+.206,y+h*.671,.021,pared,M.plaster)
    for(let i=0;i<n;i++){
      const x=(i+.5)*w/n,a=Math.min(1.048,w*.284/n)
      ventana(o,x-a,x+a,y+h*.203,h*.442,embajador?0xe1e6e5:gris)
    }
    if(embajador){
      panel(0,w,y+h*.676,y+h*.967,.072,0xe4e4e0,M.shutter,[0,0,w,h*.4])
      if(detalle)m.box(w*.5,y+h*.671,.112,w,.126,.387,blanco,M.marble)
    }else if(detalle)panel(0,w,y+h*.817,y+h*.923,.038,tint(pared,.949),M.marble)
  }
}
