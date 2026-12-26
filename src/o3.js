import { M, tint } from './mesh.js'
import { pose, TAU } from './math.js'
import { paño } from './levante-arquitectura.js'
import { aluminio, botella, cal, estructura, madera, metal, rojo, rotulo } from './interior-deporte.js'
import { circuito, pesa, cajon, discos, mancuerna, anillas, columna } from './material-entreno.js'
import { entrenamiento, estaciones } from './entrenamiento.js'
import { salaDeportiva } from './deporte-sala.js'

function suelo(m,{w,d}){
  m.floor(0,-.013,0,2*w,2*d,0x15161b)
  const l=2*d/34,a=2*w/11
  for(let i=0;i<34;i++)for(let j=0;j<11;j++){
    const c=tint(0x47474a,1-(i*j*5+i*13+j*3)%11*.009)
    m.floor((j-5)*a,0,(i-16.5)*l,a-.009,l-.009,c,M.rubber)
  }
  m.floor(0,.01,1.103,w*2,.027,0xb7bdbe,M.plain)
  m.floor(0,.015,-d+1.068,2*w,2.139,0x5e803e,M.turf,[0,0,13,2.3])
  for(let j=0;j<22;j++)m.floor(j*.5-5.198,.024,-d+1.948,.035,j%2?.114:.28,cal)
}

function mural(m,r){
  const {w,d}=r
  for(const s of [-1,1])m.at(pose(s*(w-.027),0,0,s*Math.PI/2),()=>{
    for(let i=0;i<28;i++){
      const l=d/14,u=(i-13.5)*l
      paño(m,u,1.449,0,l-.012,2.898,i%3?0xcb9764:0xd9a773,M.iroko,[0,0,1.217,2.074])
    }
    for(const [y,c] of [[.095,metal],[3.173,rojo],[3.563,metal]])
      paño(m,0,y,.014,d*2,y<1?.191:.087,c)
    for(let i=0;i<7;i++)m.box((i-3)*5.537,5.104,.026,.097,3.271,.112,0xebe9df,M.siding)
  })
  m.at(pose(0,0,-d+.021),()=>{
    paño(m,0,3.173,0,2*w,.087,rojo)
    paño(m,0,3.563,0,2*w,.087,metal)
    rotulo(m,-1.152,1.814,.022,'CROSSFIT',7.634,1.785,0x414044)
    rotulo(m,3.896,1.814,.022,'O3',2.021,1.871,rojo)
    // Dos arcos abiertos forman la O pintada en el hastial.
    for(const [radio,ini] of [[1.347,1.8],[.751,-1.477]]){
      const p=(j,r)=>[Math.cos(ini+5.669*j/40)*r,5.583+Math.sin(ini+5.669*j/40)*r,.031]
      for(let j=0;j<40;j++)m.quad(p(j,radio-.127),p(j,radio+.127),p(j+1,radio+.127),p(j+1,radio-.127),rojo)
    }
    rotulo(m,1.103,6.891,.039,'3',.943,1.593,rojo)
  })
}

function material(m,r){
  // Los tramos de pared están orientados hacia el pasillo de la nave.
  function junto(lado,v,largo,fondo,dibuja){
    m.at(pose(lado*(r.w-.065),0,v,lado*Math.PI/2),dibuja)
    r.block(lado*(r.w-.5*fondo),v,fondo,largo)
  }
  for(const s of [-1,1]){
    junto(s,-13.7,6.779,1.351,()=>{
      for(let j=-1;j<=1;j++){
        m.at(pose(2.824*j,0,1.013),()=>columna(m,3.871))
        m.box(2.824*j,3.753,.541,.067,.078,1.097,metal,M.metal)
      }
      m.box(0,3.719,1.023,5.755,.078,.081,metal,M.metal)
      m.box(0,2.729,1.023,5.745,.042,.049,metal,M.metal)
      for(const x of [-1.4,1.4])m.at(pose(x,0,1.023),()=>anillas(m,x<0?1.936:2.022,3.713))
    })
    junto(s,-7.171,4.69,.963,()=>{
      for(let i=-1;i<=1;i++)for(let j=0;j<2+(i===0?1:0);j++)
        m.at(pose(i*1.034,.483*j,.431,.027*s),()=>cajon(m))
      for(const x of [-1.986,1.986]){
        m.post(x,0,.444,1.587,.034,aluminio,M.chrome,9)
        for(let i=0;i<9;i++){
          m.post(x,.078*i,.444,.074,.223,discos[(i+(s>0?1:0))%5],M.rubber,14)
          m.post(x,.078*i+.042,.444,.008,.226,0x39393c,M.rubber,14)
        }
      }
    })
    junto(s,-1.521,4.97,1.359,()=>{
      for(const x of [-2.149,0,2.149]){
        m.at(pose(x,0,1.038),()=>columna(m,2.984))
        m.box(x,2.915,.553,.081,.087,1.118,metal,M.metal)
        m.box(x,1.389,1.121,.116,.112,.187,metal,M.metal)
      }
      m.box(0,2.897,1.038,4.424,.049,.048,metal,M.metal)
      m.at(pose(1.088,0,1.038),()=>anillas(m,1.645,2.884))
      m.tube([-2.305,1.471,1.147],[.416,1.471,1.147],.022,.022,aluminio,M.chrome,10)
      for(let i=0;i<6;i++)m.at(pose((i-2.5)*.514,.079,.657),()=>mancuerna(m))
    })
    junto(s,3.294,4.769,.868,()=>{
      m.box(0,.514,.156,4.136,1.023,.139,metal,M.metal)
      for(const x of [-2.114,0,2.114])m.box(x,.462,.428,.071,.924,.543,metal,M.metal)
      for(let j=0;j<3;j++){
        const y=.188+.361*j
        m.box(0,y,.467,4.412,.041,.478,0x292a2b,M.metal)
        for(let i=-4;i<=4;i++)m.at(pose(i*.452,y+(j===2?.296:.095),.487),()=>{
          if(j===2)pesa(m,discos[(i+5)%5])
          else mancuerna(m)
        })
      }
    })
    junto(s,8.826,4.831,1.435,()=>{
      for(const x of [-1.834,0,1.834])m.at(pose(x,0,.711,Math.PI/2),()=>bicicleta(m))
    })
    junto(s,12.668,1.919,.914,()=>{
      for(let i=-2;i<=2;i++){
        const x=i*.281
        m.post(x,0,.553,2.137,.017,aluminio,M.chrome,8)
        m.post(x,.046,.553,.393,.031,0x5a5c5b,M.metal,9)
        m.post(x,1.719,.553,.413,.027,metal,M.metal,9)
      }
      m.box(0,.173,.539,1.711,.079,.394,metal,M.metal)
      m.box(0,.062,.539,1.744,.088,.538,metal,M.metal)
    })
    junto(s,16.528,3.517,1.182,()=>{
      if(s>0){
        for(const y of [.137,1.028])m.box(0,y,.417,3.282,.073,.586,metal,M.metal)
        for(const x of [-1.558,1.558])m.box(x,1.061,.361,.081,2.103,.339,metal,M.metal)
        for(let j=0;j<2;j++)for(let i=0;i<6;i++){
          const x=(i-2.5)*.511,y=.391+j*.89
          m.ellipsoid(x,y,.481,.212,.211,.211,0x323336,M.cloth,10,6)
          m.tube([x,y,.651],[x,y,.702],.114,.114,discos[(i+j)%5],M.rubber,10)
        }
        m.box(0,2.045,.457,3.273,.069,.582,metal,M.metal)
      }else{
        m.box(0,.53,.484,3.299,1.053,.791,madera,M.iroko)
        m.box(0,1.083,.531,3.447,.079,.983,metal,M.metal)
        m.box(.582,1.363,.624,.049,.429,.083,metal,M.metal)
        m.box(.582,1.473,.589,.67,.387,.066,metal,M.metal)
        for(let j=0;j<6;j++)botella(m,j*.124-1.379,1.129,.693,j%2?cal:rojo)
        m.box(0,2.223,.116,3.389,1.541,.123,0x36393b,M.plaster)
        for(const [j,texto] of ['WOD  /  O3','6  SENTADILLAS','5  PRESS','4  SALTOS','5  DOMINADAS'].entries())
          rotulo(m,0,2.728-j*.263,.194,texto,2.764,.217,j===0?0xffba70:cal)
      }
    })
  }
}

// Bicicleta con rueda de resistencia de aire, bielas, sillín y brazos.
function bicicleta(m){
  const goma=0x303036
  const t=(a,b,r=.028,c=metal)=>m.tube(a,b,r,r,c,M.metal,7)
  const p=(a,r)=>[0,.411+r*Math.cos(a),-.273+r*Math.sin(a)]
  for(let j=0;j<25;j++){
    const a=TAU*j/25
    t(p(a,.372),p(a+TAU/25,.372),.024)
    t(p(0,0),p(a,.351),.009,0x66696d)
    if(j%2)m.tri(p(0,0),p(a,.313),p(a+.264,.313),0x404648,M.metal,[1,0,0])
  }
  t([0,.076,-.561],[0,.076,.704],.052)
  t([0,.114,-.411],[0,.52,.339],.058)
  t([0,.095,.232],[0,.914,.415],.038)
  t([0,.414,-.254],[0,1.107,-.201],.032)
  m.ellipsoid(0,.924,.441,.112,.036,.158,goma,M.rubber)
  m.box(0,1.148,-.178,.151,.146,.114,metal,M.metal)
  for(const s of [-1,1]){
    t([s*.208,.383,-.213],[s*.249,1.254,.088])
    t([s*.249,1.254,.088],[s*.249,1.203,.239],.031,goma)
    t([s*.081,.349,.212],[s*.121,.349+s*.152,.212])
    m.box(s*.166,.349+s*.152,.212,.139,.032,.084,goma)
    t([-.287,.061,s*.55],[.287,.061,s*.55],.042)
  }
}

export const gimnasio={
  title:'O3 · Entrenamiento funcional',hint:'Entra en una zona marcada en rojo para empezar una serie.',
  w:5.79,h:6.817,entry:[0,16.779,.016,-.078],aim:1.381,reach:.719,
  arrivals:{CrossFit:[...estaciones[0].acceso.slice(0,2),0,-.047]},startAt:'CrossFit',
  draw(m,r,techo){
    estructura(m,r,techo,false)
    suelo(m,r)
    mural(m,r)
    material(m,r)
    circuito(m,r)
  },
  ...salaDeportiva(entrenamiento)
}
