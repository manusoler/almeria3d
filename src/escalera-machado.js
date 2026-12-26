import { forecourt } from './forecourt.js'
import { clamp } from './math.js'
import { M, UP } from './mesh.js'

const marmol=0xe6e1d9,acero=0xc6cecc
const inicio=.102,tabica=.157,paso=.322,n=6
const ancho=2.238,rellano=1.829,largo=6.028,fondo=rellano+paso*n
export const umbral=inicio+n*tabica,techo=4.318

function rampa(x){
  return umbral-n*tabica*clamp((x-ancho)/largo,0,1)
}

function pasamanos({m,rect},x,z,u,v,h,k,n){
  const medio=(h+k)/2
  for(const alto of [.597,.944])m.tube([x,h+alto,z],[u,k+alto,v],.027,.027,acero,M.chrome,7)
  for(let i=0;i<=n;i++)m.post(x+(u-x)*i/n,h+(k-h)*i/n-.042,z+(v-z)*i/n,.987,.026,acero,M.chrome,7)
  rect((x+u)/2,(z+v)/2,Math.abs(x-u)+.052,Math.abs(z-v)+.052,medio+.944)
}

function escalera(site){
  const {m,p,city,a,y,soffit}=site
  m.box(0,umbral/2-.078,rellano/2,2*ancho,umbral+.156,rellano,marmol,M.marble)
  for(let j=0;j<n;j++){
    const alto=umbral-j*tabica,z=rellano+(j+.5)*paso
    m.box(0,alto/2-.072,z,2*ancho,alto+.144,paso,marmol,M.marble)
    m.box(0,alto+.003,z+.121,2*ancho-.024,.008,.032,0x897e73,M.metal)
  }
  city.addStep(...p(0,fondo/2),2*ancho,fondo,a,y,(_,v)=>
    inicio+tabica*clamp(Math.ceil((fondo/2-v)/paso),1,n))
  const fin=ancho+largo,t=(x,z)=>[x,rampa(x),z]
  m.quad(t(ancho,rellano),t(fin,rellano),t(fin,0),t(ancho,0),marmol,M.marble,undefined,UP)
  m.quad([ancho,-.174,rellano],[fin,-.174,rellano],t(fin,rellano),t(ancho,rellano),0xcecbc3,M.marble)
  const x=ancho+largo/2
  city.addStep(...p(x,rellano/2),largo,rellano,a,y,u=>rampa(x+u))
  // La rampa comparte meseta con la escalera. El hueco entre los
  // pasamanos permite cruzar hasta las dos hojas de la puerta.
  pasamanos(site,-ancho,.136,-ancho,rellano,umbral,umbral,2)
  for(const u of [-ancho,0,ancho])pasamanos(site,u,rellano,u,fondo,umbral,inicio+tabica,3)
  for(const v of [.219,rellano])pasamanos(site,ancho,v,fin,v,umbral,inicio,6)
  soffit(0,1.127,6.854,2.254,techo)
  city.fixture(p(0,1.325),y+techo-.123,.192)
}

export function escaleraMachado(world,f){
  return forecourt(world,[f.x,f.z,f.yaw],escalera,9.28,159)
}
