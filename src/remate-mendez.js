import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { oculo } from './portadas.js'

const arena=0xefc68e,luz=0xffdea6,oro=0xd4a15b

function pinaculo(m,x,y){
  m.box(x,y+.122,.021,.347,.253,.367,arena,M.marble)
  m.box(x,y+.271,.021,.411,.077,.428,luz,M.marble)
  m.post(x,y+.296,.021,.513,.18,luz,M.marble,8,.066)
  m.ellipsoid(x,y+.823,.021,.095,.111,.095,luz,M.marble,7,5)
}

function voluta(m,x,y,s,detalle){
  const perfil=t=>[x+s*(1.927-1.159*t),y+.197+.483*t-.113*Math.sin(t*Math.PI*2),.068]
  for(let i=0;i<9;i++){
    const a=perfil(i/9),b=perfil((i+1)/9)
    m.quad([a[0],y,.068],a,b,[b[0],y,.068],arena,M.plaster)
    m.tube(a,b,.071,.071,luz,M.marble,5,false)
  }
  const u=x+s*.763,v=y+.363
  for(let i=0;i<12;i++){
    const p=t=>[u+s*.318*Math.sin(t*Math.PI/6),v+.318*Math.cos(t*Math.PI/6),.061]
    m.tri([u,v,.061],p(i),p(i+1),arena,M.plaster)
  }
  if(!detalle)return
  const espiral=t=>[u-s*(.318-.274*t)*Math.sin(t*7.773),v+(.318-.274*t)*Math.cos(t*7.773),.101]
  for(let i=0;i<20;i++)m.tube(espiral(i/20),espiral((i+1)/20),.059,.057,luz,M.marble,5,false)
}

// Las dos caras del remate se encuentran sobre la esquina, por encima
// del balcón corrido. El ojo de arco queda justo bajo cada pareja de roleos.
export function remateMendez(m,esquina,y,detalle){
  const lado=Math.sign(esquina),w=4.377,x=esquina-lado*w/2,h=1.529
  m.box(x+.043*lado,y+h/2-.14,-.098,w+.04,h+.331,.369,arena,M.plaster)
  m.box(x,y+h+.063,.017,w+.147,.176,.574,luz,M.marble)
  m.box(x,y+h-.108,.04,w+.081,.099,.457,oro,M.marble)
  for(const s of [-1,1]){
    const a=x+s*(w/2-.177)
    m.box(a,y+h*.438,.122,.322,h,.192,luz,M.marble)
    if(s!==lado || lado>0)pinaculo(m,a,y+h+.153)
    voluta(m,x,y+h+.151,s,detalle)
  }
  pinaculo(m,x,y+h+.123)
  const b=y+.833
  oculo(m,x,b,.14,.365,luz,0x714b2d,detalle,true)
  paño(m,x,b-.391,.14,.731,.786,0x714b2d)
  m.box(x,b-.763,.121,.94,.096,.292,luz,M.marble)
  if(detalle){
    for(const s of [-1,1])m.box(x+s*.43,b-.393,.172,.12,.799,.141,luz,M.marble)
    m.post(x,b-.744,.229,.557,.157,oro,M.marble,8,.073)
    m.ellipsoid(x,b-.121,.228,.098,.127,.089,luz,M.marble,8,6)
  }
}
