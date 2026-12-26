import { maquina } from './alzados-escorpio.js'
import { escaparates, vuelo } from './escaparates-centro.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { lateralOficina, vueltaFarmacia } from './murcia-comercios.js'
import { ventana } from './ventanas.js'

const rosa=0xeccabe,salmon=0xc58b77,cal=0xf2eee6,metal=0x594d46,humo=0x566873

function fondo(m,w,y,top){
  paño(m,0,(y+top)/2,0,w,top-y,rosa,M.plaster,[0,0,w/3,(top-y)/3])
}

function contraventana(m,x,y,t,detalle){
  ventana(m,x,y,.042,1.421,1.334,cal,humo,detalle)
  const alto=[.33,.722,1.172,0,0,1.172,.27][t%7]
  if(alto)paño(m,x,y+.612-alto/2,.137,1.327,alto,0xeee7db,M.shutter)
}

function mirador(m,x,y,w,h,t,detalle,abierto){
  const z=abierto?.047:.935,d=w-.11
  if(abierto){
    paño(m,x,y+h*.468,.029,w,h-.295,0x976e61,M.plaster)
    ventana(m,x,y+h*.409,.054,d*.728,h*.762,cal,humo,detalle,2)
  }else{
    m.box(x,y+.455,z/2,w,.91,z,salmon,M.marble)
    const n=Math.max(2,Math.round(w/1.065))
    ventana(m,x,y+.364+h/2,z,d,h-.986,t%3?cal:metal,humo,detalle,n,true)
    if(t%5<2){
      const alto=(h-1.153)*(t%5?.76:.992)
      paño(m,x,y+h-.193-alto/2,z+.148,d-.081,alto,0xe6dfd6,M.shutter)
    }
  }
  for(const s of [-1,1])m.box(x+s*(w/2-.063),y+h/2,.462,.124,h,.986,rosa,M.plaster)
  vuelo(m,x,y+.102,w,1.141,salmon,detalle)
  m.box(x,y+h-.089,.516,w,.161,1.063,rosa,M.marble)
}

// A la Rambla dan dos bandas de terrazas. La última gira hacia el
// chaflán sobre la oficina. En Murcia se alternan con miradores cortos.
export function pisosSamfer({m,w,nivel,top,plantas,detalle,semilla,i}){
  fondo(m,w,nivel,top)
  const h=(top-nivel)/plantas
  for(let j=0;j<plantas;j++){
    const y=nivel+h*j,t=semilla+7*i+11*j
    if(i===10){
      for(const [k,x] of [-8.742,-1.192,2.053,5.104].entries()){
        contraventana(m,x,y+h*.566,t+k*4,detalle)
        if(detalle && (t+k*5)%8===0)maquina(m,x+.398,y+.63)
      }
      mirador(m,-5.356,y,4.442,h,t,detalle,t%8===1)
      mirador(m,w/2-1.679,y,3.358,h,t+4,detalle,t%4!==0)
    }else if(w<5){
      mirador(m,0,y,w,h,t,detalle,t%5!==0)
    }else{
      const n=Math.ceil(w/4.128),d=w/n
      for(let k=0;k<n;k++){
        const x=d*(k+.5-n/2)
        if(k===1 || k===4)mirador(m,x,y,d,h,t+k,detalle,(t+k)%4===0)
        else{
          contraventana(m,x,y+h*.551,t+3*k,detalle)
          if(detalle && (t+k)%5===0)maquina(m,x-.531,y+.562)
        }
      }
    }
  }
  m.box(0,top-.119,.102,w,.238,.256,cal,M.marble)
}

export function aticoSamfer({m,w,nivel,top,detalle}){
  fondo(m,w,nivel,top)
  const n=Math.max(1,Math.round(w/3.882)),d=w/n
  for(let k=0;k<n;k++)
    ventana(m,d*(k+.5-n/2),nivel+1.528,.063,Math.min(1.663,d-.519),2.174,metal,humo,detalle)
  m.box(0,nivel+.228,1.746,w,.456,.161,rosa,M.plaster)
  paño(m,0,nivel+.772,1.781,w,.658,metal,M.rail,[0,0,w,.731])
  m.box(0,nivel+1.102,1.791,w,.075,.069,metal,M.metal)
  m.box(0,top,.373,w,.188,.84,cal,M.marble)
}

function entresuelo({m,w,top,nivel,detalle}){
  const n=Math.max(1,Math.round(w/4.04)),d=w/n,h=top-nivel
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*d
    const a=h*.487,b=d*(i%3===0?.493:.754)
    ventana(m,x,nivel+h*.572,.063,b,a,metal,humo,detalle,Math.max(1,Math.round(b/1.28)))
    if(detalle){
      paño(m,x,nivel+h*.572,.231,b,a,0x423e38,M.rail,[0,0,b,1])
      if(i%4===0 && w>7)maquina(m,x+b*.5,nivel+.467)
    }
  }
  if(detalle && w>4){
    for(let i=0;i<2;i++)m.box(0,nivel+.657+.044*i,.111,w,.031,.072,metal,M.metal)
    for(let i=0;i<n;i++)m.box((i+.5-n/2)*d,nivel+.674,.12,.064,.148,.104,0x947463,M.metal)
  }
  m.box(0,top-.102,.289,w,.212,.657,rosa,M.plaster)
}

export function lonjaSamfer(datos){
  const {m,w,y,top,i,nivel,cota,filas,detalle,semilla}=datos
  fondo(m,w,y,top)
  entresuelo(datos)
  if(i<2){
    const base=cota(0)
    m.at(pose(0,base,0,0),()=>lateralOficina(m,w,nivel-base-.068,detalle,i===1))
    return
  }
  if(i===2){
    placaCalle(m,1.849-w*.5,nivel+.339,'Murcia')
    return
  }
  // Continuación del rótulo y la segunda vitrina de la farmacia.
  escaparates(m,w,cota,nivel,[{l:0,r:vueltaFarmacia},...filas],semilla,detalle)
}
