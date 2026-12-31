import { letters } from './lettering.js'
import { arco, paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const negro=0x1e1b21,oro=0xffce56,claro=0xfff9e3,rojo=0xc32f29,acero=0xb4bdc4,cristal=0x30414d
const lados=[-1,1]

// La R coronada en la puerta de la Vega y en el azulejo negro de la sala.
export function corona(m,x,y,z){
  letters(m,'R',[x,y,z],[1,0],.356,.629,oro,null,M.backlit)
  paño(m,x,y+.297,z,.492,.035,oro,M.metal)
  const p=j=>[x+j*.166,y+.397+.037*(j%2===0),z]
  for(let i=-2;i<=2;i++){
    const a=p(i),b=[x+i*.117,y+.309,z]
    m.tube(a,b,.018,.02,oro,M.metal,6)
    if(i<2)m.tube(b,p(i+1),.01,.012,oro,M.metal,6)
    m.ellipsoid(...a,.032,.032,.013,oro,M.metal,6,3)
  }
}

function fotos(m,u,z){
  // Carteles verticales con la foto del bocadillo y sus ingredientes.
  paño(m,u,1.426,z,.587,1.992,negro)
  for(const s of [-1,0,1]){
    m.at(pose(u,1.43+s*.62,z+.012,0,0,.371),()=>{
      for(const a of lados)m.ellipsoid(0,a*.129,.018,.256,.087,.019,0xeeb15a,M.plaster,9,4)
      for(const a of [-1,0,1]){
        paño(m,a*.151,.044,.032,.158,.066,a?0x95bd47:rojo)
        paño(m,a*.15,-.045,.032,.158,.093,a?0x9e4c20:0x71391e)
        paño(m,a*.144,.007,.041,.096,.033,claro)
      }
    })
  }
}

// A un lado del escaparate de Paterna del Río se ve la máquina de
// bolas. Los objetos que asoman del bajo quedan dentro del zócalo.
function bolas(m,x){
  const z=.173
  m.post(x,.034,z,.698,.132,rojo,M.metal,10,.118)
  m.post(x,.693,z,.096,.156,oro,M.metal,12)
  m.ellipsoid(x,.938,z,.189,.201,.144,0x7094a1,M.glass,12,6)
  m.post(x,1.103,z,.043,.115,rojo,M.metal,11)
  for(let i=0;i<17;i++){
    const a=i*2.39,r=.142*Math.sqrt(i/17)
    m.ellipsoid(x+r*Math.cos(a),.945+r*Math.sin(a),z+.129-r*.215,.039,.037,.039,
      [oro,0x39cc7a,rojo,0x6057ec,0xff85c4][i%5],M.plaster,6,3)
  }
  paño(m,x,.509,.311,.117,.144,acero,M.chrome)
  paño(m,x,.491,.32,.067,.028,negro)
}

function maceta(m,x){
  const z=.154
  m.post(x,.034,z,.29,.085,claro,M.porcelain,9,.139)
  m.post(x,.314,z,.046,.15,rojo,M.porcelain,9)
  for(let i=0;i<11;i++){
    const a=2.4*i,u=x+Math.sin(a)*.091,v=z+Math.cos(a)*.087,y=.461+.02*i
    m.tube([x,.351,z],[u,y,v],.019,.011,0x457541,M.plaster,5)
    m.ellipsoid(u,y-.051,v,.067,.041,.051,0x55833a,M.plaster,6,3)
    m.ellipsoid(u,y,v,.048,.044,.043,i%2?rojo:0xf14231,M.plaster,6,3)
  }
}

// En los cristales del segundo local se anuncian las pizzas.
function pizza(m,x,y){
  const disco=(u,h,z,r,c,n)=>m.tube([u,h,z-.008],[u,h,z],r,r,c,M.plaster,n)
  disco(x,y,.125,.454,0xce7e41,22)
  disco(x,y,.132,.401,0xf5c764,22)
  for(let i=0;i<15;i++){
    const a=i*2.39,r=.326*Math.sqrt((i+.5)/15)
    disco(x+r*Math.cos(a),y+r*Math.sin(a),.141,i%3?.06:.041,i%3?rojo:0x709047,8)
  }
}

function cristalera(m,w,h,vega,detalle){
  const u=vega?0:-w*.211,an=vega?1.574:w*.292
  const borde=u+an*.5
  const marco=vega?negro:acero
  paño(m,0,h*.5-.147,.041,w,h+.315,vega?negro:0x8c9795)
  paño(m,u,h*.5,.058,an+.142,h,marco,M.metal)
  paño(m,u,h*.5,.069,an,h-.093,cristal,M.window)
  if(vega){
    corona(m,0,1.552,.086)
    paño(m,an*.5+.22,h-.185,.104,.292,.212,negro)
    letters(m,'155',[an*.5+.22,h-.184,.11],[1,0],.257,.118,oro)
    for(const s of lados){
      const x=s*(w+an)*.25,a=(w-an)*.5
      paño(m,x,h*.476,.052,a-.238,h*.914,cristal,M.glass)
      paño(m,x,h*.653,.073,a-.238,h*.556,0xc0b29f,M.shutter,[0,0,a,.762])
      if(detalle){
        fotos(m,s*(w*.5-.474),.107)
        pizza(m,s*(an*.5+.872),.852)
      }
    }
  }else{
    const x=(borde+w*.5)*.5,ancho=w*.5-borde-.162
    paño(m,x,h*.737,.066,ancho,h*.476,cristal,M.window)
    paño(m,x,h*.443,.082,ancho,.395,negro)
    letters(m,'EL GRAN KEBAB RACHID',[x,h*.443,.089],[1,0],ancho*.944,.276,oro,null,M.backlit)
    if(detalle){
      paño(m,x,h*.834,.079,ancho,h*.261,0x878a82,M.shutter,[0,0,ancho*.743,.537])
      for(let j=0;j<20;j++){
        const a=x+(j-9.5)*ancho/20
        const pie=h*.504,punta=h*(.654+.057*Math.sin(j*3.48))
        m.tri([a-.09,pie,.09],[a+.09,pie,.09],[a-.063,punta,.09],oro)
        m.tri([a-.075,pie,.092],[a+.069,pie,.092],[a+.084,punta-.071,.092],0xff9f22)
      }
      fotos(m,-w*.5+.35,.086)
      bolas(m,u-an*.5+.054)
      maceta(m,borde+.216)
      paño(m,u,h-.211,.087,an-.089,.225,negro)
      letters(m,'PEDIDOS',[u,h-.213,.093],[1,0],an-.235,.187,claro)
    }
  }
  if(detalle){
    const x=u+an*.351
    m.box(x,1.149,.148,.037,.703,.047,acero,M.chrome)
    for(const a of lados)m.box(x,1.149+a*.286,.112,.031,.034,.084,acero,M.metal)
  }
}

export function letreroRachid(m,t,w,h,detalle){
  const vega=t.number==='155'
  const alto=Math.min(.824,h-.118-2.057),y=h-alto-.121
  cristalera(m,w,y,vega,detalle)
  m.box(0,y+alto*.5,.117,w,alto,.214,negro,M.metal)
  for(const a of lados)m.box(0,y+alto*(.5+a*.48),.236,w,.037,.036,acero,M.metal)
  letters(m,'EL GRAN KEBAB RACHID',[0,y+alto*(vega?.6:.5),.232],[1,0],w*.914,alto*.658,oro,null,M.backlit)
  if(vega){
    if(detalle)letters(m,'PIZZA · RESTAURANTE · TACOS',[0,y+alto*.191,.235],[1,0],w*.762,.135,claro)
  }else{
    m.box(0,h-.06,.147,w*.86,.145,.236,claro,M.cloth)
    if(detalle)for(let k=-7;k<=7;k++)paño(m,k*w*.057,h-.06,.269,w*.027,.145,rojo,M.cloth)
  }
  return true
}

// El piso del 47 conserva las dos ventanas en arco, la barandilla
// curvada del balcón y la balaustrada del peto sobre el ocre.
export function casaPaterna({m,w,nivel,y,top,filas,detalle,cota}){
  const crema=0xffedd5,miel=0xd4a15f,gris=0x9ca5a1
  const borde=filas[0].l-w*.5,x=(borde-w*.5)*.5,an=borde+w*.5
  const zocalo=cota(x)+1.219
  paño(m,0,(y+top)*.5,0,w,top-y,miel)
  paño(m,x,(y+nivel)*.5,.018,an,nivel-y,gris)
  paño(m,x,(y+zocalo)*.5,.032,an,zocalo-y,0x676060,M.tile,[0,0,an*.16,.47])
  m.box(0,nivel+.034,.067,w,.131,.189,crema,M.marble)
  m.box(0,top-.291,.041,w,.147,.238,crema,M.marble)
  m.box(0,top-.824,.041,w,.184,.314,crema,M.marble)
  const hueco=top-nivel-1.071
  const u=-w*.074,base=nivel+.182
  paño(m,u,base+hueco*.411,.026,1.411,hueco*.822,crema)
  paño(m,u,base+hueco*.41,.044,1.131,hueco*.721,cristal,M.window)
  m.box(u,base-.077,.324,2.1,.143,.771,crema,M.marble)
  paño(m,u,base+.424,.696,2.043,.905,negro,M.rail,[0,0,1.57,1])
  for(const s of lados){
    const a=base+hueco*.439
    const l=-w*.33+s*.533,r=.356
    if(detalle){
      m.box(u+s*1.014,base+.427,.362,.044,.866,.688,negro,M.metal)
      m.box(u+s*1.014,base+.864,.379,.044,.046,.701,negro,M.metal)
      m.box(u+s*.277,base+hueco*.422,.066,.049,hueco*.737,.034,crema)
    }
    paño(m,l,a,.039,.873,hueco*.258,crema)
    paño(m,l,a,.051,r*2,hueco*.214,cristal,M.window)
    const b=a+hueco*.107
    m.ellipsoid(l,b,.058,r,r,.021,cristal,M.window,12,6)
    arco(m,l,b,.088,r,.095,crema,10)
    m.box(l,a+.093,.103,.057,hueco*.214+r*.57,.071,crema)
    const p=s<0?w*.131:w*.332,ancho=s<0?.784:1.425
    paño(m,p,a+.162,.027,ancho+.172,hueco*.444,crema)
    paño(m,p,a+.162,.047,ancho,hueco*.387,claro,M.shutter,[0,0,ancho,1])
  }
  m.box(u,base+.866,.697,2.118,.052,.059,negro,M.metal)
  const q=borde-.345
  paño(m,q,cota(q)+2.498,.061,.419,.253,claro)
  letters(m,'47',[q,cota(q)+2.498,.07],[1,0],.327,.2,0x274456)
  if(!detalle)return
  paño(m,0,top-.569,.058,w,.391,0x9b7751)
  for(let i=0;i<38;i++){
    const u=((i+.5)/38-.5)*w
    m.post(u,top-.793,.142,.433,.051,crema,M.marble,6)
    m.post(u,top-.734,.142,.114,.098,crema,M.marble,6,.067)
    m.box(u,top-.973,.113,.113,.178,.134,crema,M.marble)
  }
}
