import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { galeriaRambla } from './miradores-rambla.js'

const gris=0x65727a,aluminio=0xc6c7c3,vidrio=0x3c505d,perfil=0x353b3c

// Al norte del cruce el propio contorno del 102 dibuja dos miradores
// perpendiculares. La ranura entre ambos es una pared, no otra ventana.
export function caja102({m,w,nivel,top,plantas,detalle,i}){
  const h=(top-nivel-.282)/plantas
  paño(m,0,(nivel+top)/2,0,w,top-nivel,gris,M.plaster)
  if(w<1.09)return
  const vuelta=i===13,mirador=i===8
  const huecos=vuelta?[[-.953,w-2.552],[w*.5-.99,1.235]]:[[0,w-.558]]
  for(let j=0;j<plantas;j++){
    const y=nivel+h*j
    m.box(0,y+.082,.048,w,.154,.139,gris,M.metal)
    for(const [x,d] of huecos){
      const estrecho=d<1.48,alto=estrecho?h-.529:h-1.228,base=y+h-.294-alto
      const centro=base+alto/2,n=Math.max(1,Math.round(d/1.145))
      paño(m,x,centro,.037,d+.153,alto+.153,perfil,M.metal)
      paño(m,x,centro,.061,d,alto,vidrio,M.window)
      for(let k=0;k<n;k++){
        const c=(k+3*j+i)%9,u=x+(k+.5-n/2)*d/n
        if(detalle && k)paño(m,u-d/(2*n),centro,.106,.057,alto,aluminio,M.metal)
        if(c===1 || c===2 || c===5 || j%4===2 && !estrecho){
          const cierre=alto*[.612,.964,.376,.741][(j+k)%4]
          paño(m,u,base+alto-cierre/2,.132,d/n-.032,cierre,0xe3e0d9,M.shutter,[0,0,d/n,cierre])
        }
      }
      if(estrecho){
        paño(m,x,y+.853,.206,d+.088,.728,perfil,M.rail,[0,0,d,1])
        m.box(x,y+1.231,.207,d+.132,.068,.071,aluminio,M.metal)
      }else if(mirador || vuelta){
        m.box(x,base-.096,.12,d+.251,.157,.266,gris,M.marble)
        if(detalle)paño(m,x,base+.495,.116,d,.052,aluminio,M.metal)
      }
    }
  }
  m.box(0,top-.168,.076,w,.31,.217,gris,M.metal)
}

export function bajo102({m,w,y,nivel,cota,filas,detalle}){
  paño(m,0,(nivel+y)*.5,0,w,nivel-y,0xbfb8ab,M.marble)
  m.box(0,nivel-.189,.101,w,.378,.265,gris,M.metal)
  const t=filas?.[0]
  for(const [l,r] of t?[[0,t.l],[t.r,w]]:[[0,w*.5],[w*.5,w]]){
    const x=(l+r-w)/2,a=cota(x),d=r-l-.279,h=nivel-a-.424
    paño(m,x,a+h*.5,.034,d,h,perfil,M.metal)
    paño(m,x,a+h*.5,.061,d-.157,h-.226,t?0x4a5254:0x858782,t?M.glass:M.shutter,[0,0,d,h])
    if(detalle){
      const n=Math.max(2,Math.round(d/1.293))
      if(t)for(let k=1;k<n;k++)paño(m,x+(k/n-.5)*d,a+h*.5,.085,.057,h,aluminio,M.metal)
      m.box(x,a+.172,.116,d,.167,.244,gris,M.marble)
      m.box(x,nivel-.376,.144,d,.06,.239,aluminio,M.metal)
    }
  }
}

export const galeriaAquino=d=>galeriaRambla(d,perfil,0x948d81)
