import { M, tint } from './mesh.js'
import { panel } from './viviendas.js'
import { planter } from './balcones.js'
import { balconadas } from './ensanche-terrazas.js'

const hueso=0xf5ebd9,antracita=0x323d49
const molduras=[0xa7624a,0xe5d5ba,0xca9768,0x854639,0x557578]

// Cuerpo acristalado en chaflán, continuo de un piso a otro. La vuelta
// lateral se resuelve en una sola pieza, con los cantos por delante.
function galeria(m,g,j,l,r){
  const {h,H,n,d,seed,bloque,zona}=g
  const ancho=r-l,u=(r+l)/2,radio=Math.min(ancho*.163,d*.628)
  const marco=molduras[bloque%molduras.length],c=zona==='Oliveros'?0xa35d49:marco
  const oscuro=bloque%3===0,perfil=oscuro?antracita:hueso
  const w=ancho-2*radio,altura=H-.069
  const ventana=(Math.imul(seed+31*j,2654435761)>>>9)
  const x0=(ventana%2)*.5,v0=((ventana>>2)%4)*.25
  const vanos=Math.max(1,Math.round(w/5.139))
  panel(m,u,.021,d,w,altura-.021,0xfffcf6,M.veranda,[x0,v0,x0+vanos*.5,v0+n*.25])
  for(const s of [-1,1]){
    const x=u+s*ancho*.5,t=x-s*radio
    m.quad([x,.021,0],[t,.021,d],[t,altura,d],[x,altura,0],oscuro?0x3c545f:0x687d83,M.window)
    panel(m,t,.023,d+.011,.102,altura-.029,perfil,M.metal)
    if(zona==='Oliveros'){
      const a=x+s*.171
      m.quad([a,.018,.097],[x,.018,.136],[x,altura,.136],[a,altura,.097],0xf3dbbe,M.brick,[0,0,.136,H*.273])
      panel(m,x,.018,.14,.08,altura-.026,hueso)
    }else panel(m,x,.018,.073,.105,altura-.026,c,M.plaster)
  }
  for(const y of [.021,altura]){
    m.quad([l,y,0],[r,y,0],[r-radio,y,d],[l+radio,y,d],hueso,M.plain,undefined,[0,y===altura?1:-1,0])
  }
  const franja=zona==='Oliveros'?.473:oscuro?.282:.381
  for(let i=0;i<=n;i++){
    const alto=i===n?.173:franja,y=i===n?altura-alto:i*h+.018
    panel(m,u,y,d+.026,w+.078,alto,c,M.plaster)
    panel(m,u,y+alto-.047,d+.049,w+.123,.057,hueso,M.marble)
    for(const s of [-1,1]){
      const x=u+s*(ancho*.5+.023),t=x-s*radio
      m.quad([x,y,.013],[t,y,d+.026],[t,y+alto,d+.026],[x,y+alto,.013],c,M.plaster)
    }
    if(i<n && (i*3+ventana)%7===0){
      const cortina=Math.min(w*.471,2.573),bajada=h*(i%2?.54:.374)
      const dintel=i===n-1?altura-.173:y+h-.021
      panel(m,u-w*.164,dintel-bajada,d+.014,cortina,bajada,hueso,M.shutter,[0,0,cortina,bajada])
    }else if(i===1 && ventana%3!==0 && d>.79)
      planter(m,u+w*.214,y+alto+.019,d+.074,Math.min(w*.28,1.116),ventana)
  }
}

// En los bloques de ladrillo, el frente proyectado vuelve a tomar
// únicamente las ventanas que tapa, sin cambiar el paso de la textura.
function saliente(m,g,l,r){
  const {mat,h,H,n,bloque,uv,length}=g
  const baranda=mat===M.lime || mat===M.exposed || mat===M.zapillo
  const d=baranda?g.d*.68:g.d
  const color=molduras[(bloque>>>2)%4],y=.021,alto=H-.057
  const u=x=>uv[0]+(uv[2]-uv[0])*x/length
  const x=(l+r)/2,w=r-l,contraste=bloque%3?color:0x849391
  panel(m,x,y,d,w,alto,0xfff9ee,mat,[u(l),uv[1],u(r),uv[3]])
  for(const s of [-1,1]){
    const a=x+s*w*.5
    m.quad([a,y,0],[a,y,d],[a,y+alto,d],[a,y+alto,0],color,M.plaster,[0,0,d*.492,H*.339],[s,0,0])
    panel(m,a,y,d+.018,.196,alto,hueso)
  }
  m.quad([l,y,0],[r,y,0],[r,y,d],[l,y,d],tint(hueso,.761))
  m.floor(x,y+alto,d*.5,w,d,hueso)
  for(let i=0;i<n;i++){
    panel(m,x,i*h+.028,d+.024,w+.142,.283,contraste,M.plaster)
    panel(m,x,i*h+.272,d+.054,w+.184,.082,hueso)
    if(baranda){
      const suelo=i*h+.231,frente=g.d-.052,luz=w-.284
      m.quad([x-luz*.5,suelo,d],[x+luz*.5,suelo,d],[x+luz*.5,suelo,frente],[x-luz*.5,suelo,frente],hueso)
      panel(m,x,suelo-.048,frente,luz,.092,hueso)
      panel(m,x,suelo+.042,frente,luz,.803,antracita,M.rail,[0,0,luz,1])
      panel(m,x,suelo+.844,frente+.013,luz,.064,antracita,M.metal)
      for(const s of [-1,1]){
        const a=x+s*luz*.5
        m.quad([a,suelo,d],[a,suelo,frente],[a,suelo+.901,frente],[a,suelo+.901,d],antracita,M.metal)
      }
    }
  }
  // Celosía fijada a la cara del cuerpo saliente, sin invadir el
  // siguiente balcón de la misma fachada.
  if(w>3.74){
    const lado=bloque%2?1:-1,frente=g.d+.011
    const a=x+lado*(w*.5-.087),b=a-lado*.644
    m.quad([a,y+alto,frente],[a,y,frente],[b,y,frente],[b,y+alto,frente],contraste,M.briseSoleil,[0,0,H,1.183])
    m.quad([a,y,d],[a,y,frente],[a,y+alto,frente],[a,y+alto,d],contraste)
    panel(m,a,y,frente+.009,.064,alto,hueso)
  }
}

export function miradores(m,g,loma){
  const {paso,tramos,seed,n}=g
  const grupo=paso<4.21 && tramos>=3?2:1,ritmo=grupo+(seed%2?1:2)
  const par=seed%2!==0 && tramos>grupo+1
  for(let j=par?1:0;j+grupo<=tramos;j+=ritmo){
    const l=j*paso+.322,r=(j+grupo)*paso-.322
    if(loma)saliente(m,g,l,r)
    else galeria(m,g,j,l,r)
    if(j+ritmo+grupo>tramos && j+grupo<tramos && n<10){
      balconadas(m,g,j+grupo,tramos)
      break
    }
  }
}
