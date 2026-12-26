import { retrato } from './gente.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { bulbs } from './portada.js'

// Centro de la tarima en el sistema de la pista. La versión lejana
// comparte el suelo, las bocas de los altavoces y el alero con la cercana.
export const escenario={v:-42.25,ancho:31.7,fondo:18.43,alto:14.975,suelo:1.907,
  boca:9.633,alero:12.344,torre:15.432,frente:8.018}
const {suelo,boca,alero,torre,frente}=escenario
const alto=escenario.alto-.058 // Dejar sitio para el tubo de la cumbrera.
const carbon=0x141823,oscuro=0x111424,acero=0x71818b,crema=0xffecc8
const oro=0xffbd4a,mar=0x096476,coral=0xf25848,azul=0x162a46

// El motivo del sol y sus reflejos se dibuja con el mismo paso de
// bombilla que la portada. Las letras quedan libres frente al centro.
function pantalla(m){
  const z=-5.85
  m.box(0,6.595,z-.231,16.58,8.707,.417,oscuro,M.metal)
  paño(m,0,6.599,z,16.374,8.523,0x0b1936,M.light)
  const fila=(x,y,w,c)=>bulbs(m,x,y,z+.016,w,.163,c,.083)
  for(let i=0;i<10;i++){
    const y=8.321+i*.228
    const w=2*Math.sqrt(2.261**2-(i*.228)**2)
    fila(0,y,w,i<2?coral:i<5?0xff8151:i<8?oro:crema)
  }
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)fila(s*(5.32+i*.428),8.321+i*.228,4.428-i*.862,i<2?coral:i<4?0xf98444:oro)
    for(let i=0;i<8;i++){
      const p=1.94+(i%3)*.51+Math.sin(i*.72)*1.62
      fila(s*(8-p/2),5.099-i*.329,p,i<3?0x2cabac:mar)
    }
  }
  for(let i=0;i<6;i++)fila(0,5.099-i*.308,3.911-.536*i,i<2?0xff9b54:0xcd4b61)
  letters(m,'ALMERÍA',[0,6.881,z+.061],[1,0],13.638,3.813,0xfff3d9,null,M.signLED)
}

// Torres con los colores de la feria y dos vistas de la ciudad.
// La trasera es opaca incluso en las tomas desde el paseo de las casetas.
function lateral(m,s){
  const x=s*12.964,z=8.746,ancho=5.177
  m.box(x,5.447,7.833,ancho,11.82,1.719,azul,M.metal)
  paño(m,x,5.76,z,ancho,11.331,s<0?mar:0x9c3d43,M.cloth)
  for(let i=0;i<5;i++){
    const u=x+(i-2)*1.031
    const c=[0xffbf4f,coral,0xfb8d52,mar,0x6bb2b4][s===1?4-i:i]
    paño(m,u,1.3,z+.012,1.032,2.52,c,M.cloth)
    m.tri([u-.516,8.737,z+.027],[u+.516,8.737,z+.027],[u+s*.516,9.392,z+.027],c,M.cloth)
  }
  paño(m,x,10.223,z+.016,ancho,1.697,s<0?0xc94840:mar,M.cloth)
  letters(m,s<0?'FERIA':'ALMERÍA',[x,10.253,z+.068],[1,0],4.187,1.477,crema,null,M.backlit)
  m.box(x,5.989,z+.078,5.072,5.106,.227,carbon,M.metal)
  paño(m,x,5.989,z+.205,4.827,4.827,0xfffcf8,M.gente,retrato(s<0?7:8))
  for(const y of [2.79,11.23])bulbs(m,x,y,z+.042,5.11,.156,oro,.155)
}

function cubierta(m){
  const w=boca+.938
  for(const s of [-1,1]){
    const x=s*w
    const techo=(y,c)=>m.quad([0,alto-y,9.168],[x,alero-y,9.168],
      [x,alero-y,-8.953],[0,alto-y,-8.953],c,M.metal)
    techo(0,0x94a2ab)
    techo(.247,carbon)
    for(const z of [-8.956,9.169])
      m.quad([0,alero-.241,z],[x,alero-.241,z],[x,alero,z],[0,alto,z],azul,M.cloth)
    m.box(s*(boca+.401),6.05,0,.812,12.681,17.582,carbon,M.cloth)
    m.tube([0,alto,9.154],[x,alero,9.154],.057,.057,acero,M.metal,6,false)
    m.tube([0,alto,-8.96],[x,alero,-8.96],.054,.054,acero,M.metal,5,false)
  }
  letters(m,'LA GOLETA',[0,13.019,9.21],[1,0],7.449,1.380,crema,null,M.backlit)
}

// Silueta, letreros y pantallas se ven ya desde fuera del recinto.
export function escenarioFerial(m){
  m.box(0,(suelo-.65)/2,0,30.895,suelo+.65,frente*2,0x17202b,M.metal)
  m.box(0,5.958,-8.484,20.321,12.655,.618,carbon,M.cloth)
  m.box(0,suelo-.056,frente,boca*2,.104,.164,acero,M.metal)
  cubierta(m)
  pantalla(m)
  for(const s of [-1,1]){
    lateral(m,s)
    m.box(s*8.968,7.962,7.868,1.442,5.768,1.133,oscuro,M.metal)
    for(const x of [s*10.191,s*torre])m.post(x,-.29,9.088,11.932,.067,acero,M.metal,7)
    for(const x of [s*8.373,s*8.822,s*9.271])bulbs(m,x,6.712,-5.098,.155,8.748,oro,.22)
  }
}

// Tirantes y contrapesos en los dos costados del escenario. Las
// costuras de la lona siguen las cerchas a dos aguas.
function apoyos(m,s){
  const faldon=boca+.938,x=s*(boca+.899)
  for(const z of [-8.576,-4.717,-.858,3.001,6.86]){
    const a=alto+.013,b=alero+.013
    m.quad([0,a,z+.044],[s*faldon,b,z+.044],[s*faldon,b,z-.044],[0,a,z-.044],0x526372,M.metal)
    for(const d of [0,.517]){
      const u=x+d*s
      m.post(u,suelo,z,alero-suelo,.067,acero,M.metal,6)
      for(const h of [2.431,6.331,10.231])m.box(u,h,z,.198,.136,.172,0xa9bbc0,M.metal)
    }
    for(let i=0;i<8;i++){
      const n=i%2
      m.tube([x+s*n*.517,suelo+i*1.288,z],[x+s*(1-n)*.517,suelo+(i+1)*1.288,z],
        .036,.036,acero,M.metal,4,false)
    }
    if(z>6)continue
    for(const y of [suelo+.32,6.33,10.23,alero-.116])m.box(x,y,z+1.9295,.133,.119,3.86,acero,M.metal)
    m.tube([x+s*.031,2.185,z],[x+s*.031,10.23,z+3.859],.033,.033,acero,M.metal,4,false)
    m.tube([x+s*.031,10.23,z],[x+s*.031,2.185,z+3.859],.033,.033,acero,M.metal,4,false)
    if(z>-4.7)continue
    const u=s*14.765,v=z+1.346
    for(const h of [suelo+.287,suelo+.879])m.box(u,h,v,1.176,.566,1.621,0x646d73,M.ashlar)
    m.tube([u,2.968,v],[x+s*.517,11.878,z],.05,.05,acero,M.metal,6,false)
  }
  // Contraviento de la torre de vídeo y viga del alero.
  m.tube([s*15.344,11.158,6.975],[s*15.344,suelo,-.646],.113,.113,acero,M.metal,6)
  m.post(s*15.344,suelo,6.975,9.463,.105,acero,M.metal,6)
  m.box(s*faldon,alero-.033,.104,.135,.124,18.109,acero,M.metal)
}

function trasera(m){
  for(const x of [-9.984,-5.02,0,5.02,9.984]){
    m.post(x,-.173,-8.912,alero,.085,acero,M.metal,6)
    for(const y of [2.487,5.279,8.071,10.863])m.box(x,y,-8.918,.202,.149,.207,0x9eaeb7,M.metal)
  }
  for(const y of [2.487,5.279,8.071,10.863])m.box(0,y,-8.903,20.301,.075,.09,acero,M.metal)
  for(const s of [-1,1]){
    for(const y of [2.487,8.071]){
      m.tube([s*9.984,y,-8.947],[s*5.02,y+2.792,-8.947],.032,.032,acero,M.metal,4,false)
      m.tube([s*5.02,y,-8.947],[s*9.984,y+2.792,-8.947],.032,.032,acero,M.metal,4,false)
    }
  }
  m.at(pose(0,6.677,-9.034,Math.PI),()=>{
    paño(m,0,0,0,10.307,2.64,mar,M.cloth)
    for(const s of [-1,1])paño(m,0,1.179*s,.012,10.307,.109,s<0?oro:coral,M.cloth)
    letters(m,'CONCIERTOS',[0,.041,.032],[1,0],9.388,1.955,crema,null,M.backlit)
  })
}

// Conos circulares sobre una caja cerrada. La trasera queda dentro
// del altavoz, por lo que basta una cara para cada rejilla.
function disco(m,x,y,z,r,c,mat,n=10){
  const pitch=r/.024
  let first
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n,u=Math.cos(a),v=Math.sin(a)
    const k=m.vertex([x+u*r,y+v*r,z],[0,0,1],c,mat,u*pitch,v*pitch)
    if(i===0)first=k
    if(i>1)m.index(first,k-1,k)
  }
}

function bajos(m,s){
  for(const d of [1.052,3.151,5.25,7.349]){
    const x=s*d,z=frente+.901
    m.box(x,.66,frente+.419,2.067,1.176,.932,0x1e222b,M.rubber)
    paño(m,x,.659,z,1.966,1.068,0x404552,M.rejilla,[0,0,82,45])
    for(const signo of [-1,1]){
      const u=x+.471*signo
      disco(m,u,.708,z+.012,.412,0x111520,M.rubber,14)
      disco(m,u,.708,z+.021,.368,0x353942,M.rejilla,14)
      disco(m,u,.708,z+.029,.175,0x222536,M.rubber)
      paño(m,u,.213,z+.021,.804,.102,0x0d1117)
    }
    paño(m,x,.984,z+.031,.111,.045,acero,M.metal)
    paño(m,x,.932,z+.032,.045,.009,0x73caa9,M.lamp)
  }
}

// El entramado y los focos comparten el origen de la cubierta.
// Las cajas del sistema suspendido bajan en curva hacia las primeras filas.
function lineArray(m,s){
  const x=s*8.968
  for(const u of [-.511,.511])m.post(x+u,10.597,7.833,1.71,.025,acero,M.metal,5)
  for(let i=0;i<9;i++){
    const y=10.491-.618*i
    m.at(pose(x,y,8.371+Math.min(i*.027,.158),0,.017+.009*i*i),()=>{
      m.box(0,0,0,1.494,.589,.615,0x15161e,M.rubber)
      for(const u of [-.455,.455]){
        disco(m,u,0,.324,.248,0x444955,M.rejilla)
        disco(m,u,0,.339,.129,0x22252b,M.rubber,8)
      }
      paño(m,0,0,.342,.301,.413,0x454954,M.metal)
      paño(m,0,0,.354,.24,.373,0x101217)
    })
  }
}

// Barra de iluminación con dos cordones y diagonales alternas.
function puente(m,y,z){
  for(const v of [0,.429])m.box(0,y+v,z,boca*2+.42,.075,.091,acero,M.metal)
  const n=28,w=2*boca/n
  for(let j=0;j<n;j++){
    const x=-boca+j*w,v=j%2
    m.tube([x,y+.43*v,z],[x+w,y+.43*(1-v),z],.024,.024,acero,M.metal,4,false)
  }
  for(const x of [-7.72,-2.61,2.61,7.72])m.post(x,y,z,alero-y,.038,carbon,M.metal,5)
}

// El halo y el haz comparten exactamente la inclinación y el giro de
// la óptica. Son superficies estáticas, visibles al caer la noche.
function foco(m,luces,color,alcance=0){
  m.tube([0,0,-.191],[0,0,.197],.144,.235,carbon,M.metal,9)
  disco(m,0,0,.204,.186,color,M.light)
  disco(m,0,0,.221,.095,crema,M.light,7)
  m.box(0,.154,-.091,.139,.217,.132,0x30313e,M.metal)
  luces.at(m.transform,()=>{
    paño(luces,0,0,.249,2.144,2.144,color,M.lampGlow)
    if(!alcance)return
    luces.quad([-1.395,0,alcance],[1.395,0,alcance],[.172,0,.225],[-.172,0,.225],
      color,M.lampGlow,[0,.628,1,.936])
  })
}

export function focosFerial(m,luces){
  trasera(m)
  for(const s of [-1,1]){
    apoyos(m,s)
    bajos(m,s)
    lineArray(m,s)
    for(const x of [s*10.191,s*torre]){
      const z=9.088
      m.post(x,-.29,z-.643,11.932,.067,acero,M.metal,6)
      for(let j=0;j<13;j++){
        m.tube([x,j*.879,z-j%2*.643],[x,(j+1)*.879,z-(1-j%2)*.643],.031,.031,acero,M.metal,4,false)
      }
    }
    for(const y of [2.251,9.574])m.box(s*12.784,y,9.078,5.305,.084,.093,acero,M.metal)
    for(const d of [1.01,2.51,4.81,6.53,7.84]){
      const x=d*s
      m.at(pose(x,suelo+.301,frente-.668,-s*.238,-.416),()=>foco(m,luces,d<3?oro:0x7ef1ee))
      m.box(x,suelo+.074,frente-.678,.469,.155,.38,carbon,M.metal)
    }
  }
  for(const [z,y] of [[7.58,11.516],[.78,10.964]]){
    puente(m,y,z)
    for(let i=-7;i<=7;i++){
      const c=z>4?i%3?crema:oro:i%3===0?0xff7377:0x63e9ff
      m.box(i*1.082,y-.134,z,.416,.281,.26,carbon,M.metal)
      const haz=z<4 && Math.abs(i)>=5
      const pitch=haz?1.011:.381+(i%2)*.133
      const yaw=haz?Math.sign(i)*(.252+(Math.abs(i)-6)*.481):.027*i
      const alcance=haz?(y-.47-suelo)/Math.sin(pitch):0
      m.at(pose(i*1.082,y-.47,z,yaw,pitch),()=>foco(m,luces,c,alcance))
    }
  }
}
