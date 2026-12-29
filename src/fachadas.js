import { M, tint } from './mesh.js'
import { mix, pose } from './math.js'
import { panel } from './viviendas.js'
import { planter } from './balcones.js'

const ivory=0xf9f3e7,limestone=0xe6d7bb,iron=0x323937,steel=0x7d817f,glass=0x405467
const lime={
  forja:[0xffefd7,0xf5cda9,0xfffcf4,0xffdfae,0xeed8ba],
  azulejo:[0xfffbef,0xe8ecde,0xfff0cc,0xfbe0c9,0xfcf1dc],
  costa:[0xfdfffe,0xd0ebf0,0xfffcf5,0xe0f3ef,0xffebcc],
  acero:[0xfdf6e9,0xe0ddd6,0xf8d9be,0xf4eee2,0xdfe7e5]
}

// El normal de la fachada apunta a +Z. Un patio o una medianera no deben
// recibir un portón de carga o un nuevo portal a pie de calle.
export function streetSide(city,pos,length){
  const [x,,z]=pos(length*.5,0,.856)
  if(city.buildingAt?.(x,z,.075))return false
  if(!city.net)return true
  const [u,,v]=pos(length*.5,0,5.27)
  return !!city.net.surface(u,v,4.35)
}

function ledge(m,x,y,w,z,c){
  m.floor(x,y,z/2,w,z,c,M.marble)
  panel(m,x,y-.085,z,w,.085,c,M.marble)
  for(const s of [-1,1]){
    const u=x+w*.5*s
    m.quad([u,y-.085,0],[u,y-.085,z],[u,y,z],[u,y,0],c,M.marble)
  }
}

function threshold(m,x,y,w,h,paint,seed,sea){
  // Recercado de piedra y dintel con vierteaguas. Algunos accesos
  // conservan la puerta de madera de la fotografía y otros se esmaltan.
  ledge(m,x,y+h+.051,w+.393,.174,ivory)
  for(const s of [-1,1])panel(m,x+s*(w*.5+.068),y,.055,.137,h,limestone,M.marble)
  if(seed%4!==1){
    const c=seed%4===0?0x70462f:paint
    panel(m,x,y-.114,.037,w,h+.114,c,M.metal)
    for(const s of [-1,1]){
      const u=x+w*.237*s
      panel(m,u,y+.148,.053,w*.413,h*.723,tint(c,.72))
      for(const v of [.083,.362,.613]){
        panel(m,u,y+v*h,.066,w*.378,h*.226,tint(c,1.173),M.plaster)
      }
    }
    if(sea || seed%5===0 || seed%3!==0){
      panel(m,x,y+h*.848,.056,w*.901,h*.121,0x806c54,M.window)
      for(let i=-1;i<=1;i++)panel(m,x+i*w*.241,y+h*.847,.063,.029,h*.123,c)
    }
    m.box(x+w*.084,y+1.052,.096,.041,.217,.078,0xd6ac6a,M.metal)
  }
  if(sea || seed%5===0){
    // Porche ligero, abierto por debajo para dejar libre el paso.
    const d=.692
    for(const s of [-1,1]){
      const u=x+s*w*.569
      m.tube([u,y+h-.351,.037],[u,y+h+.117,d],.037,.036,paint,M.metal,4,false)
    }
    for(let i=0;i<6;i++)m.box(x,y+h+.154,d*(i+.58)/6,w+.643,.082,.084,paint,M.iroko)
  }else if(seed%3===0){
    panel(m,x,y+h-.332,.119,w*.871,.318,glass,M.window)
    panel(m,x,y+h-.38,.123,w*.944,.051,ivory)
    for(let j=0;j<5;j++)panel(m,x+(j-2)*w*.172,y+h-.328,.129,.027,.311,iron)
  }
}

// Se recortan por separado los cinco vanos de la textura de cal existente.
// La misma semilla fija las puertas, colores y huecos en las dos distancias.
export function smallHouses(m,pos,length,ya,yb,top,floors,seed,finish,detail){
  const n=Math.max(2,Math.round(length/2.846)),w=length/n
  const {paint,family}=finish,sea=family==='costa'
  const color=lime[family][seed%5],skirt=seed%3===0?paint:seed%2?0xa78669:0xc2b193
  const start=pos(0,0,0),end=pos(length,0,0)
  const yaw=Math.atan2(end[2]-start[2],end[0]-start[0])
  const height=x=>mix(ya,yb,x/length)-.084
  const count=Math.max(1,Math.round(n/3.7))
  m.at(pose(...start,yaw),()=>{
    for(let j=0;j<n;j++){
      const l=j*w,r=l+w,x=l+w*.5,y=height(x)
      const k=seed+j*257
      const bay=j+(seed>>>5)%n
      const door=Math.floor((bay+1)*count/n)!==Math.floor(bay*count/n)
      const u=door?(seed%2?0:.8):(.2+(k%3)*.2)
      const h=(top-y)/floors
      const span=w*(door?.626:.681)
      m.quad([l,height(l),0],[r,height(r),0],[r,top,0],[l,top,0],color,M.barrio,
        [u,floors===1?.466:.003,u+.2,.997],[0,0,1],[.81,.81,1,1])
      m.quad([l,height(l)-.49,.007],[r,height(r)-.49,.007],
        [r,height(r)+.01,.007],[l,height(l)+.01,.007],skirt,M.plaster)
      if(!detail)continue
      const band=(a,b)=>{
        const high=.53+(seed%4)*.073
        const tiles=sea || seed%3===1
        const uv=tiles?[.217,.933,.217+(b-a)*.032/(high+.16),.997]:[0,0,(b-a)*3.76,3]
        m.quad([a,height(a)-.163,.019],[b,height(b)-.163,.019],
          [b,height(b)+high,.019],[a,height(a)+high,.019],tiles?ivory:skirt,tiles?M.barrio:M.porcelain,uv)
        m.quad([a,height(a)+high-.051,.028],[b,height(b)+high-.051,.028],
          [b,height(b)+high+.004,.028],[a,height(a)+high+.004,.028],paint)
      }
      if(door){
        band(l,x-span/2)
        band(x+span/2,r)
        threshold(m,x,y,span,Math.min(3.12,h*.892),paint,k,sea)
      }else{
        band(l,r)
        const sill=y+h*.316
        ledge(m,x,sill,w*.744,.138,ivory)
        panel(m,x,sill,.108,span,h*.557,iron,M.rail,[0,0,span,1])
        for(const v of [.06,.474])panel(m,x,sill+h*v,.118,span+.036,.033,iron,M.metal)
        if(k%4===1 && h>2.65)planter(m,x,sill,.145,span*.58,k)
      }
      if(floors>1){
        const sill=y+h*1.237
        ledge(m,x,sill,w*.746,.125,ivory)
        if(k%3===2){
          for(const s of [-1,1]){
            const u=x+s*w*.392
            panel(m,u,sill,.066,w*.156,h*.574,paint,M.shutter,[0,0,1,h*.574])
          }
        }
        if(k%7===1)planter(m,x,sill,.124,w*.462,k)
      }
    }
    if(!detail)return
    ledge(m,length*.5,top+.018,length+.053,.216,ivory)
    panel(m,length*.5,top-.182,.073,length,.101,paint)
    if(floors===2 && sea)panel(m,length*.5,(top+height(length/2))*.5,.056,length,.112,ivory)
  })
}

export function warehouse(m,pos,length,ya,yb,top,seed,finish,detail){
  const {paint}=finish,light=seed%2?0xe7e6dc:0xc2c9c8
  const p=pos(0,0,0),q=pos(length,0,0)
  const angle=Math.atan2(q[2]-p[2],q[0]-p[0])
  const bays=Math.max(1,Math.round(length/11.73)),w=length/bays
  const base=(ya+yb)/2,h=top-Math.max(ya,yb)
  m.at(pose(...p,angle),()=>{
    m.quad([0,ya-.43,0],[length,yb-.43,0],[length,top,0],[0,top,0],light,M.siding,[0,0,length,3.54*h])
    panel(m,length*.5,top-.348,.041,length,.348,paint,M.metal)
    m.quad([0,ya-.42,.027],[length,yb-.42,.027],[length,yb+.784,.027],[0,ya+.784,.027],0x9e9b91,M.plaster)
    const clerestory=h>5.28
    if(clerestory)panel(m,length*.5,top-1.566,.044,length,.871,glass,M.window)
    for(let j=0;j<bays;j++){
      const x=w*(j+.5),y=mix(ya,yb,x/length)
      const height=Math.min(4.451,h-(clerestory?1.856:.531))
      const width=Math.min(w*.717,5.87),u=x+(w>9.2?w*.113:0)
      panel(m,u,y-.21,.051,width+.28,height+.366,paint,M.metal)
      panel(m,u,y-.19,.063,width,height+.19,light,M.shutter,[0,0,width,height*.701])
      if(!detail)continue
      if(w>9.2){
        const a=x-w*.323
        panel(m,a,y-.199,.069,1.331,2.553,paint,M.metal)
        panel(m,a,y+1.168,.082,.964,.789,glass,M.window)
        panel(m,a+.46,y+.811,.092,.057,.331,ivory,M.metal)
      }
      for(const s of [-1,1]){
        panel(m,x+s*(w/2-.078),y-.113,.083,.167,top-y+.131,paint,M.metal)
        m.box(u+s*(width*.5+.143),y+height*.5,.106,.147,height+.189,.19,0x717777,M.metal,false)
      }
      if(clerestory){
        const n=Math.max(2,Math.round(w/1.26))
        for(let i=1;i<n;i++)panel(m,x+w*(i/n-.5),top-1.563,.051,.056,.884,light,M.metal)
      }
      panel(m,u,y+.079,.09,width,.085,0x57595b,M.metal)
      m.box(u,y+height+.212,.141,1.241,.163,.281,paint,M.metal)
      m.box(u,y+height+.115,.21,1.094,.041,.218,0xffebae,M.lamp)
    }
    if(detail && top>base+3.99)ledge(m,length*.5,top-.281,length,.31,paint)
  })
}

// Mirador cerrado de tres paños. Los montantes comparten las esquinas de
// los cristales, también en las dos hojas oblicuas de la galería.
export function mirador(m,pos,x,y,span,h,paint,seed){
  const u=pos(x,y,0),v=pos(x+1,y,0)
  m.at(pose(...u,Math.atan2(v[2]-u[2],v[0]-u[0])),()=>{
    const depth=.737,hue=seed%2===0?paint:0x544638
    const cap=Math.min(3.552,h-.158)
    const points=[[-span,0],[-span*.714,depth],[span*.714,depth],[span,0]]
    for(const level of [0,cap]){
      const a=points.map(([x,z])=>[x,level,z])
      m.quad(...a,limestone,M.marble)
    }
    for(let i=0;i<3;i++){
      const [x,z]=points[i],[r,d]=points[i+1]
      const w=Math.hypot(r-x,d-z)
      m.at(pose((x+r)/2,0,(z+d)/2,Math.atan2(d-z,r-x)),()=>{
        panel(m,0,0,0,w,.694,hue,M.metal)
        panel(m,0,.68,0,w,cap-.68,glass,M.window)
        const n=i===1?3:1
        for(let j=0;j<n;j++){
          const mid=(j+.5-n*.5)*w/n
          panel(m,mid,.202,.011,w/n-.117,.337,tint(hue,1.43),M.metal)
          panel(m,mid,.241,.021,w/n-.178,.256,hue,M.metal)
          panel(m,mid-w/n*.5,.663,.026,.067,cap-.666,hue,M.metal)
        }
        panel(m,w*.5,.663,.026,.067,cap-.666,hue,M.metal)
        for(const v of [.043,.657,cap-.513,cap-.104])panel(m,0,v,.032,w,.089,hue,M.metal)
        for(const v of [-.069,cap-.013])panel(m,0,v,.063,w+.052,.123,ivory,M.marble)
        panel(m,0,cap-.316,.041,w,.044,0xb89864,M.metal)
      })
    }
    for(const s of [-1,1])m.tube([span*.537*s,-.491,.019],[span*.537*s,-.061,.618],
      .064,.066,hue,M.metal,5,false)
  })
}

// En los bajos sin comercios registrados se conservan los escaparates
// originales y se da relieve al portal y sus persianas laterales.
export function lobby(m,pos,left,right,y,top,paint,seed){
  const x=(left+right)*.5,w=right-left,h=top-y
  if(w<6.56 || h<2.368 || h>5.1)return
  const p=pos(x,y,0),q=pos(x+1,y,0)
  m.at(pose(...p,Math.atan2(q[2]-p[2],q[0]-p[0])),()=>{
    for(const s of [-1,1]){
      const u=w*.332*s,span=w*.207
      const col=seed%3===0?0xc1b8a5:seed%2?0xa9aba8:0xa69b8a
      panel(m,u,-.14,.026,span+.115,h*.942,0x46474c)
      panel(m,u,-.116,.046,span,h*.917,col,M.shutter,[0,0,span,h*.772])
      panel(m,u,.113,.053,span,.058,iron,M.metal)
    }
    // La puerta de locales.webp ocupa del 44 % al 59 % del paño.
    // Dar relieve a las jambas sin tapar la luz del zaguán al acercarse.
    const door=w*.15,mid=w*.016,lintel=h*.952
    for(const s of [-1,1]){
      panel(m,mid+door*.5*s,-.17,.064,.073,lintel+.212,paint,M.metal)
      m.box(mid+.106*s,1.143,.119,.026,.474,.048,0xc0ad81,M.metal)
    }
    panel(m,mid,-.106,.084,.052,lintel*.873,paint,M.metal)
    panel(m,mid,lintel*.816,.071,door,.061,paint,M.metal)
    ledge(m,mid,lintel,door+.31,.274,ivory)
    m.box(mid,.027,.077,door+.146,.067,.196,ivory,M.marble)
    panel(m,w*.113,1.31,.068,.181,.364,steel,M.metal)
    for(let j=0;j<4;j++)panel(m,w*.113,1.343+j*.051,.082,.084,.026,iron)
  })
}
