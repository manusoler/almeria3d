import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { pose, smooth, TAU } from './math.js'
import { M } from './mesh.js'
import { centroEgo, ejeEgo } from './puerto-sur-ego.js'
import { plataforma } from './puerto-sur-plataforma.js'
import { vistaBarrio } from './vistas-barrio.js'

const blanco=0xf3f3ec,rojo=0xcb3924,azul=0x1e518c,acero=0x8c979d
const nivel=5.061

// Cubierta recogida en los dos testeros del vaso. Los módulos de mayor
// luz se encajan sobre los anteriores. El paso lateral discurre bajo
// los arcos, entre el bordillo y los carriles de la cubierta.
function cubierta({m,p,a,city,rect}){
  const lados=20
  for(const s of [-1,1]){
    m.box(0,.044,s*16.182,55.614,.082,1.03,acero,M.metal)
    for(let i=0;i<5;i++){
      const radio=15.826+i*.176,alto=7.255+i*.183
      const x=s*(19.783+i*1.643)
      const punto=(j,u)=>{
        const ang=Math.PI*(j/lados-.5)
        return [u,.147+alto*Math.cos(ang),radio*Math.sin(ang)]
      }
      for(let j=0;j<lados;j++){
        const a=punto(j,x),b=punto(j+1,x)
        const r=x+s*1.668
        m.tube(a,b,.163,.163,blanco,M.metal,6,false)
        m.quad(a,b,punto(j+1,r),punto(j,r),j%3===0?0xc6d8df:0x9ababf,M.metal)
        if(j%2===0)m.tube(a,punto(j,r),.071,.071,blanco,M.metal,5,false)
        if(i===4)m.tube(punto(j,r),punto(j+1,r),.157,.157,blanco,M.metal,6,false)
      }
      for(const q of [-1,1]){
        m.box(x+s*.788,.284,q*radio,1.779,.427,.407,blanco,M.metal)
        m.box(x+s*.788,.138,q*radio,1.564,.184,.441,azul,M.metal)
      }
    }
    for(const q of [-1,1])rect(s*23.903,q*16.166,8.35,1.072,2.073)
    city.addCeiling(...p(s*23.912,0),8.43,24.688,a,nivel+4.112)
  }
}

function corcheras(m){
  for(let i=-5;i<=5;i++){
    const z=i*2.5
    const color=i===0 || Math.abs(i)===1?0xf9cd3e:Math.abs(i)===5?0x2a8867:azul
    const franjas=[[-25,-20,rojo],[-20,-10.16,color],[-10.16,-9.84,blanco],[-9.84,-.386,color],
      [-.386,.386,rojo],[.386,9.84,color],[9.84,10.16,blanco],[10.16,20,color],[20,25,rojo]]
    for(const [x,u,c] of franjas)m.tube([x,.129,z],[u,.129,z],.081,.081,c,M.plaster,6,false)
  }
  for(const s of [-1,1]){
    const x=s*20
    for(const q of [-1,1])m.post(x,0,12.723*q,2.39,.041,acero,M.metal,7)
    m.tube([x,2.326,-12.732],[x,2.326,12.732],.018,.018,azul,M.cloth,5,false)
    for(let j=0;j<39;j++){
      const z=25*(j/39-.5)
      m.tri([x,2.326,z],[x,2.326,z+.641],[x,1.937,z+.32],j%2?azul:rojo,M.cloth)
    }
  }
}

function salidas(m){
  for(const s of [-1,1])for(let i=0;i<10;i++){
    m.at(pose(s*25.396,0,2.5*i-11.25,s*Math.PI*.5),()=>{
      m.box(0,.383,0,.423,.617,.394,acero,M.metal)
      m.box(0,.703,0,.627,.118,.794,blanco,M.plaster)
      m.box(0,.768,0,.627,.037,.794,azul,M.plaster)
      m.box(0,.561,.361,.627,.054,.096,acero,M.metal)
      m.box(0,.386,-.199,.379,.337,.026,blanco,M.plaster)
      letters(m,String(i+1),[0,.394,-.227],[-1,0],.367,.309,azul)
    })
  }
}

function salvavidas({m,rect},x,z){
  m.at(pose(x,0,z),()=>{
    m.box(0,.762,0,.614,1.539,.073,blanco,M.metal)
    m.box(0,1.533,0,.656,.077,.139,azul,M.metal)
    const p=j=>[.373*Math.sin(TAU*j/24),1.142+.373*Math.cos(TAU*j/24),.135]
    for(let i=0;i<24;i++)m.tube(p(i),p(i+1),.093,.093,i%6===0?blanco:rojo,M.plaster,7,false)
  })
  rect(x,z,.778,.377,1.607)
}

function solarium(site){
  const {m,rect}=site
  salvavidas(site,-14.971,-16.281)
  salvavidas(site,14.971,-16.281)
  m.floor(0,.026,-19.391,53.42,5.216,0x679450,M.grass)
  for(let j=-4;j<=4;j++){
    const x=j*2.107
    m.box(x,.217,-19.39,.721,.108,1.233,blanco,M.plaster)
    m.quad([x-.357,.239,-19.988],[x+.357,.239,-19.988],[x+.357,.856,-20.636],[x-.357,.856,-20.636],blanco,M.plaster)
    for(const s of [-1,1])m.box(x,.119,-19.389+s*.541,.672,.229,.107,acero,M.metal)
    if(j%3===1)m.box(x,.288,-19.25,.573,.052,.883,azul,M.cloth)
    rect(x,-19.686,.713,1.926,.874)
  }
  // Pérgola de sombra, con pasillo delante y detrás de las tumbonas.
  for(const s of [-1,1]){
    m.box(0,2.883,-19.399+s*2.223,21.072,.173,.124,blanco,M.metal)
    for(const x of [-10.471,0,10.471]){
      m.post(x,0,-19.399+s*2.223,2.956,.081,blanco,M.metal,7)
      rect(x,-19.399+s*2.223,.192,.192,2.979)
    }
  }
  for(let j=-20;j<=20;j++)m.box(j*.526,3.019,-19.399,.284,.121,4.918,blanco,M.metal)
}

function vaso(site){
  const {m,rect}=site
  plataforma(site,nivel,-32.168,-26.972,70.5,46.5,0xe5e0d5,M.porcelain,.631,
    (x,z)=>Math.max(smooth(29.461,38.332,x),smooth(22.116,26.972,-z)))
  // El material de las piscinas dibuja una T en la coordenada 10,5.
  // Escalar sólo la longitud la sitúa a dos metros de cada testero.
  const u=10.5*25/23
  m.floor(0,.071,0,50,25,0x68c3dd,M.pool,[-u,-12.5,u,12.5])
  for(const s of [-1,1]){
    m.box(s*25.317,.076,0,.624,.154,26.12,blanco,M.marble)
    m.box(0,.076,s*12.784,50,.154,.567,blanco,M.marble)
    m.floor(0,.032,s*13.187,51.064,.21,acero,M.shutter)
  }
  rect(0,0,51.361,26.13,.661)
}

export function* piscina(world){
  const {city}=world
  const b=city.buildingAt(389.22,875.99)
  if(b?.name!=='Ego Sport Center' || !city.site(...ejeEgo.slice(0,2),58,30,ejeEgo[2],0))return
  b.modelo=centroEgo
  const modulo=(draw,range)=>forecourt(world,ejeEgo,site=>
    site.m.at(pose(0,nivel-site.y,0),()=>draw(site)),49,range)
  const {p}=modulo(vaso,579)
  yield
  modulo(cubierta,815)
  modulo(solarium,317)
  yield
  modulo(({m})=>{corcheras(m);salidas(m)},252)
  vistaBarrio(city,'Las Almadrabillas',{key:'Piscina',description:'Ego Sport Center · Piscina de 50 metros',
    access:p(28.799,14.648),face:p(-15.27,3.449),pitch:-.051,hour:14.79})
  vistaBarrio(city,'Las Almadrabillas',{key:'Jover',description:'Ángel Jover · Fachada del centro deportivo',
    access:p(-112.69,-60.44),face:p(-91.882,-44.468),pitch:-.236,hour:11.632})
  yield
}
