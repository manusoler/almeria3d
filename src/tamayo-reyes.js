import { escaparates } from './escaparates-centro.js'
import { contorno, frente, paño, reja } from './levante-arquitectura.js'
import { placaCalle } from './mendez-nunez.js'
import { offset, pose } from './math.js'
import { pisosSobre } from './fincas.js'
import { M } from './mesh.js'

const crema=0xe7d4b8,arena=0xceb08e,travertino=0xe6d7c0,gris=0xa39381
const acero=0xd4d3c7,vidrio=0x40525d,oscuro=0x36312c,bronce=0x58473a,granito=0x965f50
const lados=[-1,1]

function cierre(m,x,y,z,w,h,cerco,orden,detalle){
  const n=Math.max(1,Math.round(w/.893)),d=w/n
  paño(m,x,y,z,w,h,cerco,M.metal)
  paño(m,x,y,z+.016,w-.119,h-.132,vidrio,M.window)
  if(!detalle)return
  for(let i=1;i<n;i++)paño(m,x+d*(i-n/2),y,z+.037,.057,h,cerco,M.metal)
  const persiana=h*(orden%7)*.154
  if(persiana>.21)paño(m,x,y+(h-persiana)*.5,z+.053,w-.081,persiana,0xbeb5a6,M.shutter,[0,0,w,persiana])
}

// El bloque alto que linda con la capilla alterna galerías cerradas
// con aluminio y terrazas abiertas en el extremo de la barandilla.
function terrazas({m,w,y,top,plantas,detalle}){
  const h=(top-y-.51)/plantas,d=1.739
  paño(m,0,(y+top)/2,0,w,top-y,travertino,M.marble,[0,0,w/3,(top-y)/3])
  for(let i=0;i<plantas;i++){
    const b=y+i*h,abierto=i===0 || i===2 || i===4 || i===6
    m.box(0,b+.197,d/2,w,.636,d,crema,M.marble)
    const z=b+h/2+.189,alto=h-.637
    cierre(m,-w*.16,z,d+.017,w*.68,alto,acero,2*i+1,detalle)
    cierre(m,w*.34,z,abierto?.022:d+.017,w*.32,alto,acero,3*i+2,detalle)
    if(detalle)m.floor(0,b+.527,d/2,w,d,0x806454,M.iroko,[0,0,w,d])
    const barandilla=(x,w,z)=>{
      paño(m,x,b+.754,z,w,.468,oscuro,M.window)
      for(const a of [.52,.97,1.086,1.211])m.box(x,b+a,z+.017,w,.042,.062,acero,M.metal)
      if(detalle)for(const s of lados)m.box(x+s*w/2,b+.846,z,.048,.719,.061,acero,M.metal)
    }
    if(abierto){
      barandilla(w*.34,w*.32,d+.035)
      if(detalle){
        m.box(w*.431,b+h-.503,.223,.793,.591,.419,acero,M.metal)
        paño(m,w*.411,b+h-.487,.442,.44,.407,gris,M.shutter)
      }
    }
    for(const s of lados)m.at(pose(s*w/2,0,d*.5,-s*Math.PI/2),()=>{
      if(abierto && s===1)barandilla(0,d,.016)
      else cierre(m,0,z,.016,d,alto,acero,i+1,detalle)
    })
  }
  m.box(0,top-.355,d/2,w+.152,.452,d+.152,crema,M.marble)
  m.box(0,top-.083,d/2,w+.216,.114,d+.214,gris,M.marble)
}

// Mirador achaflanado de la esquina de Tamayo. Los antepechos de
// piedra mantienen la misma cota al doblar hacia Reyes Católicos.
function mirador({m,w,y,top,plantas,detalle}){
  const h=(top-y-.218)/plantas,b=w/2,fin=top-h
  paño(m,0,(top+y)/2,0,w,top-y,granito,M.marble,[0,0,w/1.53,(top-y)/1.53])
  for(let j=0;j<4;j++)cierre(m,(j-1.5)*w/4,top-h*.504,.024,w/4-.596,h-.878,bronce,1+j,detalle)
  const borde=[[-b,0],[-b,1.925],[-b+.317,2.218],[b+.319,2.218],[b+1.447,1.21],
    [b+1.553,-4.333],[b-.11,-4.361],[b-.12,-.029]]
  for(let j=0;j<borde.length-1;j++){
    const [x,z]=borde[j],[u,v]=borde[j+1]
    const l=Math.hypot(u-x,v-z)
    m.at(pose((x+u)/2,0,(z+v)/2,Math.atan2(v-z,u-x)),()=>{
      const calle=j===2
      paño(m,0,(y+fin)/2,0,l,fin-y,arena,M.marble,[0,0,l/2,(fin-y)/2])
      if(l<.621 || j>4)return
      for(let i=0;i<plantas-1;i++){
        const a=y+h*i
        const huecos=calle?4:1
        for(let k=0;k<huecos;k++){
          const x=l*((k+.5)/huecos-.5),d=l/huecos
          const c=calle?bronce:oscuro
          cierre(m,x,a+h*.545,.027,d-.038,h-.843,c,2*i+k,detalle)
          if(detalle && calle && k>0)m.box(x-d/2,a+h*.536,.064,.073,h-.688,.137,c,M.metal)
        }
        m.box(0,a+.205,.047,l+.045,.612,.146,arena,M.marble)
        if(detalle)for(let k=0,n=Math.round(l/1.557);k<n;k++)
          paño(m,l*((k+.5)/n-.5),a+.205,.131,.019,.589,gris)
      }
      m.box(0,fin-.076,.083,l+.054,.418,.199,granito,M.marble)
      m.box(0,fin+.741,.073,l,.084,.085,bronce,M.metal)
      paño(m,0,fin+.41,.072,l,.632,oscuro,M.window)
      if(detalle)for(let k=0,n=Math.ceil(l/1.24);k<n;k++)m.box(l*(k/n-.5),fin+.405,.076,.059,.692,.142,bronce,M.metal)
    })
  }
  m.polygon(borde,y-.103,crema,M.marble,2)
  m.polygon(borde,fin,granito,M.marble,2)
}

function placado({m,i,w,y,top,plantas,detalle}){
  const h=(top-y-.218)/plantas
  paño(m,0,(y+top)/2,0,w,top-y,granito,M.marble,[0,0,w/1.741,(top-y)/1.741])
  const l=i===5?5.924:w,x=(l-w)/2
  for(let j=0;j<plantas;j++){
    const b=y+j*h
    cierre(m,x,b+.553*h,.039,l-.872,h*.574,bronce,j*4,detalle)
    if(detalle)m.box(x,b+.243*h,.074,l-.712,.076,.183,oscuro,M.metal)
    for(const s of lados)m.box(x+s*(l/2-.157),b+h/2,.081,.224,h,.197,gris,M.marble)
  }
  m.box(x,top-.155,.119,l,.271,.341,bronce,M.metal)
}

function bajos({m,i,w,y,top,nivel,semilla,detalle,cota}){
  const lateral=i===0 || i===1,puerta=i===3
  const color=lateral?granito:puerta?gris:crema
  paño(m,0,(y+top)/2,0,w,top-y,color,M.marble,[0,0,w/2.117,(top-y)/2.117])
  if(i===2 || i===4){
    m.box(0,cota(0)-.039,.056,w,1.089,.153,gris,M.marble)
    if(detalle){
      paño(m,0,nivel+.694,.038,w*.581,.723,oscuro)
      reja(m,0,nivel+.694,.084,w*.587,.749,bronce)
      m.box(w*.322,cota(w*.322)+1.126,.083,.466,.572,.119,acero,M.metal)
      paño(m,w*.322,cota(w*.322)+1.24,.148,.352,.211,gris,M.shutter)
    }
    return
  }
  if(puerta){
    const base=cota(0),d=nivel-base-.227
    cierre(m,0,base+d/2,.079,3.994,d,bronce,0,detalle)
    for(const s of lados){
      paño(m,s*3.527,base+d/2,.043,2.658,d,0xb6b0a1,M.shutter,[0,0,2.659,d])
      m.box(s*.097,base+1.231,.194,.039,.614,.082,acero,M.chrome)
      cierre(m,s*1.873,nivel+1.317,.041,2.495,1.473,bronce,2,detalle)
    }
  }else{
    escaparates(m,w,cota,nivel,null,semilla,detalle)
    const n=i===0?4:i===1?2:3
    for(let k=0;k<n;k++){
      const d=w/n,x=(k-(n-1)/2)*d
      cierre(m,x,nivel+1.473,.052,d*(lateral?.884:.583),lateral?1.893:1.602,bronce,k*5+2,detalle)
    }
  }
  m.box(0,nivel-.097,.208,w,.263,.583,oscuro,M.metal)
  m.box(0,top-.122,.138,w,.293,.386,color,M.marble)
  if(i===0 && detalle){
    placaCalle(m,w/2-1.153,nivel+.278,'GENERAL TAMAYO')
    // Banderola azul visible desde el Paseo, junto a la medianera.
    const x=-w/2+1.331,z=nivel+2.037
    m.box(x,z,.688,.122,1.011,1.192,0x24375d,M.metal)
    for(const s of lados)m.at(pose(x+s*.072,z,.689,-s*Math.PI/2),()=>{
      const p=a=>[.306*Math.cos(a),.306*Math.sin(a),0]
      for(let j=0;j<12;j++)m.tube(p(j*.41+.644),p((j+1)*.41+.644),.043,.044,crema,M.metal,6,false)
      paño(m,.212,-.068,.016,.426,.059,crema)
    })
  }
  if(i===1)placaCalle(m,-w/2+.931,nivel+.279,'REYES CATÓLICOS')
}

// El catastro distingue la hilera de seis plantas hacia la calle, el
// primer retranqueo de siete y las dos alturas del ático en el interior.
function aticos(city,esquina){
  const {x,z,yaw}=frente(contorno(esquina),4)
  const cuerpo=(perfil,levels)=>{
    const points=perfil.map(([u,v])=>offset([x,z],u,v,yaw))
    const alto=pisosSobre(city,esquina,points,levels,3.095*levels)
    alto.frentesCentro=[placado,placado]
  }
  cuerpo([[-5.192,-2.61],[5.828,-2.61],[5.828,-5.371],[7.958,-5.371],
    [7.958,-9.41],[4.255,-9.41],[4.255,-5.736],[.936,-5.736],[.936,-7.33],[-5.192,-7.33]],2)
  cuerpo([[-9.426,-2.61],[-5.192,-2.61],[-5.192,-7.281],[-6.211,-7.281],
    [-6.211,-6.671],[-9.426,-6.671]],1)
}

export function tamayoReyes(city,finca){
  const b=finca(104.5,313.06),esquina=finca(115.14,316.43),contiguo=finca(104.09,297.78)
  if(!b || !esquina || !contiguo || b.facades?.size || !b.plinth ||
    contorno(b).length!==14 || contorno(esquina).length!==20 || contorno(contiguo).length!==14)return
  b.frentesCentro=[]
  for(let i=0;i<6;i++)b.frentesCentro[i]=bajos
  esquina.frentesCentro=[]
  esquina.frentesCentro[4]=mirador
  for(const i of [5,6,7,9])esquina.frentesCentro[i]=placado
  contiguo.frentesCentro=[]
  contiguo.frentesCentro[5]=terrazas
  aticos(city,esquina)
}
