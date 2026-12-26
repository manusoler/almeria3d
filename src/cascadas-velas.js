import { nozzle } from './familias.js'
import { M, UP } from './mesh.js'
import { TAU, pose } from './math.js'
import { paving, ribbon, surface } from './suelo.js'

const piedra=0xbeb8aa,claro=0xe6dfc7,acero=0x46494b
const agua=0x71a4a2,espuma=0xc4dada

// La lámina de agua avanza hacia el puerto. Su borde y la caída comparten
// muestras a lo largo de la curva para que no se abran juntas en la presa.
function cascada({m,rng},ancho,arriba,abajo,inicio,fin,vuelo){
  const n=48
  const punto=(x,t)=>[x,arriba+(abajo-arriba)*t*t,fin(x)+vuelo*t]
  for(let i=0;i<n;i++){
    const l=ancho*(2*i/n-1),r=l+2*ancho/n
    const a=punto(l,0),b=punto(r,0)
    m.quad(a,b,[r,arriba,inicio(r)],[l,arriba,inicio(l)],agua,M.lake,[l*.37,0,r*.37,1],UP)
    m.quad([l,abajo-.071,fin(l)],[r,abajo-.071,fin(r)],b,a,piedra,M.marble)
    m.quad([l,arriba+.021,fin(l)-.386],[r,arriba+.021,fin(r)-.386],b,a,claro,M.marble)
    for(let j=0;j<5;j++){
      const t=j/5,u=t+.2
      m.quad(punto(l,u),punto(r,u),punto(r,t),punto(l,t),i%4?0x91aaac:0xaebbbb,M.jet)
      if(i%3===0)m.tube(punto(l,t),punto(l,u),.025,.023,espuma,M.jet,5,false)
    }
    m.ellipsoid(l,abajo+.026,fin(l)+vuelo,.327,.047+rng()*.078,.229+rng()*.147,espuma,M.jet,6,3)
  }
}

function borde({m},ancho,h,f){
  for(let i=0;i<32;i++){
    const x=ancho*(i/16-1),u=x+ancho/16,z=f(x),v=f(u)
    const largo=Math.hypot(u-x,v-z)
    m.at(pose((x+u)/2,h,(z+v)/2,Math.atan2(v-z,u-x)),()=>{
      m.box(0,-.619,0,largo+.035,1.323,.254,piedra,M.marble)
      m.box(0,.086,0,largo+.038,.104,.321,claro,M.marble)
    })
  }
}

function barrera({m,h},v,ancho){
  for(let i=0;i<=12;i++){
    const x=ancho*(i/6-1),y=h(x,v)
    m.post(x,y-.054,v,1.062,.047,acero,M.metal,6)
    if(!i)continue
    const u=x-ancho/6
    for(const dy of [.319,.676,.957])
      m.tube([u,h(u,v)+dy,v],[x,y+dy,v],.024,.024,acero,M.metal,5,false)
  }
}

function frente({m,h,rect},v,ancho,y){
  const base=h(0,v)-.948
  m.box(0,(y+base)/2,v,ancho*2,y-base,.242,piedra,M.marble)
  m.box(0,y+.064,v,ancho*2+.166,.128,.321,claro,M.marble)
  rect(0,v,ancho*2,.294,1.241)
}

function laterales({m,h},ancho,v,a,y){
  for(const s of [-1,1]){
    const x=s*ancho,z=(a+v)/2,base=Math.min(h(x,a),h(x,v))-.86
    m.box(x,(y+base)/2,z,.253,y-base,a-v,piedra,M.marble)
    m.box(x,y+.065,z,.337,.13,a-v+.093,claro,M.marble)
  }
}

export function cascadasVelas(site){
  const {m,p,city,y,h,prop,rect}=site
  const v=46.926,r=6.406,alto=h(0,42)+.481
  m.post(0,alto-1.583,v,1.642,r,piedra,M.marble,56)
  m.post(0,alto+.046,v,.148,r+.074,claro,M.marble,56)
  m.post(0,alto+.173,v,.046,r-.391,agua,M.lake,56)
  for(let i=0;i<24;i++){
    const a=i/24*TAU
    const q=t=>[(r-.839-3.239*t)*Math.sin(a),alto+.211+3.478*t*(1-t),v+(r-.839-3.239*t)*Math.cos(a)]
    for(let j=0;j<7;j++)m.tube(q(j/7),q((j+1)/7),.023,.019,espuma,M.jet,4,false)
  }
  prop(0,v,r,.978)
  nozzle(m,0,alto+.187,v,1.438,139,y)
  const w=11.789,arco=x=>Math.sqrt(1-(x/13.27)**2)
  const entrada=()=>46.739,uno=x=>49.823+8.075*arco(x)
  const dos=x=>54.582+9.638*arco(x),fin=()=>66.173
  const medio=h(0,56)+.594,bajo=h(0,64)+.321
  const cabecera=alto-.228
  m.box(0,bajo-.749,56.491,w*2,1.024,19.474,piedra,M.marble)
  frente(site,entrada(),w,cabecera)
  cascada(site,w,cabecera,medio,entrada,uno,.442)
  cascada(site,w,medio,bajo,uno,dos,.841)
  for(const s of [-1,1]){
    const x=s*w
    m.box(x,(cabecera+medio)/2,uno(x),.341,cabecera-medio+.23,.321,claro,M.marble)
    m.box(x,(medio+bajo)/2,dos(x),.341,medio-bajo+.23,.321,claro,M.marble)
  }
  const llenado=(a,b,cota)=>{
    for(let i=0;i<48;i++){
      const l=w*(i/24-1),r=l+w/24
      m.quad([l,cota,b(l)],[r,cota,b(r)],[r,cota,a(r)],[l,cota,a(l)],agua,M.lake,[l/3,0,r/3,1],UP)
    }
  }
  llenado(dos,fin,bajo)
  laterales(site,w,entrada(),uno(w),cabecera)
  laterales(site,w,uno(w),dos(w),medio)
  laterales(site,w,dos(w),fin(),bajo)
  frente(site,fin(),w,bajo)
  rect(0,(entrada()+fin())/2,w*2,fin()-entrada(),1.467)
  barrera(site,66.426,w)
  // La acera entre ambos vasos vuelve a conectar los dos lados de la plaza.
  const final=x=>74.188+1.336*arco(x),curva=x=>69.103+1.613*arco(x)
  const cota=h(0,70)+.308
  llenado(curva,final,cota)
  borde(site,w,cota,curva)
  borde(site,w,cota,final)
  laterales(site,w,curva(w),final(w),cota)
  const poligono=[]
  for(let i=0;i<=16;i++){
    const x=w*(i/8-1)
    poligono.push(p(x,curva(x)))
    poligono.unshift(p(x,final(x)))
  }
  city.solidShape(poligono,1.129)
  const [x,z]=p(0,62.63)
  ;(city.fuentesBarrio??=[]).push({x,z,index:139})
}

// Al otro lado de la avenida hay un estanque poco profundo que termina
// en la pasarela transversal. La acera norte y los laterales siguen libres.
function pasarela(site){
  const {m,h,rect,patch}=site
  const w=13.262,a=-19.755,b=-15.723,cota=h(0,-19.721)+.164
  frente(site,a,w,cota)
  laterales(site,w,a,b,cota)
  m.floor(0,cota,(a+b)*.5,2*w,b-a,agua,M.lake)
  frente(site,b,w,cota)
  rect(0,(a+b)*.5,w*2,b-a,.933)
  barrera(site,b+.269,w)
  patch(0,-12.864,w*2+.17,4.901,0xcfb198,M.iroko,.056,3.966)
  for(let i=-16;i<=16;i++){
    const u=i*.783
    ribbon(site,[[u,-15.273],[u,-10.447]],.026,acero,M.metal,.067)
  }
}

export function pueblos(site){
  const {p,m,h,y,rect,city,x,z,tree}=site
  const zona=[[-17.13,-22.738],[14.12,-22.738],[18.136,-17.692],[18.743,18.271],
    [14.228,28.27],[-19.972,28.27],[-20.467,-17.813]]
  paving(site,zona,0xe6c6ad,M.paving,.032,5.621,[],1.32)
  surface(site,zona,.032)
  pasarela(site)
  ribbon(site,[[-14,-10.342],[13.446,-10.342]],.212,claro,M.marble,.059)
  const alto=h(0,-9.736)+.334
  const w=8.371,a=-9.62,b=6.136
  frente(site,a,w,alto)
  laterales(site,w,a,b,alto)
  rect(0,(a+b)/2,w*2,b-a,1.877)
  m.floor(0,alto,(a+b)/2,w*2,b-a,agua,M.lake,[0,0,5,5])
  const chorro=(u,v,t,i)=>{
    nozzle(m,u,alto+.021,v,t,i,y)
    if(i%10===1)city.fixture(p(u,v),y+alto+.162,.117)
  }
  // Cien surtidores bajos y tres centrales, más altos.
  for(let j=0;j<10;j++)for(let i=0;i<10;i++){
    const u=(i-4.5)*1.664,v=(j-4.5)*1.479-1.742
    chorro(u,v,1.786+.456*Math.cos(j)+.195*Math.cos(i),141+j*10+i)
  }
  for(const j of [-1,0,1])chorro(j*2.636,-.68,4.521-1.153*Math.abs(j),242+j)
  const bajo=h(0,10.392)+.497
  cascada(site,w,alto,bajo,()=>b-.153,()=>b,.774)
  m.floor(0,bajo,b+1.94,w*2,3.88,agua,M.lake,[0,0,5,1.28])
  laterales(site,w,b,b+3.88,bajo)
  frente(site,b+3.88,w,bajo)
  rect(0,b+1.94,w*2,3.88,1.931)
  barrera(site,b+4.131,w)
  for(const s of [-1,1]){
    ribbon(site,[[s*9.243,5.472],[s*13.2,12.291],[s*13.2,25.681]],.278,claro,M.marble,.067)
    for(const v of [-18.16,-8.359,-1.233,6.918,16.961,24.575]){
      const t=tree(s*(v< -12?15.516:14.279),v,'palm',8.944)
      if(t)t.alcorque=true
    }
  }
  ;(city.fuentesBarrio??=[]).push({x,z,index:242})
}
