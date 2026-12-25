import { M } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { flag } from './brisa.js'
import { edificio } from './fincas.js'
import { cuarterones, paño, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'
import { balconForjado } from './casa-puche.js'
import { plazaFalces } from './manuel-falces.js'

const cal=0xfffaeb,piedra=0xc9ae87,hierro=0x303133

export function banderas(m,x,y,z=.099,separacion=.321){
  const colores=[[0x086946,cal,0x086946],[0xaf1d24,0xffcb38,0xaf1d24],[0x185596]]
  for(let i=0;i<3;i++){
    const u=x+(i-1)*separacion,v=y+.226
    const a=1.054+.416*i
    m.at(pose(u,v,z,a),()=>{
      m.tube([0,0,0],[.917,2.155,0],.024,.016,hierro,M.metal,6)
      m.ellipsoid(.915,2.155,0,.047,.047,.047,0xe6ca8e,M.metal,6,4)
      m.at(pose(.851,2.045,.012,0,0,-.418),()=>{
        flag(m,0,0,0,.752,.531,colores[i],{stripe:i===1?.25:1/3,stars:i===2})
      })
    })
  }
}

function directorio(m,x,y){
  m.box(x,y,.442,.079,3.966,.674,hierro,M.metal)
  for(const s of [-1,1]){
    m.box(x,y+s*1.915,.267,.063,.071,.556,hierro,M.metal)
    m.at(pose(x+s*.052,y,.442,-s*Math.PI/2,0,s*Math.PI/2),()=>{
      letters(m,'Centro Andaluz de la Fotografía',[0,0,0],[1,0],3.773,.221,cal,null,M.backlit)
    })
  }
}

function balconada(m,w,base,nivel,detalle){
  const alto=nivel-base
  for(const s of [-1,1]){
    m.box(s*1.099,base+alto*.5,.062,.293,alto,.185,piedra,M.ashlar)
    m.box(s*1.094,base+.199,.079,.335,.418,.213,piedra,M.marble)
    directorio(m,s*(w/2-.496),nivel+.573)
  }
  m.box(0,nivel-.281,.082,2.496,.451,.235,piedra,M.ashlar)
  cuarterones(m,0,base,.061,1.92,alto-.447,0x795133,detalle)
  const paso=w*.317
  for(let i=-1;i<2;i++){
    const x=i*paso,a=i?1.314:1.55
    ventana(m,x,nivel+1.144,.035,a,2.238,0xe8e5d7,0x608197,detalle,2,true)
    balconForjado(m,x,nivel+.054,i?1.968:2.732,.503,piedra,detalle,hierro)
  }
  if(detalle){
    m.box(2.162,base+1.713,.073,1.233,.511,.085,0xd3cfc0,M.metal)
    letters(m,'CAF',[2.162,base+1.715,.132],[1,0],.864,.321,hierro)
    m.box(-1.605,base+1.94,.075,.34,.373,.068,0x19578e,M.porcelain)
    letters(m,'9',[-1.605,base+1.94,.121],[1,0],.225,.279)
    banderas(m,paso*.5,nivel)
  }
}

function liceo(m,b,city,detalle,puerta){
  const nivel=b.height-2.874
  return volumen(m,b,city,cal,({i,w,low,base,wall})=>{
    wall()
    paño(m,0,(low+base+.662)*.5,.018,w,base+.662-low,0xe0cbb0,M.ashlar)
    m.box(0,nivel-.107,.033,w,.105,.167,piedra,M.marble)
    m.box(0,b.height-.073,.023,w+.115,.157,.262,0xd5c4a4,M.ashlar)
    for(let j=0;j<16;j++)for(const s of [-1,1]){
      const t=(b.height-low)/16,a=j%2?.492:.266
      paño(m,s*(w-a)/2,low+(j+.5)*t,.049,a,t-.012,piedra,M.ashlar)
    }
    if(i===puerta)balconada(m,w,base,nivel,detalle)
    else if(city.survey && i===0){
      // El paño contiguo a la esquina queda libre para proyectar.
      const x=-w/2+10.163
      paño(m,x,base+1.217,.043,2.255,2.819,piedra,M.ashlar)
      paño(m,x,base+1.106,.054,1.782,2.527,0x9caba3,M.glass)
    }else if(w>5){
      const n=Math.floor(w/4.32)
      for(let j=0;j<n;j++)ventana(m,((j+.5)/n-.5)*w,nivel+1.455,.034,1.2,1.612,
        0xd8d6c6,0x558192,detalle,2,true)
    }
  })
}

export function fotografia(world){
  const {city}=world
  const b=edificio(city,{barrio:'Casco histórico',key:'CAF',nombre:'Centro Andaluz de la Fotografía',
    real:[-290.44,339.95,3,[-6.57,8.88,-.213]],local:[-264.86,348.18,1,[-.1,13.44,-.167]],
    aliases:['antiguo Liceo','Pintor Díaz Molina','CAF'],alto:city.survey?6.2:6.52,
    dibuja:liceo,portalPropio:true,hora:16.5})
  if(b)plazaFalces(world,b)
}
