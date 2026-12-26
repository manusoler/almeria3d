import { edificio } from './fincas.js'
import { paño, volumen } from './levante-arquitectura.js'
import { escaparates, vuelo } from './escaparates-centro.js'
import { M } from './mesh.js'

const piedra=0xd6c2a9,cal=0xf5ebd9,hierro=0x343338

// La primera casa tiene tres vanos y la siguiente cuatro. La línea de
// balcones continúa por debajo de la ampliación acristalada de esta última.
function balconada(m,w,pie,techo,n,detalle){
  const d=(w-.65)/n,r=d*.267,arco=techo-.991
  vuelo(m,0,pie,w-.651,.489,piedra,detalle)
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*d,alto=arco-pie
    paño(m,x,(arco+pie)/2,.043,2*r+.327,alto,piedra)
    paño(m,x,(arco+pie)/2,.067,2*r,alto,hierro,M.window)
    const p=(u,v,z)=>[x+r*u,arco+(1-u*u)*.221+v,z]
    for(let i=0;i<8;i++){
      const a=i/4-1,b=a+.25
      m.tri(p(a,0,.067),[x,arco,.067],p(b,0,.067),hierro,M.window)
      m.quad(p(a,0,.115),p(b,0,.115),p(b,.186,.115),p(a,.186,.115),piedra,M.marble)
    }
    if(!detalle)continue
    for(const s of [-1,1])m.box(x+s*(r+.062),(arco+pie)/2,.087,.133,alto,.154,piedra,M.marble)
    m.box(x,arco+.224,.115,.218,.438,.169,cal,M.ashlar)
    paño(m,x,(arco+pie)/2,.089,.057,alto,0x927c63,M.metal)
    for(let k=1;k<4;k++)paño(m,x,pie+alto*k/4,.097,2*r,.038,0x7d6856,M.metal)
  }
  for(const s of [-1,1])for(let i=0;i<9;i++)
    m.box(s*(w-.311)/2,pie+(techo-pie)*(i+.5)/9,.056,i%2?.288:.437,.406,.139,piedra,M.ashlar)
  m.box(0,techo-.084,.135,w+.107,.227,.539,piedra,M.marble)
  m.box(0,techo+.011,.16,w+.172,.113,.726,cal,M.marble)
}

function bajos(m,b,city,detalle,frente){
  return volumen(m,b,city,cal,({i,w,base,wall})=>{
    wall()
    if(i!==frente)return
    const pie=Math.min(4.03,b.height)
    escaparates(m,w,()=>base,pie,b.facades?.get(i),b.seed,detalle)
    if(b.height>pie)balconada(m,w,pie,b.height,3,detalle)
  })
}

function galeria(m,b,city,detalle){
  return volumen(m,b,city,cal,({i,w,wall,low})=>{
    if(i!==5){wall();return}
    const y=8.126,h=b.height-y
    wall(-w/2,w/2,low,y)
    balconada(m,w,low,y,4,detalle)
    m.box(0,y,-.937,w,.188,2.095,cal,M.marble)
    m.box(0,y+h/2,-1.536,w,h,.121,0x343d49,M.window)
    m.box(0,b.height-.51,-1.437,w,1.02,.216,0x848692,M.metal)
    for(const s of [-1,1])m.box(s*(w-.679)/2,y+h/2,-1.367,.677,h+.122,.32,cal,M.plaster)
    for(let i=-3;i<=3;i++)
      m.box(i*(w-1.355)/6,y+h/2-.514,-1.314,.106,h-1.026,.163,hierro,M.metal)
    for(const t of [.379,.718])m.box(0,y+(h-1)*t,-1.352,w-1.36,.1,.132,hierro,M.metal)
  })
}

function persianas(m,b,city,detalle,frente){
  return volumen(m,b,city,0xd4c19e,({i,w,wall,base})=>{
    wall()
    if(i!==frente)return
    escaparates(m,w,()=>base,4.136,b.facades?.get(i),b.seed,detalle)
    const paso=(b.height-4.136)/2
    for(let k=0;k<2;k++){
      const y=4.136+k*paso
      m.box(0,y,.126,w,.189,.526,cal,M.marble)
      for(let j=-2;j<=2;j++){
        const x=j*(w-.427)/5
        paño(m,x,y+1.481,.053,1.461,2.654,cal)
        paño(m,x,y+1.481,.083,1.248,2.467,k && j%2===0?0xfffcf6:0x9c9b95,k && j%2===0?M.shutter:M.window)
        if(detalle){
          for(let l=-1;l<=1;l++)paño(m,x+.311*l,y+1.481,.111,.052,2.48,cal)
          m.box(x,y+2.781,.104,1.66,.151,.221,piedra,M.marble)
        }
      }
      paño(m,0,y+.529,.377,w-.369,.92,0xbfb8ab,M.rail,[0,0,w,1])
      m.box(0,y+.991,.361,w-.326,.061,.092,cal,M.metal)
    }
    m.box(0,b.height-.251,.123,w+.087,.243,.517,piedra,M.marble)
  })
}

export function inicioOrbera(city){
  edificio(city,{nombre:'',real:[43.4,-181.33,0],alto:8.143,dibuja:bajos})
  edificio(city,{nombre:'',real:[52.49,-175.8,0],dibuja:bajos,plantas:galeria})
  edificio(city,{nombre:'',real:[60.8,-170.83,0],dibuja:persianas,conLocales:true})
}
