import { M } from './mesh.js'
import { letters } from './lettering.js'
import { arboles, cartel, flores, isla, plaza, senda, solado, visita } from './plazas.js'
import { balancin } from './barrios-norte-amatisteros.js'
import { slide } from './columpios.js'
import { ribbon } from './suelo.js'
import { casita, cielo, columpios, hoja, limon, marfil, tapiz, tomate, valla } from './comercios-norte-juegos.js'

const felipe={real:[1641.03,-1364.92,.087],local:[1649.79,-1365.14,.003]}
const hugo={real:[2286.21,-1213,.611],local:[2283.91,-1182.21,.481]}
const metal=0x516063,azul=0x225871

// Cada lona se corta en triángulo. Los bordes se retraen hacia el
// interior y la costura y los tirantes siguen el perfil de la tela.
function lona(m,a,b,c,color){
  const n=10
  const pt=(i,j)=>{
    const u=i/n,v=j/n,w=1-u-v
    const punto=(k,d)=>a[k]*w+b[k]*u+c[k]*v+d
    const curva=k=>.116*(u*v*(a[k]-(b[k]+c[k])/2)+v*w*(b[k]-(a[k]+c[k])/2)+w*u*(c[k]-(a[k]+b[k])/2))
    return [punto(0,curva(0)),punto(1,-.563*(u*v+v*w+w*u)),punto(2,curva(2))]
  }
  for(let i=0;i<n;i++){
    for(let j=0;j<n-i;j++){
      const p=pt(i+1,j),q=pt(i,j+1)
      m.tri(pt(i,j),p,q,color,M.cloth)
      if(i+j+1<n)m.tri(p,pt(i+1,j+1),q,color,M.cloth)
    }
    for(const f of [k=>pt(k,0),k=>pt(0,k),k=>pt(n-k,k)])
      m.tube(f(i),f(i+1),.033,.033,marfil,M.cloth,5,false)
  }
}

function toldos({m,h,prop}){
  const postes=[[1.457,-2.52,4.516],[8.576,-2.52,3.966],[8.576,7.728,4.911],[1.457,7.728,3.657]]
  for(const [x,z,y] of postes){
    const base=h(x,z)
    m.post(x,base-.174,z,y-base+.297,.085,metal,M.metal,8)
    m.post(x,base-.069,z,1.31,.146,azul,M.rubber,9)
    m.post(x,y+.094,z,.063,.113,limon,M.metal,8)
    prop(x,z,.146,y-base)
  }
  const anclaje=(i,dx,dz)=>{
    const [x,z,y]=postes[i],p=[x+dx,y-.134,z+dz]
    m.tube([x,y,z],p,.026,.026,metal,M.chrome,5)
    return p
  }
  lona(m,anclaje(0,.468,.206),anclaje(1,-.242,.266),anclaje(2,-.164,-.649),0xf0ac27)
  lona(m,anclaje(0,.164,.649),anclaje(2,-.468,-.206),anclaje(3,.242,-.266),0x1699b3)
}

function villablanca(site){
  const borde=[[-9.712,-10.065],[9.682,-10.065],[9.682,9.122],[-9.712,9.122]]
  if(!site.city.survey){
    solado(site,[[-14.64,-11.542],[14.644,-11.542],[14.644,15.796],[-14.64,15.796]],0xd7bda0,M.paving,-.064)
    for(const s of [-1,1]){
      isla(site,[[s*11.196,-9.774],[s*13.973,-9.774],[s*13.973,-2.67],[s*11.196,-2.67]])
      arboles(site,[[s*12.545,-6.322,7.612],[s*10.917,11.316,6.169,'palm']])
    }
    arboles(site,[[-4.835,-3.382,7.532,'palm'],[-2.975,9.854,6.722,'palm']])
  }
  tapiz(site,borde,0x71ae3d,[[4.964,3.54,2.18,cielo],[-4.641,3.333,1.667,limon],
    [6.982,-5.625,1.62,tomate],[-.074,-6.737,1.29,cielo],[-.799,6.761,1.786,tomate],
    [7.871,.679,.651,limon],[-7.882,-6.625,1.139,cielo],[-6.71,.228,.821,tomate]])
  valla(site,borde,{1:2.894,3:2.894})
  const banco=(x,z,a)=>site.tree(x,z,'bench',.937,a)
  banco(-6.48,-8.753,0)
  banco(-8.628,-3.271,-Math.PI/2)
  banco(6.519,-8.752,0)
  cartel(site,1.394,9.755,0,'FELIPE II','VILLABLANCA',azul)
}

function juegosFelipe(site){
  toldos(site)
  columpios(site,5.137,2.966,'Felipe II')
  slide(site,-4.954,3.531,{turn:1.074,slats:true})
  casita(site,-.223,-6.632,-.114,cielo)
  balancin(site,-.71,6.442,-.258,limon)
  balancin(site,7.064,-5.603,.238,hoja)
}

// Libro abierto en el atril de la plaza. Cada página se arquea desde
// el lomo hasta el canto y se apoya en una tapa de cerámica azul.
function atril({m,at,rect},x,z,a){
  at(x,z,a,()=>{
    m.box(0,.399,0,1.97,1.13,.731,0xb96749,M.ashlar)
    m.box(0,.965,0,2.113,.143,.816,marfil,M.ashlar)
    m.box(0,.656,.366,1.773,.493,.033,azul,M.metal)
    letters(m,'PLAZA',[0,.775,.388],[1,0],.721,.124,marfil)
    letters(m,'VÍCTOR HUGO',[0,.574,.388],[1,0],1.53,.174,marfil)
    for(const s of [-1,1]){
      const pt=(u,v,k=0)=>[s*u*.951,1.126+.161*Math.sin(Math.PI*u*.817)-v*.339+k,v]
      const capa=(u,v)=>[s*u*.992,1.073+.064*u-v*.339,v]
      m.quad(capa(0,-.478),capa(1,-.478),capa(1,.478),capa(0,.478),azul,M.plaster)
      for(let j=0;j<10;j++){
        const u=j/10,v=(j+1)/10
        m.quad(pt(u,-.447),pt(v,-.447),pt(v,.447),pt(u,.447),marfil,M.ashlar)
        for(const z of [-.447,.447])m.quad(capa(u,z),capa(v,z),pt(v,z),pt(u,z),0xe0c89d,M.ashlar)
        if(j>0 && j<9)for(let k=-2;k<=2;k++){
          const z=k*.127
          if(k===2 && j>6)continue
          m.quad(pt(u,z,.004),pt(v,z,.004),pt(v,z+.024,.004),pt(u,z+.024,.004),azul,M.metal)
        }
      }
      m.quad(capa(1,-.447),capa(1,.447),pt(1,.447),pt(1,-.447),0xdbc38f,M.ashlar)
    }
  })
  rect(x,z,2.115,.843,1.419,a)
}

function plazaVictorHugo(site){
  const real=site.city.survey
  const suelo=real?[[-18.711,-12.312],[7.085,-39.628],[8.249,-40.483],[12.592,-34.281],
    [20.984,-39.582],[40.436,-11.852],[30.558,-4.957],[34.499,1.082],[17.182,9.538],
    [5.712,15.131],[-4.562,20.216],[-27.277,20.086],[-27.362,-2.914]]:
    [[-11.311,-7.792],[-7.598,-11.477],[14.987,-11.477],[14.987,11.588],[-11.311,11.588]]
  solado(site,suelo,0xd99076,M.paving,-.046)
  const lado=[[-10.043,-10.613],[5.117,-11.278],[4.828,7.845],[-9.873,8.293]]
  ribbon(site,lado,.449,0x994c3d,M.ashlar,-.019,true,.021)
  for(const p of [[[7.392,-8.917],[13.615,-8.917],[13.615,-2.677]],[[7.392,7.463],[13.615,1.223],[13.615,7.463]]]){
    solado(site,p,0xebc2a8,M.tile,-.012)
    ribbon(site,p,.417,0x994c3d,M.ashlar,-.013,true,.028)
  }
  if(real){
    isla(site,[[-26.113,3.435],[-20.31,-4.551],[-13.239,-4.838],[-13.14,8.437],[-25.818,9.311]],0x818b47,-.009)
    arboles(site,[[-22.619,4.331,8.42],[-14.938,.829,9.178],[-16.825,5.84,8.791],[-18.779,-3.2,7.622]])
    flores(site,[-14.372,7.259],[-20.981,7.528],limon)
    site.tree(-17.751,9.955,'bench',.961,0)
    site.tree(-12.2,1.245,'bench',.961,-Math.PI/2)
  }else{
    arboles(site,[[-11.478,4.921,7.765],[3.245,-8.61,7.53,'palm'],[11.184,6.123],[12.124,-7.774,7.78,'palm']])
  }
  site.tree(11.822,-5.984,'bench',.961,.772)
  site.tree(11.822,4.622,'bench',.961,2.379)
  site.tree(-5.134,9.812,'bench',.961,Math.PI)
  atril(site,4.928,6.44,-.667)
}

function juegosHugo(site){
  // Conservamos los dos recortes en L de las áreas de juego.
  tapiz(site,[[-8.49,.39],[1.17,-.35],[1.36,4.53],[-1.63,4.71],[-1.32,6.41],[-8.39,6.66]],
    0x79b04c,[[-5.144,3.282,2.104,cielo],[-.723,2.118,1.129,limon]])
  tapiz(site,[[-7.42,-9.46],[3.73,-9.78],[2.91,-4.2],[-4.83,-4.51],[-4.67,-1.1],[-7.95,-1.15]],
    0x73a744,[[-4.264,-7.215,1.694,tomate],[1.162,-6.676,1.068,cielo],[-6.247,-2.931,1.086,limon]])
  columpios(site,-5.11,3.063,'la plaza Víctor Hugo')
  slide(site,-4.06,-6.877,{turn:-1.064})
  balancin(site,-6.268,-2.974,.372,limon)
  balancin(site,-.734,1.952,-.575,tomate)
}

// En el plano aproximado los portales del norte forman una medianera
// continua. La plaza se abre a la calle del sur por un pasaje de 3 m.
function accesoSur(site){
  senda(site,[[.104,14.618],[1.142,1.56],[2.827,-15.733]],2.086,0xe3baa0,M.paving,-.058,0x964d3e)
  isla(site,[[4.379,-14.327],[10.969,-14.23],[10.94,-4.01],[3.282,-4.603]],0x819451,-.039)
  arboles(site,[[6.754,-7.713,6.767,'palm'],[8.566,-11.427,7.918],[-3.423,-11.319,7.616]])
  flores(site,[4.343,-7.499],[4.913,-12.171],limon)
  cartel(site,4.633,-2.974,.121,'PLAZA','VÍCTOR HUGO',azul)
}

export function* plazasInfantiles(world){
  const felipeII=plaza(world,felipe,villablanca,23,227)
  yield
  plaza(world,felipe,juegosFelipe,16,206)
  visita(felipeII,'La Loma','VelasFelipe','Villablanca · Parque de Felipe II',
    [6.791,-1.827],[3.157,3.07],-.139,9.95,'Marruecos Albania columpios tobogán toldos jardín')
  yield
  const victor=plaza(world,hugo,plazaVictorHugo,world.city.survey?47:22)
  yield
  if(!world.city.survey)plaza(world,{local:[2278,-1156,0]},accesoSur,21,216)
  plaza(world,hugo,juegosHugo,15,201)
  visita(victor,'Los Molinos','VictorHugo','Plaza Víctor Hugo · Juegos y libro',
    [5.881,9.613],[-3.339,-2.414],.042,15.08,'Fuente de los Molinos atril tobogán columpios',
    world.city.survey?undefined:[2287.909,-1134.464])
}
