import { bar } from './ejercicio.js'
import { altoRambla } from './ejes-rambla.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { cartel } from './plazas.js'
import { ribbon, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

// Las barras siguen la misma dirección que el cuadrilátero de césped,
// algo girado respecto a la banda de sombra y a la calzada.
export const gimnasio=[...offset(altoRambla,-.122,44.047,altoRambla[2]),.104]
const nivel=.007,metal=0x323d40,naranja=0xf49c33,goma=0x272c2e

export function estacion({m,h,prop,rect},aro=naranja,tubo=naranja){
  const poste=(x,z,alto)=>{
    const y=h(x,z)
    m.post(x,y-.154,z,alto-y+.341,.078,metal,M.metal,9)
    for(const t of [y+.031,alto-.064])m.post(x,t,z,.167,.097,aro,M.metal,8)
    prop(x,z,.098,alto-y+.199)
  }
  const pasamanos=(x,z,u,v,alto,r=.03)=>{
    m.tube([x,alto,z],[u,alto,v],r,r,tubo,M.metal,8)
  }
  const paralelas=(x,z,ancho,largo,t)=>{
    const alto=h(x,z)+nivel+t
    for(const s of [-1,1]){
      const u=x+s*ancho*.5
      for(const v of [z-largo*.5,z+largo*.5])poste(u,v,alto)
      pasamanos(u,z-largo*.5,u,z+largo*.5,alto,.039)
      rect(u,z,.091,largo,t+.072)
    }
  }
  const escalera=(x,z,alto,ancho,longitud)=>{
    const d=z-longitud
    for(const s of [-1,1]){
      const u=x+s*ancho*.5
      for(const v of [z,d])poste(u,v,alto)
      m.tube([u,alto,z],[u,alto,d],.046,.046,metal,M.metal,7)
    }
    const n=Math.ceil(longitud/.379)
    for(let i=0;i<=n;i++){
      const v=d+longitud*i/n
      pasamanos(x-ancho*.5,v,x+ancho*.5,v,alto)
    }
  }
  return {poste,pasamanos,paralelas,escalera}
}

export function calisteniaRambla(site){
  const {p,city,m,y,h,a,rect}=site
  const pista=[[-5.19,-15.08],[5.19,-15.08],[5.19,15.08],[-5.19,15.08]]
  site.patch(0,0,10.38,30.16,0x53835e,M.grass,nivel,3)
  surface(site,pista,nivel)
  ribbon(site,pista,.09,0x385e52,M.rubber,nivel+.013,true)
  const {poste,pasamanos,paralelas,escalera}=estacion(site)
  // Espaldera frente al espacio libre de estiramientos.
  for(const s of [-1,1])poste(s*1.168,-13.76,2.52)
  for(let i=0;i<=9;i++)pasamanos(-1.168,-13.76,1.168,-13.76,.352+i*.239)
  rect(0,-13.76,2.342,.094,2.62)
  paralelas(-3.298,-10.16,.629,3.575,1.168)
  paralelas(3.203,-10.16,.833,3.575,.878)

  // Pasamanos a dos alturas y peldaños bajos para aproximarse.
  for(const s of [-1,1]){
    const x=s*3.077,t=s<0?2.475:1.824
    escalera(x,-2.163,t,1.873,4.125)
    for(const v of [-1.174,-.215,.74]){
      poste(x,v,.379)
      m.post(x,.347,v,.114,.243,goma,M.rubber,10)
    }
  }
  const v=1.521,anclaje=v+bar.z,altura=h(0,v)+nivel+bar.axis
  const seat=city.prop('wall',...p(0,v),a,.467,bar.axis+nivel)
  seat.y=y+altura-bar.axis
  seat.exercise=bar
  escalera(0,anclaje,altura,2.157,3.103)
  for(const s of [-1,1]){
    m.tube([s*bar.grip-.124,altura,anclaje],[s*bar.grip+.124,altura,anclaje],.034,.034,goma,M.rubber)
    paralelas(s*3.13,5.51,.717,3.594,1.278)
  }
  // Tres tramos enlazados de distintas alturas en el extremo sur.
  for(let i=0;i<4;i++){
    const x=(i-1.5)*2.429
    poste(x,11.246,2.491)
    if(i)pasamanos(x-2.429,11.246,x,11.246,1.774+i*.226,.034)
  }
  cartel(site,5.492,13.55,.09,'CALISTENIA','RAMBLA DE BELÉN',metal)
  vistaBarrio(city,'Barrio Alto',{key:'Calistenia',seat,description:'Calistenia · Alcalde Muñoz',
    access:p(0,v+1.267),face:p(3.833,-2.937),pitch:.045,hour:15.523,
    aliases:['Parque de calistenia de la Rambla','Dominadas de la Rambla'],
    activityInfo:{group:'games',icon:'exercise',title:'Dominadas en la Rambla',venue:'Alcalde Muñoz',
      hint:'Sube a la barra y cambia el ritmo de las dominadas.',aliases:'calistenia barra ejercicio gimnasio Altamira'}})
}
