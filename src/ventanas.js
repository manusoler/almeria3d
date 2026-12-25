import { M, tint } from './mesh.js'
import { paño } from './levante-arquitectura.js'

// Cercos dibujados sobre el frente local. El marco, la hoja y el
// vierteaguas se separan lo justo para que se lean en una calle estrecha.
export function ventana(m,x,y,z,w,h,cerco,vidrio,detalle,n=2,parteluz=false){
  const perfil=Math.min(.109,w*.093,h*.104)
  paño(m,x,y,z,w,h,cerco,M.metal)
  paño(m,x,y,z+.016,w-2*perfil,h-2*perfil,vidrio,M.window)
  if(!detalle)return
  const p=w/n
  for(let i=1;i<n;i++)m.box(x-w/2+p*i,y,z+.056,perfil*.687,h,.106,cerco,M.metal)
  if(parteluz)m.box(x,y+h*.192,z+.049,w,.066,.103,cerco,M.metal)
  m.box(x,y-h*.5,z+.054,w+.168,.131,.205,tint(cerco,1.08),M.marble)
}

export function cristalera(m,x,y,w,h,perfiles,vidrio,detalle){
  ventana(m,x,y+h/2,.063,w,h,perfiles,vidrio,detalle,Math.max(3,Math.round(w/1.211)),true)
  if(detalle){
    const hojas=Math.min(w*.646,2.38)
    for(const s of [-1,1]){
      const u=x+s*hojas*.25
      paño(m,u,y+1.231,.124,hojas*.5,2.437,perfiles,M.metal)
      paño(m,u,y+1.267,.152,hojas*.5-.129,2.219,0x324952,M.glass)
      m.box(u,y+1.78,.179,hojas*.5,.073,.028,0xdfdfd5,M.metal)
      m.box(x+s*.128,y+1.033,.221,.042,.565,.078,perfiles,M.chrome)
    }
  }
}

export function banderola(m,x,y,z,w,h,libro,detalle){
  const hueso=0xf6eacf
  paño(m,x,y,z,w,h,libro,M.cloth)
  for(const s of [-1,1])m.box(x,y+s*h*.5,z,w+.128,.063,.078,hueso,M.metal)
  if(!detalle)return
  const colores=[0xc99445,hueso,0x266680,0xf3b5ae,0xad244f,0x76ad98]
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const u=x+(i-1)*w*.301,v=y+(j-1.76)*h*.188
    paño(m,u,v,z+.01,w*.283,h*.177,colores[(i*4+5*j)%6])
    m.tri([u-w*.121,v-h*.079,z+.019],[u+w*.121,v-h*.079,z+.019],[u+w*.121,v+h*.079,z+.019],colores[(i+j*2+2)%6])
  }
}
