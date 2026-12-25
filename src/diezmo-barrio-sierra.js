import { M, tint } from './mesh.js'
import { letters } from './lettering.js'
import { arco, cuarterones, libre, maceta, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { arboles, flores, isla, pergola, plaza, rueda, solado, visita } from './plazas.js'
import { ribbon } from './suelo.js'
import { ventana } from './ventanas.js'

const tinta=0x1e5266,oro=0xd49d42,papel=0xf5dfaa,cal=0xf9eed7

// Interpretación para el juego de la plaza del escritor. El pergamino se
// curva en el lomo y sube con el atril. La pluma sigue el pliegue de la hoja.
function libro({m}){
  m.post(0,-.264,0,.512,1.173,0xb18a6b,M.ashlar,12,1.123)
  m.post(0,.248,0,.147,1.078,cal,M.marble,12,1)
  m.box(0,.505,0,1.536,.271,.942,tinta,M.tile)
  m.box(0,.938,-.081,1.371,.789,.766,0xd4bea1,M.ashlar)
  m.box(0,1.243,-.075,1.543,.135,.921,papel,M.marble)
  m.box(0,.884,.308,1.203,.401,.067,tinta,M.metal)
  letters(m,'EL DIEZMO',[0,.884,.351],[1,0],1.034,.198,papel)
  for(const s of [-1,1]){
    m.tube([s*.458,1.187,.137],[s*.728,2.526,-.689],.088,.075,tinta,M.metal,8)
  }
  const plano=(x,y,d)=>[x,1.294+.891*y+.454*d,.426-.454*y+.891*d]
  const p=(x,y,t=0)=>plano(x,y,.173+.123*Math.sin(Math.abs(x)*2.575)+t)
  for(const s of [-1,1]){
    const borde=(x,y)=>plano(x*s,y,0)
    m.quad(borde(0,0),borde(1.283,0),borde(1.283,1.654),borde(0,1.654),tinta,M.plaster)
    for(const t of [0,1.654])m.tube(borde(0,t),borde(1.283,t),.041,.041,tinta,M.metal)
    m.tube(borde(1.283,0),borde(1.283,1.654),.041,.041,tinta,M.metal)
    for(let i=0;i<18;i++){
      const a=s*i*.067,b=s*(i+1)*.067
      m.quad(p(a,.065),p(b,.065),p(b,1.596),p(a,1.596),papel,M.plaster)
      for(const y of [.065,1.596]){
        m.quad(plano(a,y,0),plano(b,y,0),p(b,y),p(a,y),0xcb9e53,M.marble)
      }
    }
    const x=s*1.206
    m.quad(plano(x,.065,0),plano(x,1.596,0),p(x,1.596),p(x,.065),0xbd8939,M.marble)
    for(const d of [.031,.087,.133]){
      m.tube(plano(x,.062,d),plano(x,1.596,d),.011,.011,papel,M.plaster,4,false)
    }
    for(const x of [s*.104,s*1.124])m.tube(p(x,.15),p(x,1.51),.019,.019,oro,M.metal,5)
  }
  const titulo=(texto,y,h)=>letters(m,texto,null,null,.939,h,tinta,(u,v)=>p(-.607+u,y+v,.016))
  titulo('ENRIQUE',1.117,.195)
  titulo('SIERRA',.852,.221)
  titulo('VALENZUELA',.573,.178)
  const trazo=(t,d=0,h=.04)=>p(.262+.698*t+.138*Math.sin(t*2.965)-d,.238+1.184*t+.516*d,h)
  for(let i=0;i<26;i++){
    const a=i/26,b=(i+1)/26
    m.tube(trazo(a,0,.063),trazo(b,0,.063),.036-.029*a,.036-.029*b,oro,M.metal,5,false)
    if(i<5)continue
    for(const s of [-1,1]){
      const w=t=>s*.174*Math.sin((t-.155)*3.716)
      m.quad(trazo(a),trazo(b),trazo(b+.046,w(b)),trazo(a+.049,w(a)),s===1?tinta:0x357987,M.metal)
    }
  }
}

function estancia(site){
  const {at,city,tree,rect}=site
  if(!city.survey){
    const borde=[[-6.51,-8.34],[6.71,-8.34],[6.71,8.34],[-6.51,8.34]]
    solado(site,borde,0xd9bf9f)
    ribbon(site,borde,.148,0xd7b797,M.ashlar,-.019,true,.048)
    for(const s of [-1,1])ribbon(site,[[1.517*s,-8.29],[1.517*s,8.29]],.142,0x457876,M.tile,.025)
  }
  pergola(site,-4.885,-2.14,Math.PI/2,2,3.319,2.489,tinta)
  for(const z of [-3.789,-.48])tree(-5.3,z,'bench',.95,Math.PI/2)
  isla(site,rueda(4.139,-.981,2.173,34,2.141),0x6e914e)
  at(4.139,-.981,.711,()=>libro(site))
  rect(4.139,-.981,1.89,1.756,2.831,.711)
  flores(site,[4.186,-2.548],[5.41,-1.944],0xd4503c)
  flores(site,[5.621,-1.563],[5.692,-.334],0xf1ba47)
  for(const [x,z] of [[4.943,-6.167],[-5.688,4.528],[4.982,5.451]]){
    isla(site,rueda(x,z,1.424,23,1.321))
    arboles(site,[[x,z,7.713,z<0?'palm':'jacaranda']])
  }
  tree(4.612,7.613,'bench',.917,0)
}

// Los pequeños frentes de Calle Madreperla y de los costados de la
// plaza conservan sus medianeras. Los miradores arrancan en la planta alta.
function casa(m,b,city,detail,libres,tono){
  const cerco=[0x336a67,0x8c5343,0x325a79,0x6b794c][tono]
  const revoco=[0xf7eed9,0xf5d9bb,0xe7ede4,0xf2e5ce][tono]
  return volumen(m,b,city,revoco,({wall,w,base,low,i})=>{
    wall()
    if(!libres.includes(i))return
    const h=b.height,n=Math.round(h/3.275),piso=h/n
    m.box(0,h-.136,0,w,.173,.341,cal,M.marble)
    paño(m,0,(low+base+.793)*.5,.017,w,base+.793-low,tint(cerco,1.346),M.tile)
    const ancha=w>4.782,portal=i===libres[0]
    if(portal){
      const x=ancha?-w*.268:0
      cuarterones(m,x,base-.12,.063,1.315,2.299,cerco,detail)
      const y=base+2.18
      for(const s of [-1,1])m.box(x+.74*s,base+1.032,.065,.185,2.319,.153,cal,M.marble)
      for(let j=0;j<12;j++){
        const q=k=>[x+.661*Math.cos(k*Math.PI/12),y+.661*Math.sin(k*Math.PI/12),.051]
        m.tri([x,y,.051],q(j),q(j+1),0x354549,M.window)
        if(detail && j%2===1)m.tube([x,y,.073],q(j),.014,.016,cerco,M.metal,4,false)
      }
      arco(m,x,y,.113,.655,.187,cal,14)
    }
    const columnas=Math.max(1,Math.floor(w/2.373)),ancho=w/columnas
    for(let k=0;k<columnas;k++){
      const u=ancho*(k+.5)-w*.5
      if(portal && (!ancha || u<-.012))continue
      const y=base+1.696,l=Math.min(1.683,ancho*.686)
      ventana(m,u,y,.056,l,1.538,cerco,0x4c6066,detail)
      if(detail)reja(m,u,y,.192,l+.129,1.692)
    }
    for(let j=1;j<n;j++){
      const v=j*piso
      m.box(0,v,0,w,.191,.262,0xddd4c6,M.marble)
      for(let k=0;k<columnas;k++){
        const x=ancho*(k+.5)-w*.5,y=v+piso*.49
        const galeria=portal && k===Math.floor(columnas/2)
        const l=Math.min(ancho*(galeria?.861:.642),2.479)
        if(galeria){
          m.box(x,y,.207,l,2.246,.474,cerco,M.plaster)
          m.box(x,y+1.116,.261,l+.297,.19,.656,cal,M.marble)
          ventana(m,x,y,.454,l-.123,2.082,cal,0x526d7a,detail,3,true)
          if(detail)maceta(m,x+l*.268,y-1.024,.646,.182)
        }else{
          ventana(m,x,y,.043,l,1.614,cerco,0x4b6162,detail)
          if(detail){
            const baja=.21+.119*((j+k+tono)%4)
            paño(m,x,y+.765-baja*.5,.172,l-.133,baja,cal)
            for(let u=.094;u<baja;u+=.094)paño(m,x,y+.782-u,.186,l-.145,.013,0xb6b29c)
          }
        }
      }
    }
  })
}

export function sierraValenzuela(world){
  const {city}=world,origen=city.survey?[1832.73,-536.79,.511]:[1834.28,-525.03,0]
  if(!libre(city,origen[0],origen[1],12.386,16.728,origen[2]))return
  const frentes=city.survey?[
    [1825,-547.9,[3,0,1,2],1],[1839.2,-521.3,[6,1,7],2],[1847.8,-534.9,[1,0,3,4,5,6],0],
    [1853.1,-529.7,[4,0,1],1],[1858.1,-527.3,[2,0,7],3],[1847.1,-516,[0,2],0]
  ]:[[1840.56,-492.8,[1,0,2,3],1],[1858.03,-501.99,[1,0,2,3],0],[1827.11,-504.95,[1,2,3],2]]
  for(const [x,z,lados,tono] of frentes){
    const b=parcela(city,x,z,'')
    if(b)b.modelo=(m,b,city,detail)=>casa(m,b,city,detail,lados,tono)
  }
  const site=plaza(world,{real:origen,local:origen},estancia,14.735,232)
  visita(site,'El Diezmo','SierraValenzuela','Plaza Enrique Sierra Valenzuela · Libro abierto',
    [-3.288,6.874],[2.376,-1.031],-.051,14.23,'Calle Madreperla',city.survey?[1826.451,-520.837]:undefined)
}
