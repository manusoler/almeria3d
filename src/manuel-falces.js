import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { arboles, isla, plaza, rueda, solado, visita } from './plazas.js'
import { ribbon } from './suelo.js'
import { proyector } from './postales.js'
import { vistaBarrio } from './vistas-barrio.js'

const bronce=0x9d7347,metal=0x34322e,madera=0x754533

// Las aristas del fuelle se van estrechando desde el cristal esmerilado
// hasta el plano del objetivo. El eje óptico local apunta a -Z.
function camara(m){
  m.box(0,-.728,0,1.768,.113,2.117,madera,M.iroko)
  for(const s of [-1,1]){
    m.box(s*.692,-.632,.016,.097,.097,2.069,bronce,M.metal)
    m.box(s*.821,.013,.599,.118,1.647,.206,madera,M.iroko)
    m.tube([s*.857,-.557,.743],[s*.857,-.557,.891],.061,.113,bronce,M.metal)
    m.tube([s*.839,-.629,-.712],[s*.984,-.629,-.712],.12,.12,bronce,M.metal,12)
  }
  m.box(0,0,.761,1.612,1.507,.304,madera,M.iroko)
  m.box(0,0,.938,1.431,1.328,.078,metal,M.metal)
  paño(m,0,0,.98,1.246,1.174,0x6a716e,M.glass)
  letters(m,'MANUEL FALCES',[0,-.664,.992],[1,0],1.265,.146,0xf5cc81)
  const punto=(j,k)=>{
    const r=.706-.203*j/18+(j%2?.052:0)
    return [k===0||k===3?-r:r,k<2?-r:r,.648-.071*j]
  }
  for(let j=0;j<18;j++)for(let k=0;k<4;k++){
    const t=(k+1)%4
    m.quad(punto(j,k),punto(j+1,k),punto(j+1,t),punto(j,t),j%2?0x352a2a:0x56413a,M.cloth)
  }
  m.box(0,.01,-.68,1.264,1.269,.161,madera,M.iroko)
  m.box(0,.012,-.773,1.097,1.097,.05,bronce,M.metal)
  for(const [z,d,r,c] of [[-.787,.32,.377,metal],[-.832,.085,.401,bronce],[-1.065,.076,.409,bronce],
    [-1.132,.134,.355,metal],[-1.229,.063,.389,bronce],[-1.284,.032,.346,metal]])
    m.tube([0,0,z],[0,0,z-d],r,r,c,M.metal,24)
  m.ellipsoid(0,0,-1.31,.298,.298,.079,0x40717c,M.glass,20,8)
  m.ellipsoid(0,0,-1.367,.154,.154,.053,0xfbe9bc,M.light,18,8)
}

function tripode({m,h,prop,soffit}){
  const x=-.895,z=10.677,y=h(x,z),giro=.084
  for(let i=0;i<3;i++){
    const a=2*Math.PI*i/3+giro,u=Math.sin(a),v=-Math.cos(a)
    const l=x+1.414*u,r=z+1.414*v,f=h(l,r)
    m.post(l,f-.027,r,.168,.184,metal,M.metal,12,.138)
    m.tube([l,f+.057,r],[x+.267*u,y+2.722,z+.267*v],.058,.113,bronce,M.metal,10)
    m.tube([x+1.071*u,f*.7+y*.3+.86,z+1.071*v],[x+.277*u,y+2.697,z+.277*v],.115,.133,madera,M.iroko)
    m.tube([x+1.074*u,f*.7+y*.3+.852,z+1.074*v],[x+1.021*u,f*.65+y*.35+.964,z+1.021*v],.135,.135,metal,M.metal)
    // Los dos apoyos por pata siguen su inclinación a la altura de paso.
    prop(l,r,.183,.54)
    prop(x+.943*u,z+.943*v,.239,1.91)
  }
  m.post(x,y+2.625,z,.265,.572,metal,M.metal,20)
  soffit(x,z,1.664,2.178,y+2.633,giro)
  m.at(pose(x,y+3.624,z,giro,.049),()=>camara(m))
}

function pantalla({city,world,m,p,y,a,rect}){
  // En el plano local el lienzo tiene su propio muro junto al Liceo.
  if(!city.survey){
    m.box(0,2.634,.062,7.535,5.863,.351,0xfff1de,M.plaster)
    m.box(0,5.505,.093,7.752,.18,.54,0xc3ab8d,M.ashlar)
    rect(0,.062,7.535,.351,5.52)
  }
  const alto=3.518,z=city.survey?.119:.318
  m.box(0,alto-.178,z,6.858,3.911,.07,0x282425,M.metal)
  const [x,t]=p(0,z+.049)
  proyector(world,[x,y+alto,t],a)
}

function velada(site){
  const {m,p,city,tree}=site
  const borde=[[-5.561,.11],[5.067,.11],[5.116,15.11],[-4.452,15.11]]
  solado(site,borde,0xe5ccab,M.paving,.02,3.069)
  ribbon(site,borde,.174,0xb57b51,M.ashlar,.035,true)
  for(const [x,z] of [[4.175,3.425],[4.032,8.118]]){
    isla(site,rueda(x,z,.729,12),0xa48a61)
    arboles(site,[[x,z,6.712]],'estrecha')
  }
  pantalla(site)
  tripode(site)
  tree(-3.644,13.348,'lamp',4.682)
  tree(3.566,14.465,'lamp',4.239)
  tree(-3.609,5.765,'bench',.881,Math.PI*.5)
  const x=2.553,z=12.386
  const seat=tree(x,z,'bench',.889,-Math.atan2(x,z))
  m.box(4.012,1.281,.352,1.437,.561,.136,0x383633,M.metal)
  letters(m,'PLAZA DE',[4.012,1.394,.435],[1,0],1.225,.133)
  letters(m,'MANUEL FALCES',[4.012,1.192,.435],[1,0],1.295,.179)
  visita(site,'Casco histórico','Falces','La cámara de Manuel Falces',[2.17,4.27],[-.91,10.691],-.163,14.217,
    ['Cámara de fuelle','Plaza Manuel Falces López'])
  if(!seat)return
  seat.neighbourhood='Casco histórico'
  vistaBarrio(city,'Casco histórico',{key:'Proyeccion',description:'Proyección en la plaza Manuel Falces',
    seat,access:p(x-.233,z-1.144),face:p(0,0),pitch:-.212,hour:21.24,
    activityInfo:{group:'culture',icon:'bench',title:'Proyección en la plaza Manuel Falces',
      venue:'Centro Andaluz de la Fotografía',hint:'Siéntate frente al antiguo Liceo para ver ocho postales de Almería.',
      aliases:'fotografía proyector postales cámara CAF cine al aire libre'}})
}

export function plazaFalces(world,b){
  const p=contorno(b),real=world.city.survey,f=frente(p,real?0:1)
  const centro=real?offset(p[0],5.873,0,f.yaw):offset([f.x,f.z],9.976,0,f.yaw)
  const origen=[...centro,f.yaw]
  return plaza(world,{real:origen,local:origen},velada,18,164)
}
