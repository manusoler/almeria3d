import { letters } from './lettering.js'
import { contorno, frente, paño, parcela, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { bounds, offset } from './math.js'
import { M } from './mesh.js'

const ladrillo=0xe6c6a0,cal=0xf5ebd6,cristal=0x354345,marco=0x553832,cafe=0x402e30
const lados=[-1,1]
const titulo='Café Bar Angelo',calle='Calle Bilbao'

// La hilera de terrazas acristaladas se interrumpe en los pisos que
// aún conservan la barandilla de madera y las persianas enrollables.
function viviendas(m,w,y,h,lateral,detalle){
  const n=lateral?4:6,paso=w/n
  for(let i=0;i<n;i++){
    const u=paso*(i+.5-n/2)
    const galeria=!lateral && (i===1 || i===4)
    for(let k=0;k<7;k++){
      const v=y+h*k
      const ancho=paso*(galeria?.886:.591)
      const alto=h*(galeria?.832:.493),b=v+h*(galeria?.133:.313)
      const z=galeria?.051:.033
      paño(m,u,b+alto/2,z,ancho,alto,cristal,M.glass)
      m.box(u,b+alto+.054,z,ancho+.118,.133,.182,cal,M.plaster)
      if(!detalle)continue
      const cierre=(i*17+k*13)%7,altura=alto*[.073,.45,.951,.207,.079,.591,.992][cierre]
      for(const s of [-1,0,1])m.box(u+s*ancho*.493,b+alto/2,z+.015,.054,alto,.073,cal,M.metal)
      paño(m,u,b+alto-altura/2,z+.064,ancho,altura,cal,M.shutter,[0,0,ancho*.571,altura])
      m.box(u,b-.045,z,ancho+.097,.093,.173,cal,M.marble)
      if(!galeria)continue
      const d=.708
      for(const s of lados)m.box(u+s*(ancho/2+.065),v+h*.5,d*.5,.13,h,d,ladrillo,M.brick)
      m.box(u,v+.077,d*.5,ancho+.286,.202,d+.126,cal,M.plaster)
      if(cierre===5 || cierre===3){
        paño(m,u,v+h*.517,d+.011,ancho,h*.875,cal,M.veranda,[0,.25,1,.492])
      }else{
        m.box(u,v+1.031,d,ancho,.108,.122,marco,M.iroko)
        for(let j=0;j<14;j++)m.box(u+ancho*((j+.5)/14-.5),v+.583,d,.056,.823,.061,marco,M.iroko)
      }
    }
  }
}

function marquesina(m,l,r,detalle){
  const w=r-l,x=(l+r)/2
  m.quad([l,2.994,1.825],[r,2.994,1.825],[r,3.682,.047],[l,3.682,.047],cafe,M.cloth)
  m.box(x,2.784,1.797,w,.429,.083,cafe,M.cloth)
  m.box(x,2.991,1.837,w,.096,.041,cal,M.metal)
  letters(m,'CAFÉ BAR ANGELO',[x,2.757,1.849],[1,0],w*.724,.371,cal,null,M.backlit)
  if(!detalle)return
  for(const s of lados){
    const u=x+s*(w/2-.133)
    m.tube([u,3.347,.091],[u,2.953,1.794],.037,.037,cal,M.metal,6)
    m.box(u-s*1.677,2.961,.511,1.618,.057,.118,cal,M.lamp)
  }
}

function bajo(m,w,detalle){
  const mod=w/6
  paño(m,0,1.922,.014,w,3.874,0x231e21,M.tile,[0,0,w/3,1.287])
  for(let i=0;i<6;i++){
    const x=(i-2.5)*mod,puerta=i===1 || i===5
    paño(m,x,1.762,.029,mod-.371,2.858,cristal,M.glass)
    if(detalle){
      for(const s of lados)m.box(x+s*(mod/2-.177),1.753,.086,.099,2.837,.146,marco,M.metal)
      if(puerta){
        for(const s of [-1,0,1])m.box(x+s*.836,1.724,.072,.062,2.72,.092,0x302927,M.metal)
        for(const s of lados)m.box(x+s*.132,1.404,.155,.037,.566,.069,cal,M.chrome)
      }else{
        paño(m,x,1.209,.057,mod-.589,.742,0xaab99b)
        const texto=i<3?'DESAYUNOS':'RACIONES'
        letters(m,texto,[x,1.332,.068],[1,0],2.431,.227,cafe)
        letters(m,'CAFÉ  ·  TAPAS',[x,1.086,.072],[1,0],2.351,.176,cafe)
        m.box(x,.794,.101,mod-.275,.063,.193,cal,M.marble)
      }
    }
  }
  for(const s of lados)marquesina(m,s<0?-w*.5:.052,s<0?-.052:w*.5,detalle)
}

function bloque(m,b,city,detalle){
  const top=b.height,cara=city.survey?0:2
  const umbral=frente(contorno(b),cara)
  return volumen(m,{...b,datum:[umbral.x,umbral.z]},city,ladrillo,({i,w,wall,low})=>{
    const zocalo=3.863
    wall(-w/2,w/2,low,zocalo,i===cara?cafe:cal)
    wall(-w/2,w/2,zocalo,top,ladrillo,M.brick)
    if(i===cara)bajo(m,w,detalle)
    else if(i===(cara+1)%4){
      for(let j=1;j<5;j++)paño(m,(j-2.5)*3.411,1.912,.029,2.284,1.559,cristal,M.glass)
    }
    if(!city.survey && i===3){
      m.box(0,2.833,.149,w-.423,.749,.305,cafe,M.cloth)
      letters(m,'CAFÉ BAR ANGELO',[0,2.853,.307],[1,0],w*.684,.516,cal,null,M.backlit)
    }
    viviendas(m,w,zocalo,(top-zocalo)/7,i%2,detalle)
    m.box(0,top-.074,.079,w+.225,.171,.293,cal,M.marble)
  },top,0xa46652)
}

function fincaBilbao(city){
  // El bloque en T del 95 pertenece a la misma parcela que los dos
  // edificios del fondo. La cartografía incluida solo trae estos últimos.
  const a=.209,p=(u,v)=>offset([1499.394,1275.136],u,v,a)
  const points=[[-21.36,-1.92],[5.043,-1.92],[5.043,-19.158],[-21.36,-19.158]].map(q=>p(...q))
  const box=bounds(points)
  if(city.collision(box.cx,box.cz,1.206) || points.some(q=>city.net.surface(...q,.616,true)))return
  city.addBuilding({points,height:25.411,type:'apartments',levels:8},box)
  return city.buildings.at(-1)
}

export function cafeAngelo(city){
  // En el plano aproximado se aprovecha el testero que da a Abrucena.
  const b=city.survey?fincaBilbao(city):parcela(city,1497.986,1255.195,'')
  if(!b)return
  const i=city.survey?0:2,f=frente(contorno(b),i)
  const l=.264,r=f.w-.264
  const t=alta(city,b,i,l,r,'cafe',titulo,'95',null,calle)
  if(!t)return
  t.nombres=['Angelo','Bar Angelo','Cafetería Ángelo','Café Bar Ángelo']
  t.aliases='Club Costa Bilbao desayunos tapas El Zapillo'
  b.modelo=bloque
  return t
}
