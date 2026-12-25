import { M, tint } from './mesh.js'
import { pose, random } from './math.js'
import { contorno, frente, maceta, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { flores, isla, plaza, solado } from './plazas.js'
import { letters } from './lettering.js'
import { vistaBarrio } from './vistas-barrio.js'
import { casas } from './norte-urbano-casas.js'

const blanco=0xfffaed,cal=0xf5ebd8,azul=0x3278a4,carmín=0xb52735,verde=0x476634
const tiestos=[0x23529c,0xcc6c3e,0xb93132,0xdd8c33,0x40947f]
const umbral=.593
const desnivel=city=>city.survey?0:.219

// Pitas, yucas y tiestos de distintos colores a ambos lados de los peldaños.
function jardinera(m,x,y,z,r,i){
  const c=tiestos[i%tiestos.length]
  m.post(x,y,z,r*1.25,r*.762,c,M.porcelain,10,r)
  m.post(x,y+r,z,r*.244,r*1.092,c,M.porcelain,10)
  m.post(x,y+1.238*r,z,.029,r*.945,0x574438,M.dirt,9)
  for(let k=0;k<15;k++){
    const ang=k*2.4,a=Math.cos(ang),b=Math.sin(ang)
    const largo=r*(.978+2.356*(k/15)),alto=r*(2.371-(k/15)**2)
    const u=x+largo*a*.401,v=z+largo*b*.401
    const centro=[u,y+1.423*r+alto*.735,v]
    const punta=[u+a*largo*.439,y+1.553*r+alto,v+b*largo*.439]
    for(const s of [-1,1]){
      const ala=[u+s*b*r*.264,y+1.393*r+alto*.612,v-s*a*r*.264]
      const col=[0x74862c,0x497746,0x577749,0x94aa51][(k+i)%4]
      m.tri([x,y+r,z],centro,ala,col,M.grass)
      m.tri(centro,punta,ala,tint(col,1.116),M.grass)
    }
  }
}

function ramo(m,x,y,z,r,i){
  const rojo=[0xd92636,0xb42726,0xdb3944,0xba183b]
  m.ellipsoid(x,y,z,r*1.48,r*1.25,r*.867,verde,M.grass,6,3)
  for(let k=0;k<4;k++){
    const a=2.4*k+i,u=x+r*.759*Math.cos(a),v=y+r*.729*Math.sin(a)
    m.ellipsoid(u,v,z+r*.67,r*.701,r*.692,r*.592,(i+2*k)%5?rojo[(i+k)%4]:blanco,M.plaster,5,3)
  }
}

function cruzFlorida(m,x,y,detalle){
  m.box(x,y+.861,.222,.241,1.802,.132,carmín,M.plaster)
  m.box(x,y+1.196,.228,1.37,.253,.139,carmín,M.plaster)
  if(!detalle)return
  for(let i=0;i<11;i++)ramo(m,x,y+.033+i*.169,.274,.098,i)
  for(let j=-4;j<=4;j++)if(j)ramo(m,x+j*.163,y+1.196,.281,.109,j+5)
  // El mantón se recoge en el centro y cae por el pretil de la entrada.
  const pt=(j,t)=>[x-.718+1.436*j/8,y+.292-t*(.535+.212*Math.sin(j*Math.PI/8)),.317+t*.263+.038*(j%2)]
  for(let j=0;j<8;j++){
    m.quad(pt(j,1),pt(j+1,1),pt(j+1,0),pt(j,0),j%2?0xa72539:0xd33839,M.cloth)
    const [u,v,z]=pt(j+.5,.714)
    paño(m,u,v,z+.059,.101,.056,j%2?0xf9b124:0xffe6b9)
    m.tube(pt(j,1),pt(j,1.245),.017,.009,0xf7ba4e,M.cloth,4,false)
  }
}

function manton(m,x,y,c){
  const p=(j,d)=>[x+(j/6-.5)*.995,y-.194*Math.sin(j*Math.PI/6)-d,.212+.034*(j%2)]
  for(let i=0;i<6;i++){
    const v=j=>.221+.357*Math.sin(j*Math.PI/6)
    m.quad(p(i,v(i)),p(i+1,v(i+1)),p(i+1,0),p(i,0),i%2?c:tint(c,.87),M.cloth)
    for(let k=0;k<3;k++){
      const t=i+k/3
      m.tube(p(t,v(t)),p(t,v(t)+.124),.012,.009,c,M.cloth,4,false)
    }
  }
}

function roca(m,w,alto,detalle){
  const rng=random(2755)
  // Pie de la ladera junto a la jamba. Las últimas piedras forman el
  // borde de la terraza, encima del encalado y de los tiestos de pared.
  const borde=[[1.866,-.37],[2.256,.915],[2.069,1.772],[2.246,2.426],
    [1.681,2.985],[1.321,3.376],[-.374,3.318],[-1.525,3.257],[-2.618,3.381],[-w/2,3.236]]
  const estratos=[]
  for(let i=0;i<borde.length;i++){
    const [x,y]=borde[i],extremo=i<5?w/2:w*(.5-(i-4)/5)
    const cima=i<4?y+.241:alto
    const fila=[]
    for(let j=0;j<5;j++){
      const t=j/4
      const u=x+(extremo-x)*t,v=y+(cima-y)*t
      fila.push([u+(j && j<4?(rng()-.5)*.341:0),v,
        j===4?.013:.132+.291*rng()])
    }
    estratos.push(fila)
    if(!i)continue
    for(let j=1;j<5;j++){
      const a=estratos[i-1][j-1],b=estratos[i-1][j],c=fila[j],d=fila[j-1]
      const col=tint(0xbf9375,.86+rng()*.275)
      m.tri(a,b,d,col,M.rock)
      m.tri(b,c,d,tint(col,.965),M.rock)
    }
  }
  let anterior
  const n=Math.ceil(w/.761)
  for(let i=0;i<=n;i++){
    const u=w*(i/n-.5),h=alto+.142+.525*rng()+.138*Math.sin(u*1.632)
    const fila=[[u,alto-.166,.081],[u,h,.229*rng()-.166],[u,alto-.032,-1.364]]
    if(anterior)for(let k=0;k<2;k++){
      const col=tint(0xb68b71,.878+.217*rng())
      m.tri(anterior[k],fila[k],anterior[k+1],col,M.rock)
      m.tri(fila[k],fila[k+1],anterior[k+1],tint(col,.927),M.rock)
    }
    if(i===0 || i===n)m.tri(...fila,0xae8265,M.rock)
    anterior=fila
  }
  if(!detalle)return
  for(let i=0;i<14;i++){
    const u=(i<7?-.331:.107)*w+(i%7)*.192
    m.ellipsoid(u,alto+.374+.221*rng(),-.364,.363,.346+.289*rng(),.457,i%2?verde:0x68803a,M.grass,7,3)
  }
  for(let i=0;i<23;i++){
    const u=-.352+2.251*i/22,x=i<17?u:1.837+.043*i+.133*Math.sin(i)
    const y=i<17?3.248+.158*Math.cos(i*.63):3.652-(i-17)*.241
    m.ellipsoid(x,y,.423,.218,.153,.195,i%3?verde:0x729344,M.grass,6,3)
    if(i%4===0)m.ellipsoid(x+.094,y-.071,.574,.093,.092,.047,0xbc2168,M.plaster,5,3)
  }
}

function arcoMayo(m,w,alto,detalle){
  const x=.781,r=.947,arranque=umbral+1.486
  const pt=(i,d,z)=>[x+d*Math.cos(i*Math.PI/21),arranque+d*Math.sin(i*Math.PI/21),z]
  paño(m,x,(arranque+umbral)/2,.022,2*r,arranque-umbral,0x2a2523)
  for(let i=0;i<21;i++){
    m.tri([x,arranque,.022],pt(i,r,.022),pt(i+1,r,.022),0x24211e)
    m.quad(pt(i+1,r,.189),pt(i,r,.189),pt(i,r+.216,.189),pt(i+1,r+.216,.189),blanco)
    m.quad(pt(i,r,.022),pt(i,r,.189),pt(i+1,r,.189),pt(i+1,r,.022),cal)
  }
  for(const s of [-1,1])m.box(x+s*(r+.108),umbral+.746,.093,.216,1.511,.192,blanco,M.plaster)
  m.box(x,umbral+.459,.149,2*r,.93,.165,0x7599b5,M.plaster)
  cruzFlorida(m,x,umbral+.377,detalle)
  const u=-1.071
  m.box(u,1.702,.025,1.116,2.319,.072,0x354e60,M.metal)
  paño(m,u,1.745,.076,.977,2.184,0x273c44,M.window)
  for(const s of [-1,0,1])m.box(u+s*.497,1.745,.109,.047,2.226,.06,0x718c9c,M.metal)
  m.box(u,1.428,.103,1.028,.051,.056,cal,M.metal)
  paño(m,u,2.941,.058,.948,.178,0x474131)
  letters(m,'EL SANTO',[u,2.946,.069],[1,0],.797,.139,blanco)
  roca(m,w,alto,detalle)
  if(!detalle)return
  for(let j=0;j<13;j++)paño(m,u,.701+.053*j,.097,.933,.018,0x5d686a,M.metal)
  for(const [x,y,c] of [[-2.331,3.231,carmín],[-1.194,3.495,azul],[.004,3.716,0x29855a]])
    manton(m,x,y,c)
  for(let i=0;i<5;i++)maceta(m,-3.884+i*.476,1.754+.432*(i%3),.149,.141)
  m.box(-2.872,1.556,.096,2.317,.107,.177,cal,M.plaster)
}

function vivienda(iFrente){
  return (m,b,city,detalle)=>volumen(m,b,city,blanco,({i,w,base,wall})=>{
    wall()
    if(i===iFrente){
      const y=base+desnivel(city)
      m.at(pose(0,y,0),()=>arcoMayo(m,w,b.height-y,detalle))
      if(w>12){
        paño(m,-w*.335,base+1.222,.062,1.321,1.448,azul,M.window)
        if(detalle)reja(m,-w*.335,base+1.222,.132,1.473,1.584)
      }
    }else if(w>3.74){
      const x=w*.212
      paño(m,x,base+1.645,.03,1.146,1.354,0x344656,M.window)
      if(detalle)reja(m,x,base+1.645,.134,1.277,1.432)
    }
    if(i!==iFrente)m.box(0,b.height+.077,0,w,.192,.157,cal,M.plaster)
  },b.height,0xd1a586)
}

function escalera({m,h,p,a,city,y,prop}){
  const x=.776,ancho=2.446
  for(let j=0;j<4;j++){
    const alto=umbral+desnivel(city)-.169*j,v=j?.664+.327*(j-.5):.332,fondo=j?.327:.664
    m.box(x,alto-.383,v,ancho,.766,fondo,cal,M.marble)
    m.box(x,alto-.034,v+fondo/2,ancho,.066,.059,blanco,M.marble)
    city.addStep(...p(x,v),ancho,fondo+.002,a,y+alto)
  }
  for(const [i,[u,v,r]] of [[-1.773,.511,.346],[-1.281,1.014,.226],[-.842,.486,.181],
    [-.817,1.613,.29],[2.356,.482,.264],[2.391,1.068,.183],[2.351,1.656,.251]].entries()){
    jardinera(m,u,h(u,v)-.036,v,r,i)
    prop(u,v,r,r*3.771)
  }
}

export function* elSanto(world){
  const {city}=world,real=city.survey
  const [x,z,i]=real?[-338.75,-327.88,2]:[-328.54,-345.04,1]
  const b=parcela(city,x,z,'')
  if(!b)return
  if(!real)b.height=6.131
  b.modelo=vivienda(i)
  const f=frente(contorno(b),i),punto=[f.x,f.z,f.yaw]
  plaza(world,{real:punto,local:punto},site=>{
    const {p}=site
    if(real){
      solado(site,[[-3.132,0],[.547,0],[.424,5.916],[-.888,6.218],[-1.789,3.988]],0xe4cfaa,M.paving,.044)
      isla(site,[[-4.451,.071],[-3.110,.071],[-1.817,4.293],[-4.456,5.681]])
      flores(site,[-3.918,.653],[-2.384,4.128],0xd6456b)
    }else{
      solado(site,[[-8.541,0],[8.5,0],[8.5,10],[-8.541,10]],0xdac6a7)
      for(const s of [-1,1]){
        isla(site,[[3.765*s,.341],[7.954*s,.341],[7.561*s,2.185],[4.176*s,2.614]])
        flores(site,[4.396*s,1.915],[7.297*s,1.603],0xc93262)
      }
    }
    escalera(site)
    vistaBarrio(city,'La Hoya',{
      key:'ElSanto',description:'El Santo · Cruz de Mayo en la Loma de San Cristóbal',
      access:real?p(2.414,4.49):p(1.271,6.137),face:p(.176,.238),
      carAccess:real?p(6.345,12.432):undefined,pitch:-.105,hour:13.33
    })
  },17,217)
  yield
  if(real)yield* casas(city,[
    [-335.96,-333,[0]],[-333.37,-341.33,[1]],[-334.87,-347.47,[0,1]],
    [-333.26,-353.71,[1,2]],[-332.23,-360.13,[0,1]],[-330.9,-367.08,[1,2]],
    [-329.69,-373.56,[0,1]],[-319.48,-355,[10,11]],
    [-257.28,-348.56,[0,1,2],[1,1,'LUCHANA']],[-258.09,-345.16,[0,2]],[-258.92,-341.62,[1,3]],
    [-259.03,-338.01,[0]],[-263.03,-330.33,[0,1]],[-266.08,-366.54,[0,3]],
    [-259.26,-328.89,[5]],[-255.28,-327.69,[6]],[-252.09,-326.01,[2]]
  ],[blanco,cal,0xf2eee6],[0xe4ddca,0x8199a5,0xb39f8e])
}
