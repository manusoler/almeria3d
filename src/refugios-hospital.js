import { M } from './mesh.js'
import { pose } from './math.js'
import { paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'

const gres=0x48839c,esmalte=0xe6e1d3,hierro=0x313235,niquel=0xa8aba5,blanco=0xfff9e9
const lona=0xcfbc97

// Alicatado azul rematado por un listel blanco y una repisa corrida.
function azulejos(m,x,z,a,w){
  m.at(pose(x,0,z,a),()=>{
    paño(m,0,.961,.014,w,1.922,gres,M.marble,[0,0,w/3,.61])
    const n=Math.round(w/.192)
    for(let i=1;i<n;i++)paño(m,(i/n-.5)*w,.961,.023,.006,1.918,0xbbd8d1,M.marble)
    for(let i=1;i<10;i++)paño(m,0,.192*i,.025,w,.006,0xbbd8d1,M.marble)
    m.box(0,1.902,.022,w,.077,.081,esmalte,M.marble)
    m.box(0,.919,.184,w,.092,.427,esmalte,M.marble)
    paño(m,0,.078,.04,w,.156,0x275474,M.marble)
  })
}

function bandeja(m,x,y,z){
  m.box(x,y,z,.649,.033,.403,niquel,M.chrome)
  for(const s of [-1,1]){
    m.box(x+s*.311,y+.028,z,.021,.047,.407,niquel,M.metal)
    m.box(x,y+.028,z+s*.195,.649,.047,.014,niquel,M.metal)
    m.tube([x-.236,y+.029,z+s*.063],[x+.094,y+.029,z-s*.016],.009,.008,hierro,M.metal,6)
    m.post(x-.199,y+.026,z+s*.061,.015,.029,niquel,M.chrome,9)
  }
  m.post(x+.211,y+.017,z,.081,.082,esmalte,M.metal,12)
  m.post(x+.211,y+.099,z,.003,.068,0x918b7c,M.metal,12)
}

function botiquin(m,x,z,n){
  for(let i=0;i<n;i++){
    const u=x+i*.231,h=(i%3)*.033
    m.post(u,.963,z,.149+h,.061,0x784728,M.glass,9)
    m.post(u,1.112+h,z,.032,.061,0x67351f,M.glass,9,.029)
    m.post(u,1.144+h,z,.049,.029,0xc0ad83,M.plaster,8)
    paño(m,u,1.035,z+.061,.097,.083,blanco,M.plaster)
  }
}

function camilla(m,x,z,operar){
  m.at(pose(x,0,z,0),()=>{
    const h=operar?.749:.531
    m.box(0,h,0,1.913,.06,.747,hierro,M.metal)
    m.box(0,h+.075,0,1.87,.112,.709,operar?lona:esmalte,M.cloth)
    m.ellipsoid(-.749,h+.166,0,.188,.071,.326,blanco,M.linen,10,5)
    if(!operar)m.box(.277,h+.138,0,1.361,.068,.723,0x75837a,M.cloth)
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        const u=.854*s,v=.318*t
        m.post(u,.108,v,h-.082,.027,esmalte,M.metal,7)
        if(!operar)m.post(u,h,v,.499,.024,esmalte,M.metal,7)
        m.tube([u,.063,v-.028],[u,.063,v+.028],.059,.059,hierro,M.rubber,9)
      }
      m.box(s*.854,.219,0,.046,.039,.672,esmalte,M.metal)
      m.box(0,.314,s*.318,1.68,.04,.046,esmalte,M.metal)
      if(!operar){
        m.box(s*.854,h+.501,0,.049,.042,.679,esmalte,M.metal)
        for(let i=-1;i<=1;i++)m.post(s*.854,h+.121,i*.149,.374,.013,esmalte,M.metal,6)
      }
    }
    if(!operar)return
    m.tube([-.268,.265,.279],[.648,.732,.279],.027,.027,niquel,M.chrome,7)
    m.tube([.727,.621,.321],[.727,.621,.499],.022,.021,niquel,M.chrome,7)
    for(let i=0;i<12;i++){
      const p=a=>[.727+.136*Math.sin(a),.621+.136*Math.cos(a),.493]
      const a=i*Math.PI/6
      m.tube(p(a),p(a+Math.PI/6),.012,.012,hierro,M.metal,5,false)
      if(i%4===0)m.tube(p(a),[.727,.621,.493],.009,.009,hierro,M.metal,5,false)
    }
  })
}

function foco(m){
  m.post(-.68,2.52,-.65,.406,.049,hierro,M.metal)
  m.tube([-.68,2.572,-.65],[.24,2.369,-.141],.032,.032,niquel,M.chrome)
  m.tube([.24,2.369,-.141],[.24,2.176,-.141],.04,.04,niquel,M.metal)
  m.at(pose(.24,2.071,-.141,0,-.331,.162),()=>{
    m.post(0,0,0,.187,.322,esmalte,M.metal,16,.146)
    m.post(0,-.014,0,.027,.324,niquel,M.chrome,16)
    m.post(0,-.055,0,.04,.306,0xffedbf,M.light,16,.296)
    for(let i=0;i<6;i++)m.post(.184*Math.cos(i*Math.PI/3),-.068,.184*Math.sin(i*Math.PI/3),
      .018,.059,0xe3aa68,M.chrome,10)
  })
}

function equipo(m,x,z){
  m.post(x,.014,z,.797,.192,0x275855,M.metal,13)
  m.ellipsoid(x,.818,z,.192,.133,.192,0x275855,M.metal,12,5)
  m.post(x,.92,z,.297,.035,0xb68b52,M.metal,8)
  m.post(x,.066,z,.039,.196,hierro,M.metal,13)
  m.post(x,.721,z,.061,.195,hierro,M.metal,13)
  m.tube([x,1.193,z],[x,1.193,z+.099],.106,.106,hierro,M.metal,13)
  m.tube([x,1.193,z+.1],[x,1.193,z+.109],.09,.09,esmalte,M.plaster,13)
  m.tube([x,1.193,z+.119],[x+.028,1.243,z+.119],.007,.006,hierro,M.metal,5)
  const p=t=>[x-.194+.188*Math.cos(t),.653+.426*Math.sin(t),z+.033]
  for(let i=0;i<14;i++)m.tube(p(i*.42),p((i+1)*.42),.016,.016,hierro,M.rubber,6,false)
  m.tube(p(0),[x,1.024,z],.016,.016,hierro,M.rubber,6)
}

export function hospital(m,bloque,operar){
  azulejos(m,0,-2.015,0,6)
  bloque(0,-1.827,6,.391,.967)
  for(const s of [-1,1]){
    azulejos(m,s*2.983,0,s*Math.PI/2,4.027)
    bloque(s*2.811,0,.39,4.027,.967)
  }
  paño(m,0,1.474,-1.96,2.06,.542,esmalte,M.metal)
  letters(m,operar?'QUIRÓFANO':'ENFERMERÍA',[0,1.486,-1.944],[1,0],1.861,.325,0x254557)
  botiquin(m,-2.239,-1.768,5)
  botiquin(m,1.436,-1.771,3)
  bandeja(m,.633,.981,-1.781)
  if(operar){
    camilla(m,0,-.132,true)
    bloque(0,-.067,1.921,.897,.936)
    equipo(m,1.711,.398)
    bloque(1.634,.398,.596,.442,1.31)
    foco(m)
    const x=-1.674,z=.545
    m.post(x,0,z,.923,.034,niquel,M.chrome)
    m.post(x,0,z,.055,.209,hierro,M.metal,10)
    bandeja(m,x,.926,z)
    bloque(x,z,.651,.406,1.04)
  }else{
    for(const s of [-1,1]){
      const x=s*1.65
      m.at(pose(x,0,-.424,-Math.PI/2),()=>camilla(m,0,0,false))
      bloque(x,-.424,.754,1.932,1.047)
    }
    equipo(m,-.151,-1.172)
    bloque(-.248,-1.172,.595,.415,1.31)
  }
}
