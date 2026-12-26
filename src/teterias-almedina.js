import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { letters } from './lettering.js'
import { arco, maceta, paño, volumen } from './levante-arquitectura.js'
import { table } from './merenderos.js'
import { connectStreet } from './paseos.js'
import { forja, placa, ventana } from './huecos-almedina.js'
import { fincaAlmedina } from './casas-almedina.js'

const cal=0xfffbf4,piedra=0xe6c9a5,oro=0xd6ac60,vidrio=0x46534e
const azul=0x366396,hierro=0x242b2c,caoba=0x513529,granate=0x862a39

function puerta(m,x,y,w,h,c,detalle,abierta=false){
  const u=w/2
  m.box(x,y+h/2,.045,w+.136,h+.059,.119,c,M.iroko)
  for(const s of [-1,1]){
    const a=x+s*u*.487
    paño(m,a,y+h/2,.112,u-.076,h-.126,abierta?0x231e21:vidrio,abierta?M.plaster:M.window)
    if(!detalle)continue
    for(const v of [.076,.777,.947])paño(m,a,y+h*v,.124,u,.042,c,M.iroko)
    m.box(x+.094*s,y+1,.154,.034,.488,.067,oro,M.metal)
    if(abierta)m.box(a,y+h*.848,.122,.138,.26,.038,0xffcb76,M.lamp)
  }
  m.box(x,y-.033,.11,w+.204,.087,.266,piedra,M.ashlar)
}

function banderola(m,x,y,texto,c){
  for(const h of [-1.183,1.183])m.box(x,y+h,.421,.042,.044,.887,hierro,M.metal)
  m.box(x,y,.467,.029,2.382,.62,c,M.cloth)
  for(const s of [-1,1])m.at(pose(x+s*.031,y,.467,-s*Math.PI/2),()=>{
    for(let i=0;i<texto.length;i++)letters(m,texto[i],[0,.881-1.762*i/(texto.length-1),0],[1,0],.532,.239,cal)
  })
}

function carta(m,x,y){
  m.box(x,y,.071,.729,1.179,.092,caoba,M.iroko)
  paño(m,x,y,.123,.662,1.114,0xffebce)
  letters(m,'MENÚ',[x,y+.373,.134],[1,0],.433,.171,granate)
  for(let i=0;i<4;i++){
    const u=y+.182-.167*i
    paño(m,x-.077,u,.133,.379-.054*(i%3),.032,caoba)
    paño(m,x+.21,u,.133,.083,.045,granate)
  }
}

function almenillas(m,w,y){
  const n=Math.floor(w/.387),d=w/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*d-w/2
    for(const s of [-1,1])m.tri([x,y,.127],[x+s*d*.57,y,.127],[x,y-.287,.127],granate,M.plaster,[0,0,1])
  }
}

function baraka(m,b,city,detalle){
  const azotea=7.301,alto=azotea+.85
  return volumen(m,b,city,cal,({i,x,z,w,yaw,low,base,wall})=>{
    wall()
    m.box(0,azotea+.408,0,w,.917,.196,0xb3543c,M.plaster)
    paño(m,0,azotea+.416,.102,w,.926,cal)
    m.box(0,alto,.021,w+.038,.112,.29,piedra,M.marble)
    if(i===4){
      const u=.377
      puerta(m,u,base,1.396,2.257,caoba,detalle)
      arco(m,u,base+2.251,.11,.744,.142,piedra)
      forja(m,u,base+.048,.19,1.412,2.239,detalle)
      if(detalle)banderola(m,-.738,base+3.628,'BARAKA',granate)
      return
    }
    if(i!==b.teteria)return
    const nivel=3.625
    paño(m,0,(low+1.084)/2,.016,w,1.084-low,piedra,M.ashlar,[0,0,3.8,.634])
    m.box(0,1.046,.044,w,.089,.129,piedra,M.plaster)
    const q={curva:false,marco:cal,madera:caoba,detalle}
    for(const s of [-1,0,1]){
      const u=s*3.251,y=.033+s*.174,d=s?1.693:2.661
      if(s)puerta(m,u,y,d,2.91-y,caoba,detalle)
      else{
        for(const lado of [-1,1])puerta(m,lado*.811,.107,1.163,2.76,caoba,detalle,lado<0)
        m.box(0,1.541,.135,.373,2.883,.29,piedra,M.ashlar)
      }
      m.box(u,2.959,.117,d+.33,.138,.336,piedra,M.marble)
      ventana(m,u,nivel,d,2.437,q,1,true)
      if(detalle && s){
        maceta(m,u+s*.981,y-.071,.409,.248,s<0?0xc44066:cal)
        banderola(m,s*(w/2-.157),5.381,s<0?'RESTAURANTE':'TETERÍA',granate)
      }
    }
    for(const [x,texto,ancho] of [[-3.257,'RESTAURANTE',2.499],[0,'ALMEDINA BARAKA',3.786],[3.307,'TETERÍA',2.091],[4.606,'27',.367]])
      letters(m,texto,[x,3.248,.102],[1,0],ancho,.316,0x56303a)
    if(!detalle)return
    carta(m,4.608,1.864)
    almenillas(m,w,7.982)
    for(const s of [-1,1]){
      const x=s*1.584
      m.box(x,4.978,.216,.038,2.804,.041,hierro,M.metal)
      m.box(x,6.369,.122,.042,.045,.243,hierro,M.metal)
      m.box(s*2.013,2.329,.098,.126,.292,.164,0xffdfa0,M.lamp)
    }
    forja(m,0,6.225,.214,3.213,.292,true)
    // La azotea mira a la torre del Saliente. Todas las mesas quedan
    // dentro del primer cuerpo de la parcela, antes del quiebro del fondo.
    m.at(pose(0,azotea+.005,-2.066,0),()=>{
      for(let j=0;j<4;j++)m.at(pose(2.211*(j-1.5),0,0,.044*(j-2)),()=>table(m,azul,0,1,j%2?cal:azul))
    })
  },azotea,0xcd9576)
}

function arcoTeteria(m,x,y,w,h,c,detalle,entrada){
  const r=w/2
  if(entrada)puerta(m,x,y,w,h,azul,detalle,true)
  else paño(m,x,y+h/2,.03,w,h,vidrio,M.window)
  for(const s of [-1,1])m.box(x+s*(r+.069),y+h/2,.066,.138,h,.152,c,M.plaster)
  arco(m,x,y+h,.11,r,.133,c,detalle?14:7)
  const p=t=>[x+Math.cos(t)*r,y+h+Math.sin(t)*r,.042]
  for(let i=0;i<12;i++){
    const t=i*Math.PI/12
    m.tri(p(t),p(t+Math.PI/12),[x,y+h,.042],vidrio,M.glass)
    if(detalle && i%2 && i!==1 && i!==11)m.tube([x,y+h,.146],p(t),.016,.016,hierro,M.metal,4)
  }
  if(!entrada)forja(m,x,y+.026,.199,w,h,detalle)
}

function almedina(m,b,city,detalle){
  const top=b.height
  return volumen(m,b,city,cal,({i,x,z,w,yaw,base,low,wall})=>{
    wall()
    const principal=i===b.teteria,paz=i===1
    const n=paz?5:3,paso=w/n
    if(i===3)return
    const q={curva:false,marco:azul,madera:azul,detalle}
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*paso
      const nivel=city.land.base(...offset([x,z],u,.266,yaw))-city.land.base(...b.datum)
      const puerta=principal && j===1
      arcoTeteria(m,u,nivel+(puerta?.02:.584),puerta?1.421:1.168,puerta?2.104:1.532,
        principal?azul:0xeadcc4,detalle,puerta)
      ventana(m,u,3.403,1.069,2.028,q,j+1,true)
      if(detalle && !puerta && (principal || paz && j%2===0))maceta(m,u,nivel-.081,.37,.226,0xe03153)
    }
    for(const nivel of [3.242,top-.25])m.box(0,nivel,.077,w+.068,.167,.283,piedra,M.marble)
    m.box(0,top-.037,.044,w,.086,.173,azul,M.plaster)
    if(!detalle)return
    if(paz){
      placa(m,w/2-.859,2.844,'Paz')
      carta(m,w/2-.446,1.326)
      m.at(pose(.419,0,0,0),()=>letreroTe(m))
    }
    if(principal){
      placa(m,-w/2+.655,3.988,'Clavel')
      placa(m,-1.043,1.958,'2',true)
      letters(m,'TETERÍA ALMEDINA',[0,3.037,.181],[1,0],3.496,.273,azul)
    }
  },top,0xe1b898)
}

function letreroTe(m){
  m.box(0,3.991,.517,.059,.067,1.111,hierro,M.metal)
  m.box(0,3.327,.566,.065,1.198,.867,0x836039,M.iroko)
  for(const s of [-1,1])m.at(pose(s*.048,3.327,.566,s*Math.PI/2),()=>{
    m.ellipsoid(0,.153,0,.189,.119,.039,oro,M.metal,8,4)
    m.box(0,.28,.014,.194,.039,.037,oro,M.metal)
    m.tube([.108,.145,.018],[.296,.302,.018],.069,.023,oro,M.metal,6)
    letters(m,'TETERÍA',[0,-.116,0],[1,0],.749,.186,cal)
    letters(m,'ALMEDINA',[0,-.311,0],[1,0],.733,.191,cal)
  })
}

function mirador(m,b,city,detalle){
  return volumen(m,b,city,cal,({i,w,base,wall})=>{
    wall()
    m.box(0,b.height-.073,.058,w+.067,.153,.279,piedra,M.ashlar)
    if(i!==b.teteria){
      if(i===1)for(const x of [-2,0,2])arcoTeteria(m,x,base+.684,1.036,1.418,piedra,detalle)
      return
    }
    puerta(m,0,base,1.303,2.334,botella,detalle,true)
    for(const s of [-1,1])puerta(m,s*1.433,base+.277,1.346,2.02,botella,detalle)
    m.box(0,base+2.787,.153,w-.094,.607,.273,botella,M.iroko)
    letters(m,'MIRADOR DE LA ALCAZABA',[0,base+2.781,.294],[1,0],w-.436,.393,cal)
    if(detalle)carta(m,-w/2+.287,base+1.473)
  })
}
const botella=0x29605b

export function teteriasAlmedina(city){
  if(!city.land.ascent)return
  for(const [x,z,nombre,modelo,altura] of [
    [-527.21,10.98,'Almedina Baraka',baraka,8.205],
    [-466.8,77.49,'Almedina Teashop',almedina,7.168],
    [-536.78,23.98,'Mirador de La Alcazaba',mirador,3.771]
  ]){
    const f=fincaAlmedina(city,x,z)
    const local=f?.b.facades?.get(f.i)?.find(t=>t.title===nombre)
    if(!local)continue
    const {b,i,yaw}=f,p=(u,v)=>offset([x,z],u,v,yaw)
    const h=city.land.base(x,z)
    b.teteria=i
    b.height=altura+h-city.land.base(b.cx,b.cz)
    // Solo el alzado usa el origen de la puerta. La ficha de parcela
    // conserva el centro original y su relación con el callejero.
    const fachada={...b,datum:[x,z],height:altura}
    b.modelo=(m,edificio,city,detalle)=>modelo(m,fachada,city,detalle)
    if(modelo===baraka){
      local.aliases='Tetería Almedina Baraka Joaquín Santiesteban'
      local.arrival={access:p(-.857,1.981),face:p(-.812,.141),pitch:-.234,carAccess:[-527,5.11]}
      connectStreet(city,local.arrival)
      for(const s of [-1,1])city.fixture(p(s*2.013,.533),h+2.339,1.612)
    }else if(modelo===almedina){
      local.aliases='Tetería Almedina Clavel'
      local.arrival={access:p(.369,1.317),face:local.face,pitch:-.152,carAccess:[-468.38,80.11]}
      connectStreet(city,local.arrival)
      city.fixture(p(0,.51),h+2.216,1.873)
    }else city.fixture(p(0,.53),h+2.377,1.574)
  }
}
