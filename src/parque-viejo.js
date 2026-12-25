import { M, UP } from './mesh.js'
import { pose, offset, TAU, random, distance } from './math.js'
import { forecourt } from './forecourt.js'
import { plant } from './landscape.js'
import { nozzle } from './familias.js'
import { places } from './almeria.js'
import { letters } from './lettering.js'
import { columna } from './portadas.js'
import { parcela, libre, maceta } from './levante-arquitectura.js'
import { vistaBarrio } from './vistas-barrio.js'
import { ribbon, surface, walkway } from './suelo.js'

const marmol=0xf2eee3,basamento=0xd9cdb6,friso=0xcab497,agua=0x327897
const eje=[-942,248.55,-.0341]

function busto(m){
  const blanco=0xfffcf4
  m.box(0,1.121,0,.977,.771,.913,basamento,M.marble)
  m.box(0,1.558,0,1.082,.141,.981,marmol,M.marble)
  m.box(0,2.073,0,.774,.932,.734,marmol,M.marble)
  m.box(0,2.547,0,.961,.13,.893,basamento,M.marble)
  letters(m,'NICOLÁS',[0,2.135,.371],[1,0],.659,.146,0x806950)
  letters(m,'SALMERÓN',[0,1.973,.371],[1,0],.707,.157,0x806950)
  m.post(0,2.612,0,.41,.32,blanco,M.marble,13,.367)
  m.ellipsoid(0,3.072,0,.602,.234,.339,blanco,M.marble,14,7)
  m.ellipsoid(0,3.306,0,.321,.365,.277,blanco,M.marble,12,7)
  m.ellipsoid(0,3.622,.048,.224,.326,.228,blanco,M.marble,12,8)
  m.ellipsoid(0,3.431,.154,.184,.259,.166,marmol,M.marble,10,6)
  for(const s of [-1,1]){
    m.tube([.308*s,3.247,.157],[.062*s,2.894,.329],.076,.04,marmol,M.marble,8)
    m.ellipsoid(.19*s,3.611,.025,.073,.1,.049,blanco,M.marble,8,4)
    m.tube([.055*s,3.71,.245],[.155*s,3.71,.197],.026,.018,basamento,M.marble,6)
  }
  m.tube([0,3.723,.245],[0,3.608,.33],.042,.059,blanco,M.marble,7)
}

function estanque(site){
  const {m,p,y,city}=site,r=4.989,z=5.144,n=52
  const anillo=(i,d,h)=>[Math.cos(i*TAU/n)*d,h,z+Math.sin(i*TAU/n)*d]
  const aguaY=.393
  const borde=[]
  for(let i=0;i<n;i++){
    const [u,,v]=anillo(i,r,.47)
    borde.push(p(u,v))
    m.quad(anillo(i,r,-.663),anillo(i,r,.541),anillo(i+1,r,.541),anillo(i+1,r,-.663),basamento,M.marble)
    m.quad(anillo(i,r,.541),anillo(i,r-.39,.541),anillo(i+1,r-.39,.541),anillo(i+1,r,.541),i%4?marmol:basamento,M.marble,undefined,UP)
    m.quad(anillo(i,r-.39,.541),anillo(i,r-.39,.328),anillo(i+1,r-.39,.328),anillo(i+1,r-.39,.541),marmol,M.marble)
  }
  city.solidShape(borde,.542)
  m.post(0,.348,z,.045,r-.363,agua,M.water,n)
  m.post(0,aguaY,z+.96,.143,.315,friso,M.marble,16)
  nozzle(m,0,aguaY+.136,z+.96,1.488,6,y)
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    const point=t=>[Math.cos(a)*t*1.615,aguaY+.13+3.685*t*(1-t)-.141*t,z+.96+Math.sin(a)*t*1.615]
    for(let k=0;k<8;k++)m.tube(point(k/8),point((k+1)/8),.025,.031,0xc3e6ee,M.jet,5,false)
    m.ellipsoid(...point(1),.167,.044,.177,0xbce9ef,M.jet,6,3)
  }
}

function rotunda(site){
  const {m,city,p,tree,patch}=site
  estanque(site)
  for(const s of [-1,1]){
    m.box(s*5.758,.075,-.997,6.292,1.053,1.946,basamento,M.marble)
    m.box(s*5.766,.604,-.997,6.318,.226,2.009,marmol,M.marble)
    m.box(s*5.931,.942,-1.558,5.736,.669,.588,friso,M.marble)
    m.box(s*5.938,1.333,-1.568,5.81,.142,.733,marmol,M.marble)
    tree(s*9.408,1.753,'cypress',7.662)
    tree(s*11.033,3.492,'palm',10.46)
    maceta(m,s*7.384,.717,-.539,.376,0xc83863)
  }
  for(const [h,r,c] of [[.171,3.244,basamento],[.487,3.106,marmol],[.659,2.939,basamento],[.795,2.747,marmol]])
    m.post(0,h-.51,0,.531,r,c,M.marble,42)
  for(const s of [-1,1]){
    columna(m,2.266*s,.779,.442,4.421,.281,basamento,true)
    columna(m,1.123*s,.779,-1.325,4.421,.281,basamento,true)
    const a=[2.266*s,5.364,.44],b=[1.123*s,5.364,-1.325]
    m.at(pose((a[0]+b[0])/2,5.381,(a[2]+b[2])/2,.998*s),()=>{
      m.box(0,0,0,2.776,.426,.922,friso,M.marble)
      m.box(0,.273,0,2.911,.176,1.149,marmol,M.marble)
    })
  }
  m.box(0,5.369,-1.325,2.921,.412,.94,friso,M.marble)
  m.box(0,5.65,-1.325,3.163,.169,1.155,marmol,M.marble)
  busto(m)
  if(!city.survey)city.solidShape([[-8.932,0],[-8.932,-1.976],[-2.622,-1.976],[-1,-3],[1,-3],[2.622,-1.976],
    [8.932,-1.976],[8.932,0],[3.173,0],[2.93,1.619],[-2.93,1.619],[-3.173,0]].map(q=>p(...q)),5.738)
  patch(0,6.27,13.16,12.284,0xe3ccb1,M.paving,.032,2.361)
  const path=[[-6.58,.128],[6.58,.128],[6.58,12.412],[-6.58,12.412]]
  surface(site,path,.032)
  ribbon(site,path,.164,0xc2876c,M.marble,.051,true)
  for(const s of [-1,1])city.fixture(p(s*2.661,1.828),site.y+1.184,.289)
}

// El vaso y el pabellón son dos huellas diferentes en el Parque Viejo.
// La segunda llega como edificio en los datos de la ciudad.
function monumento(world){
  const {city}=world
  if(city.survey){
    const b=parcela(city,eje[0],eje[1],'Monumento a Nicolás Salmerón')
    if(!b)return
    b.modelled=true
    b.height=5.738
  }else if(!city.site(-942,252.29,18,14,eje[2],0))return
  const site=forecourt(world,eje,rotunda,21,385)
  vistaBarrio(city,'La Chanca',{key:'Salmeron',description:'Monumento a Nicolás Salmerón · Parque Viejo',
    aliases:['Navarro Rodrigo','Puerta del Socorro'],access:site.p(2.677,12.262),face:site.p(0,1.442),pitch:-.026,hour:15.374})
}

export function* parqueViejo(world){
  monumento(world)
  yield
  const {city}=world
  if(!city.survey)return
  // Tramos entre los pasos transversales de la alameda. Dividir cada
  // recta para que las pérgolas y el paseo desaparezcan juntos a distancia.
  const camino=[[-930.27,255.98],[-814.11,255.32],[-752.18,279.03],[-625.43,327.08],[-335.92,438.21]]
  for(let i=1;i<camino.length;i++){
    const a=camino[i-1],b=camino[i],d=distance(a,b),n=Math.ceil(d/72)
    const giro=Math.atan2(b[1]-a[1],b[0]-a[0])
    for(let j=0;j<n;j++){
      const origin=offset(a,d*(j+.5)/n,0,giro)
      forecourt(world,[...origin,giro],site=>alameda(site,d/n,i*10+j),d/(2*n)+12,276)
      yield
    }
  }
  city.entrances.set(13,{...places[13],p:[-462,389.82],access:[-462,389.82],face:[-380,421.29],pitch:-.036})
  vistaBarrio(city,'Casco histórico',{key:'Alameda',description:'Paseo del Parque Viejo',
    access:[-499.38,375.491],face:[-603.11,335.74],pitch:-.029,hour:11.13})
}

const ladrillo=0xcc8357, madera=0x6a462f
function porche(site,u,v,signo,rng){
  const {m,city,h,p,a,rect}=site
  if(!libre(city,...p(u,v),8.567,3.719,a))return false
  const top=h(u,v)+3.225
  for(const s of [-1,1]){
    for(const i of [-1,0,1]){
      const x=u+3.683*i,z=v+1.342*s,b=h(x,z)-.308
      m.box(x,(b+top)/2,z,.444,top-b,.444,ladrillo,M.brick)
      for(const y of [b+.738,top-.404,top-.22])m.box(x,y,z,.514,.126,.514,basamento,M.marble)
      m.box(x,top-.081,z,.624,.153,.624,marmol,M.marble)
      rect(x,z,.459,.459,top-b)
    }
    m.box(u,top+.005,v+1.342*s,8.314,.209,.204,madera,M.iroko)
  }
  for(let i=-9;i<=9;i++){
    const x=u+i*.417
    m.box(x,top+.179,v,.131,.17,3.553,madera,M.iroko)
    if(i%3===0)continue
    for(const s of [-1,1]){
      const z=v+s*(1.243+rng()*.457)
      m.ellipsoid(x,top+.147,z,.474,.226+rng()*.163,.516,i%2?0x516f31:0x688244,M.grass,6,3)
      if((i+s)%3===0)m.ellipsoid(x,top+.067,z+s*.302,.299,.244,.226,0xd54774,M.plain,6,3)
    }
  }
  // La banca se entrega al mismo sistema que las de las plazas.
  for(const s of [-1,1]){
    const x=u+s*1.831,z=v+.906*signo
    const bank=plant(city,...p(x,z),'bench',.847,a+(signo>0?Math.PI:0))
    if(bank)bank.y=site.y+h(x,z)+.019
  }
  const pad=[[u-4.171,v-1.773],[u+4.171,v-1.773],[u+4.171,v+1.773],[u-4.171,v+1.773]]
  site.patch(u,v,8.342,3.546,0xe9caaa,M.paving,.019)
  surface(site,pad,.019)
  return true
}

function alameda(site,length,seed){
  const {m,p,a,city,h,tree}=site
  const rng=random(seed*563),d=length*.5
  const level=.009
  walkway(site,[[-d,0],[d,0]],5.926,0xe7d2b1,M.paving,level)
  for(const side of [-1,1]){
    for(const [z,w,c] of [[2.771,.241,0x966d50],[2.539,.073,0xb37e50]]){
      const v=z*side
      ribbon(site,[[-d,v],[d,v]],w,c,M.marble,level+.015)
    }
    const withBench=side>0 || seed%2===0
    const centre=side*length*.17
    const patio=withBench && porche(site,centre,side*5.87,side,rng)
    const n=Math.floor(length/7.419)
    for(let j=0;j<n;j++){
      const u=length*((j+.5)/n-.5)
      const v=side*(4.127+rng()*.245)
      if(patio && Math.abs(centre-u)<5.441)continue
      const [x,z]=p(u,v)
      if(city.objectAt(x,z,2.073) || !city.site(x,z,1.437,1.437,a,0))continue
      const type=j%4===0?'palm':j%4===1?'lamp':'tree'
      const t=tree(u,v,type,type==='lamp'?4.619:8.754+rng()*3.784)
      if(t && type==='tree')t.copa=j%7===0?'jacaranda':'extendida'
      if(!t || type==='lamp')continue
      const y=h(u,v)-.03
      for(const k of [-1,1]){
        m.box(u+k*.586,y,v,.112,.166,1.272,friso,M.ashlar)
        m.box(u,y,v+k*.586,1.081,.166,.11,friso,M.ashlar)
      }
    }
  }
}
