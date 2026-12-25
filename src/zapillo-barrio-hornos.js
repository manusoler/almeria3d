import { M, tint } from './mesh.js'
import { panel } from './viviendas.js'
import { escaparate, letrero } from './zapillo-barrio-escaparates.js'

const nata=0xfff4da,roble=0x9b5934,pan=0xe6a551,mar=0x20686c

function palmera(m,x,y){
  const c=0xffd68e,z=.193
  panel(m,x,y-.245,z,.036,.331,c)
  for(let i=0;i<7;i++){
    const a=3.967+i*.768,b=a+.332
    const punto=(ang,r)=>[x+Math.cos(ang)*r,y+.061+Math.sin(ang)*r*.649,z]
    m.tri(punto(0,0),punto(a,.262),punto(b,.122),c,M.plaster)
  }
}

function toldo(m,w,alto,c){
  const n=Math.max(9,Math.round(w/.435))|1,paso=w/n
  const y=alto-.279
  if(y<2.227)return
  for(let j=0;j<n;j++){
    const l=paso*(j-n*.5),r=l+paso,color=j%2?nata:c
    m.quad([l,y,1.161],[r,y,1.161],[r,alto,.167],[l,alto,.167],color,M.cloth)
    panel(m,(l+r)*.5,y-.163,1.161,paso,.169,color,M.cloth)
    m.tri([l,y-.163,1.161],[r,y-.163,1.161],[(l+r)/2,y-.224,1.161],color,M.cloth)
  }
  for(const s of [-1,1]){
    const x=(w/2-.056)*s
    m.tube([x,y,.144],[x,y,1.15],.029,.026,roble,M.metal,4,false)
  }
}

function panes(m,x,a,s){
  const n=Math.max(2,Math.floor(a/.43)),paso=a/n
  panel(m,x,-.21,.087,a,.821,roble,M.iroko,[0,0,a,.74])
  for(let j=0;j<3;j++){
    const y=.637+.351*j
    m.box(x,y,.132,a,.07,.131,j%2?0x594030:roble,M.iroko)
    for(let i=0;i<n;i++){
      const u=x+paso*(i+.5-n*.5),r=paso*.415
      const c=(i+j+s)%3?pan:0xc57937
      if(s>0 || !j){
        const h=.168+(i%2?.091:.028)
        m.quad([u-r,y+.034,.165],[u+r,y+.034,.165],[u+.88*r,y+h*.765,.153],
          [u-.88*r,y+h*.765,.153],c,M.plaster)
        m.quad([u-.88*r,y+h*.765,.153],[u+.88*r,y+h*.765,.153],
          [u+.53*r,y+h,.124],[u-.53*r,y+h,.124],0xebad5b,M.plaster)
        for(const d of [-1,1]){
          const x=u+d*r*.282
          m.quad([x-.043,y+.09,.173],[x-.021,y+.09,.173],
            [x+.039,y+h*.875,.156],[x+.017,y+h*.875,.156],0xffda83)
        }
      }else{
        const f=j===1?0x8e4d32:0xf9dfaa
        panel(m,u,y+.017,.119,r*1.79,.154,f,M.plaster)
        panel(m,u,y+.091,.139,r*1.806,.041,j===1?0xf9dfaa:0x9a3e28,M.plaster)
        panel(m,u,y+.164,.142,r*1.819,.048,nata,M.plaster)
        panel(m,u+.043,y+.201,.146,.069,.061,0xa32622,M.plaster)
      }
    }
  }
  for(const d of [-1,0,1])m.box(x+d*a*.5,1.19,.175,.057,1.217,.047,roble,M.iroko)
  m.box(x,1.789,.13,a,.076,.121,0xd7b37d,M.metal)
}

export function panaderia(m,t,w,h,detalle){
  const [alto,y]=escaparate(m,w,h,detalle,mar,roble,0x423534,(x,a,alto,s)=>{
    panel(m,x,.149,.061,a,alto-.198,nata,M.services,s<0?[.027,.503,.6,.744]:[.254,.503,.802,.744])
    if(detalle)panes(m,x,a,s)
  })
  const palma=t.title==='La Palmera'
  letrero(m,t.title,0,y,.169,w*.551,.641)
  if(detalle){
    for(const s of [-1,1]){
      letrero(m,s>0?'BOLLERÍA':'PANADERÍA',s*w*.393,y,.171,w*.178,.285,0xffdea8)
      if(palma)palmera(m,w*.25*s,y)
    }
    toldo(m,w-.097,alto,mar)
  }
  return true
}

function asador(m,x,w){
  const oscuro=0x512616
  panel(m,x,.147,.079,w,1.961,0x90929a,M.metal)
  panel(m,x,.441,.093,w-.163,1.578,oscuro)
  for(let j=0;j<4;j++){
    const y=.627+.383*j
    panel(m,x,y,.113,w-.112,.031,0xdae2e4,M.chrome)
    const n=Math.max(3,Math.floor(w/.553)),paso=(w-.263)/n
    for(let i=0;i<n;i++){
      const u=x+(i+.5-n/2)*paso,c=j%2?0xbd602d:0xd08b4d
      const r=paso*.37
      m.quad([u-r*.533,y-.141,.126],[u+r*.533,y-.128,.126],
        [u+r,y-.017,.133],[u-r,y-.044,.133],tint(c,.73),M.plaster)
      m.quad([u-r,y-.044,.133],[u+r,y-.017,.133],[u+.724*r,y+.116,.117],
        [u-.637*r,y+.142,.117],c,M.plaster)
      m.quad([u-r*.742,y-.063,.151],[u+r*.082,y-.083,.144],
        [u+r*.471,y+.013,.142],[u-r*.825,y+.058,.156],tint(c,1.109),M.plaster)
    }
  }
  m.box(x,1.137,.134,.061,1.961,.063,0xc0c7ca,M.metal)
  m.box(x,.436,.136,w,.083,.073,0xc0c7ca,M.metal)
}

export function burPollo(m,t,w,h,detalle){
  const c=0xa2352d
  const [,y]=escaparate(m,w,h,detalle,c,0xcabda4,0x4c3430,(x,a,alto,s)=>{
    panel(m,x,.119,.061,a,alto-.163,nata,M.grocers,s<0?[.013,.253,.5,.496]:[.6,.253,.974,.496])
    if(detalle && s<0)asador(m,x,a)
    if(detalle && s>0){
      panel(m,x,.757,.114,1.377,1.091,0xf0cd91,M.iroko)
      panel(m,x,.792,.128,1.316,1.029,0x563027)
      for(const [j,l] of ['POLLO ASADO','PATATAS','ENSALADAS','PARA LLEVAR'].entries())
        letrero(m,l,x,1.646-j*.213,.14,1.108,.202)
    }
  })
  letrero(m,t.title,0,y,.174,w*.62,.693)
  for(const s of [-1,1]){
    letrero(m,s<0?'ASADOR':'COMIDAS',s*w*.379,y,.169,w*.181,.294,nata)
    panel(m,s*w*.374,y-.193,.173,w*.179,.036,pan)
  }
  return true
}

export function ultramarinos(m,t,w,h,detalle){
  const c=0x226051
  const [,y]=escaparate(m,w,h,detalle,c,0xeee4d2,0x393e3b,(x,a,alto,s)=>{
    panel(m,x,.136,.061,a,alto-.176,0xfff8ea,M.grocers,s<0?[.02,.755,.71,.991]:[.29,.755,.98,.991])
    if(detalle){
      const n=Math.ceil(a/2.1)
      for(let j=1;j<n;j++)m.box(x+a*(j/n-.5),alto*.5,.109,.083,alto,.129,nata,M.metal)
      for(let i=-1;i<=1;i++){
        const u=x+i*a*.313
        panel(m,u,.845,.189,a*.232,.417,i<0?c:0xedc166)
        letrero(m,['FRUTA','CONSERVAS','BEBIDAS'][i+1],u,1.047,.204,a*.209,.187,i<0?nata:c)
      }
    }
  })
  letrero(m,t.title,0,y,.169,w*.518,.688)
  for(const s of [-1,1])letrero(m,s<0?'ALIMENTACIÓN':'SUPERMERCADO',w*.339*s,y,.169,w*.253,.305)
  return true
}
