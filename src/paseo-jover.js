import { frentesJover } from './frentes-jover.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const calle='Calle Pedro Jover'
const acera=[
  [-460.342,292.403],[-460.519,290.413],[-460.233,289.089],[-460.596,287.283],
  [-461.418,284.394],[-464.609,283.704],[-466.124,283.131],[-467.371,282.098],
  [-472.812,279.544],[-480.342,276.829],[-489.781,273.504],[-498.29,270.545],
  [-504.816,268.014],[-512.351,265.311],[-525.698,260.6],
  [-526.483,261.789],[-528.836,260.855],[-531.188,259.921], // Atarazanas
  [-530.978,258.598],[-538.562,255.45],[-548.831,251.505],[-560.816,246.463],
  [-563.545,245.883],[-568.184,244.066],[-587.629,235.904],
  [-588.615,237.955],[-592.345,236.474],[-596.076,234.993], // Alborán
  [-596.06,232.398],[-601.51,230.187],[-610.078,226.912],
  [-621.327,222.569],[-635.198,217.012],[-648.361,212.77],
  [-651.371,212.084],[-653.394,211.281],[-655.416,210.478], // San Juan
  [-655.497,209.858],[-656.601,209.405],
  [-658.215,208.835],[-656.964,205.685],[-655.713,202.534], // Pedro Jover
  [-658.561,201.022],[-666.666,197.73],[-673.638,195.218],[-687.667,190.092],
  [-697.325,186.325],[-709.134,182.161],
  [-709.929,180.657],[-713.442,179.262],[-716.955,177.867], // Chafrinas
  [-717.818,178.749],[-721.273,177.3],[-725.347,175.786],[-731.629,172.979],
  [-733.288,171.009],[-734.212,168.665],[-735.136,166.32] // General Luque
]

// Entre la Reina y San Juan conviene seguir los impares, incluso para
// ver las casas de los pares. En algunas puertas apenas queda acera.
export function* paseoJover(city){
  if(!city.survey)return
  const barrio='Casco histórico',grupo=city.vistasBarrio.get(barrio)
  const museo=grupo?.get('PatioHospital')?.parkWalk,defensa=grupo?.get('PortalDefensa')
  const reina=museo?.points.find(([x,z])=>Math.hypot(x+459.278,z-295.625)<.02)
  if(!reina || !defensa?.parkWalk)return
  const zona=paseoBarrio(city,barrio,10.674),locales={}
  yield* frentesJover(city,locales)
  if(!locales.farmacia || !locales.siena)return
  const puntos=[reina,...acera,defensa.access]
  const cruces=[16,26,35,40,49,56].map(i=>puntos.slice(i,i+3))

  function vista(key,nombre,i,frente,pitch,aliases){
    // Aparcar en el cruce más próximo. Los accesos comparten el
    // mismo borde de acera y los mismos pasos que la ruta larga.
    const j=i<11?0:i<22?17:i<34?27:i<48?41:57
    const desde=j===0?[[-456.67,296.328],...puntos.slice(0,i)]:j<i?
      puntos.slice(j,i):puntos.slice(i+1,j+1).reverse()
    const v=zona.vista(key,nombre,puntos[i],frente.face||frente,pitch,desde,{aliases})
    if(v && frente.wall){
      const {access,carAccess,streetWalk,continueOnFoot}=v
      frente.arrival={access,face:frente.face,pitch,carAccess,streetWalk,continueOnFoot}
    }
    return v
  }

  const inicio=vista('Balcazar','Farmacia Balcázar en la Reina',0,locales.farmacia,-.265,'Balcázar García Reina 60 Pedro Jover 1')
  vista('CasaGrande','Los balcones de la Casa Grande',3,[-462.13,287.982],-.49,'Spencer Roda Arsenal Pedro Jover')
  vista('EsquinaReina','El chaflán rojo al otro lado de Pedro Jover',5,[-457.622,278.965],-.394)
  vista('CuatroJover','Los tres balcones del cuatro',9,[-473.222,274.332],-.346)
  vista('HaciaSanJuan','Por Pedro Jover hacia San Juan',18,[-582.297,235.718],-.083)
  vista('SienaPoniente','Los balcones sobre la esquina del bar',26,[-594.573,226.087],-.439)
  vista('NewSiena','El New Siena en Pedro Jover, 26',30,locales.siena,-.246,'Bar New Siena Poniente Alborán 26')
  vista('VeintiochoJover','La casa del 28 junto al New Siena',31,[-611.742,220.834],-.327)
  vista('HuertaJuan','La calle San Juan desde la antigua huerta',42,[-658.41,138.56],-.117)
  const fin=vista('JoverDefensa','Desde el cuartel hacia Pedro Jover',59,[-730.612,176.356],-.128)
  if(!inicio || !fin)return
  yield
  const r=walkingPath(reina)
  r.leg('Calle de la Reina',...puntos.slice(1,6))
  r.leg(calle,...puntos.slice(6,56))
  r.leg('Calle General Luque',...puntos.slice(56))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoJover',hour:inicio.hour,
    from:'La Reina · Casa Grande',to:'General Luque · Defensa',
    aliases:'Murec Hospital Provincial Almedina Balcázar Casa Grande New Siena San Juan Pedro Jover Cuartel de la Misericordia',
    hint:'Desde la esquina de la farmacia, sigue por la acera de los impares. Busca el New Siena enfrente y cruza al pasar San Juan.'}
  // El GPS consulta cada red por separado. Compartimos la geometría
  // sin reemplazar las reglas de acceso de los dos paseos originales.
  const puerta=grupo.get('Murec')
  const h=museo.points.findIndex(([x,z])=>Math.hypot(x+374.97,z-294.42)<.02)
  const ramales=[]
  if(puerta && h>=0)ramales.push(['Calle Hospital',puerta.access,museo.points[h]])
  const tramo=({points,edges})=>({points,edges})
  yield* zona.enlazar([paseo,tramo(museo),tramo(defensa.parkWalk)],cruces,ramales)
}
