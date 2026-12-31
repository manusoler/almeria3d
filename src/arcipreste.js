import { escaparates } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { contorno, paño } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { cristalera, ventana } from './ventanas.js'

const cal=0xfff0d7,hueso=0xdedacc,ladrillo=0xc17a4c,vidrio=0x454947,bronce=0x564f42
const turquesa=0x158b67,azul=0x193e6b,rojo=0xba3930

// Tres bloques de cuatro plantas con los testeros a Arcipreste de Hita.
// Las cajas de escalera y los portales dan a los pasajes de Salvador Rueda.
function bloque({m,w,y,top,cota,filas,nivel,i,semilla,detalle}){
  const largo=i%2===0,n=largo?7:4,h=(top-nivel-.326)/3
  const ancho=(w-.986)/n
  paño(m,0,(y+top)/2,0,w,top-y,ladrillo,M.buffBrick,[0,0,w/4.074,(top-y)/3.131])
  paño(m,0,(y+nivel)*.5,.018,w,nivel-y,hueso,M.ashlar,[0,0,w/3.221,1])
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
  for(const z of [nivel,top-.394])m.box(0,z,.135,w,.113,.309,hueso,M.marble)
  m.box(0,top-.067,.059,w+.037,.145,.196,cal,M.marble)
  for(let k=0;k<n;k++){
    const u=(k+.5-n/2)*ancho,sem=(semilla+3*k+5*i)>>>0
    const a=ancho*(largo?.523:.348)
    for(const s of [-1,1])paño(m,u+s*(a+.11)*.5,nivel+h*1.496,.07,.111,h*2.961,hueso)
    for(let j=0;j<3;j++){
      const v=nivel+(j+.53)*h
      const x=u+(largo?-.174:0),b=largo?a-.368:a
      paño(m,u,v,.052,a,h-.094,cal,M.shutter,[0,0,a,h])
      ventana(m,x,v+.27,.089,b,1.614,hueso,vidrio,detalle,largo?3:2)
      const persiana=[.161,.529,1.163,1.644][(sem+5*j)%4]
      paño(m,x,v+1.092-persiana*.5,.221,b+.012,persiana,0xeee1c9,M.shutter,[0,0,b,persiana])
      if(largo)paño(m,u+.5*a-.154,v,.092,.271,h-.194,0xe4cfb3,M.rail)
      if(!detalle || (sem+j)%5)continue
      m.box(u-.462,v-.895,.319,.904,.504,.457,0xddd8c9,M.metal)
      m.tube([u-.603,v-.899,.544],[u-.603,v-.899,.559],.201,.201,0x655f59,M.metal,9)
      paño(m,u-.342,v-.865,.561,.239,.116,azul)
    }
  }
}

function negocio(m,t,w,h,detalle){
  const farmacia=t.kind==='pharmacy',banco=t.kind==='bank',tono=banco?azul:farmacia?turquesa:rojo
  const rotulo=banco?'BBVA':farmacia?'FARMACIA':'AUTOESCUELA LOS ÁNGELES'
  const alto=h-.787
  paño(m,0,h/2-.133,.03,w,h+.311,cal,M.ashlar,[0,0,w/3.13,1])
  cristalera(m,-w*.269,0,w*.419,alto,bronce,vidrio,detalle)
  paño(m,w*.212,alto*.5,.059,w*.513,alto,bronce,M.metal)
  paño(m,w*.212,alto*.5,.082,w*.489,alto-.198,hueso,M.services,[.053,.255,.953,.497])
  paño(m,w*.212,.779,.102,w*.489,.437,tono)
  letters(m,farmacia?'BOGAS GARRIDO':banco?'24 H':'LOS ÁNGELES',[w*.212,.783,.114],[1,0],w*.438,.271,cal)
  m.box(0,h-.404,.143,w,.687,.236,tono,M.metal)
  letters(m,rotulo,[0,h-.412,.273],[1,0],w*.912,.535,cal,null,M.backlit)
  if(farmacia){
    const x=-w*.464
    m.box(x,h-.471,.518,.118,.124,.833,bronce,M.metal)
    for(const [a,b] of [[.267,.832],[.838,.279]])m.box(x,h-.418,.924,.174,a,b,0x28dd91,M.lamp)
  }else if(!banco){
    m.box(w*.421,1.544,.161,.639,.648,.089,azul,M.metal)
    letters(m,'L',[w*.421,1.545,.217],[1,0],.523,.534,cal)
  }
  return true
}

export function portalesArcipreste(city){
  const finca=fincasCentro(city),locales=new Map()
  for(const [x,z,nombre,numero] of [[1302.87,-73.075,'BBVA',2],[1327.96,-76.825,'Bogas Garrido',16],
    [1353.835,-80.875,'Los Ángeles',20]]){
    const b=finca(x,z)
    if(!b || b.minHeight || contorno(b).length!==4)continue
    b.levels=4
    b.height=12.959
    for(const i of [0,1,2,3])(b.frentesCentro??=[])[i]??=bloque
    for(const fila of b.facades?.values()||[])for(const t of fila){
      if(t.title!==nombre)continue
      t.modelo=negocio
      t.street='Calle Arcipreste de Hita'
      t.number=String(numero)
      if(numero===20)t.aliases='Autoescuela Los Ángeles'
      locales.set(numero,t)
    }
  }
  return locales
}
