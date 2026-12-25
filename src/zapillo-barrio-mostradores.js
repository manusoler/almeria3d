import { M, tint } from './mesh.js'
import { panel } from './viviendas.js'
import { escaparate, letrero } from './zapillo-barrio-escaparates.js'

const blanco=0xfff9ea,azul=0x235679,acero=0xb6b8b2,rojo=0x972d32
const naranja=0xd4692d,negro=0x33404a

function pescado(m,x,y,z,r,c){
  const u=x+r*.502
  m.tri([x-r,y,z],[x+r,y,z],[x,y+r*.328,z],c,M.metal)
  m.tri([x-r,y,z],[x+r,y,z],[x,y-r*.321,z],0xf2f2eb,M.metal)
  m.tri([x-r*.735,y,z],[x-1.09*r,y+r*.304,z],[x-1.09*r,y-r*.306,z],c,M.metal)
  panel(m,u,y-.017,z+.012,.052,.044,negro)
}

function corte(m,x,y,z,w,c){
  const r=w*.434,s=w*.28
  m.quad([x-r,y,z],[x+r,y,z],[x+s,y+.259,z],[x-s,y+.259,z],c)
  for(let i=0;i<3;i++)panel(m,x,y+i*.063+.047,z+.008,w*(.734-.054*i),.024,0xf9d9c4)
}

export function abastos(m,t,w,h,detalle){
  const mar=t.title==='Pescadería Avenida',c=mar?azul:rojo
  const [,y]=escaparate(m,w,h,detalle,c,0xe3e1d7,0x596668,(x,a,alto,s)=>{
    panel(m,x,.336,.056,a,alto-.349,0xc3bfb7,M.tile,[0,0,a*.75,1.81])
    panel(m,x,.029,.074,a,.852,c,M.metal)
    if(!detalle)return
    const n=Math.max(2,Math.floor(a/.596)),paso=a/n
    m.box(x,.891,.088,a,.123,.143,acero,M.chrome)
    panel(m,x,.945,.096,a,.596,blanco,M.marble)
    for(let i=0;i<n;i++){
      const u=x+paso*(i+.5-.5*n),k=(i+2+s)%3
      if(mar){
        pescado(m,u,1.105,.12,paso*.416,k?0x5c7991:0x9c6460)
        pescado(m,u,1.348,.12,paso*.364,k?0x53818b:0x7d8f97)
      }else{
        corte(m,u,.955,.111,paso,k?0xa6463e:0xd08b76)
        corte(m,u,1.239,.111,paso,k?0xdf8a6e:0x8e3035)
      }
    }
    m.box(x,1.542,.137,a,.075,.112,acero,M.metal)
    panel(m,x,1.671,.085,a*.693,.287,c)
    const texto=mar?s<0?'PESCADO':'MARISCO':s<0?'CARNES':'EMBUTIDOS'
    letrero(m,texto,x,1.811,.097,a*.615,.237)
  })
  letrero(m,t.title,0,y,.169,w*.761,.521)
  if(detalle)for(const s of [-1,1]){
    const x=w*.439*s
    if(mar)pescado(m,x,y,.177,.289,0x8fc7c5)
    else for(let j=0;j<3;j++)panel(m,x,y-.09+.078*j,.183,.348,.039,blanco)
  }
  return true
}

function panelHerramientas(m,x,w){
  panel(m,x,.212,.064,w,1.827,0x79614b,M.iroko,[0,0,w,1.463])
  panel(m,x,1.187,.083,w,1.021,0xb9ac94,M.metal)
  const n=Math.floor(w/.416)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    const y=1.332+(i%3)*.039
    panel(m,u,y,.112,.049,.628,negro,M.metal)
    panel(m,u,y,.119,.078,.316,i%2?naranja:azul,M.rubber)
    if(i%2)panel(m,u,y+.588,.131,.314,.138,0x5f686e,M.chrome)
    else{
      panel(m,u,y+.553,.125,.186,.078,acero,M.chrome)
      for(const s of [-1,1])panel(m,u+s*.083,y+.619,.121,.046,.128,0xc3c5c6,M.chrome)
    }
  }
  for(let j=0;j<2;j++){
    const y=.284+j*.414
    panel(m,x,y,.093,w,.064,naranja,M.metal)
    for(let i=-1;i<=1;i++){
      const u=x+w*.303*i
      panel(m,u,y+.073,.084,w*.246,.288,tint(j?negro:azul,.949+.131*i),M.metal)
      panel(m,u,y+.168,.098,.196,.094,blanco)
      panel(m,u,y+.293,.098,w*.249,.033,naranja)
    }
  }
}

export function ferreteria(m,t,w,h,detalle){
  const [,y]=escaparate(m,w,h,detalle,negro,0x485058,0x363938,(x,a,alto,s)=>{
    panel(m,x,.066,.059,a,alto-.091,blanco,M.workshops,[.002,.254,.998,.495])
    if(!detalle)return
    if(s<0)panelHerramientas(m,x,a)
    else{
      for(let j=-1;j<=1;j++){
        const u=x+j*a*.302
        m.box(u,.934,.099,.442,.404,.119,j===1?naranja:azul,M.metal)
        panel(m,u,1.086,.164,.479,.054,blanco,M.metal)
        panel(m,u,.842,.165,.224,.142,blanco)
      }
      panel(m,x,.374,.108,a,.364,naranja)
      letrero(m,'PINTURA · HERRAMIENTAS',x,.557,.12,a-.17,.246)
    }
  })
  letrero(m,t.title,0,y,.174,w*.872,.554)
  panel(m,0,y-.265,.164,w,.083,naranja)
  for(const s of [-1,1])m.box(s*(w/2-.063),h*.5,.087,.123,h,.174,naranja,M.metal)
  return true
}

export function estadio(m,t,w,h,detalle){
  const [,y]=escaparate(m,w,h,detalle,0x2a4662,0xf2eee6,0x434a4f,(x,a,alto,s)=>{
    panel(m,x,.124,.061,a,alto-.174,blanco,M.workshops,[.03,.754,.74,.995])
    if(!detalle)return
    const colores=[0xfad461,0xba3733,0x4c9589,0x185b94]
    for(let j=0;j<2;j++){
      for(let i=0;i<6;i++){
        const u=x+(i-2.5)*a*.157,v=.432+j*.473
        panel(m,u,v,.113,a*.132,.411,colores[(i+2+s+j)%4],M.cloth)
        panel(m,u,v+.184,.126,a*.084,.119,blanco)
      }
      m.box(x,.427+j*.473,.112,a,.058,.068,0xc7aa81,M.iroko)
    }
  })
  letrero(m,t.title,0,y,.173,w*.856,.568)
  panel(m,0,y-.252,.176,w,.057,0xf8c441)
  return true
}
