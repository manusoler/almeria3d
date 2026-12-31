import { len2, offset, pose } from './math.js'
import { M, Mesh } from './mesh.js'
import { SURFACE } from './terrain.js'

export const muelle=[255.32,952.1,Math.atan2(52.6,113.29)]
export const aMuelle=(u,v)=>offset(muelle,u,v,muelle[2])
const puntos=[-105.12,-79.27,-45.14]
const cal=0xf5f2e6,azul=0x1e5476,plata=0xb3b4ac,teca=0xd4ad81,toldo=0xf0cd91
const colores=[0x495570,0x307578,0xd66a46,0x276287,0x9c4339]

// El varadero tiene tres pantalanes y una fila al pie del dique.
// Preparar únicamente las posiciones. Las mallas son compartidas por
// tramos de cinco barcos y se crean la primera vez que se ven.
export function* amarresClub(world){
  const {city}=world,filas=[]
  for(const [i,x] of [...puntos,-10.217].entries()){
    for(const lado of i===3?[-1]:[-1,1]){
      const u=x+6.116*lado
      for(let j=0;j<(i===3?4:3);j++){
        const v=26.42+28*j,[a,b]=aMuelle(u,v)
        // Comprobar la manga y la eslora del grupo en la costa real.
        let agua=true
        for(const z of [-12.94,-5.6,0,5.6,12.94])
          for(const d of [-4.96,0,4.96])if(city.land.type(...aMuelle(u+d,v+z))!==SURFACE.sea)agua=false
        if(agua)filas.push({x:a,z:b,yaw:muelle[2]+Math.PI*.5*lado,tipo:(i+j+(lado+1)/2)%3,fase:u*.11+v*.29})
      }
    }
    yield
  }
  city.amarresClub=filas
}

function casco(m,eslora,media,pintura,detalle){
  const a=media,b=eslora/2
  const contorno=[[-a*.88,b],[a*.88,b],[a,b*.242],[a*.84,-b*.528],[0,-b],[-a*.84,-b*.528],[-a,b*.242]]
  for(let i=0;i<contorno.length;i++){
    const [x,z]=contorno[i],[u,v]=contorno[(i+1)%contorno.length]
    m.quad([x*.744,-.632,z*.841],[u*.744,-.632,v*.841],[u,.837,v],[x,.837,z],pintura,M.metal)
    if(detalle)m.quad([x,.833,z],[u,.833,v],[u,.965,v],[x,.965,z],cal,M.metal)
  }
  m.polygon(contorno,detalle?.961:.836,teca,M.iroko,3)
}

function grupo(tipo,detalle){
  const m=new Mesh(1024)
  for(let j=0;j<5;j++){
    const k=j+tipo*3,vela=k%4!==2,c=colores[(k+tipo)%5],a=vela?1.477:1.591
    m.at(pose(5.6*(j-2),0,.136*((k%3)-1),0),()=>{
      casco(m,vela?9.44:8.159,a,k%4?cal:c,detalle)
      m.box(0,1.116,0,2.273,.421,3.54,cal,M.metal,false)
      m.box(0,1.437,.121,2.09,.37,2.816,azul,M.window,false)
      m.box(0,1.672,.122,2.167,.167,2.975,cal,M.metal,false)
      if(vela)m.box(0,6.53,-.693,.084,9.99+k%3,.084,plata,M.metal,false)
      else m.box(0,2.014,.496,2.076,.164,2.811,c,M.cloth,false)
      if(!detalle)return
      const alto=k%3+11.332
      for(const s of [-1,1]){
        if(vela){
          m.tube([0,alto,-.69],[s*1.301,.974,.432],.014,.014,plata,M.metal,3,false)
          m.box(s*1.187,1.162,2.947,.128,.432,2.241,cal,M.metal,false)
        }else m.box(s*.946,1.64,1.719,.071,.799,.064,plata,M.metal,false)
        m.box(s*.853,.992,-2.015,.572,.061,.55,toldo,M.metal)
        m.box(s*.492,1.411,-1.288,.085,.38,.04,cal,M.metal)
      }
      if(vela){
        m.box(0,2.468,1.133,.182,.239,3.783,c,M.cloth,false)
        m.box(0,6.149,-.693,1.588,.068,.071,cal,M.metal,false)
        m.tube([0,alto,-.693],[0,1.092,-4.308],.02,.02,plata,M.metal,3,false)
      }
      m.box(0,1.008,2.855,1.562,.11,1.969,teca,M.iroko,false)
      m.box(0,1.324,2.373,1.611,.311,.471,c,M.cloth,false)
      m.box(0,1.037,-2.552,.777,.118,.794,azul,M.glass)
    })
  }
  return m
}

export function dibujarAmarres(filas,list,cached,eye,time,zoom,low,dx,dz,cutoff){
  const lejos=(low?228:426)*Math.min(1.81,zoom)
  for(const t of filas){
    const u=t.x-eye[0],v=t.z-eye[2],d=len2(u,v)
    if(d>lejos || d>38 && u*dx+v*dz<d*cutoff-21)continue
    const detalle=d<(low?39:83)*zoom
    const mesh=cached('amarre'+t.tipo+detalle,()=>grupo(t.tipo,detalle))
    const y=.036*Math.sin(time*1.146+t.fase)
    const model=pose(t.x,y,t.z,t.yaw,.006*Math.sin(time*.712+t.fase))
    list.push({mesh,model,cast:detalle && d<62,far:lejos})
  }
}

export function pantalanes({m,y,rect}){
  // El cantil del dique tiene salientes. Un pantalán paralelo mantiene
  // la última fila en agua libre también a la altura de esos salientes.
  m.box(-10.217,.474-y,68.21,1.296,.392,112.1,teca,M.iroko)
  for(const v of [13.444,46.116,79.494,112.336])m.box(-7.594,.482-y,v,5.437,.371,1.062,teca,M.iroko)
  for(const x of puntos){
    // La cancela indica el final del paso. El acceso a los amarres
    // queda sobre el agua y no modifica la colisión de la costa.
    m.box(x,1.766-y,7.14,2.278,1.331,.087,plata,M.rail)
    m.box(x,2.414-y,7.14,2.27,.063,.117,cal,M.metal)
    rect(x,7.14,2.325,.187,1.074)
    m.box(x,.539-y,57.126,1.588,.345,89.927,0xc0ad8e,M.iroko)
    m.box(x,1.009-y,7.052,2.783,.577,3.134,0xaba9a4,M.marble)
    const a=1.436-y,b=.729-y
    m.quad([x-.74,b,12.75],[x+.74,b,12.75],[x+.74,a,7.25],[x-.74,a,7.25],teca,M.iroko,[0,0,1,7])
    for(const s of [-1,1]){
      const u=x+s*.808
      m.box(u,.53-y,56.989,.073,.34,90.227,cal,M.metal)
      m.post(x+s*1.121,1.258-y,7.141,1.267,.085,cal,M.metal,6)
      m.tube([u,a+.871,7.223],[u,b+.86,12.747],.034,.034,plata,M.metal,5,false)
      for(let i=0;i<7;i++){
        const z=13.189+i*14.458
        m.post(u,-.271-y,z,1.377,.119,azul,M.metal,6)
        m.post(u,1.103-y,z,.142,.124,cal,M.metal,6)
      }
    }
    m.box(x,.498-y,101.538,8.514,.449,1.472,teca,M.iroko)
  }
}
