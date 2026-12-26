import { prism } from './facade.js'
import { alturaZocalo, pisosSobre, sobreZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { oculo } from './portadas.js'
import { cristalera, ventana } from './ventanas.js'
import { acero, blanco, cemento, cinta, cristal, pisoEsquina } from './ventanas-artero.js'
import { vistaBarrio } from './vistas-barrio.js'

export const entradaArtero=-3.103
const radio=5.543,esquina=21.14,ancho=9.326,fondo=1.872
const vuelo=1.915
const giro=(i,n,d=0)=>[esquina+(radio+d)*Math.sin(i/n*Math.PI/2),(radio+d)*Math.cos(i/n*Math.PI/2)-radio]

function entrada(m,y,h,detalle){
  const muro=0x345069
  m.box(0,y-.089,fondo*.5,ancho,.178,fondo+.237,cemento,M.marble)
  m.box(0,h-.326,fondo*.5,ancho,.652,fondo+.059,blanco,M.plaster)
  cristalera(m,0,y,5.193,h-y-.716,acero,cristal,detalle)
  for(const s of [-1,1]){
    const x=s*(ancho/2-.386)
    m.post(x,y-.273,fondo+.036,h-y+.152,.237,blanco,M.plaster,12)
    if(detalle){
      m.box(x*.716,h-.681,fondo*.61,.824,.064,.148,0xffe6bc,M.lamp)
      paño(m,x*.791,y+1.534,.176,.734,1.016,0xe5dac7)
      for(let j=0;j<4;j++)paño(m,x*.791,y+1.512-j*.084,.188,.472,.038,muro)
    }
  }
  m.box(0,h-.287,fondo+.91,ancho+.92,.265,2.117,cemento,M.marble)
  m.box(0,h-.284,fondo+.804,ancho+.786,.278,2.089,blanco,M.plaster)
  letters(m,'BIBLIOTECA MUNICIPAL',[0,h+.154,fondo+1.927],[1,0],ancho-.272,.596,acero)
  m.box(3.84,y+1.781,.068,.871,1.841,.116,muro,M.metal)
  letters(m,'JM',[3.84,y+2.068,.153],[1,0],.711,.616,blanco)
  letters(m,'ARTERO',[3.84,y+1.452,.153],[1,0],.621,.149,blanco)
  m.box(-3.84,y+1.956,.056,.538,.401,.072,muro,M.metal)
  letters(m,'13',[-3.84,y+1.956,.131],[1,0],.375,.261,blanco)
}

// El balcón vuela sobre la curva de la planta baja. Sobre el antepecho
// macizo corren dos tubos, sujetos con barrotes en las juntas de la piedra.
function balcon(m,h,detalle){
  const n=detalle?24:12
  const p=[[esquina-5.335,1.207]]
  for(let i=0;i<=n;i++)p.push(giro(i,n,1.207))
  p.push([esquina+radio+1.207,-10.397])
  const suelo=[...p,[26.59,-10.437],[20.928,-5.271],[esquina-5.335,-.371]]
  prism(m,suelo,h-.248,h+.154,blanco,M.plaster,cemento,true)
  for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],[u,v]=p[i],d=Math.hypot(u-x,v-z)
    m.at(pose((x+u)/2,h,(z+v)/2,Math.atan2(v-z,u-x)),()=>{
      m.box(0,.347,-.071,d+.061,.458,.165,blanco,M.plaster)
      m.box(0,.604,-.068,d+.048,.118,.218,cemento,M.marble)
      for(const y of [.686,1.023])m.box(0,y,-.066,d+.029,.035,.038,acero,M.metal)
      const largo=i===1 || i===p.length-1
      if(largo || i%(n/6)===0)for(let k=0,t=largo?4:1;k<t;k++){
        m.box(d*(.5-k/t),.845,-.066,.034,.394,.033,acero,M.metal)
      }
    })
  }
}

export function plantaArtero(m,b,city,detalle){
  const h=b.height,{x,z,yaw,piso}=b.artero
  const y=city.land.base(b.cx,b.cz)
  m.at(pose(x,y,z,yaw),()=>balcon(m,h,detalle))
  return volumen(m,b,city,blanco,({i,w,base,low,wall})=>{
    wall()
    paño(m,0,low+.488,.013,w,.976,cemento,M.ashlar)
    if(i===18){
      ventana(m,-w/2+1.224,base+1.396,.042,2.147,2.725,acero,0x283640,detalle,1)
      cinta(m,1.391,h-1.771,w-3.146,3,detalle,2.041)
    }else if(i===20)entrada(m,piso-y,h,detalle)
    else if(i===22){
      for(const s of [-1,1])cinta(m,s*w*.248,h-1.759,w*.425,3,detalle,2.063)
    }else if(i>=23 && i<=26){
      ventana(m,0,h-1.769,.062,w*.884,1.911,acero,cristal,detalle,2,true)
    }else if(i===27 || i===28)cinta(m,0,h-1.737,w-.232,2,detalle)
    else if(w>3.491)cinta(m,0,h-1.766,w-.424,Math.max(1,Math.floor(w/3.224)),detalle)
  },h,0xc3b9ab)
}

function terraza(m,b,city,detalle){
  return volumen(m,b,city,blanco,({wall,i,low,w})=>{
    wall()
    pisoEsquina(m,w,i,low,b.height,detalle)
  },b.height,0xc3a087)
}

function torre(m,b,city,detalle){
  return volumen(m,b,city,blanco,({w,i,wall})=>{
    wall()
    if(i===1 || i===2)oculo(m,0,b.height-1.22,.049,.427,cemento,cristal,detalle)
    m.box(0,b.height-.089,.066,w+.117,.178,.234,cemento,M.marble)
  })
}

// Las dos alas de tres plantas forman una L. La primera planta se
// prolonga en ángulo recto y deja libre la terraza de la esquina.
export function curvaArtero(city,b){
  if(!b || !b.plinth || contorno(b).length!==24)return
  const altos=sobreZocalo(city,b),p=contorno(b),f=frente(p,18)
  const este=altos.find(t=>Math.hypot(t.cx-465.17,t.cz+200.59)<.16)
  const oeste=altos.find(t=>Math.hypot(t.cx-438.62,t.cz+196.69)<.16)
  if(!este || !oeste || Math.abs(f.w-41.305)>.25)return
  const pos=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
  const q=contorno(oeste),r=contorno(este)
  const centro=pos(entradaArtero,-fondo/2),piso=city.land.base(...centro)+.146
  const l=entradaArtero-ancho/2,d=entradaArtero+ancho/2
  const curva=Array.from({length:5},(_,i)=>pos(...giro(i,4)))
  b.points=b.outer=[...p.slice(0,19),pos(l,0),pos(l,-fondo),pos(d,-fondo),pos(d,0),...curva,p[22],p[23]]
  b.artero={...f,puerta:pos(entradaArtero,-fondo),piso}
  alturaZocalo(city,b,4.79)
  city.addStep(...centro,ancho,fondo+.232,f.yaw,piso)
  city.addCeiling(...pos(entradaArtero,0),ancho,2*vuelo,f.yaw,city.land.base(b.cx,b.cz)+b.height-.653)
  for(const s of [-1,1])city.prop('wall',...pos(entradaArtero+s*(ancho/2-.386),.036),f.yaw,.237,3.54)
  oeste.alaArtero='oeste'
  este.alaArtero='este'
  const borde=[q[2],curva[0],pos(esquina,-radio),curva[4],r[2],r[1],q[5],q[4],q[3]]
  const pieza=pisosSobre(city,b,borde,1,(este.height-b.height)*.5+.595)
  pieza.artero=f
  pieza.modelo=terraza
  vistaBarrio(city,'Altamira',{key:'Concordia',description:'Plaza de la Concordia · Biblioteca José María Artero',
    aliases:['Santos Zárate 13','Antigua sede de la Asociación de Asistencia Social'],
    access:pos(30.352,13.553),face:pos(17.803,-1.882),pitch:-.277,hour:12.119})
  for(const [ala,perfil] of [[oeste,[[-8.964,-4.812],[-2.08,-4.597],[-2.087,-9.438],[-8.887,-9.547]]],
    [este,[[12.049,-33.669],[7.184,-29.781],[9.074,-27.398],[13.976,-31.271]]]]){
    const t=pisosSobre(city,ala,perfil.map(q=>pos(...q)),1,2.62)
    t.modelo=torre
  }
}
