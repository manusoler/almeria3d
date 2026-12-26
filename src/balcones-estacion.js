import { maquina } from './alzados-escorpio.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const cal=0xefe9dc,aluminio=0xc3bfb9,ladrillo=0xc5866d,marco=0x675342,cristal=0x516470
const piedraForjado=0xd0b7a3

function ventana(m,x,y,z,w,h,k,detalle,hojas=2){
  paño(m,x,y,z,w+.143,h+.155,cal,M.marble)
  paño(m,x,y,z+.024,w,h,k%4?cristal:0x5d666b,M.window)
  if(detalle){
    for(let i=1;i<hojas;i++)paño(m,x+w*(i/hojas-.5),y,z+.048,.052,h,aluminio,M.metal)
    m.box(x,y-h/2,z+.034,w+.173,.094,.172,cal,M.marble)
  }
  const alto=h*[.99,0,.24,.636,0,.921,.439,.132,0,.732,.971][k%11]
  if(alto)paño(m,x,y+(h-alto)/2,z+.061,w,alto,k%7?cal:0xd9bf9f,M.shutter,[0,0,w,alto])
}

// En los balcones con antepecho de ladrillo alternan el hueco abierto
// y el cierre de aluminio. Los de las esquinas llevan vidrio traslúcido.
function terraza(m,x,y,w,h,vuelo,k,tipo,detalle){
  const galeria=tipo==='galeria',reja=tipo==='barro',cerrada=galeria || reja && k%4===0
  const z=vuelo+.089,alto=h-1.159
  m.box(x,y+.014,vuelo*.5,w,.173,vuelo+.273,cal,M.marble)
  if(cerrada)ventana(m,x,y+1.013+alto*.5,z-.092,w-.182,alto,k,detalle,4)
  else ventana(m,x,y+h*.482,.061,w-.513,h-.512,k,detalle,3)
  if(reja){
    paño(m,x,y+.51,z,w,.876,0x684433,M.iroko)
    paño(m,x,y+.51,z+.021,w,.881,ladrillo,M.briseSoleil,[0,0,w,.799])
  }else{
    paño(m,x,y+.525,z,w,.904,galeria?0x889da7:0xbbc5c6,M.glass)
  }
  m.box(x,y+.968,z,w,.067,.088,reja?marco:aluminio,M.metal)
  if(!detalle)return
  for(let i=0;i<=3;i++)paño(m,x+(w-.044)*(i/3-.5),y+.528,z+.043,.059,.929,reja?marco:cal,M.metal)
  for(const s of [-1,1]){
    const u=x+s*(w/2-.039)
    const altura=cerrada?h:.979
    m.box(u,y+altura/2,z/2,.081,altura,z,aluminio,M.metal)
    m.box(u,y+.451*h,.095,.105,.904*h,.268,cal,M.marble)
  }
  if(!cerrada && k%7===1){
    const l=x-w*.49,r=x+w*.49
    m.quad([l,y+h-.109,.18],[l,y+h-.703,z+.065],[r,y+h-.703,z+.065],[r,y+h-.109,.18],0xd4c0a5,M.cloth)
    paño(m,x,y+h-.759,z+.064,r-l,.115,0xcdab84,M.cloth)
  }
}

// Despiece de izquierda a derecha. Las dos parejas de ventanas de la
// avenida flanquean los cuerpos abiertos y acristalados de los salones.
const paños={
  2:[[6.951,'huecos'],[3.298,'barro'],[3.413,'galeria'],[7.139,'huecos'],[4.519,'vidrio']],
  3:[[2.069,'vidrio'],[6.318,'huecos'],[2.048,'vidrio']],
  4:[[4.839,'vidrio'],[6.126,'huecos'],[3.322,'barro'],[3.141,'galeria'],[6.662,'huecos']],
  6:[[4.976,'galeria']]
}

function viviendas({m,w,nivel,top,i,plantas,detalle}){
  const h=(top-nivel-.14)/plantas
  paño(m,0,(nivel+top)*.5,0,w,top-nivel,ladrillo,M.buffBrick,[0,0,w/3.6,(top-nivel)/3.6])
  for(let j=0;j<plantas;j++){
    const y=nivel+j*h
    let l=-w*.5
    for(const [a,tipo] of paños[i]){
      const x=l+a*.5,k=3*i+5*j+Math.round(a*13)
      if(tipo==='huecos'){
        for(const s of [-1,1]){
          const u=x+s*a*.216
          ventana(m,u,y+h*.549,.048,a*.267,h*.434,k+2*s,detalle)
          if(detalle && (k+2*s)%13===1)maquina(m,u,y+.518)
        }
        m.box(x,y+.018,.062,a,.143,.177,piedraForjado,M.marble)
      }else{
        const fondo=i===3 || tipo==='vidrio'?.592:j<7?1.121:.368
        terraza(m,x,y,a,h,fondo,k,tipo,detalle)
      }
      l+=a
    }
  }
  m.box(0,top-.119,.378,w+.121,.238,.857,cal,M.marble)
}

function coronacion({m,w,nivel,top,plantas,detalle}){
  const h=(top-nivel-.14)/plantas
  paño(m,0,(nivel+top)*.5,0,w,top-nivel,ladrillo,M.buffBrick,[0,0,w/3.6,(top-nivel)/3.6])
  // Las nueve primeras plantas quedan adosadas al cuerpo delantero.
  // El cierre de las dos últimas se retira dejando terraza y pérgola.
  const n=Math.max(1,Math.round(w/3.449)),d=w/n
  for(let j=plantas-2;j<plantas;j++){
    const y=nivel+j*h
    for(let t=0;t<n;t++)ventana(m,(t+.5-n/2)*d,y+h*.521,.063,d*.69,h*.605,3*j+5*t,detalle,3)
    const z=j===plantas-2?1.037:.282
    m.box(0,y+.031,z*.5,w,.21,z+.182,cal,M.marble)
    paño(m,0,y+.531,z,w,.831,aluminio,M.rail,[0,0,w,1])
    m.box(0,y+.936,z,w,.068,.097,cal,M.metal)
  }
  m.box(0,top-.217,.191,w+.176,.239,.446,cal,M.marble)
  if(detalle){
    const cantos=Math.ceil(w/.697)
    for(let j=0;j<cantos;j++)m.box(w*((j+.5)/cantos-.5),top-.051,.668,.169,.177,1.317,cal,M.marble)
    m.box(0,top+.033,1.284,w+.079,.101,.148,cal,M.marble)
  }
}

export function balconesEstacion(bloque,atico){
  bloque.frentesCentro=[]
  for(const i of [2,3,4,6])bloque.frentesCentro[i]=viviendas
  atico.frentesCentro=[]
  for(const i of [1,3,4,5,7])atico.frentesCentro[i]=coronacion
}
