import { M, tint } from './mesh.js'
import { offset, TAU } from './math.js'
import { letters } from './lettering.js'
import { compressor, coolingShade, panel, windowFrame } from './viviendas.js'
import { contorno, frente, maceta, parcela, reja, volumen } from './levante-arquitectura.js'
import { vistaBarrio } from './vistas-barrio.js'

const hueso=0xf5ebd9,hierro=0x464d4b,azul=0x275873
const revocos=[0xf1eddc,0xe1b88a,0xd99076,0xe1dacb,0xf6e3ba,0xb9cfd2,0xe7d3c7]
const zocalos=[0x9d6450,0xb69577,0x985140,0x828580,0xb86a4c,0x3c7584,0xab8066]

// Composición propia para el testero que asoma a El Alba.
function enFlor(m){
  panel(m,0,.814,.049,5.63,4.846,hueso)
  panel(m,0,.886,.054,5.487,4.702,azul)
  for(let i=0;i<5;i++){
    const h=4.477-i*.713
    panel(m,0,h,.06,5.353,.714,tint(0x5ca8bb,1.119-.087*i))
  }
  letters(m,'LOS ALMENDROS',[0,1.305,.069],[1,0],4.968,.512)
  const rama=(x,y,u,v,r)=>{
    m.quad([x,y-r,.073],[u,v-r*.264,.073],[u,v+r*.264,.073],[x,y+r,.073],0x644436)
  }
  rama(-2.675,1.973,2.597,4.643,.276)
  rama(-1.588,2.526,-.093,4.811,.146)
  rama(.234,3.456,2.352,2.778,.106)
  for(let i=0;i<13;i++){
    const x=i<6?-2.224+i*.864:i<10?-1.237+(i-6)*.384:.853+(i-10)*.692
    const y=i<6?2.287+i*.416:i<10?3.163+(i-6)*.611:3.164-(i-10)*.195
    const r=i%2?.226:.331
    const p=(a,d,z)=>[x+d*r*Math.cos(a+i*1.14),y+d*r*Math.sin(a+i*1.14),z]
    m.tri(p(0,0,.078),p(.07,1.932,.078),p(.349,.894,.078),0x92be80)
    m.tri(p(0,0,.078),p(-.294,.835,.078),p(.07,1.932,.078),0x558962)
    for(let j=0;j<5;j++){
      const a=j*TAU/5,c=j%2?0xffeadf:0xf6c7cb
      m.quad(p(a,0,.081),p(a-.532,.653,.081),p(a,1,.081),p(a+.532,.653,.081),c)
      m.tri(p(a,0,.085),p(a,.312,.085),p(a+TAU/5,.312,.085),0xffbd4d)
    }
  }
}

function puerta(m,u,v,c,detalle){
  panel(m,u,v-.31,.036,1.317,2.743,hueso,M.marble)
  panel(m,u,v-.312,.051,1.094,2.594,c,M.metal)
  if(!detalle)return
  for(const s of [-1,1]){
    const x=u+s*.243
    panel(m,x,v+.081,.064,.412,.803,tint(c,.704))
    panel(m,x,v+.124,.079,.335,.717,tint(c,1.243))
    panel(m,x,v+1.015,.071,.413,1.178,0x3a4745,M.window)
    for(let j=0;j<4;j++)panel(m,x+(j-1.5)*.084,v+1.015,.079,.018,1.178,hueso,M.metal)
  }
  m.box(u+.396,v+.957,.112,.156,.036,.092,0xc3ac78,M.metal)
  m.box(u-.781,v+1.495,.057,.086,.165,.074,hierro,M.metal)
}

function casa(m,b,city,detalle,calles,n){
  const tono=n%revocos.length,fachada=revocos[tono],zócalo=zocalos[tono]
  return volumen(m,b,city,fachada,({i,w,low,base,wall})=>{
    wall()
    const lado=calles.find(f=>f.i===i)
    if(!lado)return
    const {alba,mural,chuspe}=lado,principal=!alba || calles.length===1
    const pisos=b.height>5,vanos=w>14?6:w>9?4:3,separacion=w/vanos
    const puertaEn=vanos===6?n%2:n%3===0?(n%2===0?0:vanos-1):1
    const borde=.755+base
    panel(m,0,low,.011,w,borde-low,zócalo,M.plaster)
    m.box(0,borde,.028,w,.052,.085,tint(zócalo,1.093),M.marble)
    m.box(0,b.height-.073,.031,w,.156,.163,hueso,M.marble)
    if(pisos)m.box(0,3.141,.036,w,.102,.146,n%2?hueso:zócalo,M.marble)
    if(detalle && (lado.rotulo && !pisos || chuspe)){
      // Cenefa de rombos en el zócalo de las casas de la plaza.
      panel(m,0,borde-.237,.016,w,.199,hueso,M.marble)
      const pasos=Math.floor(w/.244)
      for(let i=0;i<pasos;i++){
        const x=w*((i+.5)/pasos-.5),y=borde-.138
        m.quad([x-.096,y,.019],[x,y-.089,.019],[x+.096,y,.019],[x,y+.089,.019],i%2?azul:zócalo,M.marble)
      }
      if(vanos===6)m.box(0,b.height-.232,.077,.169,.449,.219,hueso,M.marble)
    }
    for(let j=0;j<vanos;j++){
      if(mural && (j===1 || j===2))continue
      const x=separacion*(j+.5-vanos*.5),semilla=37*n+j*13
      for(let planta=0;planta<(pisos?2:1);planta++){
        if(!planta && principal && (j===puertaEn || vanos===6 && j===4)){
          puerta(m,x,base,[azul,0x46745a,0x935043,0x785643][n%4],detalle)
          if(detalle && lado.rotulo && !pisos){
            m.box(x,base+2.557,.224,1.738,.089,.605,tint(zócalo,.85),M.ashlar)
            for(let k=-4;k<=4;k++)m.tube([x+k*.184,base+2.602,-.022],[x+k*.184,base+2.538,.557],
              .063,.063,0xa75a39,M.marble,5)
          }
          continue
        }
        const ancho=planta && n%5===1?.832:1.142
        const y=planta?3.969:base+.988
        if(!detalle){
          panel(m,x,y,.025,ancho,1.253,0x5d686a,M.window)
          continue
        }
        panel(m,x,y-.137,.024,ancho+.263,1.574,n%4?hueso:zócalo,M.plaster)
        windowFrame(m,x,y,.037,ancho,1.256,semilla+planta*241)
        if(!planta){
          reja(m,x,y+.647,.197,ancho+.132,1.364,n%2?hueso:hierro)
          if(lado.rotulo && !pisos && j%3===2 && j<vanos-1)
            coolingShade(m,x,base+3.253,.134,ancho+.461,n%2?0x31776d:0xb15b3c,.744)
        }
        else if(semilla%6===0 || chuspe && j===1)coolingShade(m,x,y+1.517,.134,ancho+.349,n%4?0x42796b:0xaf5042,.812)
        else if(semilla%4===0){
          m.box(x,y-.05,.154,ancho+.202,.088,.314,hueso,M.marble)
          for(const s of [-1,1])maceta(m,x+s*ancho*.247,y-.012,.193,.112)
        }
      }
    }
    if(mural)enFlor(m)
    if(!detalle)return
    if(pisos && principal && n%5===1)compressor(m,-separacion*.504,3.613,.052,n)
    if(pisos && principal && n%4===2){
      for(const s of [-1,1])m.post(s*1.82,b.height,-.494,1.597,.022,hierro,M.metal,5)
      m.tube([-1.82,b.height+1.367,-.494],[1.82,b.height+1.367,-.494],.014,.014,hierro,M.metal,4,false)
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.841,y=b.height+1.367
        const z=-.483+.173*Math.sin(j),h=y-.618-j*.126
        m.quad([x-.356,h,z],[x+.343,h,z],[x+.346,y,-.492],[x-.351,y,-.492],
          [0xc6d6d3,hueso,0xce7d66,0x6593a3][j],M.cloth)
      }
    }
    if(lado.rotulo || calles.length>1 && !chuspe){
      const x=(chuspe || (alba?-1:1))*(w/2-.918)
      m.box(x,2.768,.057,1.739,.323,.078,azul,M.marble)
      letters(m,lado.rotulo||(alba?'EL ALBA':'BUEN AMIGO'),[x,2.774,.104],[1,0],1.558,.181)
    }
  })
}

export function casasSantaFe(city){
  const frentes=city.survey?[[1253.19,-2413.19,8,7],[1258.04,-2419.28,1,2],[1277.99,-2390.59,2],
    [1244.98,-2402.95,1],[1266.23,-2429.36,2]]:[[1236.74,-2400.57,1],[1232.42,-2417.49,1]]
  for(const [x,z,i,lado] of frentes){
    const b=parcela(city,x,z,'')
    if(!b)continue
    const calles=[{i,rotulo:'SANTA FE'}]
    if(lado!=null)calles.push({i:lado,alba:true,rotulo:'SANTA FE'})
    const n=Math.floor(Math.abs(73*x+11*z))
    b.modelo=(m,b,city,detalle)=>casa(m,b,city,detalle,calles,n)
  }
}

// Las casas del cruce dan a El Alba y a dos calles paralelas, Buen
// Amigo y Chuspe Santamaría. Las medianeras quedan libres de huecos.
export function losAlmendros({city}){
  const cruce=[1106,-2384],giro=-.418
  const p=(u,v)=>offset(cruce,u,v,giro)
  let esquinera=false
  for(const b of city.blocks.near(...cruce,72)){
    if(b.type!=='house' || !b.points || parcela(city,b.cx,b.cz,b.name)!==b)continue
    const puntos=contorno(b),calles=[]
    for(let i=0;i<puntos.length;i++){
      const {x,z,yaw,w}=frente(puntos,i)
      if(w<7.45 || w>12.26)continue
      const [u,v]=offset([0,0],x-cruce[0],z-cruce[1],-giro)
      const alba=Math.abs(Math.sin(yaw-giro))<.095
      if(alba){
        if(Math.abs(u)>55 || Math.abs(v-(v>0?3.78:-2.456))>.342)continue
      }else{
        if(Math.abs(v)>65 || Math.abs(Math.cos(yaw-giro))>.096)continue
        if(Math.abs(u-14.9)<.127 && Math.sin(yaw-giro)<0){
          // La placa va en la esquina con El Alba, en extremos
          // opuestos según el lado de la bocacalle.
          const chuspe=Math.sign(v)
          calles.push({i,chuspe,rotulo:Math.abs(v)<10?'CHUSPE SANTAMARÍA':null})
          continue
        }
        if(Math.abs(u-(u>0?2.967:-5.255))>.283)continue
      }
      const mural=alba && u>0 && u<11 && v>0 && w>11
      if(mural)esquinera=true
      calles.push({i,alba,mural})
    }
    if(!calles.length)continue
    const n=Math.floor(Math.abs(73*b.cx+11*b.cz))
    b.modelo=(m,b,city,detalle)=>casa(m,b,city,detalle,calles,n)
  }
  if(esquinera)vistaBarrio(city,'Piedras Redondas',{key:'LosAlmendros',description:'Los Almendros · El Alba',
    aliases:'Buen Amigo Chuspe Santamaría',access:p(20.346,-3.798),face:p(11.697,4.257),pitch:-.099,hour:10.785})
}
