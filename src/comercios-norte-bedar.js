import { M } from './mesh.js'
import { along } from './math.js'
import { letters } from './lettering.js'
import { contorno, parcela, paño, volumen } from './levante-arquitectura.js'
import { arboles, cartel, flores, isla, plaza, rueda, solado, visita } from './plazas.js'
import { ribbon } from './suelo.js'
import { balancin } from './barrios-norte-amatisteros.js'
import { casita, cielo, columpios, hoja, limon, tapiz, tomate, torres, valla } from './comercios-norte-juegos.js'

const plan={real:[225.45,-1212.58,-.12],local:[334.13,-1266.51,.03]}
const blanco=0xf5ebd3,mar=0x235775

// Cubierta curva del pabellón al otro lado de la calle. Se apoyan
// los extremos de cada costilla en las dos fachadas cortas de la nave.
function padel(m,b,city,detalle){
  const [a,c,d,e]=contorno(b),y=city.land.base(b.cx,b.cz),h=b.height
  const curva=t=>h+.137+3.664*Math.sin(t*Math.PI)
  const punto=(p,q,t)=>{
    const [x,z]=along(p,q,t)
    return [x,y+curva(t),z]
  }
  const n=detalle?24:12
  for(let i=0;i<n;i++){
    const t=i/n,s=(i+1)/n
    const p=punto(e,a,t),q=punto(e,a,s),r=punto(d,c,s),v=punto(d,c,t)
    m.quad(p,q,r,v,i%2?0xeee7d9:0xe9e5d7,M.metal)
    if(detalle)m.tube(p,v,.059,.059,0xb6b8ad,M.metal,5,false)
  }
  return volumen(m,b,city,blanco,({i,w,base,low,wall})=>{
    wall()
    paño(m,0,low+.569,.027,w,1.139,0xbeb9ad,M.ashlar)
    if(i===1 || i===3){
      for(let j=0;j<n;j++){
        const u=(j/n-.5)*w,v=u+w/n
        m.quad([u,h-.021,0],[v,h-.021,0],[v,curva((j+1)/n),0],[u,curva(j/n),0],blanco,M.plaster)
      }
      if(i===3){
        paño(m,0,h+1.359,.086,16.528,2.079,mar,M.metal)
        letters(m,'COLORS PÁDEL',[0,h+1.368,.113],[1,0],14.902,1.341,blanco)
        paño(m,0,base+1.214,.064,5.749,3.396,mar,M.metal)
        for(const s of [-1,1])paño(m,s*1.374,base+1.315,.096,2.657,2.579,0x354858,M.glass)
        m.box(0,base+2.787,.508,6.263,.227,1.146,hoja,M.metal)
      }
    }
    for(let j=-4;j<=4;j++){
      const u=w*j/9
      if(!j && i===3)continue
      m.box(u,h-.725,.069,2.154,.858,.134,0x777e81,M.metal)
      if(detalle)for(let k=-2;k<=2;k++)paño(m,u,h-.725+k*.145,.148,2.117,.067,blanco,M.metal)
    }
  })
}

function paseo(site){
  const real=site.city.survey
  const borde=real?[[-18.67,-15.86],[33.276,-16.46],[29.147,-.574],[7.471,17.673],[-12.726,17.674],[-20.16,7.144]]:
    [[-21.379,-14.141],[18.892,-14.141],[18.892,14.46],[-21.379,14.46]]
  solado(site,borde,0xe3c7ae,M.paving,-.064)
  const circ=rueda(0,4.114,4.843,28)
  solado(site,circ,0xffead1,M.tile,-.036)
  ribbon(site,circ,.263,0x9d5436,M.ashlar,-.019,true)
  for(const s of [-1,1]){
    const q=(x,z)=>[x*s,z]
    isla(site,[q(1.81,-12.56),q(15.96,-12.56),q(15.96,-8.84),q(1.81,-8.84)],0x809749,-.011)
    isla(site,[q(5.89,6.35),q(15.57,6.35),q(12.32,10.67),q(3.21,10.67)],0x819451,-.011)
    arboles(site,[q(3.584,-10.433),q(9.979,-10.261),q(14.217,-10.411),q(7.735,8.767)])
    flores(site,q(6.165,7.181),q(11.942,7.181),s<0?tomate:limon)
    site.tree(s*2.114,-3.596,'bench',.947,s<0?Math.PI/2:-Math.PI/2)
    site.tree(s*9.321,5.52,'bench',.947,0)
  }
  if(real){
    isla(site,[[18.923,-13.82],[30.883,-13.82],[27.113,-1.647],[19.272,3.711]],0x818b47,-.014)
    arboles(site,[[26.353,-10.314,8.66],[21.572,-8.735,5.826,'palm'],[22.326,-2.14,6.812]])
  }
  cartel(site,3.178,1.666,-.317,'BÉDAR','LOS ÁNGELES',mar)
}

function juegos(site){
  // Dos zonas de aproximadamente 78 m² separadas por el paseo central.
  for(const s of [-1,1]){
    const x=s*9.58
    const zona=[[x-5.127,-7.326],[x+5.127,-7.326],[x+5.127,.294],[x-5.127,.294]]
    tapiz(site,zona,0x74b742,[[x-2.423,-5.117,1.39,cielo],[x+1.156,-2.43,1.373,tomate],
      [x+3.822,-5.636,.941,limon],[x-3.526,-1.536,.807,cielo]])
    valla(site,zona,{[s<0?1:3]:2.423,2:2.147})
  }
  torres(site,-9.821,-4.613)
  balancin(site,-5.862,-1.191,-.181,tomate)
  columpios(site,7.312,-3.56,'Bédar',site.city.survey?[223.398,-1237.599]:undefined)
  casita(site,12.242,-4.778,-.163)
  balancin(site,12.537,-1.852,.353,limon)
}

function gaitan(site){
  const borde=[[-15.72,-9.334],[10.23,-10.318],[10.327,9.538],[-15.72,9.852]]
  solado(site,borde,0xd7bba2,M.paving,-.057)
  for(const x of [-9.18,3.248]){
    const p=rueda(x,-1.211,4.868,24,5.936)
    isla(site,p,0x738a44,-.012)
    flores(site,[x-1.837,2.989],[x+1.361,2.989])
    site.tree(x,5.998,'bench',.946,0)
  }
  arboles(site,[[-9.441,-2.512,8.416],[-11.14,1.13,7.209,'estrecha'],[5.268,-2.928,7.773]])
  cartel(site,-3.177,5.922,-Math.PI/2,'PLAZA','GONZÁLEZ GAITÁN',mar)
}

export function* bedar(world){
  const {city}=world
  if(city.survey){
    const b=parcela(city,273.65,-1187.53,'Padel Colours')
    if(b)b.modelo=padel
    plaza(world,{real:[346.52,-1247.2,.776]},gaitan,23,211)
    yield
  }
  const site=plaza(world,plan,paseo,city.survey?41:28)
  yield
  plaza(world,plan,juegos,21,181)
  visita(site,'Los Ángeles','Bedar','Calle Bédar · Parque infantil',[-7.661,3.249],[-12.849,-4.398],
    .026,14.618,'Oria Nacimiento Marchales columpio torres juego tobogán Colors Pádel',
    city.survey?[199.218,-1215.53]:undefined)
}
