import { M, tint, UP } from './mesh.js'
import { forecourt } from './forecourt.js'
import { panel } from './viviendas.js'
import { letters } from './lettering.js'
import { settleGarden } from './suelo.js'
import { frente, parcela, volumen, libre } from './levante-arquitectura.js'
import { vistaBarrio } from './vistas-barrio.js'

const blanco=0xf5f2e8,basalto=0x343938,metal=0xa9b8bf,acero=0x384f59
const cota=.728

function abastos(m,b,city,detail){
  return volumen(m,b,city,blanco,({i,w,wall,low,base})=>{
    wall()
    const alto=i===0?cota+.761:base+.713
    panel(m,0,low,.021,w,alto-low,basalto,M.marble,[0,0,w/3,(alto-low)/3])
    m.box(0,5.668,.079,w+.106,.342,.316,0xcacbc6,M.metal)
    m.box(0,5.949,.118,w+.121,.214,.382,blanco,M.plaster)
    if(i===0){
      for(const s of [-1,1]){
        const x=5.869*s
        m.box(x,2.407,.087,4.633,3.487,.228,basalto,M.metal)
        panel(m,x,cota,.209,4.444,3.241,0x354352,M.window)
        for(let j=-2;j<=2;j++){
          m.box(x+j*1.081,2.307,.223,.071,3.192,.134,metal,M.metal)
          if(!detail)continue
          panel(m,x,1.593+j*.026,.266,4.39,.014,0xdbe3e4,M.metal)
        }
        m.box(x,3.203,.258,4.438,.104,.216,acero,M.metal)
        m.box(x,cota+.073,.26,4.477,.166,.154,0x738896,M.metal)
        if(detail){
          for(const k of [-1,1])m.box(x+k*.162,1.692,.319,.044,.572,.083,metal,M.metal)
          letters(m,'ENTRADA',[x,3.535,.266],[1,0],2.038,.255)
        }
        const u=s*13.527
        panel(m,u,1.187,.061,4.565,1.85,0xadb3b2,M.shutter,[0,0,4.565,1.85])
        m.box(u,1.114,.105,4.768,.155,.295,basalto,M.plaster)
        for(let j=-2;j<=2;j++)panel(m,u+j*.91,3.51,.03,.717,.646,0x404c51,M.window)
      }
      m.box(0,3.051,.109,6.21,1.324,.168,0x172125,M.metal)
      letters(m,'MERCADO',[0,3.253,.203],[1,0],5.408,.868)
      panel(m,0,2.876,.208,5.839,.031,0xeeeeeb)
      letters(m,'LOS ÁNGELES',[1.652,2.654,.207],[1,0],2.421,.362)
      letters(m,'ALMERÍA',[-2.114,2.654,.207],[1,0],1.412,.275)
      if(detail)for(let k=-13;k<=13;k++){
        panel(m,k*.209,1.684,.069,.087,.326,k%3?0x8e9b56:0xbe764a)
      }
      return
    }
    const n=Math.floor(w/4.14)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      panel(m,x,3.745,.042,2.66,.934,0x475357,M.window)
      if(detail)for(const d of [-1,0,1])panel(m,x+.648*d,3.745,.052,.054,.941,metal)
      if(j%4===0){
        panel(m,x,low,.047,2.657,3.151-low,0x898e91,M.shutter,[0,0,2.657,3.151-low])
        m.box(x,3.188,.192,2.814,.219,.473,metal,M.metal)
      }
      m.box(x+w/(2*n)-.265,2.597,.036,.284,5.828,.214,0xe3e1d7,M.plaster)
    }
  },5.982,0xb7b6ac)
}

function marquesina({m,rect,soffit}){
  m.box(0,4.694,2.325,21.768,.283,4.723,metal,M.metal)
  m.box(0,4.724,4.689,21.906,.586,.172,0xaab7ba,M.metal)
  m.box(0,4.985,4.653,21.984,.061,.266,blanco,M.metal)
  for(let i=-21;i<=21;i++)m.box(i*.504,4.551,2.324,.022,.028,4.492,0x81949e,M.metal)
  soffit(0,2.332,21.81,4.701,4.425)
  for(const s of [-1,1]){
    const x=8.437*s
    for(const k of [-1,1])m.box(x+k*.109,2.604,2.28,.116,3.807,.218,metal,M.metal)
    m.box(x,.97,2.28,.439,.573,.329,0x768995,M.metal)
    for(const u of [-1,1]){
      const root=[x,2.896,2.28],tip=[x,4.549,2.28+u*2.176]
      m.tube(root,tip,.123,.093,metal,M.metal,6)
      m.tube([x,3.249,2.28],[x,4.501,2.28+u*1.228],.064,.057,metal,M.metal,6)
      for(let j=1;j<=4;j++)m.box(x,2.943+j*.279,2.28+u*.305*j,.201,.068,.168,metal,M.metal)
      m.box(x+u*1.53,4.514,2.28+u*1.433,1.487,.068,.128,0xf6f7ed,M.lamp)
    }
    rect(x,2.28,.4,.297,4.667)
  }
}

function graderio({m,city,p,y,a,h,rect}){
  // La pendiente de Llano Amarillo hace aflorar más gradas al sureste.
  // Los tramos ya enterrados no deben bajar al peatón bajo la plaza.
  const grada=(u,v,w,d,top)=>{
    m.box(u,(top-1.6)/2,v,w,top+1.6,d,0xb9b4a8,M.plaster)
    m.box(u,top-.026,v,w,.052,d+.006,0xdedbcf,M.marble)
    city.addStep(...p(u,v),w,d,a,y,(x,z)=>top>h(u+x,v+z)-.1?top:null)
  }
  grada(-.843,1.424,20.31,2.848,cota)
  const n=11
  for(let j=0;j<n;j++)grada(.431,3.007+j*.321,17.762,.322,cota-(j+1)*.164)
  const baranda=(x,z0,z1,t0,t1)=>{
    const point=(k,r)=>[x,t0+(t1-t0)*k+r,z0+(z1-z0)*k]
    for(const r of [.683,.917])m.tube(point(0,r),point(1,r),.039,.039,acero,M.metal,7)
    for(let j=0,n=Math.ceil((z1-z0)/1.266);j<=n;j++)m.tube(point(j/n,-.205),point(j/n,.915),.037,.037,acero,M.metal,7)
    rect(x,(z0+z1)/2,.068,z1-z0,1.6)
  }
  for(const x of [-10.982,-8.495,9.279])baranda(x,.241,2.848,cota,cota)
  baranda(9.279,2.848,6.383,cota,-1.099)
  baranda(.136,2.848,5.015,cota,-.444)
  // Rampa entre pasamanos dobles en el extremo alto de la plaza.
  const r=-10.986,s=-8.476,start=2.848,end=10.529,bottom=-.48
  m.quad([r,bottom,end],[s,bottom,end],[s,cota,start],[r,cota,start],0xb0aaa2,M.paving,[0,0,1,3],UP)
  for(const x of [r,s]){
    m.quad([x,-1,end],[x,bottom,end],[x,cota,start],[x,-1,start],0xccc6b9,M.marble)
    baranda(x,start,end,cota,bottom)
  }
  city.addStep(...p((r+s)/2,(start+end)/2),s-r,end-start,a,y,(_,v)=>
    cota+(bottom-cota)*(.5+v/(end-start)))
}

function fruteria({m,city,p,a,at,rect},u,v){
  if(!libre(city,...p(u,v),3.859,2.646,a))return
  const pino=0xc6894a
  at(u,v,0,()=>{
    for(const s of [-1,1])for(const d of [-1,1])m.post(s*1.667,-.265,.813*d,2.661,.04,acero,M.metal,6)
    for(let j=0;j<15;j++){
      const l=(j-7.5)*.251,r=l+.251,col=j%2?0x308257:0xf9eed8
      m.quad([l,2.248,1.168],[r,2.248,1.168],[r,2.829,-.153],[l,2.829,-.153],col,M.cloth)
      m.quad([l,2.829,-.153],[r,2.829,-.153],[r,2.412,-1.074],[l,2.412,-1.074],col,M.cloth)
      panel(m,(r+l)/2,2.078,1.168,.251,.17,col,M.cloth)
      m.tri([l,2.08,1.168],[(r+l)/2,1.978,1.168],[r,2.08,1.168],col,M.cloth)
    }
    m.box(0,.202,.435,3.398,.942,.858,0x815130,M.iroko)
    for(let j=0;j<6;j++){
      const x=(j-2.5)*.546
      m.box(x,.735,.458,.516,.185,.74,pino,M.iroko)
      for(let k=0;k<4;k++)panel(m,x,.085+k*.144,.872,.509,.105,pino,M.iroko)
      for(let k=0;k<12;k++){
        const color=[0xe55c26,0x8ba52d,0xc53423,0xe4c130,0x613542,0xf79018][j]
        m.ellipsoid(x+((k%3)-1)*.165,.851+Math.floor(k/3)*.035,.74-Math.floor(k/3)*.171,
          .092,.096,.091,tint(color,.856+(k%4)*.091),M.plaster,6,3)
      }
    }
    m.box(0,1.801,-.514,2.67,.435,.047,0x265040,M.plaster)
    letters(m,'FRUTA DEL DÍA',[0,1.81,-.485],[1,0],2.436,.308,0xffecc9)
  })
  rect(u,v+.453,3.432,.866,1)
  for(const s of [-1,1])rect(u+s*1.667,v-.813,.082,.082,2.45)
}

export function mercadoAngeles(world){
  const {city}=world,b=parcela(city,386.46,-906.17,'Plaza de Abastos de Los Ángeles')
  if(!b || b.points.length!==7)return
  b.height=6.056
  b.modelo=abastos
  const {x,z,yaw}=frente(b.points,0),first=city.streetProps.length
  const {p}=forecourt(world,[x,z,yaw],site=>{
    graderio(site)
    marquesina(site)
    fruteria(site,-14.636,4.447)
    for(const [u,v] of [[-17.41,7.823],[-11.871,7.167],[10.49,6.694],[13.233,2.863]]){
      const o=site.tree(u,v,'tree',7.295)
      if(o)o.copa='estrecha'
    }
    site.tree(11.614,4.849,'bench',.872,-1.16)
  },26,266)
  settleGarden(city,first)
  vistaBarrio(city,'Los Ángeles',{key:'MercadoAngeles',description:'Mercado de Los Ángeles · Llano Amarillo',
    access:p(-4.614,12.437),face:p(-.51,.3),pitch:-.067,hour:16.55})
}
