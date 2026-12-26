import { M, tint } from './mesh.js'
import { clamp, pose } from './math.js'
import { paño } from './levante-arquitectura.js'
import { aluminio, botella, cal, estructura, madera, metal, rotulo } from './interior-deporte.js'
import { colchon, colores, grafito, llegadaVia, turquesa, vias } from './vias-climbbox.js'
import { muros } from './presas.js'
import { salaDeportiva } from './deporte-sala.js'
import { escalada, guias } from './escalada.js'

function recepcion(m,r){
  // Mostrador de tablero, ordenador y torniquete frente a la pequeña tienda.
  m.box(-2.893,.537,15.495,3.719,1.087,.663,madera,M.iroko)
  m.box(-2.893,1.11,15.495,3.811,.097,.767,0x646976,M.metal)
  paño(m,-2.899,.582,15.835,2.657,.541,grafito)
  rotulo(m,-2.899,.582,15.848,'CLIMBBOX',2.414,.492)
  m.box(-1.831,1.414,15.559,.063,.527,.106,metal,M.metal)
  m.box(-1.831,1.519,15.552,.715,.432,.062,metal,M.metal)
  m.box(-1.831,1.177,15.552,.276,.042,.192,metal,M.metal)
  for(let i=0;i<4;i++)botella(m,-4.413+.129*i,1.166,15.51,colores[i])
  for(const s of [-1,1]){
    m.post(s*.579,0,15.467,1.193,.065,metal,M.metal,9)
    m.post(s*.579,1.171,15.467,.061,.079,turquesa,M.light,9)
    m.box(s*.594,.699,15.467,.314,.144,.264,metal,M.metal)
  }
  r.block(-2.889,15.49,3.933,.779,1.761)
  for(const u of [-.589,.589])r.block(u,15.467,.34,.269,1.24)
  m.at(pose(-2.858,0,13.785),()=>{
    m.box(0,1.331,0,4.35,2.662,.517,0xcdab7b,M.iroko)
    for(let i=0;i<4;i++){
      const y=.562+i*.497
      m.box(0,y,.461,4.26,.056,.442,cal,M.plaster)
      for(let j=0;j<11;j++){
        const x=-1.935+j*.382
        const c=colores[(3*i+5*j)%8]
        if(i===2){
          m.tube([x,y+.058,.421],[x,y+.28,.421],.112,.094,c,M.cloth,9)
          m.post(x,y+.284,.421,.041,.107,metal,M.cloth,9)
        }else{
          m.box(x,y+.215,.351,.251,.357,.076,c,M.cloth)
          m.box(x,y+.245,.394,.174,.061,.043,cal,M.plaster)
          m.box(x,y+.448,.342,.136,.021,.132,aluminio,M.metal)
        }
      }
    }
    m.box(0,2.849,.16,4.374,.433,.168,metal,M.metal)
    rotulo(m,0,2.847,.254,'PIES DE GATO  ·  MAGNESIO',3.786,.284)
  })
  r.block(-2.858,13.977,4.359,1.017,3.197)
  r.person(-3.271,14.78,Math.PI-.271,5)
  // Altillo de entrenamiento, barandilla tubular y espalderas.
  m.box(-2.005,3.235,15.346,6.021,.239,6.718,0xdbd6c9,M.siding)
  for(const x of [-4.841,.849]){
    m.box(x,1.617,12.129,.159,3.25,.182,grafito,M.metal)
    r.block(x,12.129,.201,.217,3.279)
  }
  for(let i=0;i<=6;i++){
    const x=-4.899+.973*i
    m.post(x,3.374,12.125,1.003,.022,metal,M.metal,6)
    m.post(.941,3.374,12.125+1.115*i,1.003,.022,metal,M.metal,6)
  }
  for(const y of [3.748,4.371]){
    m.box(-1.979,y,12.125,5.935,.038,.041,metal,M.metal)
    m.box(.941,y,15.461,.046,.039,6.732,metal,M.metal)
  }
  for(let i=0;i<3;i++){
    const x=-4.314+1.41*i
    for(const s of [-1,1])m.box(x+.559*s,4.494,13.718,.072,2.303,.091,metal,M.metal)
    m.box(x,5.624,13.718,1.149,.043,.039,metal,M.metal)
    m.ellipsoid(x,3.732,12.682,.379,.379,.379,colores[i===1?3:1],M.rubber,14,9)
  }
  for(const z of [13,15,17]){
    m.box(4.932,1.25,z,.239,2.524,1.958,0x777e81,M.metal)
    for(const dz of [-.626,0,.626])for(const y of [.687,1.875]){
      m.box(4.801,y,z+dz,.052,1.149,.604,0xe6eaec,M.metal)
      m.box(4.757,y,z+dz-.181,.054,.096,.073,metal,M.metal)
      for(const h of [.26,.331,.402])m.box(4.766,y+h,z+dz,.041,.029,.31,grafito)
    }
  }
  r.block(4.899,15,.448,6.14,2.543)
  m.at(pose(4.715,0,15,Math.PI/2),()=>{
    m.box(0,2.876,.014,5.614,.614,.056,turquesa,M.metal)
    rotulo(m,0,2.876,.051,'VESTUARIOS',4.212,.511)
  })
}

function bancos(m,r){
  for(const z of [7.651,2.867,-1.917,-6.701]){
    r.block(0,z,.462,3.939,.49)
    for(const x of [-.148,0,.148])m.box(x,.466,z,.135,.062,3.887,madera,M.iroko)
    for(let j=0;j<9;j++)m.box(0,.224,z+(j-4)*.477,.421,.44,.03,madera,M.iroko)
    m.box(0,.046,z,.391,.052,3.863,madera,M.iroko)
    m.box(0,.243,z,.045,.346,3.891,0x6a4834,M.iroko)
    for(const j of [1,4,5,7]){
      const v=z+(j-4.5)*.477
      for(const f of [-1,1])m.ellipsoid(.153,.131,v+.069*f,.142,.054,.056,colores[(j+3)%8],M.cloth,7,4)
    }
    botella(m,0,.499,z-1.482,z>3?turquesa:metal)
  }
}

const borde=.978,inicio=11.382,fondo=-10.64
function colchonetas(m,r){
  m.floor(0,0,0,2*r.w,2*r.d,0xe5ddd4,M.porcelain,[0,0,8.48,31.61])
  const gris=0x5c6675
  function seccion(l,a,v,d,k){
    const u=(l+a)/2,ancho=a-l
    m.box(u,colchon*.494,v,ancho,colchon*.989,d,0x343a44,M.rubber)
    m.floor(u,colchon,v,ancho,d,tint(gris,1-.063*(k%2)),M.cloth,[0,0,ancho*3,d*3])
    for(const s of [-1,1]){
      m.floor(u,colchon+.003,v+s*(d/2-.022),ancho,.036,0x929cab,M.cloth)
      m.floor(u+(.5*ancho-.024)*s,colchon+.003,v,.042,d,0x454957,M.rubber)
    }
  }
  for(const s of [-1,1]){
    const len=(inicio-fondo)/7
    for(let j=0;j<7;j++){
      const z=inicio-len*(j+.5)
      seccion(s<0?-r.w:borde,s<0?-borde:r.w,z,len,j)
      if((j+(s===1?0:1))%3===0){
        m.at(pose(s*2.114,colchon,z-.298,s*.152),()=>{
          m.box(0,.028,0,1.232,.057,1.731,0x3157c8,M.cloth)
          for(const d of [-1,1])m.box(d*.487,.013,.868,.149,.022,.042,0xe96535,M.cloth)
        })
      }
    }
  }
  const len=(r.d+fondo)/3
  for(let j=0;j<3;j++)seccion(-r.w,r.w,fondo-len*(.5+j),len,j)
}

export const rocodromo={
  title:'Climbbox · Rocódromo',hint:'Entra en la colchoneta y busca las flechas de colores.',
  w:5.09,h:6.817,entry:[1.732,16.384,-.162,-.123],aim:1.482,reach:.646,
  arrivals:{Escalada:llegadaVia(vias[0])},startAt:'Escalada',
  level(u,v){return colchon*clamp((inicio-v)*6+.5,0,1)*clamp(Math.max(Math.abs(u)-borde,fondo-v)*6+.5,0,1)},
  draw(m,r,techo){
    estructura(m,r,techo,true)
    colchonetas(m,r)
    bancos(m,r)
    recepcion(m,r)
    muros(m,r)
    guias(r)
  },
  ...salaDeportiva(escalada)
}
