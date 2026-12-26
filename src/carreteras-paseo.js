import { flag } from './brisa.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { placaCalle } from './mendez-nunez.js'
import { cristalera, ventana } from './ventanas.js'

const cal=0xece9df,acero=0xbcbfbd,humo=0x51616d,piedra=0xcfcac2

// El vidrio de los dos extremos queda enmarcado por dos montantes
// estrechos. Los otros tres ejes terminan bajo los mástiles.
export function oficinas(m,x,w,y,top,n,detalle){
  const paso=w/6,h=(top-y)/n
  paño(m,x,(top+y)/2,.008,w,top-y,cal,M.marble,[0,0,w/3,(top-y)/2.9])
  for(let i=0;i<n;i++){
    const pie=y+i*h
    for(let j=-2;j<=2;j++){
      const u=x+j*paso,extremo=Math.abs(j)===2
      ventana(m,u,pie+h*.533,.073,paso*.512,h*(extremo?.899:.739),acero,humo,detalle,1,true)
      if(!detalle)continue
      if(extremo)for(const s of [-1,1])paño(m,u+s*paso*.388,pie+h*.5,.087,.089,h,acero,M.metal)
      else paño(m,u,pie+h*.308,.153,paso*.424,.054,cal,M.metal)
    }
    m.box(x,pie+.051,.076,w,.102,.164,piedra,M.marble)
    if(detalle)for(let j=-4;j<=4;j++)paño(m,x+j*w/9,pie+h*.5,.027,.014,h,piedra)
  }
}

export function portico({m,w,y,top,detalle}){
  oficinas(m,0,w,y,top,2,detalle)
  const alto=3.159
  m.box(0,top-.116,.159,w,.232,.367,cal,M.marble)
  m.box(0,top+alto,-1.276,w+.087,.264,3.519,cal,M.marble)
  for(const s of [-1,1])for(const f of [.331,.921])
    m.tube([s*w*f*.5,top,-.591],[s*w*f*.5,top+alto,-.591],.206,.206,cal,M.marble,detalle?10:6)
  paño(m,0,top+.482,.097,w-.11,.941,acero,M.rail,[0,0,w,1])
  m.box(0,top+.976,.088,w,.061,.069,acero,M.metal)
  for(const s of [-1,1]){
    const x=s*1.231
    m.tube([x,top,.162],[x,top+4.105,.872],.043,.029,acero,M.metal,6)
    const colores=s<0?[0xc92732,0xffcb22,0xc92732]:[0x17814a,0xfff9f0,0x17814a]
    m.at(pose(x,top+3.99,.854,-.211),()=>flag(m,0,0,0,1.598,1.126,colores,{stripe:s<0?.25:1/3,slope:.173}))
  }
}

export function unidad(m,t,w,h,detalle){
  const a=-w/2
  paño(m,0,h*.5-.243,.019,w,h+.516,cal,M.marble,[0,0,w/2.5,h/2])
  cristalera(m,a+2.012,.03,2.833,h-.313,acero,humo,detalle)
  for(const [x,b] of [[a+6.85,4.631],[a+10.877,2.493]]){
    ventana(m,x,h*.49,.067,b,h-.446,acero,humo,detalle,b>3?3:2)
    if(detalle)m.box(x,.328,.145,b,.427,.214,piedra,M.marble)
  }
  const u=a+4.009
  for(const j of [0,1,2]){
    const y=h-.467-j*.323
    m.box(u,y,.113,1.01,.31,.149,j?acero:0xf4c933,M.metal)
    if(detalle)letters(m,['GOBIERNO','DE ESPAÑA','CARRETERAS'][j],[u,y,.193],[1,0],.923,.156,0x272327)
  }
  letters(m,'41',[a+.278,1.813,.112],[1,0],.36,.222,0x434146)
  if(detalle){
    for(let i=0;i<4;i++)paño(m,a+1.317+i*.382,1.221,.218,.221,.079,cal)
    placaCalle(m,a+.83,h-.322,'DE ALMERÍA','PASEO')
  }
  return true
}

export function lateralEstado({m,w,y,top,nivel,detalle}){
  const bajo=nivel>y+.05
  if(bajo){
    paño(m,0,(y+nivel)*.5,0,w,nivel-y,cal,M.marble,[0,0,w/2.5,1.6])
    if(detalle)placaCalle(m,w/2-.91,nivel-.412,'MÉNDEZ NÚÑEZ')
  }
  const n=Math.max(2,Math.round(w/2.643)),paso=w/n,h=(top-nivel)/2
  paño(m,0,(top+nivel)*.5,0,w,top-nivel,cal,M.marble,[0,0,w/2.6,2])
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*paso
    for(const j of [0,1])
      ventana(m,x,nivel+(j+.53)*h,.065,paso*.487,h*.714,acero,humo,detalle,1,true)
    if(!bajo)continue
    paño(m,x,nivel-1.446,.065,paso*.674,2.466,humo,M.window)
    if(detalle){
      paño(m,x,nivel-1.453,.098,paso*.674,2.461,0x62615e,M.rail,[0,0,1.741,1])
      m.box(x,nivel-2.699,.137,paso*.692,.109,.232,piedra,M.marble)
    }
  }
  m.box(0,nivel,.077,w,.124,.194,cal,M.marble)
}
