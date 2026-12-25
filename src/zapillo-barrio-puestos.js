import { letters } from './lettering.js'
import { M, tint } from './mesh.js'
import { panel } from './viviendas.js'

const lonas=[0xf7f3e5,0x38855a,0xe1e7e5,0x415973,0x438ab1,0xf1eddd,0xb73734,0xd18d37]
const algodon=[0x4d83a2,0xdfd8c6,0xc44e3d,0x324764,0xf2bc62,0x55836e,0xc07b83]
const rotulos=['TEJIDOS','CAMISETAS','FRUTAS','BOLSOS','CAMISAS','HORTALIZAS','RETAL','PLANTAS']
const lino=0xf5ebd7,acero=0x9a9c92,olmo=0xbd8657

// Cubierta desmontable a dos aguas. Los volantes cosidos y los tubos
// terminan en la línea del mostrador y no invaden el pasillo del puesto.
function lona(m,w,h,c,k){
  const l=-w*.5,r=w*.5,alto=h+.389
  for(const s of [-1,1]){
    const z=1.557*s
    m.quad([l,h,z],[r,h,z],[r,alto,0],[l,alto,0],c,M.cloth)
    m.tri([s*r,h,-1.557],[s*r,h,1.557],[s*r,alto,0],tint(c,.87),M.cloth)
    const x=(r-.048)*s
    m.quad([x,-.35,-1.391],[x,-.35,1.377],[x,h,1.377],[x,h,-1.391],tint(c,.75),M.cloth)
    panel(m,x,-.32,1.401,.062,h+.366,acero,M.metal)
    panel(m,x,-.29,-1.414,.058,h+.332,acero,M.metal)
  }
  panel(m,0,-.339,-1.394,w,h+.351,tint(c,.782),M.cloth)
  panel(m,0,h-.308,1.558,w,.321,c,M.cloth)
  panel(m,0,h-.311,1.567,w,.033,lino,M.cloth)
  if(k%3===0)for(let i=0;i<8;i++)panel(m,(i-3.5)*w/8,h-.302,1.572,w*.066,.313,lino,M.cloth)
  panel(m,0,h-.133,1.39,w,.049,acero,M.metal)
}

function cajas(m,w,i,k){
  const tonos=i===2?[0xf08b22,0xc83e26,0xe1b638]:[0x629351,0xa53928,0x8db04b]
  for(let n=-1;n<=1;n++){
    const a=tonos[(n+k+1)%3],x=n*w*.313,b=w*.148
    m.quad([x-b,.914,1.32],[x+b,.914,1.32],[x+b,1.255,.421],[x-b,1.255,.421],tint(a,.874),M.dirt)
    panel(m,x,.827,1.323,b*2,.174,olmo,M.iroko)
    for(const s of [-1,1]){
      const u=x+b*s
      m.quad([u,.851,1.324],[u,.994,1.324],[u,1.341,.411],[u,.851,.411],olmo,M.iroko)
    }
    // Los frutos del primer cajón conservan la forma incluso acercando
    // la cámara. Detrás se agrupan en hileras de colores y alturas.
    for(let j=0;j<3;j++){
      const u=x+b*.647*(j-1),y=1.041+.079*((k+j+n+1)%2)
      m.ellipsoid(u,y,.984,.15,.129,.187,tint(a,.891+j*.087),M.plaster,4,3)
    }
    panel(m,x,1.218,.497,.357,.236,0x253838,M.plaster)
    letters(m,n===0?'2 KG':'1 KG',[x,1.337,.509],[1,0],.321,.14,lino)
  }
  for(let j=0;j<3;j++){
    const u=(j-1)*w*.276
    m.box(u,.793,-1.013,w*.244,1.759,.637,k%2?0x426746:0xa8784f,M.iroko,false)
    for(let n=0;n<3;n++)panel(m,u,.301*n+.838,-.687,w*.235,.037,0x594735)
    panel(m,u,1.498,-.671,w*.128,.113,lino,M.cloth)
  }
}

function ropa(m,w,k,camisa){
  panel(m,0,2.074,-.584,w-.085,.044,acero,M.metal)
  const n=Math.max(3,Math.floor(w/.77))
  for(let j=0;j<n;j++){
    const x=(j/n-.5+.5/n)*w,d=-.569+j*.039,y=1.999-.039*(j%3)
    const c=algodon[(k+3*j)%algodon.length],tono=tint(c,.72)
    panel(m,x,y,d,.038,2.126-y,acero,M.metal)
    panel(m,x,y-.892,d,.487,.865,c,M.cloth)
    for(const s of [-1,1]){
      const u=x+.061*s
      m.quad([u,y-.139,d],[x+.364*s,y-.4,d],[x+.465*s,y-.217,d],[u,y,d],c,M.cloth)
      m.tri([x,y-.171,d+.014],[x+s*.131,y-.019,d+.014],[x,y-.021,d+.014],tono,M.cloth)
    }
    if(camisa)panel(m,x,y-.863,d+.018,.035,.761,lino,M.cloth)
    else if(j%2===0)panel(m,x,y-.439,d+.018,.476,.089,lino,M.cloth)
  }
  for(let j=-1;j<=1;j++){
    const x=w*.29*j,c=algodon[(k+j+4)%algodon.length]
    m.box(x,.934,.894,.734,.183,.587,c,M.cloth,false)
    m.box(x+.047,1.073,.883,.687,.104,.571,tint(c,.719),M.cloth,false)
  }
}

function bolsos(m,w,k){
  for(let j=0;j<5;j++){
    const x=(j-2)*w*.188,y=.857+.058*(j%2),c=j%2?0x633f31:0xb57241
    const z=1.083-.249*(j%2)
    m.box(x,y+.194,z,.541,.408,.217,c,M.iroko,false)
    const a=[x,y+.662,z+.031]
    for(const s of [-1,1]){
      m.quad([x+s*.192,y+.35,z],[x+s*.146,y+.35,z],a,[x+s*.058,y+.662,z+.031],c,M.iroko)
      panel(m,x+s*.136,y+.128,z+.116,.047,.269,tint(c,.722),M.iroko)
    }
    panel(m,x,y+.212,z+.121,.081,.069,0xd3ab73,M.metal)
  }
  panel(m,0,1.948,-.657,w-.117,.083,acero,M.metal)
  for(let j=0;j<10;j++)panel(m,(j-4.5)*w*.083,.93,-.627,.093,1.047,
    j%2?0x916144:k%2?0x4c3730:0x2d3e40,M.iroko)
}

function plantas(m,w,k){
  for(let j=0;j<7;j++){
    const x=(j-3)*w*.123,z=j%2?1.041:.577,c=j%2?0xa64c2e:0xc87853
    m.post(x,.868,z,.316,.125,c,M.plaster,6,.193)
    const h=1.485+.091*((k+j)%5)
    for(const s of [-1,1]){
      m.tri([x-.184,1.164,z],[x+.188,1.164,z],[x+s*.239,h,z-.086],s<0?0x407850:0x68934b,M.cloth)
      panel(m,x+s*.153,h-.111,z+.049,.118,.123,j%2?0xd33c50:0xf6c161,M.cloth)
    }
  }
}

function tejidos(m,w,k){
  for(let j=0;j<7;j++){
    const x=(j-3)*w*.135,c=algodon[(k+j)%algodon.length]
    const a=.771+.082*((k+j)%4)
    panel(m,x,a,-.387,w*.123,2.146-a,c,M.cloth)
    for(const y of [a+.276,a+.337,1.947])panel(m,x,y,-.374,w*.123,.047,lino,M.cloth)
  }
  for(let j=0;j<5;j++){
    const x=(j-2)*w*.173,c=algodon[(k+j*3)%algodon.length]
    m.quad([x-.313,.881,1.317],[x+.316,.881,1.317],[x+.316,.881,.399],[x-.313,.881,.399],c,M.cloth)
    panel(m,x,.223+j*.033,1.316,.628,.659-j*.033,c,M.cloth)
    panel(m,x,.364+j*.033,1.337,.628,.061,lino,M.cloth)
  }
}

export function puestoZapillo(m,w,k,orden){
  const clase=orden%rotulos.length,c=lonas[(k>>>9)%lonas.length]
  const h=2.536+(k%4)*.06
  lona(m,w,h,c,k)
  const frente=w-.189
  m.box(0,.29,.827,frente,1.148,.924,tint(c,.91),M.cloth,false)
  m.box(0,.845,.83,w-.132,.059,.97,lino,M.plaster)
  if(clase===2 || clase===5)cajas(m,frente,clase,k)
  else if(clase===1 || clase===4)ropa(m,frente,k,clase===4)
  else if(clase===3)bolsos(m,frente,k)
  else if(clase===7)plantas(m,frente,k)
  else tejidos(m,frente,k)
  if(k%3!==0){
    const nombre=rotulos[clase],r=.205*nombre.length
    panel(m,0,h-.289,1.578,r+.263,.284,0x353c3b,M.plaster)
    letters(m,nombre,[0,h-.148,1.592],[1,0],r,.303,lino)
  }
}
