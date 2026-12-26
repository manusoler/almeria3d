import { balconera, escaparates, vuelo } from './escaparates-centro.js'
import { contorno, frente, paño, parcela, volumen } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { pose } from './math.js'
import { oculo } from './portadas.js'

const metal=0x9d9a8f,borde=0x787970,hierro=0x544d46,cal=0xf4eee2
const terracota=0xb65342,arena=0xe6bf8e

// El antiguo Correos ya no cierra la vista desde Padre Luque. La losa
// queda por debajo de un vallado continuo de chapa ondulada.
function solar(m,b,city,detalle){
  const y=city.land.base(b.cx,b.cz),p=contorno(b),suelo=.714
  const f=frente(p,1)
  m.at(pose(f.x,y+suelo,f.z,f.yaw),()=>{
    for(const [x,z,w,d] of [[-5,-11,5.81,3.187],[-3.566,-8.496,3.121,1.843],[4,-4,2.658,1.475],[18.88,-1.873,3.532,2.179]]){
      m.box(x,.409,z,w,.822,d,0xbfb8ab,M.plaster)
      m.box(x,.841,z,w+.077,.162,d+.137,0xe2dbce,M.marble)
    }
    if(detalle)for(const [x,z,w] of [[-13,-12.58,7.218],[7.218,-12,10.316],[1.61,-2.337,4.918]]){
      paño(m,x,.467,z,w,.943,hierro,M.rail,[0,0,w*.71,1])
      m.box(x,.967,z,w,.067,.067,hierro,M.metal)
    }
  })
  return volumen(m,b,city,metal,({i,w,wall,low})=>{
    wall(-w/2,w/2,low,b.height,metal,M.metal)
    if(i>2)return
    const n=Math.ceil(w/4.61)
    m.box(0,b.height-.047,0,w,.098,.087,borde,M.metal)
    for(let i=0;i<n;i++)m.box((i/n-.5)*w,(b.height+low)/2,0,.074,b.height-low,.123,borde,M.metal)
    if(!detalle)return
    for(let h=b.height-.172;h>low;h-=.207){
      paño(m,0,h-.049,.018,w,.057,borde,M.metal)
      m.box(0,h,.024,w,.064,.043,0xbfbbb3,M.metal,false)
    }
    if(i===1){
      const x=-w/2+.63
      m.tube([x,2.047,.048],[x,2.047,.129],.292,.292,0xb7281d,M.metal,20)
      paño(m,x,2.047,.136,.408,.097,cal)
    }
  },suelo,0xb2b1ab)
}

function medianera(m,b,city,detalle){
  return volumen(m,b,city,cal,({i,w,wall,base})=>{
    if(i!==1){
      wall()
      if(detalle && (i===0 || i===19))for(const s of [-1,1]){
        m.box(s*(w/2-.542),7.981,.058,.094,16.323,.152,0xd5d2c9,M.marble)
        m.box(s*(w/2-.542),3.207,.156,.684,.422,.37,0xcac7be,M.metal)
      }
      return
    }
    wall(-w/2,w/2,undefined,b.height,terracota)
    escaparates(m,w,()=>base,3.957,null,b.seed,detalle)
    for(const h of [3.966,8.118,12.363,16.178])
      m.box(0,h,.129,w,.179,.476,arena,M.marble)
    for(let j=0;j<6;j++){
      const x=(j-2.5)*w/6
      for(const h of [4.218,8.413,12.588]){
        const curvo=h>8 && h<12
        if(curvo)oculo(m,x,h+2.124,.059,.828,arena,0x434244,detalle,true)
        balconera(m,x,h,1.476,curvo?2.206:2.592,arena,detalle,j%4!==1)
        vuelo(m,x,h,1.915,.476,arena,detalle)
      }
    }
    for(const s of [-1,1])m.box(s*(w/2-.271),8.118,.059,.398,16.329,.195,arena,M.plaster)
  })
}

export function gomezUlla(city){
  const correos=parcela(city,-14.8,113.9,'')
  if(correos?.type!=='public' || correos.points.length!==8)return
  correos.height=2.387
  correos.modelo=solar
  const casa=parcela(city,-8.88,99.61,'')
  if(casa && casa.points.length===20){
    casa.height=16.391
    casa.modelo=medianera
  }
}
