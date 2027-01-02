import { numero } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, reja } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const calle='Calle Pérez Galdós',ladrillo=0x8e4a38,blanco=0xeeeae0,gris=0xb9b4aa,negro=0x1b1b1f
const verde=0x74b23f,vidrio=0x47545a,persiana=0xe4e0d4,tapete=0x2f7fc4
export const anchoGaldos=24.533

const muro=(m,w,y,top,z=0)=>paño(m,0,(y+top)/2,z,w,top-y,ladrillo,M.brick,[0,0,w/2.6,(top-y)/2.6])

function hueco(m,x,v,h,ancho,bajada,detalle){
  const alto=h*.43,centro=v+h*.54
  ventana(m,x,centro,.024,ancho,alto,blanco,vidrio,detalle)
  if(bajada)paño(m,x,centro+alto*(1-bajada)/2,.061,ancho-.11,alto*bajada,persiana,M.shutter,[0,0,ancho,alto*bajada])
}

// Los demás paños repiten el ladrillo y las persianas blancas para
// que la torre no cambie de material al doblar la esquina.
function costado({m,w,y,top,nivel,detalle,i}){
  muro(m,w,y,top)
  const plantas=8,h=(top-nivel)/plantas,n=Math.max(1,Math.round(w/3.4))
  for(let j=0;j<plantas;j++)for(let k=0;k<n;k++)
    hueco(m,w*((k+.5)/n-.5),nivel+j*h,h,Math.min(1.34,w/n-.9),[0,.4,.72,1,.25][(i+j*3+k*2)%5],detalle && w>8)
  m.box(0,top-.11,.05,w,.22,.12,0x7a3f30,M.brick)
}

// Dos columnas de galerías blancas en el centro y tres ventanas a cada
// lado. La planta baja desciende hacia el este con la acera.
function principal({m,w,y,top,nivel,cota,detalle}){
  muro(m,w,y,top)
  const plantas=8,h=(top-nivel)/plantas
  for(let j=0;j<plantas;j++){
    const v=nivel+j*h
    for(const [s,x] of [[-1,-1.84],[1,1.76]]){
      const ancho=3.28
      paño(m,x,v+h*.72,.071,ancho,h*.56,vidrio,M.window)
      m.box(x,v+h*.23,.094,ancho,h*.46,.188,blanco,M.plaster)
      m.box(x,v+h-.06,.094,ancho,.12,.188,blanco,M.plaster)
      const toldo=[0,.62,.3,1,.45,.8][(j*2+(s>0?1:0))%6]
      if(toldo)paño(m,x,v+h*(.94-.24*toldo),.082,ancho-.12,h*.48*toldo,persiana,M.shutter,[0,0,ancho,h*.48*toldo])
      if(detalle)for(const k of [-1,0,1])m.box(x+k*ancho/3,v+h*.72,.09,.05,h*.56,.05,blanco,M.metal)
    }
    for(const s of [-1,1])for(const [k,x] of [5.32,7.83,10.38].entries()){
      const bajada=[.3,1,0,.62,.85][(j+k*2+(s>0?3:0))%5]
      hueco(m,s*x,v,h,1.28,bajada,detalle)
      if(detalle && (j*3+k+(s>0?1:0))%4===1){
        m.box(s*x+.1,v+h*.24,.19,.78,.52,.31,0xd9d9d6,M.metal)
        paño(m,s*x+.1,v+h*.24,.347,.44,.4,0x4a4f52,M.rail,[0,0,3,3])
      }
    }
  }
  m.box(0,nivel-.09,.07,w,.18,.16,gris,M.marble)
  m.box(0,top-.11,.05,w,.22,.12,0x7a3f30,M.brick)
  // Peluquería de frente negro al oeste del portal.
  const a=-7.18,sa=cota(a),fa=nivel-sa-.27
  paño(m,a,sa+fa/2-.2,.031,8.12,fa+.4,negro,M.metal)
  paño(m,a-1.55,sa+(fa-.78)/2,.046,4.62,fa-.78,0x34353a,M.shutter,[0,0,4.62,fa-.78])
  paño(m,a+2.55,sa+(fa-.78)/2,.046,2.42,fa-.78,0x2a3136,M.window)
  m.box(a,sa+fa-.36,.078,8.12,.6,.11,0x111114,M.metal)
  letters(m,'PELUQUEROS',[a-.4,sa+fa-.36,.14],[1,0],3.1,.27,0xe9e6de,null,M.decal)
  // Local de rótulo verde y persianas blancas al este.
  const e=5.28,se=cota(e),fe=nivel-se-.27
  paño(m,e,se+fe/2-.2,.029,6.06,fe+.4,0xe9e5da,M.plaster)
  for(const x of [-1.93,.03,1.99])paño(m,e+x,se+(fe-.82)/2+.04,.047,1.78,fe-.82,0xdedbd2,M.shutter,[0,0,1.78,fe-.82])
  m.box(e,se+fe-.39,.09,6.06,.5,.13,verde,M.metal)
  if(!detalle)return
  for(const x of [-2.93,-.95,1.01,2.97])m.box(e+x,se+(fe-.78)/2,.06,.16,fe-.78,.09,0xf2efe8,M.plaster)
  for(const x of [-11.72,-2.72,1.8,8.62,11.98])m.box(x,(cota(x)+nivel)/2,.05,.5,nivel-cota(x),.1,0x7f4232,M.brick)
}

function portal(m,t,w,h,detalle){
  const alto=Math.min(2.78,h-.42)
  paño(m,0,(h+.3)/2,.034,w,h+.3,gris,M.marble,[0,0,w/1.5,h/1.5])
  paño(m,0,alto/2,.058,w-.62,alto,0x2c3437,M.window)
  m.box(0,alto+.07,.09,w-.5,.14,.12,0x5b5d5e,M.metal)
  numero(m,w/2-.2,alto-.34,'29')
  if(!detalle)return true
  for(const x of [-.78,0,.78])m.box(x,alto/2,.082,.05,alto,.06,0x5b5d5e,M.metal)
  for(const s of [-1,1])m.box(s*.1,1.1,.12,.03,.5,.05,0xc9c6bd,M.chrome)
  paño(m,-w/2+.2,1.42,.062,.24,.5,0x8b8e8c,M.metal)
  return true
}

// La sala está en el semisótano. En el juego se entra a pie llano
// por el extremo bajo de la fachada, bajo el rótulo de la bola 8.
function puertaSala(m,t,w,h,detalle){
  const alto=Math.min(2.5,h-1.02)
  paño(m,0,(h+.3)/2,.033,w,h+.3,negro,M.metal)
  paño(m,0,alto/2,.055,1.86,alto,0x232c33,M.window)
  m.box(0,alto+.05,.09,2.06,.1,.12,0x3b3d42,M.metal)
  const r=h-.5
  m.box(0,r,.1,w-.14,.72,.12,0x10131a,M.metal)
  letters(m,'MASTERPOOL',[-.19,r+.1,.165],[1,0],1.74,.25,0xf4efe2,null,M.backlit)
  letters(m,'BILLAR · 3.0',[-.19,r-.19,.165],[1,0],1.2,.13,0x8fd0ff,null,M.backlit)
  m.tube([w/2-.42,r,.16],[w/2-.42,r,.172],.25,.25,negro,M.paint,18)
  m.tube([w/2-.42,r,.172],[w/2-.42,r,.178],.12,.12,0xf4efe2,M.paint,14)
  letters(m,'8',[w/2-.42,r,.181],[1,0],.1,.16,negro,null,M.decal)
  m.box(0,alto*.5,.058,w-.2,.05,.03,tapete,M.backlit)
  if(!detalle)return true
  m.box(0,alto/2,.08,.05,alto,.06,0x3b3d42,M.metal)
  for(const s of [-1,1])m.box(s*.12,1.08,.12,.03,.46,.05,0xc9c6bd,M.chrome)
  reja(m,-w/2+.27,.9,.07,.3,1.3,0x3b3d42)
  return true
}

export function* bloqueGaldos(city){
  const b=city.blocks.cell(1404.36,-282.69).find(t=>Math.hypot(t.cx-1404.36,t.cz+282.69)<.02 &&
    !t.modelo && !t.modelled && !t.passages && !t.comercio && !t.frentesCentro)
  if(!b)return
  const p=contorno(b)
  if(p.length!==8 || Math.abs(frente(p,2).w-anchoGaldos)>.08)return
  b.outer=p
  b.frentesCentro=p.map((q,i)=>i===2?principal:o=>costado({...o,i}))
  yield
  const entrada=alta(city,b,2,10.2,13.4,'door','','29',portal,calle)
  const sala=alta(city,b,2,21.47,24.07,'pub','Masterpool 3.0','',puertaSala,calle)
  if(!entrada || !sala)return
  return {b,entrada,sala,cara:frente(p,2)}
}
