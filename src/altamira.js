import { M } from './mesh.js'
import { letters } from './lettering.js'
import { offset } from './math.js'
import { elevationUV } from './balcones.js'
import { edificio } from './fincas.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { volumenConPaso } from './porticos.js'
import { postal } from './postales.js'
import { vistaBarrio } from './vistas-barrio.js'

const hueso=0xf5ebd2,piedra=0xdfceae,metal=0x46525a,ocre=0xc68a49
const accesoReal=-9.432,accesoLocal=2.64

// Letras a contraluz sobre una cercha, con los apoyos hacia el interior
// de la cubierta. En el plano local el frente se acorta a una manzana.
function luminoso(m,y,real,detalle){
  const w=real?40:17.67,x=real?-4.28:0,z=real?-2.313:.736,h=real?2.185:1.482
  for(const s of [-1,1])m.box(x,y+.467+h*(s+1)*.5,z,w,.071,.177,metal,M.metal)
  const n=real?10:5
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    m.box(u,y+h*.5+.255,z-.159,.101,h+.514,.192,metal,M.metal)
    if(detalle)m.tube([u,y+.041,z-1.621],[u,y+h+.381,z-.107],.053,.053,metal,M.metal,6)
  }
  const alto=y+.467+h*.5
  paño(m,x,alto,z+.094,w,h-.093,0x444744,M.metal)
  letters(m,'Centro Comercial Altamira',[x,alto,z+.131],[1,0],w-.361,h*1.043,0xff8e47,null,M.backlit)
}

function viviendas(m,y,top,w,detalle){
  const alto=top-y,n=Math.round(alto/2.917)
  if(w>1.3)paño(m,0,y+alto*.5,.014,w,alto,0xf5ddba,M.veranda,elevationUV(M.veranda,w,n,0))
  m.box(0,top-.125,.054,w+.074,.281,.239,hueso,M.plaster)
  if(!detalle || w<4.219)return
  const vanos=Math.round(w/5.443)
  for(let j=0;j<n;j++){
    const v=y+alto*j/n
    m.box(0,v+.046,.12,w,.174,.298,hueso,M.plaster)
    for(let i=0;i<vanos;i++){
      const u=w*((i+.5)/vanos-.5),l=w/vanos-.329
      m.box(u,v+.115,.232,l,.11,.563,piedra,M.ashlar)
      m.box(u,v+.55,.476,l,.792,.068,0x69868b,M.glass)
      m.box(u,v+.989,.476,l,.077,.093,hueso,M.metal)
    }
  }
}

function torre(m,b,city,detalle){
  return volumen(m,b,city,hueso,({w,low,wall})=>{
    wall()
    if(w>1.04)viviendas(m,low,b.height,w,detalle)
  })
}

function escaparates(m,l,r,top,base,detalle,i){
  const alto=top-base
  if(r-l<1.594 || alto<2.114)return
  const n=Math.max(1,Math.floor((r-l)/3.417))
  for(let j=0;j<n;j++){
    const u=l+(r-l)*(j+.5)/n,w=(r-l)/n-.126
    const t=(i+j)%4*.25
    paño(m,u,base+alto*.5,.029,w,alto-.138,metal,M.metal)
    paño(m,u,base+alto*.5,.052,w-.156,alto-.326,0xddd4bc,M.showcase,[.247,t+.004,.753,t+.246])
    m.box(u-w/2-.064,base+alto*.5-.118,.079,.161,alto+.248,.246,piedra,M.marble)
    if(!detalle)continue
    m.box(u,base+.176,.068,w,.275,.16,piedra,M.ashlar)
    if((i+j)%5===0){
      paño(m,u,base+1.316,.088,1.304,1.127,hueso)
      postal(m,(i+j)%8,u,base+1.441,.104,1.218)
      letters(m,'Almería',[u,base+.989,.111],[1,0],1.137,.212,metal)
    }else m.box(u,base+alto*.5,.069,.056,alto,.069,hueso,M.metal)
  }
}

function galeria(m,b,city,detalle,puerta){
  const real=city.survey
  return volumenConPaso(m,b,city,detalle,hueso,({i,w,low,wall})=>{
    const techo=5.7
    wall(-w/2,w/2,low,techo,hueso,M.ashlar)
    if(!real){
      wall(-w/2,w/2,techo,b.height)
      viviendas(m,techo,b.height,w,detalle)
    }
    if(w<.438)return
    const cornisa=b.facades?.has(i)?3.911:3.553
    m.box(0,cornisa,.361,w+.027,.338,.917,piedra,M.marble)
    m.box(0,cornisa-.147,.792,w,.087,.081,ocre,M.metal)
    m.box(0,techo-.147,.061,w+.085,.324,.471,hueso,M.marble)
    if(w>1.421){
      const n=Math.max(1,Math.round(w/2.789))
      paño(m,0,4.783,.041,w-.544,1.019,0x426576,M.window)
      for(let j=1;j<n;j++)m.box((j/n-.5)*w,4.776,.064,.13,1.16,.24,hueso,M.plaster)
    }
    if(i===puerta)luminoso(m,techo,real,detalle)
    if(real?i===2 || i===11:i===puerta || i===3){
      const x=real?(i===2?accesoReal+11.95:16.012):(i===puerta?accesoLocal:-1.441)
      m.box(x,3.349,.861,3.938,.667,.124,0x244652,M.metal)
      letters(m,'Pasaje Altamira',[x,3.349,.939],[1,0],3.575,.392,0xffe6b9,null,M.backlit)
    }
  },({i,l,r,top,w,patio,x,z,yaw})=>{
    // Los locales cartografiados mantienen su acceso, dirección y rótulo.
    // Los demás se apoyan a la cota de su propia parte de la acera.
    let inicio=l
    const completar=(a,f)=>{
      if(f-a<1.618)return
      const tramos=Math.ceil((f-a)/6.7)
      for(let j=0;j<tramos;j++){
        const q=a+(f-a)*j/tramos,t=a+(f-a)*(j+1)/tramos
        const base=city.land.base(...offset([x,z],(q+t)/2,0,yaw))-city.land.base(b.cx,b.cz)
        escaparates(m,q,t,top,base,detalle,i+j)
      }
    }
    if(!patio)for(const row of b.facades?.get(i)||[]){
      if(row.l-w/2>=r)break
      completar(inicio,row.l-w/2)
      inicio=Math.max(inicio,row.r-w/2)
    }
    completar(inicio,r)
  },piedra)
}

export function centroAltamira(city){
  const real=city.survey
  const b=edificio(city,{barrio:'Altamira',key:'CentroAltamira',nombre:'Centro Comercial Altamira',
    real:[702.79,232.03,4,[10.34,17.62,-.251,-6.154,-1.62]],local:[714.03,271.21,2,[1.95,16.1,-.221,-1.238]],
    aliases:['Altos comerciales','Carretera de Ronda'],alto:real?5.7:23.1,
    dibuja:galeria,pasaje:true,plantas:torre,hora:10.53})
  if(!b)return
  const f=frente(contorno(b),real?4:2),p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
  if(!real){
    // Esquina de Juan de la Cosa. Conservar transitable la salida entre
    // los dos coches aparcados en el lateral norte del plano esquemático.
    const codo=p(accesoLocal,-6.609)
    b.passages=[{a:p(accesoLocal,1.018),b:codo,width:1.334},{a:codo,b:p(10.21,-6.609),width:1.334}]
    b.clearance=3.1
  }
  b.pasajeComercial=true
  const u=real?-9.445:accesoLocal
  vistaBarrio(city,'Altamira',{key:'Pasaje',description:'Pasaje del Centro Comercial Altamira',
    access:p(u,real?-5.7:-3.67),face:p(u,real?-17.066:-6.61),pitch:-.021,hour:15.677,
    aliases:['Galería comercial','Gregorio Marañón','Pasaje Altamira']})
}
