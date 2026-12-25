import { pose } from './math.js'
import { M, tint } from './mesh.js'
import { accesoComercial, distintivo, placa } from './edificios-comerciales-portales.js'
import { habitaciones } from './edificios-comerciales-hoteles.js'

const blanco=0xf5f2e9,carbon=0x323d42
const esmaltes=[0x476879,0x366865,0x526576,0x873930,0x8e5732,0x3e4c59]
const muros=[0xe4e5e0,0xe6e1d5,0xf4efe4,0xd7d8d5,0xd2cabb,0xe6ded4]

// Los paños se construyen en metros a lo largo de cada arista. La cara
// positiva mira a la calle, el origen está en el primer vértice del lado.
function baseComercial(o){
  const {m,b,sueloA,sueloB,alto,ancho:w,pared,forma,relieve}=o
  const metal=forma.nave && !b.plinth
  m.quad([0,sueloA,0],[w,sueloB,0],[w,alto,0],[0,alto,0],pared,
    metal?M.siding:M.plaster,[0,0,w/(metal?4.8:3.1),(alto-Math.min(sueloA,sueloB))/3.1],[0,0,1],[.683,.683,1,1])
  if(!relieve||!o.detalle||Math.max(sueloA,sueloB)+.682>alto)return
  const h=metal?1.204:.597
  m.quad([0,sueloA,.012],[w,sueloB,.012],[w,sueloB+h,.012],[0,sueloA+h,.012],
    metal?0x9ca5a6:tint(pared,.794),M.ashlar,[0,0,w/3.5,h/3.5],[0,0,1])
}

function escaparate(o,l,r,abajo,arriba,servicio){
  if(r-l<1.53 || arriba-abajo<1.53)return
  const {m,panel,detalle,forma}=o,w=r-l
  if(servicio){
    panel(l,r,abajo-.14,arriba,.019,carbon,M.metal)
    panel(l+.129,r-.129,abajo-.124,arriba-.171,.033,0xb7bec0,M.shutter,[0,0,w,arriba-abajo])
    if(detalle){
      panel(l+.155,r-.155,abajo+.116,abajo+.176,.044,0x515e62,M.metal)
      m.box((l+r)*.5,arriba-.046,.134,w+.076,.187,.245,0x6a7475,M.metal)
      for(const x of [l+.194,r-.194])for(let i=0;i<4;i++)
        panel(x-.054,x+.054,abajo+.116+i*.181,abajo+.236+i*.181,.048,i%2?0xefa839:carbon,M.paint)
    }
    return
  }
  const n=Math.max(1,Math.round(w/(detalle?2.16:4.71)))
  panel(l,r,abajo,arriba,.018,carbon,M.metal)
  const coches=/KIA|Syrsa|motor/i.test(forma.nombre)
  const frescos=/mercadona|aldi|lidl|dia|consum/i.test(forma.nombre)
  for(let i=0;i<n;i++){
    const a=l+w*i/n+.051,f=l+w*(i+1)/n-.051
    if(detalle && !coches && forma.tipo!=='hotel' && forma.tipo!=='oficina' && (!forma.nave || i%4===1)){
      const u=(i%3)*.295,material=frescos?M.grocers:M.workshops
      panel(a,f,abajo+.091,arriba-.063,.031,0xbac3c2,material,[u,.756,u+.343,.994])
    }else{
      panel(a,f,abajo+.091,arriba-.063,.031,i%3?0x4c6169:0x5c737c,M.window)
    }
  }
  if(detalle){
    panel(l,r,arriba-.418,arriba-.368,.043,0x9da3a0,M.metal)
    m.box((l+r)/2,abajo,.094,w,.117,.226,0xc7c6bb,M.metal)
  }
}

function bajos(o,inicio,fin,entrada){
  const {m,b,forma,ancho:w,filas,detalle,ya,yb,acento,alto}=o
  const limite=Math.min(fin,alto-.157)
  const suelo=u=>ya+(yb-ya)*u/w
  if(entrada && limite-entrada.suelo>2.145){
    const {u,ancho,suelo:y,fondo}=entrada
    const tono=forma.tono||{fondo:acento,acento:0xcdad75,tinta:blanco,nombre:forma.nombre}
    const h=Math.min(limite-y,forma.nave?3.842:3.587)
    m.at(pose(u,y,0),()=>accesoComercial(m,ancho,h,detalle,tono,fondo))
  }
  if(!detalle || !filas&&!entrada && forma.tipo!=='oficina')return
  const hueco=(l,r)=>{
    if(r-l<1.763)return
    const pasos=Math.ceil((r-l)/(forma.nave?8.726:5.639))
    for(let i=0;i<pasos;i++){
      const a=l+(r-l)*i/pasos+.129,f=l+(r-l)*(i+1)/pasos-.129
      const carga=!forma.nave && forma.tipo==='local' && (i+b.seed)%3===0
      const y=Math.max(suelo(a),suelo(f))
      escaparate(o,a,f,y+(carga?-.139:.182),limite-.193,carga)
    }
  }
  if(entrada){
    const l=entrada.u-entrada.ancho*.5,r=l+entrada.ancho
    hueco(.121,l);hueco(r,w-.121)
  }else if(filas){
    let l=.121
    // Los tres portones del taller ocupan el primer módulo de Cemar,
    // antes de la sucesión de locales registrados como escaparates.
    if(forma.recinto==='cemar' && filas[0].l>21.01){
      for(let j=0;j<3;j++){
        const x=3.114+j*5.438
        escaparate(o,x-2.186,x+2.186,suelo(x)-.038,limite-.077,true)
      }
      l=17.133
    }
    for(const t of filas){hueco(l,t.l);l=t.r}
    hueco(l,w-.121)
  }else if(limite-inicio>2.182)hueco(.232,w-.232)
}

function superficie(o,entrada){
  const {m,forma,b,detalle,ancho:w,alto,base,filas,panel,acento,ya,yb}=o
  const comercial=entrada||filas
  const h=alto-base
  const dintel=Math.min(alto-.182,base+3.934)
  const pintado=/ALDI|Mercadona|KIA|Syrsa/i.test(forma.nombre)
  const esmalte=pintado?carbon:acento
  const canto=Math.min(.449,h*.114)
  panel(0,w,alto-canto,alto,.029,esmalte,M.metal)
  if(comercial){
    bajos(o,base,dintel,entrada)
    const espacio=alto-dintel-.262
    if(espacio>.816){
      // Cada local conserva su eje de entrada aunque varias marcas
      // compartan la misma nave y la misma línea de coronación.
      const cartel=(u,tono,ancho)=>{
        if(!tono?.nombre || ancho<2.694)return
        const largo=Math.min(ancho,tono.nombre.length*.931+3.43,18.86)
        const altura=Math.min(espacio*.89,3.257,largo*.41)
        if(altura>.627)placa(m,u,dintel+espacio*.556,.194,largo,altura,tono,detalle)
      }
      if(entrada)cartel(entrada.u,forma.tono||{nombre:forma.nombre,fondo:esmalte,tinta:blanco,acento:0xd9a359},w*.792)
      if(forma.recinto==='cemar' && filas?.[0].l>21.01)cartel(8.552,distintivo('Aurgi'),15.48)
      if(filas)for(let i=0;i<filas.length;i++){
        const t=filas[i],u=(t.l+t.r)/2
        if(!t.sello)continue
        const izquierda=i?u-(filas[i-1].l+filas[i-1].r)/2:2*u
        const derecha=i+1<filas.length?(filas[i+1].l+filas[i+1].r)/2-u:2*(w-u)
        cartel(u,t.sello,Math.min(izquierda,derecha)*.867)
      }
      if(detalle)m.box(w*.5,dintel-.013,.228,w,.188,.541,esmalte,M.metal)
    }
  }else if(detalle && w>=8.74){
    const extremo=Math.min(w*.265,5.376)
    const y=ya+(yb-ya)*extremo/w
    const persiana=h>3.173 && w>12.41 && (o.i+b.seed)%2===0
    if(persiana)escaparate(o,extremo-1.947,extremo+1.947,y-.157,Math.min(y+3.53,alto-.57),true)
    const n=Math.floor(w/9.663)
    for(let j=0;j<n;j++){
      const u=w*(j+.5)/n
      if(persiana&&Math.abs(extremo-u)<4.03)continue
      const t=alto-.769
      if(t<Math.max(ya,yb)+1.98)continue
      panel(u-1.544,u+1.544,t-.661,t,.035,0x586365,M.shutter,[0,0,2.4,.613])
    }
  }
  if(!detalle || w<4.589)return
  const n=Math.ceil(w/8.81)
  for(let k=0;k<=n;k++){
    const u=.082+(w-.164)*k/n
    const inicio=comercial?dintel:ya+(yb-ya)*u/w+.032
    if(alto-inicio>.677)panel(u-.069,u+.069,inicio,alto-.057,.051,k%n?0xabb1ac:esmalte,M.metal)
  }
}

function oficina(o,entrada){
  const {m,b,forma,ancho:w,alto,base,plantas,detalle,filas,nivel,acento,panel,ya,yb}=o
  const elevada=b.minHeight||b.clearance
  const altura=(alto-base-.179)/plantas
  const moderna=forma.tipo==='oficina'
  if(forma.recinto==='galeria' && w>7.624){
    const n=Math.max(2,Math.round(w/2.63))
    panel(0,w,base+.213,alto-.321,.039,0x435560,M.window)
    if(detalle)for(let i=0;i<=n;i++){
      const u=w*i/n
      m.box(u,(alto+base)/2,.087,.123,alto-base,.175,carbon,M.metal,false)
    }
    panel(0,w,alto-.394,alto+.052,.146,0x858d87,M.siding,[0,0,w/4,.5])
    return
  }
  if(!elevada && (filas||entrada||moderna))bajos(o,base,nivel,entrada)
  else if(!elevada && detalle && w>6.389 && (b.seed+o.i)%3===0){
    const y=(ya+yb)/2
    escaparate(o,w*.5-1.666,w*.5+1.666,y-.221,Math.min(y+2.606,alto-.349),true)
  }
  const sobre=elevada?0:1
  if(!elevada && nivel<alto-.117)panel(0,w,nivel-.036,nivel+.151,.089,acento,M.metal)
  panel(0,w,alto-.164,alto,.036,acento,M.metal)
  if(w<2.644 || altura<1.629 || plantas<=sobre)return
  const tramos=Math.max(1,Math.round(w/(moderna?3.742:3.07)))
  const junta=moderna?.092:.235
  const l=.198,r=w-.198
  for(let i=sobre;i<plantas;i++){
    const y=base+i*altura,vano=y+altura*(moderna?.198:.242),fin=y+altura*.84
    const cristal=(i+b.seed)%3?0x465f6d:0x526b75
    if(moderna)panel(l,r,vano-.127,fin+.098,.022,carbon,M.metal)
    if(!detalle){
      panel(l+.116,r-.116,vano,fin,.031,cristal,M.window)
      continue
    }
    for(let j=0;j<tramos;j++){
      const a=l+(r-l)*(j+junta)/tramos,f=l+(r-l)*(j+1-junta)/tramos
      panel(a,f,vano,fin,.037,cristal,M.window)
      if(detalle)panel((a+f)*.5-.026,(a+f)*.5+.026,vano,fin,.055,0x9da3a0,M.metal)
    }
    panel(l,r,fin-.323,fin-.267,.055,0x9da3a0,M.metal)
    m.box(w*.5,vano-.116,.133,w-.226,.112,moderna?.327:.264,moderna?acento:blanco,M.metal)
  }
  if(detalle && moderna){
    const t=base+sobre*altura+.062,h=alto-t-.172
    const n=Math.max(1,Math.ceil(tramos/3))
    for(let j=0;j<=n;j++){
      const x=l+(r-l)*Math.round(j*tramos/n)/tramos
      m.box(x,t+h*.5,.087,.166,h,.223,blanco,M.metal,false)
    }
  }
}

export function fachadaComercial(o){
  const {m,i,forma,exterior,ancho:w,pos,n,base,alto}=o
  const k=Math.abs(o.b.seed||0)%esmaltes.length
  o.acento=forma.tono?.fondo||esmaltes[k]
  o.pared=forma.tipo==='hotel'?blanco:forma.nave?0xf0f0eb:muros[k]
  o.relieve=exterior&&forma.expuestos[i]
  const [x,,z]=pos(0,0,0)
  m.at(pose(x,0,z,Math.atan2(-n[0],n[2])),()=>{
    baseComercial(o)
    if(!o.relieve||w<1.723||alto-base<1.083)return
    // Se llama a panel dentro del sistema local, evitando volver a
    // transformar las posiciones de calle de la malla común.
    o.panel=(l,r,y,v,d,c,mat=M.plain,uv,ao)=>
      m.quad([l,y,d],[r,y,d],[r,v,d],[l,v,d],c,mat,uv,[0,0,1],ao)
    const entrada=forma.entrada?.i===i?forma.entrada:null
    if(forma.tipo==='anexo'){
      o.panel(0,w,alto-.232,alto,.036,o.acento,M.metal)
      if(entrada)escaparate(o,.201,w-.201,entrada.suelo-.243,Math.min(alto-.329,entrada.suelo+2.376),true)
      return
    }
    if(forma.nave)return superficie(o,entrada)
    if(forma.tipo!=='hotel')return oficina(o,entrada)
    if(!o.b.minHeight&&!o.b.clearance && (o.filas || entrada))bajos(o,base,o.nivel,entrada)
    habitaciones(o,entrada)
  })
}
