import { vuelo } from './escaparates-centro.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xf6f2ec,hueso=0xeed8bc,coral=0xce9473,vidrio=0x465964

// El balcón arranca casi a ras del mirador. La imposta y la clave
// sobresalen del cerco, también en las ventanas sin barandilla.
function hueco(m,x,y,h,balcon,cierre,detalle){
  const w=balcon?1.384:1.596,alto=h*(balcon?.741:.484)
  const dintel=y+h*.838
  ventana(m,x,dintel-alto/2,.037,w,alto,hueso,vidrio,detalle)
  const d=(alto-.153)*cierre
  if(d)paño(m,x,dintel-.077-d/2,.168,w-.131,d,0xded7c7,M.shutter,[0,0,w,d])
  if(balcon)vuelo(m,x,dintel-alto,1.751,.667,hueso,detalle)
  if(!detalle)return
  m.box(x,dintel+.028,.08,w+.172,.137,.199,hueso,M.marble)
  m.box(x,dintel+.029,.13,.253,.251,.23,0xffe6ca,M.marble)
  for(const s of [-1,1])m.box(x+s*w/2,dintel-alto/2,.069,.101,alto,.159,hueso,M.marble)
}

export function ladrilloMarmia({m,i,w,nivel,top,plantas,detalle}){
  const alto=top-nivel,h=alto/plantas
  paño(m,0,nivel+alto/2,0,w,alto,coral,M.buffBrick,[0,0,w/3,alto/3])
  m.box(0,top-.066,.047,w,.143,.273,hueso,M.marble)
  if(i===16){
    // Cuatro pilastras continuas dejan tres ranuras en la escalera.
    for(let k=0;k<4;k++){
      const x=(k-1.5)*.686+.246
      m.box(x,nivel+alto/2,.179,.172,alto-1.126,.396,0xb47c5e,M.buffBrick)
    }
  }
  for(let j=0;j<plantas;j++){
    const y=nivel+j*h
    if(i===13)hueco(m,w/2-.983,y,h,j!==0,[1,1,.965,.768][j],detalle)
    if(i===16){
      hueco(m,-w/2+1.184,y,h,true,[.917,1,.976,.189][j],detalle)
      hueco(m,w/2-1.304,y,h,false,[.993,.772,1,1][j],detalle)
      for(let k=-1;k<=1;k++)paño(m,.246+k*.686,y+h*.583,.029,.538,h*.348,0x35404a,M.window)
    }
    if(i===21)for(let k=0;k<4;k++)
      hueco(m,(k-1.5)*w/4,y,h,k===1,[.12,.789,0,.411,.954][(j+2*k)%5],detalle)
  }
}

// Los dos miradores tienen su propia huella, de medio metro de fondo.
// El central lleva dos paños de cinco hojas separados por un machón
// de piedra. El de la esquina continúa por Berenguel sin interrupción.
export function galeriaMarmia({m,w,nivel,top,plantas,detalle,i}){
  const alto=top-nivel,h=alto/plantas,doble=w>9,ancho=doble?(w-1.021)/2:w
  paño(m,0,nivel+alto/2,0,w,alto,0xe6e1d9,M.marble,[0,0,w/3,alto/3])
  for(const x of doble?[-(w-ancho)/2,(w-ancho)/2]:[0]){
    const n=doble?5:6,d=ancho/n
    for(let j=0;j<plantas;j++){
      const y=nivel+j*h,fijo=y+.879
      paño(m,x,y+.429+h/2,.024,ancho-.084,h-.945,vidrio,M.window)
      paño(m,x,y+.472,.021,ancho-.086,.702,0xb6b8b7,M.metal)
      m.box(x,y+.051,.048,ancho,.14,.132,cal,M.metal)
      m.box(x,fijo,.076,ancho,.091,.151,cal,M.metal)
      m.box(x,y+h-.462,.056,ancho,.094,.084,cal,M.metal)
      if(!detalle)continue
      m.box(x,fijo+.401,.128,ancho,.051,.056,cal,M.metal)
      m.box(x,fijo+.377,.083,ancho,.037,.082,0x6a6b63,M.metal)
      for(let k=0;k<n;k++){
        const u=x+d*(k+.5-n/2)
        paño(m,u,y+.466,.039,d-.174,.531,0xe4e4e6,M.metal)
        if((3*j+5*k+i)%13===1)
          paño(m,u,y+h-.857,.049,d-.089,.668,0xcac8c0,M.shutter)
      }
    }
    for(let k=0;k<=n;k++){
      const faja=k===1 || k===n-1
      m.box(x+d*(k-n/2),nivel+alto/2,.078,faja?.169:.081,alto,.164,cal,M.metal)
    }
  }
  m.box(0,top-.043,.109,w,.156,.318,cal,M.marble)
}

// Cristaleras y peto del ático retranqueado, detrás de la terraza.
export function aticoMarmia({m,w,i,nivel,top,detalle}){
  const h=top-nivel
  paño(m,0,nivel+h/2,0,w,h,cal,M.plaster)
  if(i===12 || i===13)
    ventana(m,0,nivel+h*.543,.039,w-.072,h-.391,cal,vidrio,detalle,Math.round(w/.832))
  else for(let j=-1;j<=1;j++)
    ventana(m,j*w*.31,nivel+h*.593,.033,w*.216,h*.493,cal,vidrio,detalle,3)
  m.box(0,top-.062,.117,w,.164,.308,cal,M.marble)
}
