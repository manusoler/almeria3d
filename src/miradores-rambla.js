import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfff7e6,vidrio=0x445661,bronce=0x5c5144,barro=0xd7987c,marfil=0xe7dcd0

// Los miradores que destaca el plano son cuerpos con su propia huella.
// Acristalar también los cantos, sin añadir un segundo vuelo a la fachada.
export function galeriaRambla({m,w,nivel,top,plantas,detalle,semilla},cerco,faja){
  const n=Math.max(1,Math.round(w/1.211)),d=w/n,h=(top-nivel)/plantas
  paño(m,0,(nivel+top)/2,0,w,top-nivel,cerco,M.metal)
  for(let i=0;i<plantas;i++){
    const y=nivel+h*i
    m.box(0,y+.397,.035,w,.794,.143,faja,M.plaster)
    m.box(0,y+h-.139,.052,w,.278,.171,faja,M.plaster)
    if(!detalle){
      paño(m,0,y+h*.581,.02,w,h-1.159,vidrio,M.window)
      continue
    }
    for(let j=0;j<n;j++){
      const x=d*(j+.5-n*.5),cerrada=(semilla+i*7+j)%9
      paño(m,x,y+.256+h/2,.032,d-.072,h-1.182,vidrio,M.window)
      if(cerrada<3){
        const alto=(h-1.198)*[.319,.68,.982][cerrada]
        paño(m,x,y+h-.334-alto*.5,.051,d-.081,alto,0xcbc4b5,M.shutter)
      }
    }
    m.box(0,y+1.27,.064,w,.047,.067,cerco,M.metal)
    for(const s of [-1,1])m.box(s*(w-.094)/2,y+h*.5,.056,.103,h,.182,cerco,M.metal)
  }
}

// Entre Canga y Paco Aquino los cuerpos que vuelan alternan con
// entrepaños ciegos, ventanas sencillas y cajas cerradas de vidrio.
export const galeriaClara=d=>galeriaRambla(d,cal,0xe6e1d6)
export const galeriaOscura=d=>galeriaRambla(d,bronce,0xc79982)

export const piedra=d=>ladrillo(d,0xdac6a9,M.marble)
export const salmón=d=>ladrillo(d,0xe6b397,M.buffBrick)

export function ladrillo({m,nivel,top,w,plantas,detalle,semilla,i},color=barro,textura=M.brick){
  const h=(top-nivel)/plantas
  paño(m,0,(nivel+top)/2,0,w,top-nivel,color,textura,[0,0,w/3,(top-nivel)/3])
  const n=Math.max(1,Math.round(w/3.894))
  for(let j=0;j<plantas;j++){
    const y=nivel+h*j,d=w/n
    m.box(0,y+.096,.049,w,.192,.172,marfil,M.marble)
    if(d<1.283)continue
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n/2),ancho=Math.min(d-.522,d*.611,2.528),alto=h*.529
      ventana(m,x,y+h*.552,.043,ancho,alto,cal,vidrio,detalle,ancho>2.079?3:2)
      if(!detalle)continue
      const t=(semilla+5*i+2*j+7*k)%9
      if(t<4){
        const z=alto*(t+1)*.224
        paño(m,x,y+h*.552+alto*.5-.056-z*.5,.169,ancho-.14,z,0xe8dfce,M.shutter)
      }
    }
  }
}

export function hueco({m,nivel,top,w}){
  paño(m,0,(nivel+top)/2,0,w,top-nivel,marfil,M.plaster)
}

// El mirador del 92 ocupa siete alturas. Un único frente continuo
// de aluminio y vidrio se prolonga por los dos laterales del vuelo.
export function cristal({m,nivel,top,w,plantas,detalle,semilla}){
  const n=w>3?8:1,d=w/n,h=(top-nivel)/plantas,gris=0xa9aaa6
  paño(m,0,(nivel+top)/2,0,w,top-nivel,0x354e60,M.window)
  for(let j=0;j<plantas;j++){
    const y=nivel+h*j
    m.box(0,y+.096,.059,w,.198,.183,cal,M.marble)
    paño(m,0,y+.546,.031,w,.651,0x4c676d,M.glass)
    m.box(0,y+.901,.066,w,.079,.081,gris,M.metal)
    for(let k=0;k<n && detalle;k++){
      const t=(semilla+j*3+k*2)%12,x=(k+.5-n/2)*d
      if(t<5){
        const z=(h-1)*(t*.185+.213)
        paño(m,x,y+h-.062-z/2,.052,d-.064,z,0xdbd6c6,M.shutter)
      }
      if(t===7){
        paño(m,x,y+1.314,.038,d-.088,.776,0x33404a,M.glass)
        m.box(x,y+1.693,.074,d-.049,.061,.107,gris,M.metal)
      }
    }
  }
  for(let j=0;j<=n;j++){
    const ancho=j%4?.064:.118
    m.box((w-.11)*(j/n-.5),(nivel+top)/2,.057,ancho,top-nivel,.141,gris,M.metal)
  }
  m.box(0,top-.116,.062,w,.232,.199,cal,M.marble)
}
