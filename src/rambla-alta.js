import { altoRambla, ejeJuegos, giroJuego, juegosRambla } from './ejes-rambla.js'
import { losaRambla } from './ejes-centro.js'
import { escalerasRambla } from './escaleras-rambla.js'
import { plazaNinos, sombrasJuegos } from './plaza-ninos-rambla.js'
import { calisteniaRambla, gimnasio } from './calistenia-rambla.js'
import { aguasAnfiteatro, fuentesJuegos } from './aguas-rambla.js'
import { sombraCalistenia, sombraGradas } from './sombra-anfiteatro.js'
import { concordia, terrazaConcordia } from './plaza-concordia.js'
import { cafeAnfiteatro } from './cafe-anfiteatro.js'
import { forecourt } from './forecourt.js'
import { plant } from './landscape.js'
import { M } from './mesh.js'
import { paving, ribbon } from './suelo.js'

const crema=0xf0dfc8,gris=0xb3a99a,teja=0xc28b73
const piedra={family:'prefabricado',paint:0xc2b7a4}
const farola={family:'rambla',paint:0x817e75}

function mueble(site,u,v,tipo,giro=0,altura=0){
  const pos=site.p(u,v)
  if(site.city.objectAt(...pos,tipo==='tree'?3.366:1.324))return
  const banco=tipo==='bench'
  const obj=plant(site.city,...pos,tipo,altura || (banco?.489:5.511),site.a+giro)
  if(!obj)return
  if(tipo==='tree'){
    obj.copa='ficus'
    obj.poda=true
    obj.anchoCopa=3.116
  }else{
    obj.finish=banco?piedra:farola
    obj.y=site.city.land.base(...pos)+losaRambla
  }
}

// En los dos extremos se da paso a las bicicletas. Las cenefas siguen
// la curva entre las cajas de escalera y la banda de juegos.
function alameda(site){
  const p=(u,v)=>[ejeJuegos(v)+u,v]
  const linea=u=>Array.from({length:33},(_,i)=>p(u,-41+127*i/32))
  const faja=(a,b,c)=>paving(site,[...linea(a),...linea(b).reverse()],c,M.tile,losaRambla,3.54,[],1.618)
  faja(-7.494,7.494,0xe4c6a9)
  for(const s of [-1,1]){
    faja(s*7.494,s*12.786,crema)
    ribbon(site,linea(s*7.494),.264,teja,M.marble,losaRambla+.016)
    ribbon(site,linea(s*7.733),.093,gris,M.marble,losaRambla+.017)
    for(const v of [-34,-25.1,-19.127,-5.956,2.38,11.347,23.384,34.339,46.419,57.56,71.88]){
      if(v>60 && s<0)continue
      mueble(site,...p(s*8.944,v),'bench',giroJuego(v)-s*Math.PI*.5)
    }
    for(const v of [-38.1,-13.21,6.17,28.667,51.25,76.66])
      mueble(site,...p(s*8.881,v),'lamp',giroJuego(v))
    for(let i=0;i<15;i++){
      const v=-36.4+i*8.03
      if(Math.abs(v+3.46)<7 || Math.abs(v-67.62)<7 || v>70)continue
      mueble(site,...p(s<0?-14.451:13.986,v),'tree',giroJuego(v),8.261+(i%3)*.505)
    }
  }
  for(const v of [-40.1,-26,13.55,36.16,60.123,75.312]){
    site.patch(ejeJuegos(v),v,15.037,.459,crema,M.marble,losaRambla+.018,3,giroJuego(v))
    site.patch(ejeJuegos(v),v,15.037,.136,teja,M.marble,losaRambla+.026,3,giroJuego(v))
  }
}

function explanada(site){
  // La calzada de servicio junto a Berenguel conserva su propio
  // bordillo y su rasante por encima de esta solería.
  const camino=[[-15.948,-34],[18.311,-34],[11.989,75],[-12.14,75],[-12.14,0]]
  paving(site,camino,crema,M.tile,losaRambla,3.261,[],1.426)
  for(const s of [-1,1]){
    const f=z=>s*7.183-.052*z+1.972
    for(const [a,b] of [[-33.98,9.108],[21.385,74.943]]){
      const x=s>0?f:()=>-7.94
      ribbon(site,[[x(a),a],[x(b),b]],.459,teja,M.tile,losaRambla+.017)
    }
    for(const v of [27.58,35,46.917,54.331])
      mueble(site,s*6.867-.052*(v-32),v,'bench',.052-s*Math.PI*.5)
    for(const v of [24,41,58,68])mueble(site,s*8.994-.052*(v-32),v,'lamp',.052)
  }
  for(const v of [23.452,26.187,61.07,72.93])
    site.patch(0,v,20.33,.342,teja,M.marble,losaRambla+.021,3,.047)
}

export function* ramblaAlta(world){
  escalerasRambla(world.city)
  forecourt(world,juegosRambla,plazaNinos,64,273)
  yield
  forecourt(world,juegosRambla,sombrasJuegos,59,245)
  forecourt(world,juegosRambla,alameda,90,361)
  forecourt(world,juegosRambla,fuentesJuegos,75,275)
  yield
  forecourt(world,altoRambla,explanada,79,336)
  forecourt(world,gimnasio,calisteniaRambla,18,216)
  yield
  forecourt(world,altoRambla,aguasAnfiteatro,97,332)
  yield
  forecourt(world,altoRambla,sombraGradas,96,431)
  forecourt(world,altoRambla,sombraCalistenia,79,324)
  yield
  terrazaConcordia(world)
  yield
  forecourt(world,juegosRambla,concordia,104,371)
  forecourt(world,altoRambla,cafeAnfiteatro,25,216)
  yield
}
