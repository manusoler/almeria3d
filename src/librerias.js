import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M, tint } from './mesh.js'

const verde=0x187748,hueso=0xfffaeb,metal=0xa9ada7,caoba=0x483323
const cubiertas=[0xe7d59b,0x24587e,0x983733,0x157e7a,0xdfa33c,0x573745,0xf5ebcc,0x2a3943,0xeee7db,0xb05b35,0x9ca5c5]
const lados=[-1,1]

// El mostrador y las librerías del fondo se ven entre las hojas
// abiertas. La cara exterior de la finca queda detrás de las baldas.
function fondo(m,x,w,alto,detalle){
  paño(m,x,alto/2,.055,w,alto,0xf8dfae)
  const base=.591,h=.364
  paño(m,x,base+2*h,.068,w,h*4+.073,caoba,M.iroko)
  for(let i=0;i<4;i++){
    const y=base+i*h
    paño(m,x,y,.095,w,.04,0xd4ac74,M.iroko)
    const n=detalle?Math.floor(w*11):6,d=w/n
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)*.5)*d,k=(i*41+j*j*2+3*j+i*j)%cubiertas.length
      const a=.219+k*.011
      paño(m,u,y+.021+a/2,.086,d-.014,a,cubiertas[k])
      if(detalle && (i+j)%3===0)paño(m,u,y+a*.76,.091,d*.7,.022,k===0?caoba:hueso)
    }
  }
  paño(m,x,base+4*h,.097,w,.053,verde)
  if(detalle){
    for(const s of lados){
      m.box(x+w*.195*s,base+2*h,.112,.049,4*h,.076,caoba,M.iroko)
      m.box(x+w*.226*s,2.38,.078,.321,.046,.057,hueso,M.lamp)
    }
  }
}

function expositores(m,x,w,s,detalle){
  for(let i=0;i<2;i++){
    const y=.224+i*.486
    m.box(x,y,.213,w,.049,.297,0x425459,M.metal)
    const n=detalle?5:3,d=(w-.08)/n
    for(let j=0;j<n;j++){
      const k=(i*17+j*3+s*5+12)%cubiertas.length
      const u=x+(j-(n-1)/2)*d,a=.324+(k%4)*.027,l=u-d*.428,r=u+d*.428,c=cubiertas[k]
      const portada=(iz,de,pie,fin,color,extra=0)=>{
        const v=f=>[y+.019+a*f,.328-f*.094+extra]
        m.quad([iz,...v(pie)],[de,...v(pie)],[de,...v(fin)],[iz,...v(fin)],color)
      }
      portada(l,r,0,1,c)
      if(!detalle)continue
      const tinta=k%2?hueso:caoba
      portada(l+.021,r-.021,.766,.865,tinta,.009)
      portada(u-.084,u+.084,.668,.708,tinta,.009)
      portada(l+.043,r-.043,.154,.565,cubiertas[(k+3)%cubiertas.length],.009)
      if(k%2)portada(u-.032,u+.043,.166,.411,tint(c,.87),.015)
    }
  }
}

export function picasso(m,t,w,h,detalle){
  const alto=h-.635,puerta=2.044,b=(w-puerta-.707)/2
  paño(m,0,h*.5-.24,.038,w,h+.481,0xe3dbce,M.marble,[0,0,w/3,h/3])
  m.box(0,h-.346,.214,w-.177,.632,.452,0xd4bbaa,M.marble)
  m.box(-.812,h-.374,.479,1.675,.441,.112,hueso,M.metal)
  letters(m,'PICASSO',[-.812,h-.369,.548],[1,0],1.554,.524,verde)
  m.box(0,h-.048,.328,w-.113,.114,.786,0x584e45,M.metal)
  if(detalle)for(const x of [-2.167,-.828,.764,2.331])
    m.box(x,h-.111,.548,.181,.036,.116,hueso,M.lamp)
  fondo(m,0,puerta+.09,alto,detalle)
  const luz=2.782
  m.box(0,(luz+alto)/2,.288,puerta+.046,alto-luz,.122,0xe7dcd6,M.shutter)
  m.box(0,luz,.297,puerta+.056,.054,.143,metal,M.metal)
  m.box(0,.067,.211,puerta,.081,.423,0xb3ada1,M.marble)
  // El mostrador retrocede respecto a las dos vitrinas laterales.
  m.box(.554,.612,.145,.941,.957,.093,0x866052,M.iroko)
  m.box(.554,1.098,.177,1.019,.058,.182,0x593e37,M.iroko)
  m.box(-.811,.547,.143,.43,.885,.139,0x595858,M.metal)
  if(detalle){
    paño(m,.568,.673,.208,.717,.651,0x87293e)
    letters(m,'NOVEDADES',[.57,.832,.231],[1,0],.654,.119,hueso)
    for(let i=0;i<4;i++)paño(m,.37+i*.133,.56,.236,.127,.211,cubiertas[i])
  }
  for(const s of lados){
    const x=(puerta+b+.076)*s*.5
    fondo(m,x,b,alto,detalle)
    const u=s<0?.07:.594
    paño(m,x,(alto+2.128)/2,.165,b,alto-2.128,0xb7d2d3,M.workshops,[u,.753,u+.331,.836])
    paño(m,x,.744,.149,b,1.433,0x36474c)
    expositores(m,x,b,s,detalle)
    for(const a of lados)m.box(x+a*b*.5,alto/2,.254,.075,alto,.319,metal,M.metal)
    m.box(x,.146,.271,b,.147,.311,0x536666,M.metal)
    for(let i=0;i<4;i++)paño(m,x,1.227+.053*i,.389,b,.047,0x99acaa)
    m.box(x,alto,.257,b,.051,.286,metal,M.metal)
    if(detalle){
      paño(m,x-b*.414,alto*.517,.36,b*.056,alto-.187,0x8fa7a9,M.glass)
      if(s>0){
        paño(m,x-.262,1.492,.391,b-.525,.041,0xe97639)
        paño(m,x-.417,1.623,.388,.648,.179,0xbcd1cb)
        letters(m,'ENTRADA',[x-.417,1.621,.409],[1,0],.572,.189,0x244e56)
      }else letters(m,'PICASSO',[x,1.307,.406],[1,0],.727,.211,0x344942)
    }
  }
  return true
}

// La espiral se ve de frente, recortada contra las baldas iluminadas.
// La profundidad se comprime en el escaparate, como en la calle Reyes.
function caracol(m,h,negro){
  const n=19,x=.185,y=.093,eje=.192
  m.post(x,y,eje,h,.045,negro,M.metal,9)
  const punto=(k,b)=>[x+.746*Math.cos(k*.491),y+k*h/n+b,eje+.067*Math.sin(k*.491)]
  for(let i=0;i<n;i++){
    const a=punto(i,0),b=punto(i+1,0),c=punto(i,.897)
    b[1]=a[1]
    m.tri(a,b,[x,a[1],eje],0xd0a868,M.iroko)
    m.tube(a,b,.026,.026,negro,M.metal,5)
    if(c[1]>h)continue
    m.tube(a,c,.013,.013,negro,M.metal,4)
    m.tube(c,punto(i+1,.897),.029,.028,negro,M.metal,6)
  }
}

export function bibabuk(m,t,w,h,detalle){
  const lima=0x9aca43,negro=0x242627,luz=h-.824
  const puerta=2.197,vit=(w-puerta-.569)*.5
  paño(m,0,h*.5-.24,.039,w,h+.481,negro,M.metal)
  m.box(0,h-.397,.206,w-.128,.817,.356,negro,M.metal)
  const rotulo=(x,y,z,ancho,dir)=>{
    const fila=(s,h,a,b)=>letters(m,s,[x,y+h,z],dir,ancho*a,b,negro)
    fila('LIBRERÍA',.279,.883,.148)
    fila('BIBA',.071,.863,.335)
    fila('BUK',-.208,.748,.336)
  }
  m.box(0,h-.397,.39,.932,.817,.091,lima,M.metal)
  rotulo(0,h-.397,.444,.93,[1,0])
  for(const s of lados){
    const x=(puerta+vit+.147)*s*.5
    fondo(m,x,vit,luz,detalle)
    for(const a of lados){
      const u=x+a*vit*.25
      paño(m,u,.78,.144,vit/2-.078,1.377,0x76513a,M.iroko)
      expositores(m,u,vit/2-.086,a+s,detalle)
      m.box(u,luz-.19,.205,.824,.039,.096,hueso,M.lamp)
    }
    for(const d of [-1,0,1])m.box(x+d*vit/2,luz/2,.287,.082,luz,.304,negro,M.metal)
    m.box(x,.146,.271,vit,.147,.311,0xc79962,M.iroko)
    if(!detalle)continue
    paño(m,x,1.42,.372,vit,.06,lima)
    paño(m,x+.516*s,1.901,.368,vit*.139,.691,lima,M.plaster)
    letters(m,s>0?'NOVEDADES':'LIBROS',[x+.516*s,2.104,.391],[1,0],.491,.108,negro)
    paño(m,x+.516*s,1.851,.388,.279,.336,cubiertas[4+s])
    letters(m,s<0?'LIBRERÍA':'BIBABUK',[x,h-.427,.403],[1,0],vit*.59,.394,hueso)
  }
  fondo(m,0,puerta,luz,detalle)
  if(detalle)caracol(m,luz-.041,negro)
  m.box(0,.063,.272,puerta,.093,.535,0xcec2ad,M.marble)
  m.box(0,luz,.252,puerta+.118,.146,.373,metal,M.metal)
  for(const s of lados){
    m.box(s*puerta*.491,luz/2,.301,.109,luz,.329,negro,M.metal)
    m.box(s*.061,1.222,.356,.037,.687,.051,metal,M.metal)
  }
  const u=w*.5-.247,v=h-.641
  m.box(u,v,.759,.104,.818,.811,lima,M.metal)
  for(const s of lados)rotulo(u+.061*s,v,.759,.807,[0,-s])
  return true
}
