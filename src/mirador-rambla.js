import { giroRambla, losaRambla, rambla } from './ejes-centro.js'
import { forecourt } from './forecourt.js'
import { gamberro } from './gamberro.js'
import { M, UP } from './mesh.js'
import { mix } from './math.js'
import { promenade } from './paseantes.js'
import { vistaBarrio } from './vistas-barrio.js'

const losa=0xf5ebdf,pared=0xd2ac88,canto=0xe6d6c1,hierro=0x42494a,gris=0x6a6d6c
const mitad=276,ancho=8.761,paso=2.576,fin=36.5
const oeste=-ancho+paso

function baranda({m,rect},u,a,b,ya,yb){
  const n=Math.ceil((b-a)/2.437)
  rect(u,(a+b)*.5,.117,b-a,1.02)
  for(let i=0;i<=n;i++){
    const v=mix(a,b,i/n),y=mix(ya,yb,i/n)
    m.post(u,y-.108,v,1.131,.046,hierro,M.metal,6)
    m.post(u,y+.018,v,.104,.083,gris,M.metal,6)
    if(!i)continue
    const curva=k=>{
      const t=(i-1+k/8)/n
      return [u,mix(ya,yb,t)+.658+.128*Math.cos(k*Math.PI/4),mix(a,b,t)]
    }
    for(let k=0;k<8;k++)m.tube(curva(k),curva(k+1),.027,.027,hierro,M.metal,5,false)
  }
  for(const h of [.279,.481,1.012])
    m.tube([u,ya+h,a],[u,yb+h,b],h>1?.054:.021,h>1?.054:.021,hierro,M.metal,6,false)
}

function plataforma({m,city,p,y,a},centro,u0,u1,desde,hasta,alto){
  const d=hasta-desde,v=(desde+hasta)*.5,w=u1-u0,x=(u0+u1)*.5
  m.box(x,alto-1.313,v,w,2.625,d,pared,M.ashlar)
  m.floor(x,alto,v,w,d,losa,M.tile,[u0/3.37,desde/3.37,u1/3.37,hasta/3.37])
  city.addStep(...p(x,v),w,d,a,y+alto)
  // Los recuadros se continúan por el rellano de la escalera.
  for(let i=-1;i<=1;i++){
    const l=centro+4.497*i
    if(l>u0+.09 && l<u1-.09)m.floor(l,alto+.012,v,.127,d,gris,M.marble,[0,0,.1,d/3.1])
  }
  for(let z=Math.ceil(desde/4.497)*4.497;z<hasta;z+=4.497)
    m.floor(x,alto+.009,z,w,.135,gris,M.marble,[0,0,w/3.39,.1])
}

function accesoNorte({city,m,h,p,y,a},alto){
  const inicio=-33.08,n=12,d=6.08
  const suelo=(u,v)=>mix(h(u,inicio)+losaRambla+.016,alto,(v-inicio)/d)
  const q=(i,v)=>{const u=(2*i/n-1)*ancho;return [u,suelo(u,v),v]}
  for(let i=0;i<n;i++)m.quad(q(i,-27),q(i+1,-27),q(i+1,inicio),q(i,inicio),
    losa,M.tile,[i*.44,0,(i+1)*.44,1.79],UP)
  for(const s of [-1,1]){
    const x=s*ancho
    m.quad([x,-1.7,inicio],[x,-1.7,-27],[x,alto,-27],[x,suelo(x,inicio),inicio],pared,M.ashlar)
  }
  city.addStep(...p(0,inicio+d/2),2*ancho,d,a,y,(u,v)=>suelo(u,v+inicio+d/2))
}

function rampa(site,alto,bajo){
  const {m,city,p,y,a}=site,u=-ancho+paso*.5
  const cota=v=>mix(alto,bajo,v/fin)
  m.quad([oeste-paso,bajo,fin],[oeste,bajo,fin],[oeste,alto,0],[oeste-paso,alto,0],
    losa,M.tile,[0,0,.79,fin/3.55],UP)
  for(const x of [-ancho,oeste]){
    m.quad([x,bajo-.573,0],[x,bajo-.573,fin],[x,bajo,fin],[x,alto,0],pared,M.ashlar)
    baranda(site,x,.014,fin,alto,bajo)
  }
  city.addStep(...p(u,fin*.5),paso,fin,a,y,(x,v)=>cota(v+fin*.5))
}

function escalera(site,l,r,alto,bajo){
  const {m,p,city,a,y}=site
  const n=15,desde=26,d=(fin-desde)/n,x=(l+r)/2
  for(let i=0;i<n;i++){
    const v=desde+d*(i+.5),cota=mix(alto,bajo,(i+1)/n)
    m.box(x,(bajo+cota-.41)*.5,v,r-l,cota-bajo+.41,d,canto,M.marble)
    m.floor(x,cota+.006,v+d*.354,r-l,.087,gris,M.marble)
    city.addStep(...p(x,v),r-l,d+.0001,a,y+cota)
  }
}

function local(site,u,v,ancho,bajo,alto){
  const {m,rect}=site,h=alto-bajo
  gamberro(site,u,v,ancho,bajo,alto)
  baranda(site,u-ancho*.5,26,v,alto,alto)
  baranda(site,u+ancho*.5,26,v,alto,alto)
  rect(u,v,ancho,.136,h+1.013)
  for(const h of [.291,.563,1.012])m.box(u,alto+h,v,ancho,.063,.078,hierro,M.metal)
  for(let i=0;i<5;i++)m.post(u+ancho*(i/4-.5),alto,v,1.017,.041,hierro,M.metal,6)
}

function mirador(site,nivel){
  const {m,city,y,p,a}=site,alto=nivel-y,bajo=alto-2.341
  const u=(oeste+ancho)*.5,l=u-3.816,r=u+3.816
  accesoNorte(site,alto)
  plataforma(site,u,-ancho,ancho,-27,0,alto)
  plataforma(site,u,oeste,ancho,0,26,alto)
  plataforma(site,u,l,r,26,32.28,alto)
  rampa(site,alto,bajo)
  baranda(site,-ancho,-27,0,alto,alto)
  baranda(site,ancho,-27,26,alto,alto)
  baranda(site,ancho,26,fin,alto,bajo)
  escalera(site,oeste,l,alto,bajo)
  escalera(site,r,ancho,alto,bajo)
  local(site,u,32.28,r-l,bajo,alto)
  for(const x of [oeste+.385,ancho-.385])for(const z of [-25.62,-9.41,7.177,23.243]){
    const luz=city.prop('lamp',...p(x,z),a-Math.sign(x)*Math.PI*.5,.102,5.639)
    luz.y=nivel
    luz.finish={family:'rambla',paint:hierro}
    m.box(x,alto+.07,z,.319,.138,.317,gris,M.marble)
  }
  const [x,z]=p(.687,0)
  promenade(city,x,nivel,z,a+Math.PI*.5,46,2.473,[[3,4,1.251],[28,2,1.37],[52,5,1.191],[81,6,1.257]])
}

// La explanada está a nivel de Rueda López. Al sur se puede bajar al
// andén por las dos escaleras o seguir la rampa del lado de Javier Sanz.
export function miradorRambla(world){
  const {city}=world
  const nivel=city.land.base(...rambla(0,241))+.381
  city.land.platform(...rambla(0,301),8.638,30,giroRambla,2.038,nivel-2.341,
    d=>Math.max(0,1-d)*.061)
  forecourt(world,[...rambla(0,mitad),giroRambla],site=>mirador(site,nivel),42,483)
  vistaBarrio(city,'Oliveros',{key:'Gamberro',description:'Gamberro Napoletano · Mirador de la Rambla',
    aliases:['Terraza del mirador'],access:rambla(1.331,312.414),face:rambla(.01,308.28),pitch:-.101,hour:19.891})
  vistaBarrio(city,'Oliveros',{key:'MiradorRambla',description:'Mirador de la Rambla · Rueda López',
    access:rambla(-.661,286.211),face:rambla(2.18,367.4),pitch:.014,hour:15.23})
}
