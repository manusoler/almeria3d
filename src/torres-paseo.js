import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const marfil=0xf5ebdf,aluminio=0xc6c5bf,gris=0x5d564f,vidrio=0x4b555f,beis=0xc6b099

function persiana(m,x,techo,z,w,h,i){
  const d=h*[0,.36,0,1,.76,0,.19,1,0][i%9]
  if(d>.04)paño(m,x,techo-d/2,z,w,d,0xe4ddca,M.shutter,[0,0,w*.7,d])
}

// Tres vanos por planta en las galerías. El central, más ancho que
// los laterales, lleva antepecho de hierro y carpintería de cuatro hojas.
export function granAvenida(m,x,w,y,top,n,detalle,fila){
  const h=(top-y)/n
  paño(m,x,(top+y)/2,.009,w,top-y,beis,M.marble,[0,0,w/3,(top-y)/3])
  if(detalle)for(let i=1;i<76;i++)
    paño(m,x+(i/76-.5)*w,(y+top)/2,.018,.032,top-y,0xab9481)
  for(let i=0;i<n;i++)for(const j of [-1,0,1]){
    const a=!!j,u=x+w*.361*j,ancho=w*(a?.191:.435)
    const k=fila+i,b=y+i*h,z=b+h*.559,alto=h*(a?.531:.593)
    ventana(m,u,z,.073,ancho,alto,gris,vidrio,detalle,a?2:4)
    if(!a){
      paño(m,u,b+h*.32,.257,ancho,h*.165,0x423e38,M.rail,[0,0,ancho,.68])
      m.box(u,b+h*.403,.258,ancho,.048,.077,gris,M.metal)
    }
    if(!detalle)continue
    persiana(m,u,z+alto*.5-.061,.167,ancho-.19,alto-.16,k*4+j+1)
    if(a && (k+2*j+2)%5<2){
      const p=u-j*.627
      m.box(p,b+.886,.321,.831,.61,.452,aluminio,M.metal)
      m.tube([p-.074,b+.886,.53],[p-.074,b+.886,.566],.232,.232,gris,M.metal,9)
      for(let f=-2;f<=2;f++)paño(m,p-.074,b+.886+f*.073,.572,.442,.019,aluminio,M.metal)
    }
  }
}

// En el 45 el reflejo cambia de dirección a lo largo del mirador.
export function mirador(m,x,w,y,top,n,detalle){
  const piezas=detalle?8:4
  const p=(j,a,z=0)=>{
    const t=j/piezas-.5
    return [x+w*t,a,.179+.787*(1-4*t*t)+z]
  }
  const pañoCurvo=(a,b,z,color,mat)=>{
    for(let i=0;i<piezas;i++)
      m.quad(p(i,a,z),p(i+1,a,z),p(i+1,b,z),p(i,b,z),color,mat)
  }
  const h=(top-y)/n
  for(let i=0;i<n;i++){
    const a=y+i*h
    pañoCurvo(a,a+h,0,0x385887,M.glass)
    pañoCurvo(a,a+h*.139,.008,0x385383,M.metal)
    pañoCurvo(a,a+.045,.018,0x202c47,M.metal)
  }
  for(let j=0;j<=4;j++)m.tube(p(j*piezas/4,y,.016),p(j*piezas/4,top,.016),.021,.021,0x252f47,M.metal,5)
  if(detalle)for(const i of [0,piezas]){
    const [u,,v]=p(i,y)
    m.box(u,(top+y)/2,v/2,.132,top-y,v+.078,gris,M.metal)
  }
  for(let i=0;i<piezas;i++){
    const [u,,v]=p(i,y),[r,,s]=p(i+1,y)
    m.quad([u,y,-.02],[r,y,-.02],[r,y,s],[u,y,v],gris,M.metal)
    m.quad([u,top,v],[r,top,s],[r,top,-.02],[u,top,-.02],aluminio,M.metal)
  }
}

// Los balcones del 47 doblan en chaflán a ambos lados de la sala.
export function viviendas(m,x,w,y,top,n,detalle,fila){
  const h=(top-y)/n
  paño(m,x,(top+y)/2,.011,w,top-y,0xe5b898,M.buffBrick,[0,0,w/3,(top-y)/3])
  for(let j=0;j<n;j++){
    const b=y+j*h,k=j+fila
    ventana(m,x-.686,b+h*.542,.063,w*.214,h*.514,marfil,vidrio,detalle,2)
    if(detalle)persiana(m,x-.686,b+h*.788,.168,w*.197,h*.467,k+2)
    for(const s of [-1,1]){
      const ancho=w*(s<0?.288:.353),u=x+s*(w-ancho)*.5
      const cerrado=s<0 || k%4>0,z=cerrado?.618:.117
      if(cerrado)m.box(u,b+h*.469,z/2,ancho,h*.925,z,0xe8c5a9,M.plaster)
      ventana(m,u,b+h*.549,z+.019,ancho-.236,h*.578,marfil,vidrio,detalle,3)
      if(detalle && cerrado)persiana(m,u,b+h*.82,z+.129,ancho-.413,h*.52,k*2+2+s)
      const borde=x+s*w/2,r=borde-s*.599
      const vertice=(a,y)=>[a,y,a===borde?.073:.893]
      const frente=(a,c,color,mat)=>{
        const [l,r]=s>0?[borde-.599,borde]:[borde,borde+.599]
        m.quad(vertice(l,a),vertice(r,a),vertice(r,c),vertice(l,c),color,mat)
      }
      frente(b,b+.216,marfil,M.marble)
      frente(b+.215,b+1.068,cerrado?marfil:gris,cerrado?M.plaster:M.rail)
      const centro=u-s*.299,d=ancho-.597
      if(cerrado)m.box(centro,b+.626,.813,d,.901,.16,marfil,M.marble)
      else{
        m.box(centro,b+.318,.813,d,.327,.16,marfil,M.marble)
        paño(m,centro,b+.771,.891,d,.604,gris,M.rail,[0,0,ancho,.73])
      }
      m.tube(vertice(borde,b+1.087),vertice(r,b+1.087),.038,.038,gris,M.metal,5)
      m.box(u-s*.294,b+1.084,.897,ancho-.586,.053,.069,gris,M.metal)
    }
    m.box(x,b+.092,.384,w-1.177,.217,1.016,marfil,M.marble)
    // Los dos extremos no son simétricos. La franja del centro
    // acaba en las jambas de las galerías, sin dejar huecos entre ellas.
    m.box(x-w*.0325,b+.626,.813,w*.359,.901,.16,marfil,M.marble)
    m.box(x-w*.0325,b+1.084,.897,w*.36,.053,.069,gris,M.metal)
  }
}

export function oficinasEsquina(m,x,w,y,top,n,detalle,fila){
  const h=(top-y)/n,d=(w-.543)/6
  paño(m,x,(top+y)/2,.018,w,top-y,marfil,M.marble,[0,0,w/2.1,(top-y)/2.2])
  for(let j=0;j<n;j++){
    const b=y+j*h,k=j+fila
    for(let i=0;i<6;i++){
      const u=x+(i-2.5)*d,a=d*.682
      ventana(m,u,b+h*.557,.062,a,h*.551,aluminio,vidrio,detalle,1)
      if(detalle)persiana(m,u,b+h*.83,.147,a-.067,h*.536,k===0?3:k*5+i*2)
    }
    if(k===2){
      m.box(x,b+.419,.137,w-.419,.527,.262,marfil,M.metal)
      letters(m,'ASESORÍA FISCAL  AUDITORÍAS',[x,b+.421,.277],[1,0],w-.677,.432,0x467268)
    }
  }
  m.box(x,top-.074,.058,w,.161,.147,marfil,M.marble)
}
