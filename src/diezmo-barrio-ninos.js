import { M, UP, tint } from './mesh.js'
import { along, offset, TAU } from './math.js'
import { slide } from './columpios.js'
import { libre } from './levante-arquitectura.js'
import { arboles, cartel, flores, isla, plaza, rueda, senda, solado, visita } from './plazas.js'
import { ribbon } from './suelo.js'

const amarillo=0xf5bd38,rojo=0xe1543d,azul=0x146f9a,menta=0x30a395
const perfil=0x305357,crema=0xfff0cc,verde=0x79a24e

// Dos peces de muelle con sillín de madera, estribos y asas.
function pez({m,at,rect},x,z,a,color){
  at(x,z,a,()=>{
    m.post(0,-.116,0,.261,.188,perfil,M.metal,9)
    const r=i=>[.102*Math.cos(i*TAU/8),.129+i*.014,.102*Math.sin(i*TAU/8)]
    for(let i=0;i<24;i++)m.tube(r(i),r(i+1),.024,.024,amarillo,M.metal,5,false)
    m.box(0,.468,0,.631,.087,.257,perfil,M.metal)
    m.box(-.066,.577,0,.557,.081,.367,0xd18c45,M.iroko)
    m.box(.306,.734,0,.131,.391,.349,rojo,M.rubber)
    m.tube([.412,.913,-.338],[.412,.913,.338],.028,.028,perfil,M.metal,7)
    m.tube([.239,.304,-.365],[.239,.304,.365],.033,.033,perfil,M.metal,7)
    for(const s of [-1,1]){
      for(const [u,v] of [[.412,.913],[.239,.304]]){
        m.tube([u,v,s*.24],[u,v,s*.358],.044,.044,rojo,M.rubber,7)
      }
      const p=(j,d)=>[.572*Math.cos(j*TAU/18),.586+.306*Math.sin(j*TAU/18),s*d]
      for(let j=0;j<18;j++){
        m.tri(p(j,.205),p(j+1,.205),[0,.591,s*.205],color,M.plaster)
        m.quad(p(j,.155),p(j,.205),p(j+1,.205),p(j+1,.155),tint(color,.831),M.plaster)
      }
      m.tri([-.49,.587,s*.207],[-.831,.852,s*.207],[-.831,.273,s*.207],amarillo,M.plaster)
      m.ellipsoid(.316,.718,s*.221,.103,.101,.027,crema,M.plaster,9,5)
      m.ellipsoid(.349,.728,s*.239,.057,.058,.027,perfil,M.plaster,7,4)
      for(const t of [-1,0,1]){
        const x=-.237+.132*t
        m.quad([x,.754,s*.218],[x+.062,.754,s*.218],[x+.161,.382,s*.218],[x+.087,.382,s*.218],crema,M.plaster)
      }
    }
  })
  rect(x-.11*Math.cos(a),z-.11*Math.sin(a),1.344,.647,1.022,a)
}

// La lona queda tensada por cuatro cables que levantan dos esquinas
// opuestas. Cada apoyo arranca de su cota en la pendiente del jardín.
export function vela(site,x,z){
  const {m,h,prop}=site
  const puntos=[]
  for(let i=0;i<4;i++){
    const t=i<2?1:-1,s=i===0||i===3?1:-1
    const u=x+t*2.445,v=z+s*2.272,y=h(u,v)
    const alto=3.641+(i%2?.83:0)
    const esquina=[x+t*2.157,alto-.222,z+s*1.976]
    m.post(u,y-.216,v,alto-y+.276,.076,perfil,M.metal,8)
    m.post(u,y-.08,v,1.146,.126,menta,M.rubber,8)
    m.tube([u,alto,v],esquina,.033,.033,perfil,M.metal,5)
    m.ellipsoid(u,alto+.082,v,.13,.124,.129,amarillo,M.plaster,8,4)
    prop(u,v,.124,alto-y)
    puntos.push(esquina)
  }
  const pos=(k,j)=>{
    const u=k/10,v=j/10
    const a=along([puntos[0][0],puntos[0][2]],[puntos[1][0],puntos[1][2]],u)
    const t=along(a,[x*2-a[0],a[1]],v)
    const y=3.419+.83*(u+v-2*u*v)-.348*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)
    return [t[0],y,t[1]]
  }
  for(let k=0;k<10;k++)for(let j=0;j<10;j++){
    m.quad(pos(k,j),pos(k+1,j),pos(k+1,j+1),pos(k,j+1),[amarillo,rojo,amarillo,rojo,amarillo][k>>1],M.cloth)
  }
  for(let i=0;i<4;i++)m.tube(puntos[i],puntos[(i+1)%4],.042,.042,crema,M.cloth,5,false)
}

function caucho(site,x,c){
  const {m,on}=site
  const borde=rueda(x,0,3.132,32)
  solado(site,borde,c,M.rubber,.024)
  ribbon(site,borde,.151,crema,M.rubber,.021,true,.03)
  const p=(i,t)=>on(x+t*Math.cos(TAU*i/36),t*Math.sin(TAU*i/36),.039)
  for(let j=0;j<36;j++){
    m.quad(p(j,2.528),p(j+1,2.528),p(j+1,2.847),p(j,2.847),
      [amarillo,crema,azul,menta][j%4],M.rubber,undefined,UP)
  }
}

function juegos(site){
  const {city,p,tree}=site
  if(!city.survey){
    solado(site,[[-10.911,-7.11],[10.911,-7.11],[10.911,8.802],[-10.911,8.802]],verde,M.grass,-.017)
    senda(site,[[0,-7.11],[0,9.731]],2.742)
    senda(site,[[-10.882,4.417],[10.894,4.417]],2.243,0xd4b68c,M.paving,.029)
    arboles(site,[[-9.321,-3.993,7.144],[-2.615,-5.27,8.516,'palm'],[8.26,-5.722,6.351,'jacaranda'],
      [-9.134,7.186,7.567,'palm'],[9.023,6.987,6.519],[-3.219,6.832,6.349,'estrecha']])
  }
  // En la plaza del plano incluido, las losetas y las islas de césped
  // ya están recortadas por los paseos entre los parterres.
  caucho(site,-6,0xc96a49)
  slide(site,-6.167,-1.189,{turn:-.17,floor:.03,slats:true})
  caucho(site,6,0x327993)
  vela(site,6,0)
  pez(site,5.008,.792,-.356,menta)
  pez(site,6.937,-.701,Math.PI-.377,rojo)
  for(const [u,v,a] of [[3.579,-1.271,Math.PI/2],[-8.212,.55,Math.PI/2],[6.563,6.988,0]]){
    if(libre(city,...p(u,v),2.055,.758,a))tree(u,v,'bench',.892,a)
  }
  if(libre(city,...p(3.616,6.774),2.111,.41,-.264))cartel(site,3.616,6.774,-.264,'PLAZA DE LOS NIÑOS','EL DIEZMO',azul)
  if(city.survey){
    isla(site,rueda(5.154,19.127,2.56,20,1.243),0x6f934d,.016)
    flores(site,[3.587,19.076],[6.652,19.177],0xe65342)
    tree(4.566,21.534,'bench',.939,Math.PI)
  }
}

export function plazaNinos(world){
  const {city}=world
  const origen=city.survey?[1556.18,-451.75,0]:[1585,-403,0]
  if(![-6,6].every(u=>libre(city,...offset(origen,u,0,0),6.476,6.476,0)))return
  const site=plaza(world,{real:origen,local:origen},juegos,24.394,238)
  visita(site,'El Diezmo','PlazaNinos','Plaza de los Niños · Jardín de juegos',
    city.survey?[1.051,10.429]:[1.504,8.063],[-.286,-.416],-.035,15.731,'Parque de los Niños')
}
