import { M } from './mesh.js'
import { pose } from './math.js'
import { cafePair, parasol, table } from './merenderos.js'
import { walkLevel } from './suelo.js'
import { freeTable } from './terraza.js'

const piedra=0x9d8a76,crema=0xe6cfaa,marmol=0xf6ecdf
export const fondoCirculo=5.37

// La huella baja del extracto incluye la terraza. El cuerpo saliente del
// Círculo se retranquea hasta el borde de los pisos superiores. El resto de
// la plataforma conserva sus dos accesos a distinta altura desde el Paseo.
export function terrazaCirculo(m,city,p,yaw,balustrade){
  const y=walkLevel(city,...p(12,1))+.137,fondo=fondoCirculo
  const peldaño=(x,z,w,d,h)=>{
    m.box(x,h-.827,z,w,1.533,d,piedra,M.marble)
    m.box(x,h-.073,z,w,.146,d+.012,marmol,M.marble)
    city.addStep(...p(x,z),w+.002,d+.002,yaw,y+h)
  }
  const soporte=(x,z)=>{
    m.box(x,.467,z,.418,.94,.412,crema,M.plaster)
    m.box(x,.986,z,.496,.121,.496,marmol,M.marble)
    m.post(x,1.043,z,.213,.143,crema,M.marble,8,.074)
    m.ellipsoid(x,1.328,z,.124,.146,.124,crema,M.marble,8,4)
  }
  const escalera=(x,w)=>{
    const pie=Math.min(...[-1,0,1].map(s=>walkLevel(city,...p(x+s*w*.41,.08))))
    const alto=y-pie,n=Math.max(1,Math.ceil(alto/.162))
    const largo=(n-1)*.349
    for(let i=1;i<n;i++)peldaño(x,-.349*(i-.5),w,.35,alto*(i/n-1))
    peldaño(x,-(fondo+largo)/2,w,fondo-largo,0)
    if(largo>1)for(const s of [-1,1]){
      const u=x+s*(w/2+.065)
      m.box(u,.114,-largo/2,.196,.262,largo,crema,M.marble)
      city.solid(...p(u,-largo/2),.185,largo,yaw,alto+.251)
    }
  }
  const [x0,z0]=p(0,0)
  m.at(pose(x0,y,z0,yaw),()=>{
    peldaño(0,-fondo/2,12.754,fondo,0)
    balustrade(m,0,0,-.183,12.642,41)
    city.solid(...p(0,-.18),12.84,.336,yaw,1.174)
    soporte(0,-.183)
    for(const s of [-1,1]){
      escalera(s*8.106,3.458)
      peldaño(s*13.611,-fondo/2,7.552,fondo,0)
      balustrade(m,s*13.61,0,-.184,7.39,23)
      city.solid(...p(s*13.61,-.18),7.546,.336,yaw,1.134)
      for(const x of [6.283,9.948,13.661,17.207])soporte(s*x,-.183)
      m.at(pose(s*17.207,0,-2.729,Math.PI*.5),()=>balustrade(m,0,0,0,5.01,16))
      city.solid(...p(s*17.207,-2.729),.34,5.362,yaw,1.173)
    }
    for(const [i,x] of [-14.951,-11.791,-4.43,-1.479,1.479,4.43,11.791,14.951].entries()){
      const z=-1.56,turn=Math.PI*.5
      m.at(pose(x,0,z,turn),()=>table(m,0x43403e,0,1))
      parasol(m,x,0,z+.681,1.458,3.022,0xfffcf5)
      city.solid(...p(x,z),2.011,.922,yaw,i%3?1.061:1.55)
      city.prop('wall',...p(x,z+.681),yaw,.066,2.966)
      if(i%3)cafePair(city,p(x,z),y,yaw+turn,1+i%4,i*1.17)
      else freeTable(city,p(x,z),y,yaw+turn)
    }
  })
  return y
}
