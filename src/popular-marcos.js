import { M, tint } from './mesh.js'
import { panel } from './viviendas.js'

// Recercado con guardapolvo y clave. En alzado, la luz es la distancia
// libre entre las jambas y la altura se mide en el arranque del dintel.
export function recercado(m,x,y,luz,altura,ancho,color,detalle,realce=false){
  const c=y+altura,r=luz*.5+ancho,flecha=realce?.204:.115
  const base=realce?.136:.073,alto=ancho*(realce?1.42:.94)
  for(const s of [-1,1]){
    const borde=x+s*(r-ancho*.5)
    if(detalle && realce)m.box(borde,y+altura*.5,base*.5,ancho,altura,base,color,M.plaster)
    else panel(m,borde,y,base,ancho,altura,color,M.plaster)
    const a=s<0?x-r:x,b=s<0?x:x+r,h=c+(s<0?0:flecha),k=c+(s<0?flecha:0)
    const tramo=(u,v,d,e,p,col)=>m.quad([a,u,p],[b,v,p],[b,v+e,d],[a,u+e,d],col,M.plaster)
    tramo(h,k,base,alto,base,color)
    if(!detalle)continue
    // La moldura proyecta una pequeña sombra sobre la carpintería.
    const tope=base+(realce?.06:.032)
    tramo(h,k,base,0,.03,tint(color,.68))
    tramo(h+alto,k+alto,tope,.043,base,tint(color,1.08))
    tramo(h+alto+.043,k+alto+.043,.004,0,tope,color)
  }
  if(!detalle)return
  const z=base+(realce?.081:.052),k=c+flecha-.07
  const w=realce?.145:.105
  m.quad([x-w*.72,k,z],[x+w*.72,k,z],[x+w,k+alto+.197,z],[x-w,k+alto+.197,z],color,M.plaster)
  if(realce){
    m.box(x,k+alto+.205,z*.5,w*1.77,.059,z,color,M.plaster)
    m.box(x,k+alto+.072,z*.5,w*1.74,.252,z-.009,color,M.plaster)
  }
}

// Dos hojas de madera con plafones, solape central y montante acristalado.
export function cuarterones(m,x,y,ancho,h,c,detalle,realce=false){
  const mitad=ancho*.5,alto=Math.min(h*.872,2.218)
  panel(m,x,y,.022,ancho,h+(realce?.219:.115),0x2d2726,M.iroko)
  if(!detalle)return
  panel(m,x,y+alto,.033,ancho-.093,h-alto+.095,0x39464a,M.window)
  for(const s of [-1,1]){
    const eje=x+s*mitad*.5
    panel(m,eje,y+.019,.038,mitad-.026,alto-.019,c,M.iroko)
    if(!realce)continue
    panel(m,eje,y+alto,.039,.037,h-alto+.071,c,M.iroko)
    for(let i=0;i<3;i++){
      const base=y+alto*(i+.128)/3
      panel(m,eje,base,.049,mitad-.147,alto*.262,tint(c,.59))
      panel(m,eje,base+.029,.058,mitad-.192,alto*.233,tint(c,1.08),M.iroko)
    }
  }
  panel(m,x,y+alto-.048,.067,ancho,.067,c,M.iroko)
  panel(m,x+.071,y+.974,.076,.056,.117,0xc99454,M.metal)
}
