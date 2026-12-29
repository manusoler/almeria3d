import { pisosSobre } from './fincas.js'
import { letters } from './lettering.js'
import { arco, contorno, frente, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { along, pose } from './math.js'
import { M } from './mesh.js'
import { letreroAbadia, nombreAbadia, vidriera } from './vidrieras-abadia.js'

const ladrillo=0xca947b,piedra=0xffecd0,lino=0xe7d5be,tabla=0x34282c
const hierro=0x4c4946,oro=0xf6d895
export const ejePuerta=1.64
export const portalesInstincion=[[17.362,'30'],[38.759,'28']]

function aplique(m,u){
  m.box(u,3.994,.083,.073,.486,.119,hierro,M.metal)
  m.tube([u,3.824,.14],[u,4.031,.422],.033,.033,hierro,M.metal,6)
  m.post(u,4.007,.413,.094,.093,hierro,M.metal,6)
  m.post(u,4.082,.413,.291,.083,0xffddb1,M.lamp,6,.141)
  m.post(u,4.373,.413,.131,.17,hierro,M.metal,6,.017)
}

// El vano del centro se prolonga por encima de la portada de piedra.
// La banderola cuelga de un eje horizontal delante del vidrio azul.
function portada(m,x,detalle){
  paño(m,x,2.638,.025,1.968,5.057,tabla,M.iroko)
  vidriera(m,x,4.214,.032,1.919,1.893,1,detalle)
  if(detalle){
    arco(m,x,4.237,.146,.792,.092,tabla)
    m.tube([x-.719,4.907,.26],[x+.719,4.907,.26],.039,.039,hierro,M.metal,7)
    for(const s of [-1,1])m.box(x+s*.406,4.838,.242,.112,.183,.068,tabla,M.iroko)
    m.box(x,4.051,.289,1.073,1.502,.084,tabla,M.iroko)
    nombreAbadia(m,x,4.37,.336,.977,.229,piedra)
    m.ellipsoid(x,3.927,.323,.124,.139,.043,oro,M.metal,8,4)
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)m.box(x+s*(1.042-i*.104),1.489-i*.047,.12+.043*i,.117,2.939-i*.098,.227,piedra,M.marble)
    const u=x+s*.39
    paño(m,u,1.358,.05,.721,2.421,0x293138,M.window)
    if(detalle){
      paño(m,u,.317,.062,.716,.299,tabla,M.iroko)
      m.box(x+.103*s,1.087,.136,.047,.459,.157,oro,M.metal)
    }
  }
  for(let i=0;i<5;i++){
    const d=i===0 || i===3?.24:.134
    m.box(x,2.741+i*.144,d,2.21+d,.149,d+.227,i===1?lino:piedra,M.marble)
  }
}

function fachada(m,w,detalle){
  const x=ejePuerta,k=w/13.905
  const u=(x-2.978-w/2)/2,anchura=(w/2+x-2.978)*.896
  for(const s of [-1,1]){
    const v=x+2.068*s
    paño(m,v,2.461,.027,1.647,2.842,piedra,M.marble)
    paño(m,v,2.461,.051,1.474,2.68,hierro,M.iroko)
    paño(m,v,2.461,.071,1.347,2.555,0x3c535c,M.window)
    m.box(v,.988,.092,1.83,.151,.22,lino,M.marble)
    if(detalle){
      m.box(v,1.509,.1,1.354,.06,.076,hierro,M.iroko)
      aplique(m,x+s*1.231)
    }
  }
  portada(m,x,detalle)
  vidriera(m,u,3.818,.021,anchura,1.469,2,detalle)
  letreroAbadia(m,u,2.18,.099,anchura*.919,detalle)
  const l=Math.min(4.541,w/2-x+.961)
  m.box(x,5.644,.107,l,.732,.161,tabla,M.iroko)
  letters(m,'Cafetería · Pub',[x,5.667,.196],[1,0],l-.515,.576,piedra)
  if(detalle){
    for(const s of [-1,1])m.box(x+s*(l/2-.121),5.66,.196,.064,.412,.035,oro,M.metal)
    m.box(x,5.259,.114,l,.042,.127,hierro,M.metal)
    const n=x+3.156*k
    paño(m,n,1.946,.069,.235,.293,azul,M.metal)
    letters(m,'28',[n,1.946,.079],[1,0],.204,.187,piedra)
  }
}

const azul=0x364868
function calle(m,w,detalle,base){
  // Los dos portales abren a Instinción. El pub se reconoce desde el
  // extremo de la calle por el vuelo de las vidrieras de la esquina.
  for(const [d,n] of portalesInstincion){
    const u=d-w/2,y=base(u)
    paño(m,u,y+1.527,.043,2.876,3.201,piedra,M.marble)
    paño(m,u,y+1.489,.052,2.596,3.024,tabla,M.iroko)
    for(const s of [-1,1])paño(m,u+s*.507,y+1.357,.066,.961,2.623,0x4c5153,M.window)
    m.box(u,y+3.238,.377,3.107,.203,.763,ladrillo,M.brick)
    letters(m,n,[u,y+2.919,.089],[1,0],.574,.282,piedra)
  }
  for(const d of [4.594,11.01,23.275,29.845,34.116,43.04]){
    const u=d-w/2,y=base(u),an=d>30?2.36:3.766
    paño(m,u,y+1.552,.043,an,3.196,hierro)
    paño(m,u,y+1.473,.082,an-.142,3.096,d===29.845?0x67829c:0xa99e95,M.shutter,[0,0,1,2.681])
    if(detalle)m.box(u,y+3.181,.089,an+.214,.147,.229,tabla,M.metal)
  }
}

function pisos(m,b,city,detalle){
  return volumen(m,b,city,ladrillo,({i,w,wall,low})=>{
    const real=city.survey
    wall(undefined,undefined,low,b.height,ladrillo,M.brick)
    if(w<2.054)return
    const n=Math.max(1,Math.round(w/3.142)),an=w/n
    const largo=real && i===1
    m.box(0,b.height+.05,.052,w,.115,.198,lino,M.marble)
    for(let j=0;j<n;j++){
      const u=(j+.5)*an-w/2,balcon=largo && [1,4,8,11].includes(j)
      const escalera=real && i===2 && j===1
      if(escalera){
        for(let k=0;k<4;k++)reja(m,u,low+1.664+3.057*k,.093,1.183,1.543,lino)
      }
      for(let k=0;k<4;k++){
        const y=low+k*3.057+.071
        const ww=escalera?1.26:Math.min(an*.7,balcon?2.219:1.591),h=balcon?2.359:1.424
        const c=y+(balcon?1.252:1.614),s=(j*7+k*4+i)%11
        paño(m,u,c,.062,ww,h,0x49606b,M.window)
        if(!detalle)continue
        if(!escalera){
          m.box(u,c,.091,.054,h,.059,lino,M.metal)
          const b=s<2?h*.98:s<6?h*.464:.113
          paño(m,u,c+(h-b)/2,.124,ww,b,lino,M.shutter,[0,0,1,b])
        }
        if(balcon){
          m.box(u,y,.398,an-.237,.213,.897,ladrillo,M.brick)
          m.box(u,y+.368,.813,an-.291,.668,.136,ladrillo,M.brick)
          m.box(u,y+1.063,.834,an-.238,.069,.104,hierro,M.metal)
          for(const s of [-1,1])m.box(u+s*(an/2-.199),y+.502,.418,.156,1.047,.852,ladrillo,M.brick)
        }else m.box(u,c-h*.5,.087,ww+.086,.085,.184,lino,M.marble)
      }
    }
  })
}

export function bloqueAbadia(city,b,i){
  const q=contorno(b),f=frente(q,i)
  const y=city.land.base(b.cx,b.cz),calleY=city.land.base(f.x,f.z)
  const base=calleY-y+.127
  b.levels=1
  b.height=base+6.299
  // Las viviendas se quedan detrás del chaflán. Su retranqueo deja
  // una azotea sobre la cafetería, visible desde Manuel Azaña.
  const planta=city.survey?[q[0],q[1],along(q[1],q[2],.902),along(q[4],q[5],.26),...q.slice(5)]:
    [along(q[0],q[1],.454),q[1],q[2],along(q[3],q[2],.454)]
  pisosSobre(city,b,planta,4,12.737,'apartments').modelo=pisos
  b.modelo=(m,b,city,detalle)=>volumen(m,b,city,ladrillo,lado=>{
    const {w,x,z,yaw,low,wall}=lado
    wall(undefined,undefined,low,b.height,ladrillo,M.brick)
    if(w<.435)return
    m.box(0,b.height-.036,.022,w,.116,.094,ladrillo,M.brick)
    if(lado.i===i){
      paño(m,0,base+.186,.019,w,1.231,lino,M.marble)
      m.box(0,base+.831,.051,w,.108,.13,piedra,M.marble)
      m.at(pose(0,base,0),()=>fachada(m,w,detalle))
      if(detalle){
        // Jardineras sobre el chaflán, a los lados del letrero alto.
        for(const [u,r,c] of [[-.265,.358,0x829346],[-.194,.213,0xcb7e76],[.321,.363,0x547653],[.387,.276,0x798456]])
          maceta(m,w*u,b.height,-.691,r,c)
      }
    }else if(city.survey && lado.i===1){
      calle(m,w,detalle,u=>city.land.base(x+Math.cos(yaw)*u,z+Math.sin(yaw)*u)-y)
    }else if(lado.i===(city.survey?3:2)){
      vidriera(m,0,base+3.818,.027,w*.758,1.429,city.survey?1:3,detalle)
      letreroAbadia(m,0,base+2.149,.079,Math.min(w*.832,4.429),detalle)
    }
  })
}
