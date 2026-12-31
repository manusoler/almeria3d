import { salaDeportiva } from './deporte-sala.js'
import { puertaBrutus } from './frentes-brutus.js'
import { karaoke, microfono } from './karaoke.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'

const w=2.978,d=6.639,alto=microfono.nivel,h=alto*2,puerta=puertaBrutus
const negro=0x201c24,rojo=0xf43854,verde=0x43f4bd,madera=0x935334,cuero=0x345550
const cal=0xfff6df,ambar=0xffcb70,laton=0xd4a365,plata=0xb3ada3,gris=0x424748,azul=0x4ea6f2
const texto=(m,s,x,y,z,w,h,color=cal)=>letters(m,s,[x,y,z],[1,0],w,h,color,null,M.backlit)
const lado=1.073,paso=.32,total=18,fondo=total*paso*.5,subida=alto/total

function nivel(u,v,piso){
  if(u>lado && v>-fondo && v<fondo)return (Math.floor((fondo-v)/paso)+1)*subida
  return piso>alto*.5?alto:0
}

function escaleras(m,r){
  const ancho=w-lado,x=lado+ancho/2
  // El forjado superior deja abierto el hueco de la escalera. Desde
  // abajo se entra por el extremo sur y desde arriba por el norte.
  const placa=(u,v,a,b)=>{
    m.box(u,alto-.08,v,a,.156,b,negro,M.plaster)
    m.floor(u,alto,v,a,b,0x4c494a,M.tile,[0,0,a*.6,b*.6])
  }
  placa((lado-w)/2,0,w+lado,2*d)
  for(const s of [-1,1])placa(x,s*(fondo+d)/2,ancho,d-fondo)
  for(let i=0;i<total;i++){
    const z=fondo-(i+.5)*paso,y=subida*(i+1)
    m.box(x,y*.5,z,ancho,y,paso,0x4b3b38,M.iroko)
    m.box(x,y-.035,z+.151,ancho,.036,.016,ambar,M.backlit)
    if(i%3===0)m.box(w-.083,y+.267,z,.074,.119,.201,cal,M.lamp)
  }
  m.box(lado,alto/2-.063,0,.147,alto-.126,2*fondo,0x502e34,M.iroko)
  r.block(lado,0,.144,2*fondo,alto+1.013)
  const baranda=(x,z,a)=>{
    m.at(pose(x,alto,z,a),()=>{
      const l=a?fondo*2:ancho,n=a?22:8
      for(let j=0;j<=n;j++)m.post((j/n-.5)*l,0,0,.987,.024,negro,M.metal,5)
      m.box(0,.993,0,l+.097,.074,.094,laton,M.metal)
    })
  }
  baranda(lado,0,Math.PI/2)
  baranda(x,fondo,0)
  r.storey=alto
  r.block(x,fondo,ancho,.092,1.017)
  r.storey=0
  r.block(x,-fondo,ancho,.07,alto)
  m.at(pose(lado,0,0,Math.PI*.5),()=>{
    texto(m,'KARAOKE',2.03,1.812,.092,1.324,.247,verde)
    for(const s of [-1,1])m.tube([2.162,2.273,.105],[2.013+s*.167,2.273-s*.149,.105],.024,.024,cal,M.lamp,5)
  })
  r.storey=null
}

function barra(m,r){
  const z=-4.742
  r.block(0,z,5.463,.824,1.17)
  r.block(0,-d+.238,2*w,.498,2.612)
  m.box(0,.537,z,5.259,1.074,.747,0x612c29,M.iroko)
  m.box(0,1.106,z,5.426,.129,.824,negro,M.marble)
  m.box(0,1.01,z+.374,5.249,.055,.024,rojo,M.lamp)
  for(let j=-13;j<=13;j++)m.box(.189*j,.479,z+.376,.027,.878,.027,laton,M.metal)
  m.box(0,1.227,-d+.083,5.744,2.451,.165,0x671621,M.iroko)
  for(let k=0;k<3;k++){
    const y=.891+.537*k
    m.box(0,y,-d+.28,5.64,.073,.424,negro,M.metal)
    m.box(0,y+.024,-d+.502,5.62,.06,.021,rojo,M.lamp)
    for(let i=-11;i<12;i++){
      if(k && Math.abs(i)<6)continue
      const x=.236*i,c=[0x88354c,0x7e4527,0x418c73,0x767189,0x952536][(13+i+k)%5]
      const b=.197+.022*((i+15*k+15)%4)
      m.post(x,y+.04,-d+.314,b,.066,c,M.glass,7)
      m.post(x,y+.074,-d+.314,.108,.068,cal,M.paint,7)
      m.post(x,y+.04+b,-d+.314,.147,.055,c,M.glass,7,.023)
    }
  }
  m.box(0,1.962,-d+.299,2.467,1.136,.418,negro,M.metal)
  texto(m,'BRUTUS',0,2.003,-d+.534,2.16,.592,rojo)
  texto(m,'CLUB',0,1.572,-d+.534,.937,.224,cal)
  for(const x of [-1.838,-.632,.576,1.812]){
    const v=z+.98
    m.post(x,0,v,.052,.283,negro,M.metal,10)
    m.post(x,.051,v,.666,.056,laton,M.chrome,8)
    m.post(x,.68,v,.131,.239,0x9c303c,M.cloth,9)
    r.block(x,v,.522,.522,.811)
  }
  r.person(-.895,z-.877,Math.PI,12)
  r.person(-1.599,-3.067,.538,6)
  // La iluminación roja enmarca la puerta bajo el cartel de salida.
  m.box(puerta,1.193,d-.051,1.965,2.388,.11,negro,M.metal)
  for(const s of [-1,1]){
    m.box(puerta+s*.447,1.153,d-.13,.797,2.221,.056,gris,M.window)
    m.box(puerta+s*.08,1.147,d-.17,.048,.563,.064,plata,M.metal)
    m.box(puerta+s*.859,1.189,d-.164,.036,2.377,.031,rojo,M.lamp)
    m.box(s*(w-.065),2.72,0,.043,.039,2*d,rojo,M.backlit)
  }
  letters(m,'SALIDA',[puerta,2.58,d-.069],[-1,0],1.192,.229,verde,null,M.backlit)
  r.block(puerta,d-.099,1.984,.199,2.406)
  m.at(pose(-w,0,0,-Math.PI/2),()=>{
    for(const x of [-1.761,0,1.761]){
      m.box(x,1.531,.052,1.283,1.664,.123,laton,M.metal)
      m.box(x,1.531,.113,1.184,1.569,.077,negro)
      for(let j=-3;j<=3;j++)m.box(x+.136*j,1.521,.167,.079,.257+Math.cos(j*x+.477)**2*.651,.053,j%3?rojo:ambar,M.backlit)
    }
  })
}

function mesa(m,r,z){
  const x=-1.884
  m.box(x,.044,z,.418,.091,.533,negro,M.metal)
  m.box(x,.414,z,.144,.826,.151,laton,M.metal)
  m.box(x,.792,z,.853,.083,1.184,0xc89468,M.iroko)
  m.post(x,.838,z,.141,.091,negro,M.metal,8)
  m.post(x,.981,z,.017,.067,ambar,M.lamp,8)
  r.block(x,z,.872,1.19,.998)
  m.box(-1.066,.432,z,.573,.147,.724,cuero,M.cloth)
  for(const s of [-1,1]){
    m.box(-1.066,.548,z+s*.331,.598,.279,.087,cuero,M.cloth)
    for(const i of [-1,1])m.post(-1.066+.213*i,0,z+s*.269,.429,.027,negro,M.metal,5)
  }
  m.box(-.814,.718,z,.089,.581,.723,cuero,M.cloth)
  r.block(-1.066,z,.627,.789,1.029)
}

function lampara(m,z){
  const x=-.393
  m.post(x,2.874,z,.307,.041,laton,M.metal,7)
  m.post(x,2.859,z,.066,.551,laton,M.metal,19)
  for(let i=0;i<18;i++){
    const a=2*i*Math.PI/18
    const u=x+.448*Math.sin(a),v=z+.448*Math.cos(a),b=2.669-(i%3)*.06
    m.post(u,b,v,2.879-b,.061,i%2?verde:0x208877,M.backlit,5)
    m.post(u,b-.11,v,.125,.007,verde,M.lamp,5,.063)
  }
  m.post(x,2.525,z,.361,.226,0x32b289,M.lamp,11,.162)
}

function pantalla(m){
  const z=-d+.142
  m.box(0,1.992,z-.073,3.98,1.812,.156,negro,M.metal)
  paño(m,0,1.992,z+.018,3.812,1.661,0x162f52,M.backlit)
  paño(m,0,1.389,z+.022,3.811,.446,azul,M.backlit)
  m.tube([1.173,2.306,z+.022],[1.173,2.306,z+.041],.293,.293,ambar,M.lamp,20)
  for(let j=-9;j<=9;j++){
    const x=j*.194,b=.183+.192*Math.cos(j*.991)**2
    paño(m,x,1.583+b/2,z+.053,.199,b,0x151b38)
    for(const y of [1.681,1.743])if(j%3)paño(m,x+.032,y,z+.069,.063,.029,ambar,M.backlit)
    if(j%2)paño(m,x,1.443,z+.067,.063,.049+j*j*.0016,verde,M.backlit)
  }
  texto(m,'BRUTUS',-.382,2.429,z+.073,2.062,.422,cal)
  texto(m,'KARAOKE',-.382,2.064,z+.073,1.63,.199,verde)
}

function salon(m,r){
  pantalla(m)
  const x=microfono.u,z=microfono.v+.237
  m.post(x,0,z,.037,.231,negro,M.metal,12)
  m.post(x,.032,z,1.359,.022,plata,M.metal,7)
  for(const y of [.387,.952,1.149,1.352])m.post(x,y,z,.073,.029,negro,M.rubber,7)
  m.tube([x,1.361,z+.117],[x,1.469,z-.056],.034,.046,negro,M.metal,8)
  m.ellipsoid(x,1.47,z-.053,.052,.057,.058,plata,M.chrome,9,5)
  r.block(x,z,.186,.183,1.486)
  m.box(-2.659,.249,.878,.64,.501,7.383,cuero,M.cloth)
  for(let i=-10;i<=10;i++)m.ellipsoid(-2.847,.715,.878+.342*i,.149,.52,.222,cuero,M.cloth,7,5)
  r.block(-2.615,.878,.761,7.453,1.296)
  for(const z of [-1.474,.921,3.329])mesa(m,r,z)
  for(const s of [-1,1]){
    for(let i=-2;i<=2;i++){
      const z=2.595*i+.126
      if(s<0)for(let j=-8;j<=8;j++)m.box(s*(w-.029),1.628,z+j*.119,.071,3.224,.064,0x253d3a,M.iroko)
      m.box(s*(w-.092),2.102,z,.121,1.541,.055,laton,M.metal)
      m.box(s*(w-.166),2.102,z,.05,1.454,.041,cal,M.lamp)
    }
  }
  lampara(m,-2.62)
  lampara(m,2.983)
  r.person(-1.929,5.551,.088,7)
  r.person(-.748,5.267,-.83,4)
}

function sala(m,r,techo){
  m.floor(0,0,0,2*w,2*d,0x45323a,M.tile,[0,0,w,d])
  techo.box(0,h+.062,0,2*w,.138,2*d,negro)
  for(const s of [-1,1]){
    m.box(s*(w+.065),h/2,0,.132,h,2*d,negro)
    m.box(0,h/2,s*(d+.064),2*w,h,.131,0x292a30)
  }
  escaleras(m,r)
  r.storey=0
  barra(m,r)
  r.storey=alto
  m.at(pose(0,alto,0),()=>salon(m,r))
  r.storey=null
}

export function salaBrutus(city,t,v){
  const {access,streetWalk,carAccess,continueOnFoot}=v
  const yaw=Math.atan2(t.dz,t.dx)
  const origen=offset(access,-puerta,-d-1.177,yaw),id=districtRooms.brutus
  const juego=salaDeportiva(karaoke)
  v.roomId=id
  registerRoom(city,id,[...origen,1,yaw],city.land.base(...access)+.051,{
    name:'Brutus',title:'Brutus Club',label:'Brutus · Conde Ofalia, 10',w,d,h,draw:sala,
    aliases:'Centro karaoke pub Brutus canción Luces en la Rambla',carAccess,streetWalk,continueOnFoot,
    doors:[[puerta,d+1.177,1.946]],exitDistance:0,exitLabels:['Salir a Conde Ofalia'],
    entry:[puerta,5.649,-.291,.042],exit:[puerta,d-.317],
    exitAt:(x,z,y)=>y<.1 && Math.abs(x-puerta)<.979 && z>d-1.107?0:null,
    stacked:true,level:nivel,ceiling:(u,v,piso)=>piso>1.62 || u>lado && v<3.18 && v>-3.163?h:alto-.164,
    hint:'Pasa junto a la barra y sube por la escalera iluminada para cantar en el karaoke.',
    arrivals:{BarraBrutus:[.07,1.635,-.134,.022],SalaKaraoke:[.473,4.428,-.259,.088,alto],
      Karaoke:[...microfono.acceso.slice(0,2),0,-.186,alto]},
    startAt:'Karaoke',...juego,actionIcon:'music',
    action(state,u,v,piso){
      if(piso>alto-.05)return juego.action(state,u,v)
    }
  })
}
