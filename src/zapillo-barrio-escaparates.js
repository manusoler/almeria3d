import { distance } from './math.js'
import { M, tint } from './mesh.js'
import { letters } from './lettering.js'
import { panel } from './viviendas.js'

const marfil=0xfff9ec,laton=0xd4ac62,aluminio=0xc4c6bf
const libros=[0xb54238,0x317980,0xe6b651,0xf5ebd2,0x438263,0xd36539,0x375469,0x943751]

// Las altas de nuevos portales pueden cambiar la numeración de los locales.
// Cada diseño pertenece al rótulo y al paño de la pared en el que se apoya.
export function personalizar(city,frentes){
  for(const [x,z,title,modelo] of frentes){
    for(const b of city.blocks.cell(x,z)){
      if(!b.facades)continue
      for(const rows of b.facades.values())for(const t of rows){
        if(t.title===title && !t.modelo && distance(t.wall,[x,z])<.81)t.modelo=modelo
      }
    }
  }
}

export function letrero(m,texto,x,y,z,w,h,color=marfil){
  letters(m,texto,[x,y,z],[1,0],w,h,color)
}

// En los dos niveles de detalle se reconoce la entrada central. El zócalo
// desciende bajo la cota del umbral en las fachadas que siguen una pendiente.
export function escaparate(m,w,h,detalle,tono,cerco,fondo,interior){
  const alto=h-Math.min(.724,h*.197),vano=Math.min(1.537,w*.256)
  const ancho=(w-.386-vano)*.5
  panel(m,0,-.52,.031,w,h+.52,cerco,M.plaster)
  panel(m,0,.043,.041,w-.175,alto-.08,fondo,M.window)
  panel(m,0,alto,.054,w,h-alto,tono,M.metal)
  if(detalle){
    m.box(0,(h+alto)*.5,.096,w,h-alto,.113,tono,M.metal)
    m.box(0,alto,.103,w,.053,.155,tint(tono,.813),M.metal)
    m.box(0,.084,.093,w,.176,.162,cerco,M.marble)
    m.box(0,Math.min(alto-.087,2.127),.094,vano,.067,.117,cerco,M.metal)
    for(const s of [-1,1]){
      for(const x of [vano/2,w/2-.062]){
        m.box(x*s,alto*.5,.096,.095,alto,.119,cerco,M.metal)
      }
      m.box(s*.097,1.091,.134,.037,.447,.072,aluminio,M.chrome)
    }
  }
  panel(m,0,.157,.075,.026,alto-.217,cerco,M.metal)
  for(const s of [-1,1])interior(s*(ancho+vano)*.5,ancho-.095,alto,s)
  return [alto,(h+alto)*.5]
}

function librero(m,x,w,k){
  panel(m,x,.279,.055,w,1.675,0x3b3426,M.iroko)
  const n=Math.max(5,Math.round(w/.141)),paso=w/n
  for(let j=0;j<4;j++){
    const y=.326+j*.395
    panel(m,x,y-.067,.123,w,.053,0xab7247,M.iroko)
    for(let i=0;i<n;i++){
      const u=x+(i+.5-n*.5)*paso,r=(k+i*5+3*j)%13
      const c=libros[(r+2*i)%libros.length]
      const alto=.209+.018*(r%7)
      panel(m,u,y,.09,paso-.017,alto,c,M.cloth)
      if(r%3!==0)panel(m,u,y+alto-.065,.096,paso*.71,.025,marfil)
    }
  }
  m.box(x,1.972,.101,w,.082,.093,0x9b694c,M.iroko)
  for(let j=-1;j<=1;j++){
    const u=x+j*w*.279,c=libros[(j+k+6)%libros.length]
    panel(m,u,.495,.149,.287,.364,marfil)
    panel(m,u+.014,.516,.156,.259,.346,c,M.cloth)
    panel(m,u+.012,.733,.167,.177,.063,marfil)
  }
}

export function zebras(m,t,w,h,detalle){
  const rojo=0xb13429
  const [,y]=escaparate(m,w,h,detalle,rojo,0xf6e6c6,0x463828,(x,a,alto,s)=>{
    if(detalle)librero(m,x,a,s+1)
    else for(let j=0;j<4;j++)panel(m,x,.336+.399*j,.059,a,.243,libros[j+2*s+2],M.cloth)
  })
  letrero(m,'LIBRERÍA · PAPELERÍA',-w*.183,y,.171,w*.501,.287)
  letrero(m,'ZEBRAS',w*.26,y,.171,w*.286,.563)
  if(detalle)for(const d of [-1,1]){
    const x=w*.447*d
    m.post(x,y-.211,.173,.421,.048,laton,M.metal,6)
    m.box(x,y,.189,.179,.251,.04,marfil,M.plaster)
    for(let j=-1;j<=1;j++)panel(m,x+.035*j,y-.081,.216,.019,.17,0x342c28)
  }
  return true
}

export function barra(m,x,w,alto,s){
  panel(m,x,.217,.06,w,.877,0x805038,M.iroko,[0,0,w/1.26,.866])
  m.box(x,1.084,.108,w,.091,.114,0xe0c39a,M.marble)
  const n=Math.floor(w/1.39)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    const y=Math.min(alto-.471,1.534)
    if(i===n-1 && s>0){
      panel(m,u,1.226,.074,.911,.941,0x794635,M.iroko)
      panel(m,u,1.256,.08,.829,.872,0x20312b)
      letrero(m,'TAPAS',u,1.97,.094,.681,.209)
      for(let j=0;j<5;j++)panel(m,u,1.354+j*.097,.093,.568-.103*(j%3),.033,marfil)
    }else{
      panel(m,u,y-.053,.083,1.153,.063,0x885735,M.iroko)
      for(let j=-2;j<=2;j++){
        const q=u+j*.186
        const c=j%2?0xa46231:s>0?0x337044:0x90723b
        panel(m,q,y,.071,.104,.229,c,M.glass)
        panel(m,q,y+.211,.071,.044,.123,c,M.glass)
        panel(m,q,y+.047,.077,.102,.107,marfil)
      }
    }
  }
  for(let i=1;i<=n;i++)m.box(x+w*(i/(n+1)-.5),alto*.5,.118,.053,alto,.097,0x363f3f,M.metal)
}

export function tapas(m,t,w,h,detalle){
  const cable=t.title==='El Cable Ingles'
  const tono=cable?0x225447:0x8c4334
  const [alto,y]=escaparate(m,w,h,detalle,tono,0x343d3a,0x332f2c,(x,a,alto,s)=>{
    if(detalle)barra(m,x,a,alto,s)
    else panel(m,x,.17,.061,a,alto-.243,0xada68f,M.grocers,[0,.004,1,.244])
  })
  letrero(m,cable?'EL CABLE INGLÉS':t.title,0,y,.169,w*.632,.569)
  if(!detalle)return true
  for(const s of [-1,1]){
    const x=w*.392*s
    letrero(m,s>0?'TAPAS':'BAR',x,y,.17,w*.179,.282,0xffdc91)
    panel(m,x,y-.159,.172,w*.147,.021,laton)
  }
  // El perfil se ajusta al dintel. Se puede pasar bajo los toldos.
  if(alto>2.42){
    const y=alto-.18,r=w/2-.071
    m.quad([-r,y,.924],[r,y,.924],[r,alto,.141],[-r,alto,.141],tono,M.cloth)
    panel(m,0,y-.103,.924,w-.142,.108,tono,M.cloth)
    panel(m,0,y-.081,.932,w-.142,.023,marfil,M.cloth)
  }
  return true
}
