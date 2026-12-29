import { arbol } from './arbolado.js'
import { fortBelt } from './fortress-plan.js'
import { letters } from './lettering.js'
import { contorno, cuarterones, frente, paño, reja } from './levante-arquitectura.js'
import { offset, pose, random } from './math.js'
import { M } from './mesh.js'
import { oculo } from './portadas.js'
import { palm } from './props.js'
import { districtRooms, registerRoom } from './rooms.js'
import { walkLevel } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfffaeb,arenisca=0xd8b387,sillar=0xb99877,blanco=0xf5ebd7
const nogal=0x5c3626,miel=0xc19d63,forja=0x3c3935,azul=0x265173
const paso=3.517,galeria=2.691,alto=5.216
const ancho=paso*2.5,fondo=paso*3.5,w=ancho+galeria,d=fondo+galeria

function columna(m){
  for(const [y,h,r,c] of [[.147,.294,.622,sillar],[.339,.111,.561,arenisca],
    [2.905,.126,.461,arenisca],[3.017,.108,.581,sillar]])
    m.box(0,y,0,r,h,r,c,M.ashlar)
  m.post(0,.387,0,2.526,.218,arenisca,M.ashlar,10,.171)
  for(const y of [.465,2.75])m.post(0,y,0,.112,.245,sillar,M.marble,10)
}

function arcada(m){
  const n=14,r=paso/2-.186,luz=3.045
  const p=(j,dr,z)=>{
    const a=j*Math.PI/n
    return [Math.cos(a)*(r+dr),luz+(r+dr)*Math.sin(a),z]
  }
  for(let j=0;j<n;j++){
    m.quad(p(j,0,.159),p(j,0,-.159),p(j+1,0,-.159),p(j+1,0,.159),sillar,M.ashlar)
    for(const s of [-1,1]){
      const a=p(j,0,s*.158),b=p(j+1,0,s*.158)
      m.quad(a,b,[b[0],alto,b[2]],[a[0],alto,a[2]],cal,M.plaster,[0,0,.114,.551],[0,0,s])
      const q=(j,t)=>p(j,t,s*.178)
      m.quad(q(j+.015,0),q(j+.982,0),q(j+.982,.183),q(j+.015,.183),
        j%3?sillar:arenisca,M.ashlar,[0,0,.218,.153],[0,0,s])
    }
  }
  for(const s of [-1,1])m.box(s*(r+.093),(alto+luz)/2,0,.186,alto-luz,.314,cal,M.plaster)
  m.box(0,alto,.018,paso,.163,.436,arenisca,M.ashlar)
}

function azulejos(m,x){
  paño(m,x,.637,.032,paso,1.173,blanco,M.tile,[0,0,1.78,.619])
  for(const y of [.156,1.124])paño(m,x,y,.048,paso,.088,azul,M.marble)
  for(let j=0;j<8;j++){
    const u=x+(j-3.5)*paso/8
    for(const c of [-1,1]){
      const r=c<0?.133:.069
      const p=(dx,dy)=>[u+dx,.622+dy,.057+c*.004]
      m.quad(p(-r,0),p(0,-r),p(r,0),p(0,r),c<0?azul:miel,M.plaster)
    }
  }
}

// Cada galería tiene un paño de arcos, otro de huecos hacia el patio
// y un alero que se apoya en los travesaños oscuros de madera.
function crujia(m,r,techo,n,giro,lado,salida){
  const punto=(x,z)=>offset([0,0],x,z-lado,giro)
  const [u,v]=punto(0,0)
  const frame=pose(u,0,v,giro)
  m.at(frame,()=>{
    m.box(0,alto/2,-galeria-.052,paso*n+2*galeria,alto,.106,cal,M.plaster)
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*paso
      m.at(pose(x,0,0),()=>arcada(m))
      m.at(pose(x-paso/2,0,0),()=>columna(m))
      r.block(...punto(x-paso/2,0),.626,.626,3.124)
      m.at(pose(x,0,-galeria),()=>{
        azulejos(m,0)
        if(salida && i===(n-1)/2){
          cuarterones(m,0,.012,.088,2.068,2.643,nogal,true)
          oculo(m,0,2.65,.084,1.026,arenisca,forja,true,true)
          paño(m,0,2.883,.225,1.155,.348,azul)
          letters(m,'SALIDA',[0,2.894,.238],[1,0],1.061,.217,blanco)
        }else{
          m.box(0,2.38,.043,1.623,2.674,.093,arenisca,M.ashlar)
          paño(m,0,2.38,.103,1.291,2.391,0x35485a,M.window)
          reja(m,0,2.378,.172,1.294,2.391,forja)
        }
        if(i%2===0){
          m.box(1.364,2.952,.153,.177,.307,.198,0xffddb4,M.lamp)
          for(const y of [2.78,3.127])m.box(1.364,y,.147,.253,.057,.291,forja,M.metal)
        }
      })
    }
    for(const s of [-1,1])azulejosEsquina(m,s,n)
  })
  techo.at(frame,()=>{
    const len=paso*n+(n===5?2*galeria:0)
    techo.box(0,alto-.128,-galeria/2,len,.237,galeria,nogal,M.iroko)
    for(let i=0;i<n*6;i++)techo.box((i+.5-n*3)*paso/6,alto-.336,-galeria/2,.132,.178,galeria,0x4d3023,M.iroko)
  })
}

function azulejosEsquina(m,s,n){
  m.at(pose(s*(paso*n/2+galeria/2),0,-galeria-.013),()=>azulejos(m,0))
}

function jardin(m,r){
  const azar=random(291209)
  for(const s of [-1,1]){
    for(let j=-2;j<=2;j++){
      const x=s*(ancho-1.397),z=j*paso
      m.at(pose(x,0,z),()=>{
        m.box(0,.035,0,1.367,.078,1.521,0xefecdb,M.marble)
        m.box(0,.074,0,1.165,.029,1.315,0x776047,M.dirt)
        arbol(m,{x,z,copa:'naranjo',height:3.721+azar()*.597,anchoCopa:1.324},azar,true)
      })
      r.block(x,z,.614,.614,3.657)
    }
    for(const t of [-1,1]){
      const x=s*(w-.592),z=t*paso*1.5
      m.at(pose(x,0,z,s*Math.PI/2),()=>{
        for(const y of [.479,.916])m.box(0,y,y>.6?-.211:0,1.99,.124,y>.6?.098:.513,nogal,M.iroko)
        for(const dir of [-1,1]){
          m.box(dir*.837,.238,0,.084,.484,.437,forja,M.metal)
          m.box(dir*.837,.645,-.19,.079,.591,.084,forja,M.metal)
        }
      })
      r.block(x,z,.589,2.017,1.081)
    }
  }
  m.post(0,.016,0,.136,.801,blanco,M.ashlar,12)
  m.post(0,.152,0,.016,.687,0x674534,M.dirt,12)
  palm(m,7.823,azar,true)
  r.block(0,0,1.352,1.352,8)
}

// Se dibuja solo el perfil que asoma por encima de la galería. Usar
// la misma cota del cerro y los mismos lienzos que se ven desde la calle
// evita cargar toda La Almedina al entrar. No hay colisiones en el fondo.
function perfil(m,r,city){
  const arena=0xe0b989
  const p=(x,z)=>[...r.local(x,z),city.land.base(x,z)-r.y]
  const [u,v,h]=city.survey?p(-816.883,-164.382):p(-784,-134)
  const muro=city.survey?[fortBelt[0],...fortBelt.slice(18).reverse()]:
    [[-844,-110],[-782,-79],[-724,-40],[-641,-31],[-592,-10]]
  const cima=muro.map(([x,z])=>p(x,z))
  for(let i=0;i<cima.length;i++){
    const [x,z,y]=cima[i]
    if(i===0)m.post(x,y-8,z,25,7,arenisca,M.stone,12,6.52)
    else m.box(x,y+3,z,9,18,9,arena,M.ashlar)
    if(i){
      const [a,b,t]=cima[i-1]
      m.quad([a,t-12,b],[x,y-12,z],[x,y+8.6,z],[a,t+8.6,b],arena,M.ashlar,[0,0,9,4])
    }
  }
  m.box(u,h+5,v,14.16,25.76,11.46,cal,M.ashlar)
  for(let j=-4;j<=4;j++)m.box(u+j*1.573,h+18.28,v+5.252,1.103,.94,1.023,cal,M.ashlar)
  // Una cuadrícula abierta al sur recoge la ladera bajo el castillo.
  let previa
  for(let j=0;j<=15;j++){
    const fila=[]
    for(let i=0;i<=24;i++){
      const x=-171+16*i,z=-62-j*21
      const y=city.land.base(...r.point(x,z))-r.y
      fila.push([x,y,z])
      if(i && j)m.quad(previa[i-1],previa[i],fila[i],fila[i-1],sillar,M.cliff,[0,0,1.87,2.1])
    }
    previa=fila
  }
  // Azoteas de las manzanas de La Almedina, con sus huecos en sombra.
  for(const [x,z,w,h,col] of [[-26,-51,12,16,arenisca],[-13,-39,14,12,0xe8c897],
    [.3,-53,8,10,cal],[13,-46,16,11,0xf4ddaf],[38,-42,17,9,blanco]]){
    m.box(x,h/2,z,w,h,7,col,M.plaster)
    m.box(x,h,z,w+.14,.26,7.37,cal,M.plaster)
    const n=Math.floor(w/3.15)
    for(let i=0;i<n;i++)for(let j=0;j<2;j++)
      paño(m,x+(i-(n-1)*.5)*w/n,h-1.885-j*3.12,z+3.516,1.364,1.826,0x35485a,M.window)
  }
}

function patio(m,r,techo){
  m.box(0,-.148,0,w*2,.294,d*2,0xc1b7a3,M.paving)
  for(const s of [-1,1]){
    m.box(s*(w-galeria*.5),0,0,galeria+.565,.014,2*d,blanco,M.tile)
    m.box(0,0,s*(d-galeria*.5),2*ancho,.013,galeria+.565,blanco,M.tile)
    m.box(0,.009,s*3.585,ancho*2,.011,.217,sillar,M.ashlar)
    m.box(s*3.585,.009,0,.217,.011,2*fondo,sillar,M.ashlar)
  }
  crujia(m,r,techo,5,0,fondo,false)
  crujia(m,r,techo,7,Math.PI/2,ancho,false)
  crujia(m,r,techo,5,Math.PI,fondo,true)
  crujia(m,r,techo,7,-Math.PI/2,ancho,false)
  jardin(m,r)
}

export function patioNaranjos(city,b){
  const {x,z,yaw}=frente(contorno(b),city.survey?2:0)
  const nombre='Patio de los Naranjos',barrio='Casco histórico'
  const umbral=city.survey?.861:1.748
  const acceso=offset([x,z],0,umbral,yaw),origen=offset([x,z],0,-d,yaw)
  const id=districtRooms.naranjos,calle=city.survey?'General Luque':'la calle de la Unión'
  const puerta={key:'PortalDefensa',description:nombre+' · '+calle,access:acceso,face:[x,z],
    roomId:id,hour:11.697,pitch:-.285,aliases:['Cuartel de la Misericordia','Patio de Defensa']}
  if(!vistaBarrio(city,barrio,puerta))return
  registerRoom(city,id,[...origen,1,yaw],walkLevel(city,...acceso),{
    openSky:true,name:nombre,label:'Los Naranjos',title:'Patio de Defensa',aliases:'Misericordia General Luque cuartel Almedina',
    doors:[[0,d+umbral,2.4]],exitDistance:city.survey?0:.867,w,d,h:11.1,
    entry:[0,d-1.227,-.035,-.102],exit:[0,d-.264],exitAt:(u,v)=>v>d-1.343 && Math.abs(u)<1.198?0:null,
    exitLabels:['Salir a '+calle],hint:'Pasea bajo los arcos y rodea la palmera para ver los naranjos.',
    draw(m,r,techo){
      patio(m,r,techo)
      perfil(techo,r,city)
    }
  })
}
