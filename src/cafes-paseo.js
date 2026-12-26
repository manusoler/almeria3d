import { oficinaMariposas } from './casa-mariposas.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { barril, mesaCalle } from './terrazas-centro.js'

const rosa=0xde1974,blanco=0xfffaeb,roble=0x663425,granate=0x941c32,laton=0xd4b478,piedra=0xe7d2b6

// Las lonas de la confitería dan a las dos calles. El nombre sigue la
// inclinación de la tela y la banderola se lee desde los dos sentidos.
function toldo(m,x,y,w,detalle){
  const l=x-w/2,r=x+w/2
  m.quad([l,y,1.614],[r,y,1.614],[r,y+.898,.157],[l,y+.898,.157],rosa,M.cloth)
  m.quad([l,y+.886,.157],[r,y+.886,.157],[r,y-.012,1.614],[l,y-.012,1.614],0xa00f4b,M.cloth)
  m.box(x,y-.035,1.619,w,.071,.089,blanco,M.metal)
  for(const u of [l+.031,r-.031]){
    m.tube([u,y,1.612],[u,y+.898,.157],.026,.026,blanco,M.metal,5,false)
    if(detalle)m.tube([u,y+.012,1.592],[u,y+.027,.155],.022,.022,blanco,M.metal,5,false)
  }
  letters(m,'La Dulce Alianza',null,null,w*.81,.38,blanco,(u,v)=>[x+u,y+.489+v*.525,.857-v*.851])
}

export function confiteria(m,t,w,h,detalle){
  const d=(w-1.773)/2,y=h-.918,puerta=1.392
  paño(m,0,h/2-.224,.054,w,h+.448,roble,M.iroko)
  paño(m,0,y/2,.081,puerta,y,0x846455,M.services,[.02,.505,.23,.747])
  for(const s of [-1,1]){
    const x=(w-d)*s/2
    const u=s>0?.49:.018
    paño(m,x,(h+.482)*.5,.094,d-.254,h-.525,0xfff0cc,M.services,[u,.506,u+.49,.747])
    m.box(x,.104,.133,d,.906,.17,piedra,M.marble)
    m.box((w-.187)*s/2,h/2-.19,.143,.187,h+.38,.213,piedra,M.marble)
    toldo(m,s*w*.25,y,w*.5-.165,detalle)
    if(!detalle)continue
    m.box(s*.052,1.271,.165,.029,.584,.054,laton,M.chrome)
    m.post(s*.968,-.114,.367,.907,.122,0x352a29,M.metal,8,.192)
    m.ellipsoid(s*.968,.881,.367,.208,.232,.203,0x33602b,M.plaster,8,4)
    for(let i=0;i<2;i++){
      const a=.689+i*.273
      m.box(x,a,.137,d-.306,.038,.061,laton,M.metal)
      for(let j=0;j<7;j++){
        const c=[0xc48745,0xf5c679,0x84442f][(j+2*i)%3]
        m.ellipsoid(x+(j-3)*d*.114,a+.069,.142,.118,.053,.066,c,M.plaster,6,3)
      }
    }
    paño(m,x,(y+.573)/2,.223,.031,y-.573,laton,M.metal)
  }
  letters(m,'CONFITERÍA',[0,y+.282,.121],[1,0],1.649,.246,blanco,null,M.backlit)
  const a=.157-w/2
  m.box(a,y+.346,.743,.066,1.093,1.054,rosa,M.metal)
  for(const s of [-1,1]){
    letters(m,'La Dulce',[a+s*.042,y+.403,.743],[0,-s],.909,.214,blanco)
    letters(m,'Alianza',[a+s*.042,y+.253,.743],[0,-s],.884,.201,blanco)
  }
  return true
}

export function lateralAlianza(m,w,base,fin,detalle){
  const d=(w-fin-.364)/2
  for(let i=0;i<2;i++){
    const x=fin/2+d*(i-.5)
    m.box(x,base+1.652,.078,d,4.123,.191,roble,M.iroko)
    paño(m,x,base+1.689,.184,d-.272,2.483,0xd3c5a5,M.services,[.018+i*.476,.51,.504+i*.476,.745])
    m.box(x,base+.14,.147,d,.84,.198,piedra,M.marble)
    toldo(m,x,base+2.768,d-.092,detalle)
  }
}

// La marquesina se quiebra a ambos lados. En el bajo, la cristalera
// amplia de la izquierda y la puerta de latón se separan por un pilar.
function pasaje(m,t,w,h,detalle){
  const alto=h-.964,ancho=w*.731
  paño(m,0,h/2-.261,.041,w,h+.522,piedra,M.marble)
  paño(m,0,alto*.5,.072,w-.465,alto,0xceb997,M.grocers,[.037,.005,.96,.246])
  m.box(0,alto/2,.135,.786,alto,.216,piedra,M.marble)
  for(const s of [-1,1]){
    m.box(s*w*.248,alto-.102,.163,w*.444,.206,.187,laton,M.metal)
    m.box(s*(w/2-.249),alto/2,.136,.092,alto,.118,laton,M.metal)
  }
  const rotulo=(d,centro)=>{
    m.box(0,alto+.364,0,d,.715,.094,granate,M.metal)
    m.box(0,alto+.827,0,d,.261,.113,laton,M.metal)
    m.box(0,alto+.013,0,d,.045,.112,laton,M.metal)
    if(centro){
      letters(m,'Parrilla Pasaje',[0,alto+.451,.056],[1,0],d-.672,.589,blanco,null,M.backlit)
      if(detalle)letters(m,'Desayunos · Aperitivos · Sherigan · Meriendas',[0,alto+.126,.062],[1,0],d-.27,.174,blanco)
    }else if(detalle)for(const [i,palabra] of ['CHOCOLATE','CON','CHURROS'].entries())
      letters(m,palabra,[0,alto+.557-i*.193,.059],[1,0],d-.194,.234,blanco)
  }
  m.box(0,alto+.072,.537,ancho,.136,1.082,0x574a39,M.iroko)
  m.at(pose(0,0,1.079),()=>rotulo(ancho,true))
  const dx=(w-ancho)/2
  for(const s of [-1,1])m.at(pose(s*(ancho+dx)/2,0,.588,-s*Math.atan2(.982,dx)),
    ()=>rotulo(Math.hypot(dx,.982),false))
  if(!detalle)return true
  for(const x of [w*.166,w*.282,w*.398]){
    m.box(x,alto/2,.129,.068,alto,.116,laton,M.metal)
    m.box(x-w*.056,1.146,.146,w*.111,.102,.127,laton,M.metal)
  }
  m.box(.048,1.164,.266,.639,.811,.134,roble,M.iroko)
  paño(m,.048,1.164,.342,.567,.747,0x292a23)
  letters(m,'MENÚ',[.048,1.391,.353],[1,0],.49,.195,blanco)
  for(let j=0;j<6;j++)paño(m,.01,.931+j*.06,.358,.417-.048*(j%3),.011,blanco)
  barril(m,w*.393,.456,roble,laton)
  for(const u of [-.333,-.162]){
    const x=w*u
    m.box(x,1.037,.513,.882,.072,.732,blanco,M.marble)
    for(const s of [-1,1])for(const v of [.263,.761])
      m.box(x+s*.364,.532,v,.046,1.002,.048,blanco,M.metal)
    for(const s of [-1,1]){
      m.box(x+s*.296,.679,.836,.313,.068,.297,roble,M.iroko)
      m.box(x+s*.296,.329,.836,.048,.654,.044,laton,M.metal)
    }
  }
  return true
}

// Registrar el barril y los veladores sólo cuando la marquesina
// esté alineada con los portales del lado impar de Rueda López.
export function parrillaPasaje(city,t){
  const giro=Math.atan2(t.dz,t.dx),w=t.r-t.l
  t.modelo=pasaje
  city.prop('wall',...offset(t.wall,w*.393,.456,giro),0,.347,1.081)
  for(const u of [-.333,-.162])city.solid(...offset(t.wall,u*w,.572,giro),.887,.829,giro,1.075)
}

const colores=new Map([
  ['Banco Santander',0xd91827],['Cajamar',0x116060],['BBVA',0x123469],['CajaSur',0xa91033],
  ['Unicaja Banco',0x1a732c],['Ibercaja',0x0263a5],['Caja Rural de Granada',0x165643],
  ['Druni',0xc11569],['Carrefour Market',0xb71b26],['Carrefour Express',0x398345],
  ...['Cortefiel','Tous','Intimissimi','Roberto Verino'].map(t=>[t,0x242224])
])

export function localesPaseo(world){
  for(const t of world.city.frontage){
    if(!t.title || !t.wall || t.modelo)continue
    const [x,z]=t.wall
    if(x< -42 || x>543 || z< -208 || z>534)continue
    if(t.title==='La Dulce Alianza' && Math.hypot(x-3.3,z+126.8)<1){
      t.modelo=confiteria
      forecourt(world,[x,z,Math.atan2(t.dz,t.dx)],site=>{
        mesaCalle(site,-2.945,5.803,Math.PI/2,0,true,rosa)
        mesaCalle(site,2.472,5.903,Math.PI/2,1,true,rosa)
      },11)
    }else if(t.title==='Cajamar' && t.street==='Puerta de Purchena')t.modelo=oficinaMariposas
    else if(colores.has(t.title))t.colorRotulo=colores.get(t.title)
  }
}
