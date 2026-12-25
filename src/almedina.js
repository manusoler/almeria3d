import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { prism } from './facade.js'
import { letters } from './lettering.js'
import { volumen, paño, arco, reja, cuarterones } from './levante-arquitectura.js'
import { columna, cruz, fronton, oculo, tejado } from './portadas.js'

const piedra=0xc38d6b,cal=0xfaf0d9,oro=0xe0b475,albero=0xe2bc92,cantera=0xd4a37e

// Hiladas a matajunta. La sombra bajo cada hilada y el borde iluminado
// del siguiente sillar dibujan las juntas incluso de perfil en la calle.
function almohadillado(m,ancho,h,y){
  const n=Math.ceil(ancho/1.26),w=ancho/n,filas=Math.ceil((h-y)/.529),alto=(h-y)/filas
  for(let i=0;i<filas;i++){
    const v=y+alto*(i+.5)
    paño(m,0,v-alto*.447,.021,ancho,alto*.121,0x854d38)
    paño(m,0,v-alto*.357,.023,ancho,alto*.051,cantera)
    for(let k=0;k<n;k++){
      const u=w*(k+.25+.5*(i%2))-ancho/2
      paño(m,u,v,.021,.063,alto,0x955d43)
      paño(m,u+.047,v,.023,.032,alto,cantera)
    }
  }
}

function portadaSanJuan(m,detalle){
  const madera=0x6a2f21
  m.box(0,3.151,.059,6.214,6.789,.209,cantera,M.ashlar)
  cuarterones(m,0,-.183,.173,3.74,3.711,madera,detalle)
  oculo(m,0,3.512,.197,1.869,albero,0x733828,detalle,true)
  for(const s of [-1,1]){
    const x=s*2.96
    columna(m,x,-.041,.318,6.633,.282,albero,detalle)
    if(detalle){
      for(let k=0;k<8;k++)m.post(x,.886+.666*k,.318,.316,.341,cantera,M.marble,10)
      m.box(s*2.189,1.671,.215,.528,3.692,.204,albero,M.ashlar)
      m.box(s*2.152,3.508,.317,.669,.211,.323,albero,M.marble)
      for(let i=0;i<7;i++)for(let j=0;j<4;j++){
        m.box(s*(.161+j*.511),.358+i*.484,.284,.056,.053,.041,0x312c29,M.metal)
      }
    }
  }
  m.box(0,6.209,.271,6.669,.527,.454,albero,M.ashlar)
  fronton(m,0,6.713,.315,7.127,1.619,albero,cantera,detalle)
  if(detalle){
    m.ellipsoid(0,8.096,.493,.733,.826,.271,albero,M.marble,10,5)
    m.box(0,8.969,.435,1.392,.239,.39,cantera,M.marble)
    cruz(m,0,8.749,.621,.926)
    for(const s of [-1,1])m.post(s*2.986,6.966,.326,.818,.164,albero,M.marble,7,.077)
  }
}

export function sanJuan(m,b,city,detalle,puerta){
  const h=city.survey?4.363:b.height
  return volumen(m,b,city,cantera,({i,w,wall,base,low})=>{
    if(i===puerta){
      if(city.survey){
        wall(-w/2,2.61,low,h,cantera,M.ashlar)
        // La parcela de la Almedina comprende también dependencias bajas
        // y el antiguo recinto. La nave ocupa su esquina nororiental.
        prism(m,[[2.61,-.028],[w/2,-.028],[17.335,-26.173],[-.518,-24.822]],
          h-.082,b.height,piedra,M.ashlar,0xb1a296)
        m.at(pose(9.854,b.height,-12.927,-.123),()=>{
          tejado(m,0,.03,0,17.955,23.648,1.702,detalle,0xba9e84)
        })
        wall(2.61,w/2,low,b.height,piedra,M.ashlar)
        for(let j=0;j<5;j++){
          paño(m,-18.669+j*4.371,2.334,.03,1.31,1.829,0x705038,M.window)
          if(detalle)reja(m,-18.669+j*4.371,2.334,.071,1.31,1.829)
        }
      }else{
        wall(-w/2,w/2,low,h,piedra,M.ashlar)
        tejado(m,0,h,-5.578,w,11.114,1.663,detalle,0xba9e84)
      }
      const ancho=city.survey?w/2-2.61:w,x=city.survey?2.61+ancho*.5:0
      m.at(pose(x,0,0),()=>{
        if(detalle)almohadillado(m,ancho,b.height,low)
        m.box(0,b.height-.257,.056,ancho,.362,.312,cantera,M.ashlar)
        m.at(pose(0,base,0),()=>portadaSanJuan(m,detalle))
      })
      return
    }
    wall(-w/2,w/2,low,h,i===1?cal:cantera,M.ashlar)
    m.box(0,h-.19,.041,w,.373,.241,albero,M.marble)
    if(i===1 && city.survey){
      for(let j=0;j<15;j++){
        const u=(j-7)*3.932
        if(j%4===2)cuarterones(m,u,base,.027,2.14,3.054,0x664238,detalle)
        else{
          paño(m,u,2.116,.034,1.54,1.923,0x705540,M.window)
          if(detalle)reja(m,u,2.116,.097,1.54,1.923)
        }
      }
    }else if(w>12 && detalle)almohadillado(m,w,h,low)
  },h,0xb19c85)
}

function ermita(m,w,detalle){
  paño(m,0,2.055,.046,2.2,4.27,0x43332a)
  oculo(m,0,4.179,.042,1.083,oro,cal,detalle,true)
  cuarterones(m,0,-.156,.105,2.123,3.075,0x533421,detalle)
  oculo(m,0,2.912,.105,1.057,cal,0x362a21,detalle,true)
  if(detalle){
    for(let i=-5;i<=5;i++){
      const u=i*.194,h=2.908+Math.sqrt(1.07-u*u)
      m.box(u,h/2,.25,.033,h,.053,0x302d28,M.metal)
    }
    m.box(0,1.53,.252,2.126,.067,.058,0x302d28,M.metal)
  }
  for(const s of [-1,1]){
    m.box(s*1.178,2.005,.117,.273,4.34,.213,oro,M.ashlar)
    const x=s*w*.35
    paño(m,x,2.145,.059,1.18,1.92,albero,M.ashlar)
    paño(m,x,2.145,.078,.933,1.666,s>0?0xede2c9:0x684d36,M.plaster)
    if(detalle && s<0)reja(m,x,2.145,.119,.933,1.666)
    if(detalle && s>0)for(let i=0;i<6;i++)paño(m,x,2.403-i*.102,.083,.696,.026,cantera)
  }
  m.box(0,4.422,.043,2.164,.721,.067,cal,M.plaster)
  letters(m,'ERMITA',[0,4.578,.099],[1,0],1.036,.297,0x3e5164)
  letters(m,'SAN ANTÓN',[0,4.241,.099],[1,0],1.661,.294,0x3e5164)
  if(detalle)arco(m,0,4.178,.161,1.324,.071,0xf3daaa)
  for(let i=-1;i<=1;i++)m.box(0,5.664+i*.141,.11,w,.141,.32-.071*i,cal,M.lime)
  cruz(m,0,5.829,.022,1.126)
}

export function sanAnton(m,b,city,detalle,puerta){
  return volumen(m,b,city,cal,({i,w,wall,base,low})=>{
    wall(-w/2,w/2,low,b.height,cal,M.lime)
    m.box(0,b.height-.041,.051,w,.183,.339,tint(cal,.91),M.lime)
    paño(m,0,low+.39,.013,w,.785,albero,M.ashlar)
    if(i===puerta){
      m.at(pose(0,base,0),()=>ermita(m,w,detalle))
      m.box(0,b.height+1.664,-3.595,5.36,3.389,4.448,albero,M.lime)
      tejado(m,0,b.height+3.379,-3.595,5.557,4.672,1.226,detalle)
      for(const x of [-1.216,1.216])paño(m,x,b.height+1.676,-1.361,.86,1.187,0x4c3a2a)
      return
    }
    const n=Math.floor(w/4.61)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      paño(m,x,base+2.436,.032,1.623,1.833,albero,M.ashlar)
      paño(m,x,base+2.436,.043,1.226,1.453,0x635444,M.window)
      if(detalle)reja(m,x,base+2.436,.083,1.226,1.453)
    }
  },b.height,0xb87553)
}
