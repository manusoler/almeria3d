import { edificio } from './fincas.js'
import { inicioOrbera } from './inicio-orbera.js'
import { orberaJavierSanz } from './orbera-javier-sanz.js'
import { balconera, escaparates, vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { arco, contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { oculo } from './portadas.js'

const marfil=0xf5ebd8,piedra=0xe0d4c0,negro=0x23252b,acero=0x43484d
const vidrio=0x39464d,sillar=0xd6b896

// En la EMMA el volumen de las aulas vuela sobre la entrada. El dibujo
// del teclado continúa al volver la esquina hacia el Teatro Apolo.
function teclado(m,x,y,w,h,detalle){
  const n=Math.max(2,Math.round(w/.843)),paso=w/n
  m.box(x,y+h/2,.436,w,h,.962,marfil,M.marble)
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*paso
    for(let j=0;j<3;j++){
      const v=y+h*(j+.5)/3
      if((i+j)%2===1)
        paño(m,u,v,.935,paso-.024,h/3-.016,negro,M.metal)
      else if(detalle)paño(m,u,v,.932,paso-.033,h/3-.037,0xfffcf5,M.marble)
    }
    if(i%2===0 && detalle)m.box(u-paso*.5,y+h/2,.947,.044,h,.047,acero,M.metal)
  }
  m.box(x,y,.442,w+.066,.109,1.056,acero,M.metal)
}

function escuelaMusica(m,b,city,detalle,frente){
  const h=b.height
  return volumen(m,b,city,piedra,({i,w,low,base,wall})=>{
    const fachada=i===frente,lateral=i===2 && city.survey
    wall()
    if(!fachada && !lateral){
      if(w>5)for(let k=0;k<3;k++)paño(m,0,5.447+k*3.411,.038,w*.839,1.263,vidrio,M.window)
      return
    }
    // La parcela sube hacia el interior de la manzana. Alinear las dos
    // fachadas en el umbral de Orberá, también en el retorno de la esquina.
    const umbral=h-alturaEscuela
    m.at(pose(0,umbral,0),()=>alzadoEscuela(m,w,low-umbral,base-umbral,detalle,lateral))
  })
}

const alturaEscuela=16.49
function alzadoEscuela(m,w,low,base,detalle,lateral){
  const h=alturaEscuela
  const alto=4.326,techo=h-4.817
  paño(m,0,(low+alto)/2,.023,w,alto-low,0x73767a,M.metal)
  for(const y of [alto+.13,techo,h-.243])m.box(0,y,.181,w,.146,.497,marfil,M.marble)
  paño(m,0,h-2.628,.063,w-.331,1.417,negro,M.metal)
  if(detalle){
    for(let j=-4;j<=4;j++)paño(m,0,h-2.625+j*.147,.087,w-.336,.029,acero,M.metal)
    const n=Math.ceil(w/1.351)
    for(let j=1;j<n;j++)paño(m,w*(j/n-.5),h-1.11,.021,.023,1.617,0xb6aca2)
  }
  if(lateral){
    teclado(m,-w*.317,alto,w*.366,techo-alto,detalle)
    for(let k=0;k<2;k++)paño(m,w*.177,6.531+k*3.766,.047,w*.55,1.427,negro,M.window)
    paño(m,-w*.307,1.896,.054,w*.384,4.426,negro,M.metal)
    if(detalle)letters(m,'MÚSICA',[-w*.31,1.166,.084],[1,0],w*.342,.734,0xa9a59f)
    return
  }
  const d=w*.426
  teclado(m,(w-d)/2,alto,d,techo-alto,detalle)
  paño(m,-w*.387,2.214,.062,w*.132,4.713,vidrio,M.window)
  paño(m,-w*.376,7.011,.032,w*.221,1.478,negro,M.window)
  // Hueco alto del acceso y peto claro de la galería.
  const puerta=-w*.117
  paño(m,puerta,6.373,.037,w*.257,6.089,0x302e32)
  for(let i=-2;i<=2;i++){
    const x=puerta+i*w*.046
    paño(m,x,6.267,.067,w*.043,5.863,vidrio,M.window)
    m.box(x-w*.022,5.47,.152,.091,7.969,.241,acero,M.metal)
  }
  m.box(puerta,4.426,.292,w*.307,1.112,.728,marfil,M.marble)
  paño(m,puerta,base+1.714,.235,w*.216,3.669,negro,M.window)
  for(const s of [-1,1]){
    m.box(puerta+s*w*.141,2.082,.247,.537,4.583,.681,marfil,M.marble)
    m.box(puerta+s*.107,base+1.457,.306,.05,.977,.054,piedra,M.chrome)
    m.box(puerta+s*w*.107,1.679,.299,.117,4.227,.133,acero,M.metal)
  }
  paño(m,w*.285,1.79,.069,w*.425,4.721,0x26282a,M.metal)
  for(let j=0;j<3;j++)m.box(w*(.088+j*.189),2.021,.441,.277,4.65,.301,acero,M.metal)
  letters(m,'EMMA',[puerta,4.408,.671],[1,0],3.266,.68,negro)
  if(detalle){
    letters(m,'ESCUELA MUNICIPAL',[w*.279,1.172,.153],[1,0],w*.393,.656,0x9b9c9b)
    for(let i=0;i<5;i++)paño(m,w*(.1+.091*i),4.134,.891,.194,.069,marfil,M.lamp)
  }
}

function esquinaMercado(m,b,city,detalle,frente){
  const alto=b.height
  return volumen(m,b,city,0xf2e5d0,({i,w,base,wall})=>{
    wall()
    if(w<2.97)return
    escaparates(m,w,()=>base,3.64,b.facades?.get(i),b.seed,detalle)
    const n=Math.round(w/3.927)
    for(const y of [3.667,6.946,alto-.43])m.box(0,y,.148,w+.33,.234,.51,piedra,M.marble)
    for(let j=0;j<n;j++){
      const d=w/n,x=(j-(n-1)*.5)*d
      for(const y of [3.959,7.337]){
        balconera(m,x,y,Math.min(1.47,d*.475),2.287,marfil,detalle,false)
        vuelo(m,x,y,d*.569,.306,piedra,detalle)
      }
    }
    if(i===frente)m.box(0,alto-.17,.057,w+.72,.164,.786,sillar,M.marble)
  })
}

function bancoOrbera(m,b,city,detalle,frente){
  const alto=b.height
  return volumen(m,b,city,sillar,({w,i,wall,low,base})=>{
    wall()
    if(i!==frente)return
    paño(m,0,(alto+low)/2,.017,w,alto-low,0xe4c49e,M.ashlar,[0,0,w/4.7,1.62])
    paño(m,0,(1.089+low)/2,.031,w,1.089-low,0xb29478,M.marble)
    const d=w/6,filas=b.facades?.get(i)
    for(let j=0;j<6;j++){
      const x=d*(j-2.5),r=d*.262,h=4.092
      oculo(m,x,h,.061,r,0xc0a480,vidrio,detalle,true)
      arco(m,x,h,.166,r+.087,.174,marfil,14)
      if(!filas?.some(f=>f.l<(j+.79)*d && f.r>(j+.21)*d)){
        paño(m,x,(h+base)/2,.084,r*2,h-base,vidrio,M.window)
        for(const y of [1.476,2.943,h])m.box(x,y,.112,2*r,.084,.085,acero,M.metal)
        m.box(x,(h+base)/2,.093,.092,h-base,.205,acero,M.metal)
      }
      if(detalle){
        m.box(x,h+r+.209,.197,.393,.582,.416,marfil,M.ashlar)
        for(const s of [-1,1])m.box(x+s*(r+.166),(h+low)/2,.167,.249,h-low,.288,piedra,M.marble)
      }
    }
    for(let k=0;k<=6;k++){
      const x=(w-.65)*(k/6-.5)
      m.box(x,(alto+low)/2,.09,.532,alto-low,.328,piedra,M.marble)
      for(const y of [.949,4.309,5.944])m.box(x,y,.114,.818,.247,.496,marfil,M.marble)
    }
    m.box(0,alto-.207,.144,w+.14,.376,.652,marfil,M.marble)
  })
}

// El paño estrecho sobre los comercios del primer tramo alterna petos
// corridos color crema, paneles granates y persianas blancas.
function miradores(m,b,city,detalle,frente){
  const h=b.height
  return volumen(m,b,city,0xe9cfaa,({i,w,wall,base})=>{
    wall()
    if(i!==frente && city.survey && i!==3)return
    escaparates(m,w,()=>base,3.697,b.facades?.get(i),b.seed,detalle)
    const n=Math.max(2,Math.round(w/2.698)),d=w/n,alto=(h-3.761)/5
    for(let j=0;j<5;j++){
      const y=3.761+j*alto
      m.box(0,y+alto*.271,.223,w+.016,alto*.542,.597,0xf0d6b7,M.marble)
      paño(m,0,y+alto*.77,.331,w,alto*.466,0x9b514c)
      for(let k=0;k<n;k++){
        const x=d*(k-(n-1)/2)
        paño(m,x,y+alto*.77,.351,d*.656,alto*.449,0x414953,M.window)
        const altura=alto*(.162+.134*((j+k*2)%3))
        paño(m,x,y+alto-altura*.5,.373,d*.661,altura,marfil,M.shutter)
        if(detalle)m.box(x,y+alto*.749,.38,.064,alto*.5,.074,piedra,M.metal)
      }
    }
    m.box(0,h,.286,w+.145,.177,.823,piedra,M.marble)
  })
}

export function* edificiosOrbera(city){
  const emma=edificio(city,{barrio:'Centro',key:'EMMA',nombre:'Escuela Municipal de Música de Almería',
    descripcion:'Escuela Municipal de Música y Artes · EMMA',aliases:['Escuela Municipal de Música y Artes de Almería'],
    real:[172.58,-86.9,1,[20.41,17.655,-.228,1,0,[246.9,-41.59]]],local:[165.94,-140.2,3,[4.113,17.42,-.259]],
    alto:alturaEscuela,dibuja:escuelaMusica,hora:14.83})
  if(emma){
    const f=frente(contorno(emma),city.survey?1:3)
    emma.height+=city.land.base(f.x,f.z)-city.land.base(emma.cx,emma.cz)
  }
  yield
  edificio(city,{nombre:'',real:[130.37,-73.89,2],local:[116.84,-91.44,0],dibuja:esquinaMercado,alto:10.99})
  edificio(city,{nombre:'',real:[68.16,-118.96,2],local:[102.72,-123.06,1],dibuja:miradores,alto:19.17})
  if(city.survey){
    inicioOrbera(city)
    orberaJavierSanz(city)
    edificio(city,{nombre:'',real:[85.05,-158.74,0],dibuja:bancoOrbera,conLocales:true})
  }
  yield
}
