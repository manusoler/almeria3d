import { balconera, vuelo } from './escaparates-centro.js'
import { alturaZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { M } from './mesh.js'

const blanco=0xfff8ec,caliza=0xeedbc0,hierro=0x25282b,rojo=0xc52c48

// Frontis de tres escaparates con un acceso aparte al alojamiento.
function perfumeria(m,t,w,h,detalle){
  const n=3,d=w/n
  paño(m,0,h*.5-.271,.02,w,h+.542,blanco,M.marble,[0,0,w/2,h/2])
  const base=h-1.128
  for(let i=0;i<n;i++){
    const x=(i-1)*d
    paño(m,x,base*.5,.041,d-.859,base,0xe9ddd5,M.services,[.231,.503,.748,.746])
    m.box(x,base+.073,.168,d-.741,.16,.36,blanco,M.marble)
    const punto=(k,alto)=>[x+1.311*k,h-.316+alto,.311]
    const centro=.5*(1.128-.273)
    letters(m,t.title,[x+.029,h-centro-.029,.233],[1,0],3.474,.705,hierro)
    letters(m,t.title,[x,h-centro,.267],[1,0],3.474,.705,blanco,null,M.backlit)
    for(let k=0;k<12;k++){
      const curva=j=>punto(j/6-1,-.507-.124*Math.sin(j/2.016))
      m.tube(curva(k),curva(k+1),.061,.061,rojo,M.metal,5,false)
    }
    if(!detalle)continue
    for(const s of [-1,1]){
      const u=x+s*(d-.778)*.5
      m.box(u,base/2,.137,.109,base,.269,caliza,M.marble)
      m.box(x+s*d*.156,base-.054,.181,.22,.036,.105,0xffedc4,M.lamp)
      paño(m,x+s*(d-.826)*.169,base*.5,.102,.049,base,0x928e7d,M.metal)
    }
    if(i===1){
      paño(m,x,base*.5,.126,1.773,base,0x343e45,M.glass)
      for(const s of [-1,1])m.box(x+s*.146,1.087,.209,.04,.68,.069,caliza,M.chrome)
      m.box(x,base/2,.192,.053,base,.108,blanco,M.metal)
    }
  }
  if(detalle)for(let k=0;k<=7;k++){
    const y=h-.059-.47*k
    if(y>base)paño(m,0,y,.034,w,.014,0xa7a092)
    else for(let j=0;j<=n;j++)paño(m,(j-n*.5)*d,y,.041,.832,.014,0xa7a092)
  }
  return true
}

function apartamentos(m,t,w,h,detalle){
  paño(m,0,(h-.44)/2,.023,w,h+.44,blanco,M.marble)
  paño(m,0,1.183,.074,w-.425,2.411,0x383c3d,M.glass)
  if(detalle){
    m.box(0,1.133,.118,.043,2.32,.081,hierro,M.metal)
    m.box(.223,1.133,.149,.035,.758,.095,0xdfc693,M.chrome)
    m.box(0,h-.388,.362,.063,.527,.723,hierro,M.metal)
    for(const s of [-1,1])letters(m,'HO',[s*.039,h-.361,.412],[0,-s],.571,.316,blanco,null,M.backlit)
    letters(m,'9',[w/2-.138,1.627,.074],[1,0],.184,.174,hierro)
  }
  return true
}

function balcones({m,w,base,top,detalle}){
  paño(m,0,(base+top)/2,0,w,top-base,caliza,M.plaster)
  const h=(top-base-.41)/2
  for(let j=0;j<2;j++){
    const y=base+h*j+.124
    for(let k=0;k<5;k++){
      const x=(k-2)*w/5
      balconera(m,x,y,1.545,h-.408,blanco,detalle,true)
      vuelo(m,x,y,2.271,.434,blanco,detalle)
      if(!detalle)continue
      for(const s of [-1,1]){
        // Pasamanos de forja con parejas de volutas junto a cada esquina.
        let anterior
        for(let l=0;l<=10;l++){
          const a=l*.567,r=.145-.007*l
          const p=[x+s*(.827+Math.cos(a)*r),y+.658+Math.sin(a)*r,.461]
          if(anterior)m.tube(anterior,p,.016,.016,hierro,M.metal,4,false)
          anterior=p
        }
      }
    }
    m.box(0,y-.119,.097,w,.157,.327,blanco,M.marble)
  }
  m.box(0,top-.214,.164,w,.229,.477,caliza,M.marble)
  m.box(0,top-.054,.235,w+.144,.149,.686,blanco,M.marble)
  paño(m,0,top+.338,.126,w,.713,hierro,M.rail,[0,0,w,1])
}

export function primorPaseo(city,finca){
  const b=finca(55.14,-63.11),t=finca(39.55,-61.74)
  if(!b || t?.datum?.[0]!==b.cx || b.facades?.has(0))return
  // La pendiente se come casi un metro de los escaparates al norte.
  // Dar al comercio parte del vuelo de la primera planta.
  alturaZocalo(city,b,4.198)
  b.frentesCentro=[({m,w,y,top})=>paño(m,0,(top+y)/2,0,w,top-y,blanco,M.marble)]
  t.frentesCentro=[]
  t.frentesCentro[1]=balcones
  alta(city,b,0,.117,13.585,'store','Primor','9',perfumeria,'Paseo de Almería').aliases='Perfumería'
  alta(city,b,0,13.645,16.282,'lodging','HO Paseo de Almería','9',apartamentos,'Paseo de Almería')
}
