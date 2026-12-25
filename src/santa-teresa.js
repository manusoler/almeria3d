import { M } from './mesh.js'
import { pose } from './math.js'
import { edificio } from './fincas.js'
import { paño, cuarterones, volumen } from './levante-arquitectura.js'
import { cruz } from './portadas.js'
import { letters } from './lettering.js'

const ladrillo=0xe6ccbc,hormigon=0xe5d6c6,marron=0x5e4438,hueco=0x423930

// El campanario cuadrado forma la esquina de Canónigo Molina Alonso
// y Rafael Alberti. Las ventanas dejan ver la campana desde las dos calles.
function torre(m,x,y,z,detalle){
  m.at(pose(x,y,z),()=>{
    m.box(0,8.716,0,3.719,17.432,3.719,ladrillo,M.buffBrick)
    m.box(0,17.428,0,3.715,.197,3.715,hormigon,M.ashlar)
    for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
      m.box(-1.307,19.133,1.52,1.13,3.425,.712,ladrillo,M.buffBrick)
      m.box(1.194,19.133,1.52,1.356,3.425,.712,ladrillo,M.buffBrick)
      for(const s of [-1,1])m.box(.783*s,18.884,1.511,.057,3.031,.076,hueco,M.metal)
      paño(m,.284,8.447,1.864,.191,13.946,hueco,M.glass)
      if(detalle)for(let k=0;k<12;k++)paño(m,.284,2.117+k*1.126,1.891,.218,.048,hormigon)
    })
    m.box(0,19.844,0,3.574,.179,.221,marron,M.iroko)
    m.post(0,18.56,0,1.327,.688,0x927048,M.metal,detalle?16:9,.307)
    m.post(0,18.348,0,.259,.855,0x93724a,M.metal,detalle?16:9,.678)
    m.post(0,18.065,0,.45,.067,marron,M.metal,7)
    m.ellipsoid(0,18.122,0,.148,.154,.148,0x75563a,M.metal,7,5)
    m.box(0,20.839,0,4.465,.215,4.561,hormigon,M.ashlar)
    m.box(0,20.956,0,4.527,.103,4.612,0x7d695b,M.metal)
    m.at(pose(0,20.983,0,.294),()=>cruz(m,0,0,0,2.537,0x523e32))
  })
}

function pórtico(m,w,base,detalle){
  const vano=w*.419
  for(const s of [-1,1]){
    m.box(vano*.51*s,base+5.661,.127,.434,11.347,.435,hormigon,M.ashlar)
    m.box(vano*.48*s,base+3.474,.136,.284,7.019,.447,ladrillo,M.buffBrick)
  }
  paño(m,0,base+5.363,.035,vano,10.879,hueco,M.plaster)
  paño(m,0,base+6.977,.062,vano-.112,7.306,0x39271f,M.iroko)
  if(detalle)for(let i=-9;i<=9;i++)m.box(i*vano/20,base+7.019,.082,.041,7.095,.071,0x735547,M.iroko)
  cuarterones(m,0,base-.193,.09,vano*.792,3.529,0x4d3023,detalle)
  m.box(0,base+10.918,.159,vano+.693,.243,.562,hormigon,M.ashlar)
  letters(m,'SANTA TERESA',[0,base+3.977,.138],[1,0],vano*.747,.574,0xf9eac5)
  cruz(m,0,base+5.721,.276,3.68,0x936a3e)
}

function teresa(m,b,city,detalle,puerta){
  const alto=b.height
  return volumen(m,b,city,ladrillo,({i,w,low,base,wall})=>{
    wall(-w*.5,w*.5,low,3.191,hormigon,M.ashlar)
    wall(-w*.5,w*.5,3.191,alto,ladrillo,M.buffBrick)
    m.box(0,3.287,.014,w,.259,.249,ladrillo,M.ashlar)
    m.box(0,alto,.061,w+.368,.268,.718,0xb1987b,M.metal)
    if(i===puerta){
      pórtico(m,w,base,detalle)
      torre(m,w/2-1.773,3.147,-1.647,detalle)
      // Linterna retranqueada sobre el volumen de la nave.
      const d=city.survey?26.4:12.563,u=w-3.441,v=-d*.5-2.329
      m.box(0,alto+1.559,v,u,3.055,d,0x675349,M.glass)
      for(const s of [-1,1]){
        for(let j=0;j<=8;j++)m.box(s*(u/2+.011),alto+1.538,v+d*(j/8-.5),.136,3.074,.133,0x372f2e,M.metal)
        for(let j=0;j<=6;j++)m.box((j/6-.5)*u,alto+1.538,v+s*(d/2+.017),.106,3.061,.124,0x4c3a2f,M.metal)
      }
      m.box(0,alto+3.181,v,u+1.927,.283,d+1.591,hormigon,M.plaster)
      m.box(0,alto+3.339,v,u+1.978,.059,d+1.62,0x8e8070,M.metal)
    }else if(i===(puerta+1)%4){
      for(let j=0;j<4;j++){
        const x=(j-1.718)*w*.116
        paño(m,x,7.813,.052,.548,7.907,0x473d35,M.glass)
        m.box(x-.369,7.813,.053,.143,8.016,.364,hormigon,M.ashlar)
        if(detalle)for(let k=0;k<6;k++)paño(m,x,4.288+k*1.366,.089,.581,.055,0x837466,M.metal)
      }
      for(let j=0;j<3;j++)paño(m,w*.38,5.348+j*2.636,.03,1.31,.473,0x433d3a,M.glass)
    }else if(i===(puerta+3)%4){
      for(let j=-1;j<2;j++)paño(m,j*w*.178,8.022,.03,.926,7.782,0x8a6c58,M.buffBrick)
      cruz(m,-w*.335,5.613,.157,4.651,marron)
    }
  },alto,0xbba389)
}

export function santaTeresa(city){
  edificio(city,{barrio:'Oliveros',key:'SantaTeresa',nombre:'',descripcion:'Parroquia de Santa Teresa de Jesús',
    aliases:['Santa Teresa de Ávila','Canónigo Molina Alonso'],
    real:[299.39,570.04,1,[7.7,17.62,-.457,5.8]],
    local:[302.21,543.12,3,[-5.16,22.94,-.344,1.11]],
    alto:13.217,dibuja:teresa,hora:10.473})
}
