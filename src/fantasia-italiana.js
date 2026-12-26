import { expositor, ramo, vitrina } from './comercios-norte-escaparates.js'
import { entradaModa } from './escaparate-moda.js'
import { escaparates } from './escaparates-centro.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { pose } from './math.js'
import { mesaCalle } from './terrazas-centro.js'
import { ventana } from './ventanas.js'

const hueso=0xfffaeb,azul=0x284875,cal=0xf6e2c3,vidrio=0x354347,acero=0x5c514a
const pastel=[0xf1c6c7,0xf6dc8f,0x77cebe,0xf8d9bf,0xb7e6dc]
const sabores=[0xe8c777,0x88574a,0xe56e88,0xa5bc6b,0xf4e4cb,0xbd87a0,0xf3d899,0xd18c52]
const lados=[-1,1]

function cucurucho(m,x,y){
  m.post(x,y,.156,.672,.016,0xe1ab74,M.iroko,10,.167)
  for(const s of lados)m.ellipsoid(x+s*.092,y+.712,.154,.166,.171,.166,s>0?hueso:0xe98e9a,M.plaster,8,5)
  m.ellipsoid(x,y+.861,.16,.141,.129,.126,0xeacf93,M.plaster,8,5)
}

// El mostrador abierto da a la placeta. La entrada está en el chaflán.
function helados(m,t,w,h,detalle){
  const hueco=t?w-1.159:w-1.913
  const ancho=w/5
  for(let i=0;i<5;i++){
    const u=(i-2)*ancho
    paño(m,u,h*.5-.174,.029,ancho+.002,h+.352,pastel[(i+2)%5])
    paño(m,u,h*.535,.045,ancho+.002,h*.304,pastel[i])
  }
  paño(m,0,h*.428,.063,hueco,h*.776,vidrio,M.window)
  m.box(0,h-.291,.147,w-.203,.409,.263,hueso,M.cloth)
  letters(m,t?'Gelateria':'Gelateria Italiana',[0,h-.282,.286],[1,0],w-.843,.337,azul)
  if(!t){
    m.box(0,.456,.241,hueco,.899,.388,0x86cbbc,M.metal)
    m.box(0,.909,.256,hueco+.174,.113,.555,hueso,M.marble)
    letters(m,'Fantasía Italiana',[0,.521,.444],[1,0],2.332,.323,azul)
  }
  if(!detalle)return true
  for(const s of lados){
    const u=s*(hueco/2+.033)
    m.box(u,h*.449,.116,.067,h*.824,.133,hueso,M.metal)
    if(!t){
      const x=s*(w/2-.496)
      paño(m,x,1.669,.067,.78,1.441,0xce856a)
      paño(m,x,1.669,.079,.724,1.377,hueso)
      letters(m,s>0?'BRIOCHE':'HELADOS',[x,2.185,.089],[1,0],.654,.108,acero)
      cucurucho(m,x,1.016)
    }
  }
  if(t){
    paño(m,0,1.315,.096,hueco-.034,2.494,0x566865,M.glass)
    for(const s of lados)m.box(.111*s,1.167,.183,.043,.487,.168,acero,M.chrome)
    m.box(0,1.391,.158,.061,2.632,.084,hueso,M.metal)
    cucurucho(m,w*.5-.321,.743)
  }else{
    for(let i=0;i<10;i++){
      const u=(i-4.5)*(hueco-.16)/10
      m.box(u,1.041,.239,.366,.132,.231,0xa2a694,M.chrome)
      m.ellipsoid(u,1.113,.244,.157,.062,.1,sabores[i%8],M.plaster,7,3)
      m.box(u,1.191,.278,.165,.059,.013,hueso,M.plaster)
      for(let j=0;j<3;j++)m.post(u+(j-1)*.088,.96,.466,.172,.037,pastel[Math.floor(i/2)],M.plaster,7,.049)
    }
    for(const y of [1.328,2.576])m.box(0,y,.225,hueco,.034,.364,0xfff0d7,M.lamp)
  }
  return true
}

function esquina({m,i,w,top,y,nivel,plantas,detalle,cota,filas,semilla}){
  paño(m,0,(y+top)*.5,0,w,top-y,0xe0b699,M.buffBrick,[0,0,w/3,(top-y)/3])
  if(i===2)escaparates(m,w,cota,nivel,filas,semilla,detalle)
  if(i===0)m.at(pose(w*.5-3.117,cota(w*.5-3.117),0),()=>{
    helados(m,null,6.232,nivel-cota(w*.5-3.117)-.068,detalle)
    const x=-(w*.5)
    ventana(m,x,1.491,.039,w-6.833,2.728,acero,vidrio,detalle,2)
  })
  const altura=(top-nivel-.21)/(plantas-1)
  for(let j=0;j<plantas-1;j++){
    const v=nivel+j*altura
    const fondo=i===1?.147:.322
    m.box(0,v+.097,.093,w,.257,fondo+.287,0xe2c3a5,M.buffBrick)
    if(i===1)continue
    const n=i===0?3:8,d=w/n
    for(let k=0;k<n;k++){
      const x=(k-(n-1)*.5)*d,bajo=(j+k*3)%4===0,h=bajo?1.328:1.946
      ventana(m,x,v+altura-.406-h/2,.043,k%3?1.533:.964,h,acero,vidrio,detalle,k%3?2:1)
      if(!bajo)paño(m,x,v+altura-1.986,.199,k%3?1.714:1.115,.738,acero,M.rail)
    }
  }
  m.box(0,top-.168,.087,w+.103,.336,.422,cal,M.marble)
}

function floristeria(m,t,w,h,detalle){
  vitrina(m,t,w,h,detalle,{fondo:hueso,marco:cal,rotulo:acero,entrada:-.816,texto:'FLORISTERÍA',
    muestra:(m,d)=>expositor(m,d,2,.646,(x,y,k)=>ramo(m,x,y,k),.762,.328)})
  if(detalle){
    m.quad([-w/2,h-.809,.874],[w/2,h-.809,.874],[w/2,h,.237],[-w/2,h,.237],hueso,M.cloth)
    m.box(0,h-.896,.847,w,.212,.074,hueso,M.cloth)
    letters(m,'FLORISTERÍA',[0,h-.897,.894],[1,0],2.28,.197,acero)
    letters(m,'Flowers',[.645,.762,.417],[1,0],2.339,.472,hueso)
  }
  return true
}

function viviendas({m,w,y,top,plantas,detalle}){
  const n=Math.max(1,Math.floor(w/3.266)),d=w/n,h=(top-y-.298)/plantas
  paño(m,0,(y+top)/2,0,w,top-y,cal,M.plaster)
  for(let j=0;j<plantas;j++){
    const v=y+j*h
    for(let k=0;k<n;k++){
      const x=(k-(n-1)*.5)*d,ancho=d*(k%3?.478:.783)
      ventana(m,x,v+h*.506,.058,ancho,h*.747,hueso,vidrio,detalle,k%3?2:3)
      if((j+3*k)%5===0)paño(m,x,v+h*.673,.184,ancho-.105,h*.437,0xe6dfd1,M.shutter)
      if(!detalle)continue
      if(k%3===0){
        m.box(x,v+.163,.287,d,.213,.718,hueso,M.marble)
        paño(m,x,v+.648,.624,d,.851,acero,M.rail)
        m.box(x,v+1.073,.628,d,.046,.054,acero,M.metal)
      }else paño(m,x,v+.764,.195,ancho,.658,0xc0b29f,M.rail)
    }
  }
}

export function heladeriaRueda(world,finca){
  const b=finca(210.26,268.55)
  const t=b?.facades?.get(1)?.find(t=>t.title==='Gelatería Fantasía Italiana')
  if(!t)return
  t.modelo=helados
  t.aliases='Heladería Fantasía Italiana Gelateria Italiana'
  t.arrival={access:[234.278,271.314],face:[226.45,271.229],pitch:-.096,carAccess:[240.41,271.209]}
  b.frentesCentro=[esquina,esquina,esquina]
  b.dintelesCentro=Array(3).fill(world.city.land.base(b.cx,b.cz)+3.637)
  for(const p of b.facades.get(2)||[])if(p.title==='elnene')p.modelo=entradaModa
  const f=frente(contorno(b),0)
  forecourt(world,[f.x,f.z,f.yaw],site=>{
    // Las sillas se abordan desde el paso paralelo a la fachada.
    for(const [i,x] of [-2.316,.234,2.804].entries())mesaCalle(site,x,3.825,Math.PI*.5,i,null,hueso,.113)
  },9,144)
  const esquinaNorte=finca(207.95,235.98)
  for(const p of esquinaNorte?.facades?.get(0)||[]){
    if(p.title==='Flowers'){
      p.modelo=floristeria
      p.aliases='Floristería Flowers'
    }else if(p.title==='AeMe')p.modelo=entradaModa
  }
  const alto=finca(208.03,251.03)
  if(alto?.minHeight)(alto.frentesCentro??=[])[8]=viviendas
}
