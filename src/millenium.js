import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const tinta=0x17181c,blanco=0xfffaf3,azul=0x24a4c7,rojo=0xc83035,amarillo=0xffd143
const tomos=[azul,0x405087,rojo,0xe68c47,0x318476,amarillo,0x712554,0xb6dbd0,0x2d3458]

// La portada tiene lomo, cabecera y una viñeta en dos tintas. Alternar
// los tomos de frente con las colecciones que sólo enseñan el lomo.
function tebeo(m,x,y,w,h,k){
  const fondo=tomos[k%tomos.length],contraste=tomos[(k+3)%tomos.length]
  paño(m,x,y+h/2,.287,w,h,tinta)
  paño(m,x,y+h/2,.295,w-.016,h-.014,fondo)
  paño(m,x,y+h*.829,.307,w*.757,h*.156,k%2?tinta:blanco)
  m.tri([x-w*.391,y+.031,.304],[x+w*.37,y+.031,.304],[x+w*.38,y+h*.632,.304],contraste)
  if(k%2){
    paño(m,x-w*.202,y+h*.389,.313,w*.177,h*.43,tinta)
    paño(m,x,y+h*.275,.313,w*.25,h*.228,tinta)
  }else{
    m.tri([x+w*.09,y+h*.697,.31],[x-w*.16,y+h*.328,.31],[x+w*.17,y+h*.396,.31],amarillo)
    m.tri([x-w*.153,y+h*.38,.31],[x-w*.068,y+h*.092,.31],[x+w*.17,y+h*.39,.31],amarillo)
  }
}

function expositor(m,x,d,alto,s){
  for(let j=0;j<4;j++){
    const y=.302+j*(alto-.636)/4
    m.box(x,y,.247,d,.04,.258,0xded4c2,M.iroko)
    const n=j===1 && s<0?14:4
    for(let i=0;i<n;i++){
      const u=x+d*(i+.5-n/2)/n,k=13+j*3+i*5+s*2,h=.255+.024*(k%5)
      if(n===4)tebeo(m,u,y+.021,d*.241,h,k)
      else{
        paño(m,u,y+.021+h/2,.207,d/n-.007,h,tomos[k%9])
        paño(m,u,y+.105,.219,d/n-.019,.026,blanco)
      }
    }
  }
  m.box(x,.188,.206,d,.193,.342,tinta,M.metal)
  m.box(x,alto-.061,.223,d,.058,.361,blanco,M.lamp)
  for(const a of [-1,1])m.box(x+a*d/2,alto/2,.372,.059,alto,.069,tinta,M.metal)
  paño(m,x+s*d*.313,alto*.517,.407,.037,alto-.203,0xa9bbc0,M.glass)
}

// La banderola se lee al llegar desde cualquiera de las dos esquinas.
function bandera(m,x,y){
  m.box(x,y,.737,.126,.623,1.028,tinta,M.metal)
  for(const s of [-1,1]){
    letters(m,'MILLENIUM',[x+s*.078,y+.051,.742],[0,-s],.961,.179,blanco,null,M.backlit)
    letters(m,'CÓMICS',[x+s*.078,y-.144,.742],[0,-s],.558,.115,blanco,null,M.backlit)
  }
}

function mostrador(m,w,h,detalle){
  paño(m,0,h*.5,.063,w,h,0x645146,M.iroko)
  const encimera=h*.417
  for(let i=0;i<4;i++){
    const y=encimera+(h-encimera)*i/4
    paño(m,0,y,.09,w,.041,blanco,M.iroko)
    if(detalle)for(let k=0;k<15;k++){
      const alto=h*(.093+.009*((k+i)%4))
      paño(m,w*(k-7)/15,y+.019+alto/2,.081,w/15-.012,alto,tomos[(k*2+i*5)%9])
    }
  }
  paño(m,0,encimera*.516,.095,w,encimera*.935,0xe5ddd1,M.marble)
  m.box(0,encimera,.121,w,.061,.099,blanco,M.marble)
  paño(m,0,encimera*.711,.114,w*.784,.273,rojo)
  letters(m,'NOVEDADES',[0,encimera*.711,.127],[1,0],w*.716,.189,blanco)
}

export function millenium(m,t,w,h,detalle){
  const ancho=w-.222,alto=h-.864,d=ancho*.312
  paño(m,0,h*.5-.226,.025,w,h+.471,0xca9674,M.ashlar)
  paño(m,0,alto*.5,.047,ancho,alto,tinta,M.metal)
  m.box(0,alto+.359,.253,ancho+.109,.695,.446,tinta,M.metal)
  letters(m,'MILLENIUM',[-ancho*.116,alto+.454,.49],[1,0],ancho*.66,.487,blanco,null,M.backlit)
  letters(m,'WWW.MILLENIUMCOMICS.ES',[-ancho*.118,alto+.143,.49],[1,0],ancho*.65,.161,blanco,null,M.backlit)
  // Una estrella fugaz en la caja de luz.
  const x=ancho*.357,y=alto+.36
  for(const v of [-.224,.128])m.tri([x-.557,y+v,.491],[x-.057,y-.062,.491],[x-.025,y+.087,.491],blanco,M.light)
  for(let i=0;i<5;i++){
    const punta=a=>[x+Math.sin(a)*.265,y+Math.cos(a)*.265,.494]
    m.tri(punta(i*1.257),punta((i+2)*1.257),[x,y,.494],blanco,M.light)
  }
  const puerta=ancho-2*d-.153
  mostrador(m,puerta,alto*.883,detalle)
  for(const s of [-1,1]){
    const u=s*(ancho-d-.111)/2
    paño(m,u,alto/2,.076,d,alto-.133,0xf5f8ee,M.showcase,[.47,.508,.725,.736])
    if(detalle){
      expositor(m,u,d,alto,s)
      m.box(s*puerta/2,alto*.441,.203,.049,alto*.891,.28,tinta,M.metal)
      m.box(s*(puerta/2-.157),1.152,.184,.044,.797,.083,blanco,M.chrome)
    }
  }
  m.box(0,alto*.889,.218,puerta,.081,.249,blanco,M.lamp)
  if(detalle)bandera(m,.081-w/2,alto+.365)
  return true
}
