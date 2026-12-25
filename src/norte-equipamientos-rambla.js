import { M, UP } from './mesh.js'
import { mix, offset, smooth } from './math.js'
import { arboles, plaza, visita } from './plazas.js'

const hueso=0xf5ebd7,ocre=0xc9986e,arcilla=0xbe6741,rosa=0xd7b194,metal=0xa44735
const real=[539.09,-393.71,.506],local=[...offset([560.46,-394.15],-1.11,2.073,.39),.39]
const polar=(t,r)=>[Math.sin(t)*r,-Math.cos(t)*r]
const punto=(t,r,y)=>[Math.sin(t)*r,y,-Math.cos(t)*r]

// Los cuatro bloques de la Rambla se abren hacia la cascada. El espacio
// entre palmeras del plano aproximado admite tres bloques más cortos.
const grande={pie:20.13,fondo:.763,salto:.305,filas:7,
  cortes:[-.572,-.377,-.311,-.113,-.049,.147,.213,.459]}
const chico={pie:4.553,fondo:.719,salto:.288,filas:5,
  cortes:[-.552,-.204,-.079,.079,.204,.552]}
const base=(real,t)=>real?-.585+.708*((t+.016)/.572)**2:.127

function grada(site,forma){
  const {m,p,h,y,a,city,rect}=site
  const {pie,fondo,salto,filas,cortes}=forma
  const radio=pie+fondo*filas,tope=salto*filas
  const altura=t=>base(city.survey,t)
  const puntoGrada=(t,r,n)=>punto(t,r,altura(t)+n)
  for(let i=0;i<cortes.length-1;i++){
    const izda=cortes[i],dcha=cortes[i+1],escalera=i%2===1
    const n=escalera?2:5,k=escalera?2:1,huella=fondo/k,subida=salto/k
    for(let j=0;j<n;j++){
      const l=mix(izda,dcha,j/n),r=mix(izda,dcha,(j+1)/n),centro=(l+r)/2
      for(let f=0;f<filas*k;f++){
        const d=pie+huella*f,v=subida*f
        const q=(t,x,z)=>puntoGrada(t,d+x,v+z)
        const color=escalera?0xc17b59:[hueso,0xe8c8a9,0xf2e5d7,0xf2d9be][i/2]
        m.quad(q(l,0,subida),q(r,0,subida),q(r,huella,subida),q(l,huella,subida),color,M.marble,
          [0,0,(r-l)*d*.61,huella*.61],UP)
        m.quad(q(l,0,0),q(r,0,0),q(r,0,subida),q(l,0,subida),escalera?arcilla:rosa,M.ashlar)
        if(!escalera)m.quad(q(l,-.006,subida-.061),q(r,-.006,subida-.061),q(r,-.006,subida),
          q(l,-.006,subida),hueso,M.marble)
        if(escalera && f%2===0){
          const t=j?r:l
          m.quad(q(t,0,subida),q(t,huella,subida),q(t,huella,salto),q(t,0,salto),ocre,M.ashlar)
        }
        if(i===0 && j===0 || i===cortes.length-2 && j===n-1){
          const t=i===0?l:r
          m.quad(punto(t,d,h(...polar(t,d))-.368),punto(t,d+huella,h(...polar(t,d+huella))-.368),
            q(t,huella,subida),q(t,0,subida),ocre,M.ashlar)
        }
      }
      // Trasera maciza y pasamanos de tubo. Los accesos laterales de la
      // avenida siguen por fuera de las gradas, sin atravesar el peto.
      const tras=(t,n)=>puntoGrada(t,radio,tope+n)
      m.quad(punto(l,radio,h(...polar(l,radio))-.269),tras(l,0),tras(r,0),
        punto(r,radio,h(...polar(r,radio))-.269),rosa,M.ashlar)
      for(const z of [.437,.992])m.tube(tras(l,z),tras(r,z),.044,.044,metal,M.metal,6,false)
      if(city.survey || j%2===0)m.tube(tras(l,0),tras(l,1.023),.048,.048,metal,M.metal,6)
      const [x,z]=polar(centro,radio)
      rect(x,z,(r-l)*radio+.022,.113,altura(centro)+tope+1.032-h(x,z),centro)
    }
  }
  for(const t of [cortes[0],cortes.at(-1)]){
    m.tube(puntoGrada(t,radio,tope),puntoGrada(t,radio,tope+1.023),.048,.048,metal,M.metal,6)
    for(let j=1;j<filas;j++){
      const [x,z]=polar(t,pie+(j+.5)*fondo)
      rect(x,z,.103,fondo,altura(t)+salto*(j+1)-h(x,z),t)
    }
  }
  city.addStep(...p(0,-radio/2),radio*1.15,radio,a,y,(u,w)=>{
    const v=w-radio/2,d=Math.hypot(u,v),t=Math.atan2(u,-v)
    if(d<pie || d>radio || t<cortes[0] || t>cortes.at(-1))return null
    const k=cortes.findIndex(f=>t<=f)%2===0?2:1
    return altura(t)+salto*Math.ceil((d-pie)*k/fondo)/k
  })
}

// La concha se hunde en el terreno. La explanada enlaza suavemente la
// cota del paseo con el pie de la grada en cada dirección radial.
function escena(site,forma){
  const {m,p,a,y,city,h}=site,{pie}=forma,real=city.survey
  const mitad=real?.683:Math.PI,inicio=real?5.623:0,fin=real?pie:pie+.008
  const nivel=(t,r)=>{
    const suelo=h(...polar(t,r))+.025
    if(!real)return mix(suelo,.127,smooth(1.37,pie,r)*(1-smooth(.552,1.52,Math.abs(t))))
    const curva=smooth(9.97,pie,r)*(1-smooth(.57,mitad,Math.abs(t)))
    return mix(suelo,base(true,t),curva)
  }
  const n=real?42:36,filas=real?12:5
  const q=(t,r,z=0)=>punto(t,r,nivel(t,r)+z)
  for(let i=0;i<n;i++){
    const l=mitad*(2*i/n-1),r=mitad*(2*(i+1)/n-1)
    for(let j=0;j<filas;j++){
      const d=mix(inicio,fin,j/filas),e=mix(inicio,fin,(j+1)/filas)
      const c=j===filas-1?0xc59070:i%3===0?0xe1ceba:0xe9d8bd
      if(!j && !real)m.tri(q(l,0),q(r,e),q(l,e),c,M.marble,UP)
      else m.quad(q(l,d),q(r,d),q(r,e),q(l,e),c,M.marble,[0,0,.757,.612],UP)
    }
    if(!real){
      for(const r0 of [1.874,2.184])m.quad(q(l,r0,.013),q(r,r0,.013),q(r,r0+.15,.013),q(l,r0+.15,.013),
        r0>2?arcilla:metal,M.porcelain,undefined,UP)
      m.tri(q(l,.084,.013),q(r,i%2?1.662:1.142,.013),q(l,i%2?1.142:1.662,.013),
        i%3?0xd89853:0x5d858b,M.porcelain,UP)
    }
  }
  city.addStep(...p(0,0),2*fin,2*fin,a,y,(u,v)=>{
    const r=Math.hypot(u,v),t=Math.atan2(u,-v)
    if(r<inicio || r>fin || Math.abs(t)>mitad)return null
    return nivel(t,r)
  })
}

// Tres láminas de agua concéntricas caen hacia la plaza. Cada vena
// recorre una parábola hasta tocar la lámina del siguiente vaso.
function cascada({m,h,city,p,rng}){
  const inicio=5.761,fin=11.412,n=28,ancho=(fin-inicio)/3
  const x=i=>-.591+1.182*i/n
  const borde=[]
  const agua=0x5cb1ba,espuma=0xb6ebec,azulejo=0x447f87
  for(let i=0;i<=n;i++){
    borde.push(p(...polar(x(i),fin)))
    if(i===n)break
    const l=x(i),r=x(i+1)
    for(let j=0;j<3;j++){
      const d=inicio+j*ancho,e=d+ancho,y=.746-j*.364
      m.quad(punto(l,d,y),punto(r,d,y),punto(r,e,y),punto(l,e,y),agua,M.pool,undefined,UP)
      m.quad(punto(l,e,y-.37),punto(r,e,y-.37),punto(r,e,y),punto(l,e,y),azulejo,M.porcelain)
      if(!j){
        const z=h(...polar(l,d))-.205
        m.quad(punto(l,d,z),punto(l,d,y),punto(r,d,y),punto(r,d,z),rosa,M.ashlar)
      }
      if(j<2){
        const q=(t,k)=>punto(t,e+k*.369,y+.026-.398*k*k)
        for(let j=0;j<4;j++){
          const a=j/4,b=a+.25
          m.quad(q(l,a),q(r,a),q(r,b),q(l,b),i%3?agua:0x9edce4,M.pool)
          if(i%2===0)m.tube(q(l,a),q(l,b),.022,.028,espuma,M.jet,5,false)
        }
        m.ellipsoid(...punto(l,e+.408,y-.326),.239,.067,.135+.163*rng(),espuma,M.jet,6,3)
      }else{
        const fondo=t=>punto(t,fin,h(...polar(t,fin))-.233)
        m.quad(fondo(l),fondo(r),punto(r,fin,.026),punto(l,fin,.026),rosa,M.ashlar)
      }
      if(i===0 || i===n-1){
        const t=i?r:l,k=i?.026:-.026
        m.quad(punto(t,d,y+.073),punto(t,e,y+.073),punto(t+k,e,y+.073),punto(t+k,d,y+.073),hueso,M.marble)
        m.quad(punto(t+k,d,h(...polar(t,d))-.191),punto(t+k,d,y+.073),punto(t+k,e,y+.073),
          punto(t+k,e,h(...polar(t,e))-.191),ocre,M.ashlar)
      }
    }
    for(const [d,y] of [[inicio,.806],[fin,.103]]){
      m.quad(punto(l,d-.102,y),punto(r,d-.102,y),punto(r,d+.102,y),punto(l,d+.102,y),hueso,M.marble,undefined,UP)
      m.quad(punto(l,d+.102,y-.179),punto(r,d+.102,y-.179),punto(r,d+.102,y),punto(l,d+.102,y),ocre,M.ashlar)
    }
  }
  for(let i=n;i>=0;i--)borde.push(p(...polar(x(i),inicio)))
  city.solidShape(borde,1.468)
}

export function* anfiteatroRambla(world){
  const {city}=world,plan={real,local},forma=city.survey?grande:chico
  const [x,z,a]=city.survey?real:local
  if(city.collision(...offset([x,z],0,-forma.pie,a),.75))return
  const sitio=plaza(world,plan,s=>escena(s,forma),city.survey?21:6,271)
  yield
  plaza(world,plan,s=>grada(s,forma),city.survey?27:10,284)
  if(city.survey){
    yield
    plaza(world,plan,site=>{
      cascada(site)
      arboles(site,[[-9.665,-28.724,8.935],[1.121,-29.204,8.345],[10.732,-26.441,7.517]])
    },35,314)
  }
  visita(sitio,'Barrio Alto','RamblaEscena','Anfiteatro de la Rambla',
    city.survey?[6.816,-13.351]:[-2.562,2.772],city.survey?[-2.372,-21.568]:[.751,-5.332],
    -.074,14.835,'Federico García Lorca cascada Rambla Belén')
}
