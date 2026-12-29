import { galeriasArtes } from './lonja-iceberg.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const calle='Calle José Artés de Arcos',hora=15.458
const canónigo='Calle Canónigo Molina Alonso',doctor='Calle Doctor Aráez Pacheco'

function llegada(t,v){
  if(!v)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

// Bajada por los impares, cruce junto a Ronda y regreso por los pares.
// El trayecto corto del Vicario sale de la misma parada en sentido opuesto.
export function* artesRonda(world){
  const galerias=yield* galeriasArtes(world)
  if(!galerias)return
  const {paco,jama,bar,bolas,p}=galerias,{city}=world,zona=paseoBarrio(city,'Oliveros',hora)
  const anden=[446.242,461.114],portal=[455.992,486.62],puente=[457.694,492.048]
  const parada=[[451.198,463.107],[450.89,464.14],[451.642,467.354],[452.728,469.87],[453.847,474.35],
    [455.32,479.47],[455.549,483.691],portal]
  const galeria=[[458.89,494.711],[459.748,497.322],[461.611,512.793],[462.996,514.919]]
  const molina=[[463.423,516.141],[464.07,520.552],[464.612,524.72]]
  const bares=[[464.465,528.174],[464.419,532.448],[464.417,536.695],[465.323,540.374]]
  const pacheco=[[472.136,571.211],[473.777,576.652],[474.126,580.798]]
  const paso=[[477.375,632.651],[470.657,633.41],[465.966,634.091]]
  const vuelta=[[455.745,583.75],[454.898,579.588],[454.45,575.354]]
  const esquina=[452.947,573.333],maquina=p(2.537,-1.522),tapa=p(5.3,-1.336)
  const farmacia=p(43,-1.6),salida=[446.615,527.026]
  const canonigoOeste=[[448.292,526.582],[447.785,522.855],[447.226,518.732]]
  const patio=[442.32,462.627]
  const inicio=zona.vista('HaciaRonda','De la parada 293 hacia la estación',parada[0],portal,-.096,
    [anden,[450.586,460.739]])
  zona.vista('ArtesOnce','Portal del 11 de José Artés de Arcos',portal,[457.112,486.452],-.185,
    [anden,[450.586,460.739],...parada.slice(0,-1)])
  const desde=[molina[1],molina[2],...bares.slice(0,2)]
  llegada(paco,zona.vista('PacoArtes','Bar Don Paco · Artés de Arcos',bares[2],paco.face,-.242,desde,
    {aliases:['Café Bar Don Paco','Tapas en Oliveros']}))
  llegada(jama,zona.vista('FerreteriaJama','Ferretería JAMA · Dulces Utensilios',bares[3],jama.face,-.257,
    [...desde,bares[2]],{aliases:['Ferretería Jama Artés de Arcos 20','Dulces Utensilios']}))
  zona.vista('RondaArtes','Artés de Arcos a la altura de la estación',paso[0],[482.67,638.82],-.164,[paso[1]])
  const alBar=[vuelta[1],vuelta[2],esquina]
  zona.vista('ChiclesArtes','La máquina de bolas del Iceberg',maquina,[bolas.x,bolas.z],.286,
    alBar,{activityInfo:{group:'games',icon:'valve',title:'Sacar un chicle en el Iceberg',venue:'Artés de Arcos, 30',
      hint:'Gira la manivela de la máquina amarilla del bar y mira el sabor que sale en la bandeja.',
      aliases:'máquina de bolas chicles golosinas Oliveros Artés de Arcos'}})
  llegada(bar,zona.vista('Iceberg','Bar Iceberg · Artés de Arcos, 30',tapa,p(4.64,-3.01),-.123,[...alBar,maquina],
    {aliases:['Cafetería Iceberg','Bar Iceberg Oliveros']}))
  const fin=zona.vista('RegresoArtes','Vuelta al Vicario por la acera de los pares',patio,[435.54,468.24],-.127,[anden])
  if(!inicio || !fin)return
  yield
  const r=walkingPath(inicio.access)
  r.leg(calle,...parada.slice(1),puente,...galeria)
  r.leg(canónigo,...molina)
  r.leg(calle,...bares,[466.475,545.402],[468.914,555.846],[469.636,562.691],[470.724,567.621])
  r.leg(doctor,...pacheco)
  r.leg(calle,[473.352,584.435],[474.186,592.968],[475.531,606.533],[477.317,619.706],[479.018,625.427],...paso)
  r.leg('Torre Quevedo',[463.252,622.745],[462.162,614.503],[460.911,609.878],[460.369,600.163],[458.589,585.697])
  r.leg(doctor,...vuelta,esquina)
  r.leg('Soportales del Iceberg',maquina,tapa,farmacia,salida)
  r.leg(canónigo,...canonigoOeste)
  r.leg(calle,[446.877,514.121],[444.462,500.161],[442.842,491.394],[443.216,488.51],[442.842,484.111],
    [442.211,479.115],[441.684,474.117],[441.568,468.42],[441.989,464.09],patio)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoArtesRonda',hour:hora,
    from:'Vicario hacia la estación',to:'Vicario por el Iceberg',
    hint:'Pasa por Don Paco y JAMA. Cruza junto a Ronda y vuelve por debajo de los arcos del Iceberg.',
    aliases:'Artés de Arcos Ronda Torre Quevedo Oliveros ferretería JAMA Don Paco Bar Iceberg'}
  yield* zona.enlazar(ruta,[molina,pacheco,paso,vuelta,canonigoOeste],[[calle,parada[0],[451.855,462],anden,patio]])
}
