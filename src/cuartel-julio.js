import { arcoPiedra, medioPunto } from './catedral-piedra.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const cal=0xe6d6ba,ocre=0xc19474,clara=0xe1c49f,piedra=0xc9bca6,oscuro=0x594a40,madera=0x826856
const lados=[-1,1]
const numero=11
const portada=w=>w*3/numero

function puerta(m,x,base,detalle){
  const y=base+2.356
  medioPunto(m,x,base-.21,.029,1.076,2.566,clara,M.marble,detalle)
  medioPunto(m,x,base-.21,.048,.813,2.566,oscuro,M.plaster,detalle)
  arcoPiedra(m,x,y,.048,.813,.073,.046,madera,detalle)
  arcoPiedra(m,x,y,.019,1.253,.183,.053,ocre,detalle)
  for(const s of lados){
    m.box(x+s*1.358,y,.068,.328,.128,.123,ocre,M.marble)
    m.box(x+s*.398,base+.966,.077,.779,2.729,.052,madera,M.iroko)
    if(detalle){
      for(const j of [0,1,2,3]){
        const v=base+.314+j*.556
        paño(m,x+s*.407,v,.106,.607,.453,oscuro)
        paño(m,x+s*.407,v,.112,.548,.393,madera,M.iroko)
      }
      m.box(x+s*.119,base+1.018,.142,.043,.202,.079,clara,M.metal)
    }
  }
  if(!detalle)return
  // La reja del montante se recorta contra el medio punto de la puerta.
  for(const s of lados)for(let k=-4;k<=5;k++){
    const d=k*.174,r=.782
    if(d< -r)continue
    const l=Math.sqrt(2*r*r-d*d)
    const p=t=>[x+s*t,y+d-t,.098]
    m.tube(p((d-l)/2),p(Math.min(d,(d+l)/2)),.017,.017,clara,M.metal,4,false)
  }
  const alto=base+4.097
  m.box(x,alto,.078,.571,.773,.146,piedra,M.marble)
  m.box(x,alto+.012,.164,.449,.414,.11,clara,M.marble)
  m.tri([x,alto-.343,.221],[x+.223,alto-.181,.221],[x-.223,alto-.181,.221],clara,M.marble)
  for(const s of lados)m.box(x+s*.224,alto+.338,.134,.066,.213,.066,clara,M.marble)
  m.box(x,alto+.273,.195,.509,.139,.247,clara,M.marble)
  m.box(x,alto-.065,.235,.049,.385,.034,piedra,M.marble)
  m.box(x,alto-.014,.238,.341,.049,.04,piedra,M.marble)
}

function ventana(m,x,y,w,h,superior,detalle){
  paño(m,x,y,.032,w,h,oscuro)
  for(const s of lados)paño(m,x+s*w*.236,y,.043,w*.411,h-.143,superior?0x3f515e:0x575955,M.glass)
  if(superior)paño(m,x,y,.054,w,.054,madera)
  if(!detalle)return
  if(!superior){
    for(let i=-4;i<=4;i++)m.box(x+w*i*.105,y,.093,.028,h,.037,oscuro,M.metal)
    for(const s of lados)m.box(x,y+s*h*.255,.091,w,.041,.065,oscuro,M.metal)
  }
  m.box(x,y-h*.5,.087,w+.122,.063,.193,clara,M.marble)
}

// La puerta está bajo el noveno de los once ejes de Alcalde Muñoz.
// El zócalo sigue la rasante y deja ver los huecos bajos entre árboles.
function fachada(m,b,city,detalle){
  const p=contorno(b),f=frente(p,2),top=b.height
  volumen(m,b,city,cal,({i,w,wall,base,low})=>{
    const principal=i===2,n=i%2?4:numero,paso=w/n
    wall(-w/2,w/2,base+1.407,top)
    wall(-w/2,w/2,low,base+1.407,piedra,M.marble)
    m.box(0,base+1.428,.042,w,.083,.086,piedra,M.marble)
    m.box(0,top-3.308,.061,w,.085,.134,ocre,M.marble)
    m.box(0,top-.116,.063,w+.16,.192,.172,ocre,M.marble)
    m.box(0,top,.143,w+.376,.083,.276,clara,M.marble)
    if(principal && detalle){
      for(const h of [.512,.946])paño(m,0,base+h,.007,w,.012,0xaa9b87,M.marble)
    }
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*paso
      if(principal && j===8)puerta(m,x,base,detalle)
      else{
        ventana(m,x,base+3.165,1.037,1.746,false,detalle)
        if(principal)ventana(m,x,base+.414,.952,.734,false,detalle)
      }
      const y=top-2.367
      if(principal && j>0 && j<n-1){
        paño(m,x,y,.027,1.636,1.854,ocre)
        for(const s of lados)paño(m,x+s*.718,y,.029,.103,1.763,clara)
        paño(m,x,y+.894,.03,1.621,.089,clara)
        m.tube([x,y+1.212,.027],[x,y+1.212,.065],.142,.142,ocre,M.marble,10)
      }
      ventana(m,x,y,1.171,1.746,true,detalle)
      if(!principal || !detalle)continue
      if(j===7){
        m.box(x-.513,top-3.925,.224,.802,.531,.448,0xb7b4a6,M.metal)
        for(let k=0;k<4;k++)paño(m,x-.267,top-4.056+k*.08,.465,.194,.028,oscuro)
        m.tube([x-.625,top-3.925,.45],[x-.625,top-3.925,.476],.208,.208,0x64645b,M.metal,10)
      }
    }
    if(principal && detalle){
      for(const lado of [-1,1]){
        const x=portada(w)+lado*1.871
        m.box(x,base+3.606,.061,.039,2.038,.052,0xb5a089,M.metal)
        m.box(x,base+3.19,.084,.257,.388,.136,0xe8d8ba,M.metal)
      }
      paño(m,w/2-.637,base+2.688,.053,1.161,.284,clara)
      letters(m,'ALCALDE MUÑOZ',[w/2-.637,base+2.688,.059],[1,0],1.091,.167,oscuro)
    }
  },top,0xb6634a)
  m.at(pose(b.cx,city.land.base(b.cx,b.cz)+top,b.cz,f.yaw),()=>{
    m.box(0,.009,0,f.w-.374,.141,14.206,0xb6634a,M.tile)
    m.box(portada(f.w),.461,5.002,3.271,.955,4.244,cal,M.plaster)
    m.box(portada(f.w),.968,5.002,3.468,.122,4.373,ocre,M.marble)
  })
  return true
}

// Las macetas dejan a su espalda la franja peatonal de la portada.
// Las copas usan la misma poda que las de la zona de Marmia.
function jardinera({at,m,city,p,a,rect},u,v){
  const pos=p(u,v)
  if(city.collision(...pos,.54) || city.net.surface(...pos,.51,true))return
  const arbol=city.prop('tree',...pos,a,.124,1.816)
  Object.assign(arbol,{copa:'bola',anchoCopa:.726,y:city.land.base(...pos)+.593})
  rect(u,v,.923,.887,.696)
  at(u,v,0,()=>{
    const acero=0x372c28
    m.box(0,.302,0,.892,.668,.862,0x645146,M.metal)
    m.floor(0,.642,0,.848,.815,0x514031,M.dirt)
    for(const s of lados){
      m.box(0,.633,s*.438,.958,.074,.054,acero,M.metal)
      m.box(s*.451,.633,0,.056,.074,.861,acero,M.metal)
      for(const q of lados)m.box(s*.432,.299,q*.418,.062,.741,.064,acero,M.metal)
      for(let j=0;j<5;j++){
        const x=(j-2)*.133
        m.ellipsoid(x,.656,s*.354,.094,.099,.085,j%2?0xa9b680:0x688454,M.grass,5,3)
      }
    }
  })
}

export function cuartelJulio(world,finca){
  const {city}=world
  const b=finca(478.51,-274.885)
  if(!b || b.type!=='public' || contorno(b).length!==4)return
  const i=2,f=frente(contorno(b),i),u=f.w/2+portada(f.w)
  const t=alta(city,b,i,u-1.026,u+1.026,'store','Policía Nacional · 18 de Julio','',null,'Calle Alcalde Muñoz')
  if(!t)return
  t.aliases='Comisaría cuartel Policía Armada dieciocho julio antiguo ambulatorio'
  t.nombres=['Policía Nacional de Alcalde Muñoz','Comisaría del 18 de Julio','Cuartel de la Policía Nacional']
  b.modelo=fachada
  forecourt(world,[...t.wall,f.yaw],site=>{
    site.patch(-portada(f.w),1.602,f.w,3.239,0xd1c1b2,M.paving,-.058,3.091)
    jardinera(site,4.244,2.921)
    jardinera(site,-7.062,2.643)
  },28,227)
  return t
}
