import { losaRambla } from './ejes-centro.js'
import { mix } from './math.js'
import { M, UP } from './mesh.js'
import { ribbon } from './suelo.js'

// El eje de la piedra clara se desvía ligeramente hacia Oliveros. Las
// tres plazas se leen desde las aceras por el cambio de anchura y el
// rombo de piedra más oscura en el centro de cada una.
const plazas=[[122.63,7.127,5.899],[162.148,10.832,8.118],[201.286,7.061,5.928]]
const marfil=0xe1dfd8,rosa=0xd7ae99,gris=0xa79e94,tabaco=0xb77964
const eje=v=>-.226-(v-122.63)*.00642

export function andenEstacion(site,desde,hasta){
  const {m,on}=site,medio=(desde+hasta)/2,nivel=losaRambla
  const p=(u,v)=>[eje(v)+u,v-medio]
  const secciones=[[desde,2.153,0]],rombos=[]
  for(const [v,w,h] of plazas){
    const a=Math.acos(2.915/w),d=w>8?2.795:2.357,b=d*.883
    const cortes=new Set([v-b,v,v+b])
    for(let i=1;i<=8;i++)for(const s of [-1,1])cortes.add(v+s*h*Math.sin(a*i/8))
    for(const z of [...cortes].sort((a,b)=>a-b)){
      const r=Math.abs(z-v)
      secciones.push([z,w*Math.sqrt(1-(r/h)**2),d*Math.max(0,1-r/b)])
    }
    rombos.push([p(-d,v),p(0,v-b),p(d,v),p(0,v+b)])
  }
  secciones.push([hasta,2.153,0])

  // Compartir cada corte incluso al abrirse el rombo. Cambiar el número
  // de muestras entre dos filas dejaría rendijas en las cuestas.
  for(const s of [-1,1]){
    let previo
    for(const [v,w,d] of secciones){
      const fila=[v-medio,eje(v),eje(v)+s*d,eje(v)+s*w,s*12.26]
      if(previo){
        const n=Math.ceil((fila[0]-previo[0])/1.421)
        const banda=(j,nx,c,mat)=>{
          for(let k=0;k<=n;k++){
            const l=mix(previo[j],fila[j],k/n),r=mix(previo[j+1],fila[j+1],k/n)
            const z=mix(previo[0],fila[0],k/n)
            for(let i=0;i<=nx;i++){
              const x=mix(l,r,s>0?i/nx:1-i/nx)
              const b=m.vertex(on(x,z,nivel),UP,c,mat,x/3.742,z/3.742)
              if(!k || !i)continue
              const a=b-nx-1
              m.index(b-1,b,a)
              m.index(b-1,a,a-1)
            }
          }
        }
        if(d>0 || previo[1]!==previo[2])banda(1,2,tabaco,M.marble)
        banda(2,7,marfil,M.paving)
        banda(3,7,0xdab6a0,M.tile)
      }
      previo=fila
    }
    const borde=secciones.map(([v,w])=>p(s*w,v))
    ribbon(site,borde,.353,gris,M.marble,nivel+.013)
    ribbon(site,borde,.175,rosa,M.marble,nivel+.021)
  }
  for(const puntos of rombos){
    ribbon(site,puntos,.277,gris,M.marble,nivel+.013,true)
    ribbon(site,puntos,.139,rosa,M.marble,nivel+.021,true)
  }
  for(const [a,b] of [[131.19,151.18],[172.449,192.34]]){
    for(let i=0;i<7;i++){
      const v=a+(b-a)*i/6
      ribbon(site,[p(-2.902,v),p(2.902,v)],.094,gris,M.marble,nivel+.014)
    }
  }
}
