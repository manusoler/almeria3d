import { forecourtSteps } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, paño } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { along, distance } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xffefcf,crema=0xe7d8b8,arena=0xceb08b,vino=0xa2423e,ocre=0xc09762
const hierro=0x273c3b,verde=0x235444,gris=0x88816f,vidrio=0x454947
const lados=[-1,1]

// La cara a Arcipreste de Hita da al patio del anexo. Las ventanas se
// agrupan en paños corridos, con una banda de lamas sobre cada dintel.
function aulas({m,i,y,w,top,cota,detalle}){
  const fondo=i%2===1,principal=i===2
  const n=fondo?3:6,paso=(w-.716)/n
  paño(m,0,(y+top)*.5,0,w,top-y,ocre,M.plaster)
  for(const z of [top-.131,top-3.823])m.box(0,z,.073,w,.237,.536,crema,M.marble)
  m.box(0,top-.796,.085,w,.284,.319,arena,M.brick)
  for(let k=0;k<n;k++){
    const u=(k+.5-n/2)*paso
    const portal=principal && k===2
    for(const s of lados){
      const x=u+paso*s*.243,a=paso*.462
      ventana(m,x,top-2.147,.068,a,2.035,gris,vidrio,detalle,3)
      paño(m,x,top-2.107,.197,a-.124,1.818,hierro,M.rail,[0,0,a/.947,1])
      const z=cota(x)+(portal?1.434:2.287)
      ventana(m,x,z,.063,a,portal?2.846:1.524,hierro,vidrio,detalle,3)
      if(!portal)paño(m,x,z,.197,a-.08,1.502,hierro,M.rail,[0,0,a/.92,1])
      else m.box(x,z,.202,.066,.549,.059,cal,M.chrome)
    }
    if(!detalle)continue
    for(let j=0;j<4;j++)m.box(u,top-1.11-j*.129,.24,paso-.147,.036,.13,crema,M.metal)
    m.box(u,top-3.154,.163,paso-.072,.12,.419,cal,M.marble)
  }
}

function tramo(site,a,b,d,h,panel,paso=4.257){
  const n=Math.ceil(distance(a,b)/paso),w=distance(a,b)/n
  const giro=Math.atan2(b[1]-a[1],b[0]-a[0])
  for(let i=0;i<n;i++){
    const [x,z]=along(a,b,(i+.5)/n)
    site.rect(x,z,w+.032,d,h,giro)
    site.at(x,z,giro,m=>panel(m,w))
  }
}

function reja(m,w){
  m.box(0,.039,0,w,.854,.29,arena,M.plaster)
  m.box(0,.447,0,w,.109,.347,cal,M.marble)
  for(const s of lados)paño(m,0,1.364,s*.044,w,1.89,hierro,M.rail,[0,0,w/.881,1])
  m.box(0,2.331,0,w,.084,.144,hierro,M.metal)
  for(const x of [-w*.5,0])m.box(x,1.342,0,.088,1.999,.102,hierro,M.metal)
}

function* anexo(site){
  const {m,tree,rect,at,patch}=site
  patch(0,5.377,5.602,11.337,0xbfb4a1,M.paving,-.056,2.344)
  for(const s of lados){
    tramo(site,[s*2.514,0],[s*17.508,0],.269,2.367,reja)
    tramo(site,[s*17.508,0],[s*17.508,28.621],.269,2.367,reja)
    tree(4.611*s,3.349,'tree',6.791)
    tree(11.483*s,4.137,'tree',8.364)
    tree(9.068*s,4.711,'bench',1.8,Math.PI)
  }
  tree(-8.369,5.108,'palm',9.514)
  yield
  rect(0,0,5.257,.265,2.568)
  at(0,0,0,()=>{
    for(const s of lados){
      const x=s*2.514
      m.box(x,.715,0,.396,2.223,.459,crema,M.marble)
      m.box(x,1.851,0,.441,.098,.548,cal,M.marble)
      m.box(s*1.169,.234,0,2.303,.348,.144,hierro,M.metal)
      m.box(s*1.169,2.539,0,2.353,.103,.096,hierro,M.metal)
      for(let k=0;k<15;k++)m.box(s*(.055+k*.16),1.37,0,.052,2.388,.052,hierro,M.metal)
      m.tube([s*.079,.423,0],[s*2.218,2.414,0],.032,.032,hierro,M.metal,5)
    }
    m.box(-2.516,1.445,-.236,.334,.417,.05,verde,M.metal)
    letters(m,'IES',[-2.516,1.5,-.271],[-1,0],.279,.15,cal)
    letters(m,'AZCONA',[-2.516,1.367,-.271],[-1,0],.309,.134,cal)
    m.box(-1.201,1.994,-.077,1.992,.492,.081,verde,M.metal)
    letters(m,'BACHILLERATO',[-1.201,1.99,-.129],[-1,0],1.843,.261,cal)
  })
}

function tapia(m,w){
  m.box(0,1.126,0,w+.011,3.094,.268,vino,M.plaster)
  m.box(0,2.68,0,w+.017,.069,.334,0x793939,M.brick)
  m.box(0,.172,0,w+.014,.831,.312,0x813334,M.plaster)
}

// En Policía José Rueda Alcaraz las dos puertas están en la tapia roja.
// La pequeña queda a la izquierda mirando desde la acera de levante.
function* acceso(site){
  const {m,tree,rect,at,patch}=site
  const hojas=[[-4.524,1.838,2.243],[.274,3.268,2.712]]
  let borde=-9.811
  for(const [x,w,h] of hojas){
    tramo(site,[borde,0],[x-w/2,0],.292,2.741,tapia)
    rect(x,0,w,.234,h)
    at(x,0,0,()=>{
      m.box(0,(h-.197)/2,0,w,h+.263,.127,hierro,M.metal)
      for(const s of lados){
        m.box(s*w/2,h/2,0,.211,h+.297,.391,vino,M.plaster)
        m.box(s*w*.248,h*.47,.081,w*.474,h*.943,.043,verde,M.metal)
        m.box(s*.061,h*.434,.132,.064,.369,.083,gris,M.chrome)
        for(let i=1;i<9;i++)m.box(s*i*w/18,h*.472,.119,.031,h*.934,.031,hierro,M.metal)
      }
      m.box(0,h+.203,0,w+.392,.408,.393,vino,M.plaster)
      m.box(0,h+.437,0,w+.421,.079,.442,0x72393a,M.brick)
      if(w<2){
        paño(m,0,h+.201,.214,w,.343,verde)
        letters(m,'IES AZCONA',[0,h+.203,.226],[1,0],w-.07,.292,cal)
      }else for(const s of lados){
        const u=(w/2-.223)*s
        paño(m,u,h+.197,.218,.314,.311,cal)
        letters(m,s>0?'1':'P',[u,h+.199,.226],[1,0],.213,.236,hierro)
      }
    })
    borde=x+w/2
  }
  tramo(site,[borde,0],[12.879,0],.292,2.741,tapia)
  patch(-1.726,1.255,8.523,2.498,0xceb6a1,M.paving,-.051,2.233)
  for(const x of [-7.613,-2.619,4.192,8.188])tree(x,-1.499,'tree',x<0?6.327:7.421)
  yield
}

export function* patiosAzcona(world){
  const b=fincasCentro(world.city)(1402.67,-84.51)
  if(b && contorno(b).length===4){
    for(let i=0;i<4;i++)(b.frentesCentro??=[])[i]??=aulas
    yield* forecourtSteps(world,[1402.829,-105.411,.0337],anexo,38,215)
  }
  yield* forecourtSteps(world,[1425.258,-27.671,-1.7085],acceso,18,168)
}
