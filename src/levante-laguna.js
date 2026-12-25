import { M, UP, tint } from './mesh.js'
import { along, bounds, inside, offset, pose, TAU } from './math.js'
import { boulder } from './coast.js'
import { forecourt } from './forecourt.js'
import { panel, verde, olmo } from './levante-jardin.js'
import { libre } from './levante-arquitectura.js'
import { surtidor } from './levante-agua.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet } from './paseos.js'

const origen=[6700,-2614,.143],nivel=.338,teca=0xcc9761,acero=0x465854

function carrizo(m,x,y,z,rng){
  const tone=tint(0x73954f,.783+rng()*.511)
  for(let i=0;i<11;i++){
    const a=2.4*i,r=rng()*.621,h=.538+rng()*.981
    const pt=(d,u,v)=>[x+Math.cos(a)*d+Math.sin(a)*u,y+v,z+Math.sin(a)*d-Math.cos(a)*u]
    m.tri(pt(r,-.071,-.116),pt(r,.071,-.116),pt(r*1.63,0,h*.81),tone,M.cloth,UP)
    if(i%4===0){
      m.tube(pt(r,0,-.071),pt(r*1.23,0,h),.018,.011,0x89904a,M.plaster,4,false)
      m.tube(pt(r*1.191,0,h-.197),pt(r*1.23,0,h),.036,.031,0x935e33,M.plaster,5)
    }
  }
}

function nenufares(m,x,z,rng){
  for(let i=0;i<9;i++){
    const t=TAU*rng(),d=rng()*1.289
    const u=x+d*Math.sin(t),v=z+d*Math.cos(t),y=nivel+.026+i*.003
    m.post(u,y,v,.027,.161+rng()*.103,0x718f35,M.plaster,7)
    if(i%4===0){
      for(let j=0;j<5;j++)m.tri([u,y+.027,v],[u+.113*Math.cos(j*1.257),y+.113,v+.113*Math.sin(j*1.257)],
        [u+.111*Math.cos((j+1)*1.257),y+.113,v+.111*Math.sin((j+1)*1.257)],0xf3cad8,M.plain,UP)
      m.ellipsoid(u,y+.11,v,.044,.063,.044,0xf5c931,M.plaster,6,3)
    }
  }
}

// Las isletas siguen los árboles del plano. Se mantiene la cota del
// terreno en sus raíces y la misma lámina horizontal en toda la cubeta.
function isla(m,x,z,rng,r){
  const n=14
  const p=(j,d,h)=>[x+Math.cos(j*TAU/n)*d,nivel+h,z+Math.sin(j*TAU/n)*d*.674]
  for(let i=0;i<n;i++){
    const a=p(i,r,-.09),b=p(i+1,r,-.09),c=p(i+1,r*.761,.198),d=p(i,r*.761,.198)
    m.quad(a,b,c,d,0x948069,M.rock)
    m.tri([x,nivel+.217,z],c,d,0x75943f,M.grass,UP)
    if(i%4===0)carrizo(m,...p(i,r*.716,.146),rng)
  }
}

function aireador(m,x,z,h){
  m.post(x,nivel-.081,z,.136,.624,acero,M.metal,14)
  for(let i=0;i<10;i++){
    const a=TAU*i/10
    surtidor(m,x+.313*Math.cos(a),nivel,z+.313*Math.sin(a),a,1.738,h*.689,.038)
  }
  m.post(x,nivel,z,h,.129,0xe3f6f1,M.jet,7,.051)
}

function charca(site,orilla){
  const {m,p,city,x,z,h,rng,a,tree}=site
  m.polygon(orilla,nivel,0x406457,M.lake)
  const footprint=orilla.map(v=>p(...v))
  city.solidShape(footprint,.661)
  for(let i=0;i<orilla.length;i++){
    const q=orilla[i],s=orilla[(i+1)%orilla.length]
    const pt=([u,v],d)=>[u*d,d===1?nivel+.076:h(u*d,v*d)-.142,v*d]
    m.quad(pt(q,1),pt(s,1),pt(s,1.141),pt(q,1.141),0xad9265,M.dirt,undefined,UP)
    const low=([u,v])=>[u,nivel-.391,v]
    m.quad(low(q),low(s),pt(s,1),pt(q,1),0x6a7546,M.rock)
    boulder(m,q[0],nivel+.032,q[1],.813+rng()*.625,.196+rng()*.347,.743,rng,false,i%3?0x9b866a:0xb8a282)
    if(i%3===0)carrizo(m,q[0]*.967,nivel,q[1]*.969,rng)
  }
  for(const t of city.features.near(x,z,29)){
    if(t.type!=='tree' && t.type!=='palm')continue
    const [u,v]=offset([0,0],t.x-x,t.z-z,-a)
    if(inside(u,v,orilla))isla(m,u,v,rng,1.615+rng()*.818)
  }
  for(const q of [[9,6],[2,11],[-8,-4],[-5,7],[12,-14]])nenufares(m,...q,rng)
  aireador(m,6.237,-2.337,2.426)
  aireador(m,-6.339,-12.97,1.988)
  for(let i=0;i<17;i++){
    const q=orilla[Math.floor(orilla.length*i/17)]
    const u=q[0]*1.18,v=q[1]*1.194
    if(Math.abs(u)<4.541 && v>0)continue
    const t=tree(u,v,i%3?'tree':'palm',i%3?6.316:8.893)
    if(t && i%4===1)t.copa='jacaranda'
  }
}

// Pasarela de observación. En el arranque las tablas siguen el perfil
// real del terreno y se elevan progresivamente hasta quedar a nivel.
function observatorio(site){
  const {m,city,a,p,h,y,rect,soffit,rng}=site
  if(!libre(city,...p(-1.91,18.072),6.56,6.126,a))return
  const x=-1.91,v=15.426,z=20.854,top=.749,fin=25.861
  const level=(u,t)=>top+(h(u,t)-.046-top)*Math.max(0,(t-z)/(fin-z))
  const pt=(u,t)=>[u,level(u,t),t]
  for(let i=0;i<50;i++){
    const v0=v+(fin-v)*i/50,v1=v+(fin-v)*(i+.989)/50,w=i<26?3.143:1.591
    m.quad(pt(x-w,v1),pt(x+w,v1),pt(x+w,v0),pt(x-w,v0),tint(teca,.811+rng()*.261),M.iroko,[0,0,w,.192],UP)
  }
  const ramp=(fin-v)*26/50+v
  m.box(x,top-.247,(v+ramp)/2,6.265,.478,ramp-v,olmo,M.iroko)
  city.addStep(...p(x,(v+ramp)/2),6.286,ramp-v,a,y+top)
  city.addStep(...p(x,(ramp+fin)/2),3.181,fin-ramp+.001,a,y,(u,w)=>level(x+u,w+(ramp+fin)/2))
  for(const s of [-1,1]){
    const u=x+s*3.017
    for(const t of [v+.157,ramp-.157]){
      m.box(u,top+1.173,t,.189,3.825,.202,olmo,M.iroko)
      m.box(u,top+.169,t,.259,.362,.273,acero,M.metal)
    }
    for(const b of [.483,.854])m.box(u,top+b,(v+ramp)/2,.101,.117,ramp-v,olmo,M.iroko)
    m.box(u,top+2.874,(v+ramp)/2,.213,.286,6.053,olmo,M.iroko)
    rect(u,(v+ramp)*.5,.211,ramp-v,1.701)
  }
  for(const t of [v+.157,ramp-.157])m.box(x,top+2.733,t,6.785,.274,.186,olmo,M.iroko)
  for(let i=0;i<17;i++)m.box(x,top+3.094,v-.224+i*.371,6.982,.168,.218,teca,M.iroko)
  soffit(x,(v+ramp)*.5,6.914,6.053,top+2.621)
  for(let i=-1;i<=1;i++)m.box(x+i*1.506,top+.479,v+.135,.14,1.012,.133,olmo,M.iroko)
  for(const b of [.323,.867])m.box(x,top+b,v+.132,6.085,.134,.159,teca,M.iroko)
  rect(x,v+.132,6.085,.169,1.414)
  panel(site,x-3.667,ramp+.466,0,'EL BOTICARIO','ZONA HÚMEDA')
}

export function laguna(world){
  const {city}=world
  const outline=[[-14,-21],[-7,-25],[2,-24],[10,-23],[15,-21],[16,-15],[15,-9],[17,-2],[18,5],[16,12],
    [12,14.882],[7,15],[-1,14.96],[-7,14],[-13.55,11],[-16,4],[-14,-3],[-13,-11],[-15,-16]]
  const orilla=outline.flatMap((q,i)=>[.178,.5,.822].map(t=>along(q,outline[(i+1)%outline.length],t)))
  const pts=orilla.map(v=>offset(origen,...v,origen[2]))
  if(!city.available(pts,bounds(pts),null))return
  const {p}=forecourt(world,origen,s=>{
    charca(s,orilla)
    observatorio(s)
  },43,396)
  const vista={key:'LagunaBoticario',description:'Laguna de El Boticario',
    access:p(-1.828,16.914),face:p(3.783,-1.216),pitch:.096,hour:15.736}
  connectStreet(city,vista,[6682.09,-2594.51],p(-1.91,27.2))
  vistaBarrio(city,'La Cañada',vista)
}
