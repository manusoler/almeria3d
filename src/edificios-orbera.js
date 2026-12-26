import { edificio } from './fincas.js'
import { inicioOrbera } from './inicio-orbera.js'
import { orberaJavierSanz } from './orbera-javier-sanz.js'
import { balconera, escaparates, vuelo } from './escaparates-centro.js'
import { escuelaMusica } from './escuela-musica.js'
import { arco, paño, volumen } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { oculo } from './portadas.js'

const marfil=0xf5ebd8,piedra=0xe0d4c0,acero=0x43484d
const vidrio=0x39464d,sillar=0xd6b896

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
  escuelaMusica(city)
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
