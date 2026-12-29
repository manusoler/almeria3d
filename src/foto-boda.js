import { faseBurlo, lluviaBurlo } from './boda-burlo.js'
import { cross, diff, dot, pose, unit } from './math.js'
import { walkLevel } from './suelo.js'

// El aviso solo cambia al entrar y salir de la ventana del disparo.
// La comprobación de la foto se hace con los granos del fotograma.
export function tiranArroz(s){
  const invitados=s.city.bodaBurlo?.actores
  return invitados?.some(a=>{
    if(a.tipo!=='invitado')return false
    const t=faseBurlo(s.time,a)
    return t>.13 && t<.804
  })
}

function encuadre({eye,target,fov},aspect){
  const f=unit(diff(target,eye)),r=unit(cross(f,[0,1,0])),u=cross(r,f),tan=Math.tan(fov/2)
  return p=>{
    const d=diff(p,eye),h=dot(d,f)*tan
    return h>0 && Math.abs(dot(d,u))<h*.984 && Math.abs(dot(d,r))<h*aspect*.984
  }
}

export function revisarFoto(s,toma,camara,aspect){
  const visible=encuadre(camara,aspect)
  const {actores,centro,torre}=s.city.bodaBurlo
  if(toma==='torre'){
    const [x,z]=torre
    if(!visible([x,s.city.land.base(x,z)+13.745,z]))return 'Apunta al campanario y repite la foto'
    return ''
  }
  let granos=0
  for(const a of actores){
    const {x,z,yaw,talla,tipo}=a,y=walkLevel(s.city,x,z)
    if(tipo!=='invitado'){
      if(!visible([x,y+1.546*talla,z]))return 'Falta alguien en la foto. Encuadra a los dos novios.'
      continue
    }
    const t=faseBurlo(s.time,a)
    if(t<0 || t>=1.38)continue
    const m=pose(x,y,z,yaw)
    for(let i=0;i<12;i++)m[i]*=talla
    for(const g of lluviaBurlo(a,m,centro,t)){
      if(g[13]>y+1.505 && visible([g[12],g[13],g[14]]))granos++
    }
  }
  return granos>=2?'':'Falta el arroz. Espera al siguiente lanzamiento.'
}
