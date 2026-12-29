import { barrasMarPlan } from './barras-plan.js'
import { estacion } from './calistenia-rambla.js'
import { bar } from './ejercicio.js'
import { TAU } from './math.js'
import { M } from './mesh.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { cartel, plaza, solado } from './plazas.js'
import { ribbon, surface } from './suelo.js'

const grafito=0x32383d,aluminio=0xa9bbc0,uniones=0x479684,goma=0x262b29
const nivel=.007
const contorno=[[-13.73,2.833],[-13.73,-2.833],[-9.954,-2.833],[-9.954,-8.367],
  [-6.107,-8.367],[-6.107,-2.833],[6.291,-2.833],[6.291,-8.367],[10.106,-8.367],
  [10.106,-2.833],[13.73,-2.833],[13.73,2.833]]

function explanada(site){
  const {m,p,city,y,h,at,prop,patch}=site
  // La acera ancha entre las dos hileras de árboles llega hasta el
  // borde de la pista. Dejar libre el carril bici del lado del mar.
  const fondo=city.survey?8.172:7.767
  const suelo=[[-24,-10.65],[24,-10.65],[24,fondo],[-24,fondo]]
  patch(0,(fondo-10.65)/2,48,10.65+fondo,0xcac5b9,M.paving,-.035,3.728)
  surface(site,suelo,-.035)
  for(const s of [-1,1]){
    const x=s*14.858,z=2.312
    at(x,z,0,()=>{
      m.post(0,-.196,0,.448,.144,grafito,M.metal,9)
      m.post(0,.15,0,4.236,.081,grafito,M.metal,8,.048)
      m.box(0,4.334,-.296,.284,.128,.825,grafito,M.metal)
      m.box(0,4.259,-.421,.24,.046,.493,0xfff4da,M.lamp)
    })
    prop(x,z,.139,4.42)
    city.fixture(p(x,z-.421),y+h(x,z)+4.22,.679)
  }
}

// Las dos prolongaciones hacia el jardín dejan entre ellas las palmeras
// del paseo. Las paralelas quedan abiertas por los extremos.
function circuito(site){
  const {m,p,y,h,a,rect,city}=site
  explanada(site)
  solado(site,contorno,0x51805a,M.grass,nivel,3.8)
  ribbon(site,contorno,.093,0x386047,M.rubber,nivel+.013,true)
  const {poste,pasamanos,escalera,paralelas}=estacion(site,aluminio,grafito)
  for(const s of [-1,1]){
    for(const j of [-1,1])paralelas(8.083*s+.777*j,-5.631,.663,3.518,j===s?1.163:.866)
    // Barras bajas para fondos y flexiones.
    for(let i=0;i<3;i++){
      const u=s*11.83,v=(i-1)*1.716,t=h(u,v)+.438+i*.196
      for(const j of [-1,1])poste(u+j*.967,v,t)
      pasamanos(u-.967,v,u+.967,v,t,.041)
      rect(u,v,1.94,.104,t-h(u,v)+.096)
    }
  }

  // Los puños y las dos manos comparten el eje de la primera barra.
  const v=1.149,z=v+bar.z,t=h(0,v)+nivel+bar.axis
  const seat=city.prop('wall',...p(0,v),a,.467,bar.axis+nivel)
  seat.y=y+t-bar.axis
  seat.exercise=bar
  const largo=2.989,b=1.081
  escalera(0,z,t,b*2,largo)
  for(const s of [-1,1]){
    m.tube([s*bar.grip-.124,t,z],[s*bar.grip+.124,t,z],.034,.034,goma,M.rubber)
    // A cada lado del pasamanos las columnas altas aceptan barras
    // de distintas longitudes, una espaldera y dos anillas.
    for(let i=0;i<3;i++){
      const u=(b+(i+1)*2.338)*s,j=u-2.338*s,alto=t+.464+i*.112
      for(const d of [z-largo,z]){
        poste(u,d,alto)
        pasamanos(j,d,u,d,i?alto-.247:t-.13,.038)
        m.post(u,alto-.321,d,.085,.091,uniones,M.metal,9)
      }
      pasamanos(u,z-largo,u,z,alto,.051)
      if(i!==2)continue
      if(s>0){
        for(let k=0;k<8;k++)pasamanos(j,z,u,z,t-1.621+k*.238,.035)
        rect((u+j)/2,z,2.338,.093,alto-h(u,z))
      }else{
        const ancla=alto-.247
        for(const lado of [-1,1]){
          const x=(u+j)/2+.337*lado
          m.post(x,ancla-.744,z,.744,.019,goma,M.rubber,6)
          const punto=a=>[x+.119*Math.sin(a),ancla-.863+.119*Math.cos(a),z]
          for(let k=0;k<14;k++)m.tube(punto(TAU*k/14),punto(TAU*(k+1)/14),.022,.022,0xd4b071,M.iroko,6,false)
        }
      }
    }
  }
  cartel(site,-12.861,-3.491,-.137,'CALISTENIA','LAS ALMADRABILLAS',0x1e635d)
  if(!city.survey){
    for(const u of [-15.836,-8.156,.267,8.441,16.319])site.tree(u,-9.491,'palm',7.391)
  }
  site.barra=seat
}

const barrio='Las Almadrabillas',hour=16.247

export function* barrasMar(world){
  const {city}=world,real=city.survey
  const {p,barra}=plaza(world,barrasMarPlan,circuito,28,312)
  yield
  const zona=paseoBarrio(city,barrio,hour)
  const anden=real?[566.183,910.378]:[423.086,909.065]
  // Desde el coche se sale por el paso de la avenida. La parada 94
  // tiene dos apoyos detrás de la marquesina y un vial al otro lado.
  const avenida=real?[[554.168,892.57],[552.09,896.97],[549.748,901.933]]:
    [[432.794,891.639],[430.449,899.931],[428.105,908.181]]
  const cruce=[[563.03,911.185],[561.91,913.793],[560.314,917.095]]
  const entrada=real?'Terraza Almadrabillas':'Club Náutico'
  const camino=real?[...cruce,[555.342,923.123],[540.421,950.133],[527.083,978.812],p(24.18,5.62),p(15.71,5.62)]:
    [[426.291,926.252],[431.264,955.351],[439.09,980.161],p(-21,5.62),p(-13.14,5.62)]
  const acera=avenida.slice(1)
  if(real)acera.push([559.51,908.91])
  const inicio=zona.vista('TerrazaMar','Avenida de Cabo de Gata · '+entrada,anden,
    camino[real?3:1],-.102,real?[...acera,cruce[0]]:acera)
  const desde=real?[...acera,...camino]:[...acera,anden,...camino]
  zona.vista('ParalelasMar','El parque de calistenia de las Almadrabillas',camino.at(-1),p(0,-.789),-.034,
    desde.slice(0,-1),{aliases:['Calistenia de las Almadravillas','Paseo de Carmen de Burgos','Barras y paralelas']})
  const paseo=p(0,5.62)
  const fin=zona.vista('BarrasMar','La barra de dominadas de las Almadrabillas',p(0,2.38),p(0,-1.34),.043,
    [...desde,paseo],{seat:barra,aliases:['Dominadas junto al mar','Calistenia del paseo marítimo'],
      activityInfo:{group:'games',icon:'exercise',title:'Hacer dominadas junto al mar',venue:barrio,
        hint:'Agárrate a la barra central. Acelera para subir el ritmo y vuelve a pulsar para bajar.',
        aliases:'calistenia parque barras gimnasio al aire libre Almadrabillas Almadravillas'}})
  if(!inicio || !fin)return
  const r=walkingPath(anden)
  r.leg('Zona deportiva',...camino)
  r.leg('Paseo Carmen de Burgos',paseo,fin.access)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour,activity:'PaseoBarras',
    from:entrada,to:'Parque de calistenia',aliases:'Carmen de Burgos playa Almadrabillas calistenia barras autobús',
    hint:'Desde la parada, baja al paseo marítimo y busca el suelo verde. Acércate por el lado del mar.'}
  const piscina=city.vistasBarrio.get(barrio).get('Piscina')
  const otroLado=piscina?[['Hacia la piscina exterior',paseo,p(-13.14,5.62),p(-24,5.62),
    [470.663,960.577],[453.763,949.836],[445.161,931.739],piscina.access]]:[]
  yield* zona.enlazar(ruta,real?[avenida,cruce]:[avenida],otroLado)
}
