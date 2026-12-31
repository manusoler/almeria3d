import { frentesSeneca } from './frentes-seneca.js'
import { offset } from './math.js'
import { salaRock } from './psychedelic.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const calle='Calle Séneca',angulo=Math.atan2(13.273,34.516)
export const enSeneca=(u,v)=>offset([-149.4,242.32],u,v,angulo)
export const enMasnou=(u,v)=>offset([-149.4,242.32],u,v,Math.atan2(3.7,34.91))

export function* paseoSeneca(city){
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',21.833)
  const plaza=city.vistasBarrio.get('Centro')?.get('Porron')
  if(!plaza?.parkWalk)return
  const bares={}
  yield* frentesSeneca(city,bares)
  const {buena,kutre,rock}=bares
  if(!buena || !kutre || !rock)return
  yield

  // La acera norte de Séneca se estrecha en las rejas del diez.
  // Salir del lado del Porrón, cruzar junto al mirador y regresar
  // desde las guitarras del siete por la acera de los impares.
  const p=enSeneca,m=enMasnou
  const plazoleta=[plaza.access,m(-5.029,-3.126),m(-5.029,0),m(-5.029,2.911),m(-3.178,2.891),[-152.244,245.811]]
  const sur=[[-148.508,247.169],[-148.089,245.913],p(2.41,2.056),p(3.889,2.073),p(7.134,2.047),p(9.84,2.021),
    p(15.021,2.055),p(19.514,2.035),p(24.227,1.962),p(26.091,1.831),p(28.153,1.9)]
  const norte=[p(9.84,-1.767),p(13.71,-1.793),p(16.049,-1.791),p(21.019,-1.873),
    p(25.358,-1.872),p(28.153,-1.839)]
  const murillo=plazoleta.slice(1,4)
  const real=[plazoleta.at(-1),[-150.473,246.455],sur[0]]
  const taberna=[sur[5],p(9.84,0),norte[0]]
  const bajo=[norte.at(-1),p(28.153,0),sur.at(-1)]
  const vista=(key,description,punto,local,pitch,desde,face=local.face||local)=>{
    const v=zona.vista(key,description,punto,face,pitch,desde)
    if(v && local.wall){
      const {access,streetWalk,carAccess,continueOnFoot}=v
      local.arrival={access,face:local.face,pitch,streetWalk,carAccess,continueOnFoot}
    }
    return v
  }

  const inicio=vista('MasnouReal','De la plaza Masnou a Séneca',plaza.access,[-148.841,249.488],-.193,[murillo[1],murillo[0]])
  vista('TabernaBuena','Los barriles de la Taberna La Buena',m(-3.179,-2.636),buena,-.176,[murillo[1],murillo[0]],[-148.938,249.406])
  vista('SenecaReal','La esquina de Real y Séneca',sur[2],p(23.594,1.862),-.166,[real[1],sur[0],sur[1]])
  vista('AzulejosBuena','El zócalo de la antigua La Mala',norte[0],p(6.513,2.741),-.193,[bajo[1],...norte.slice(1).reverse()])
  vista('Kutre','Los vasos del Kutre Pub',norte[2],kutre,-.122,[taberna[1],norte[0],norte[1]])
  vista('MiradorKutre','El mirador de Séneca',norte[3],p(17.834,2.131),-.454,[bajo[1],norte[5],norte[4]])
  vista('Psychedelic','El letrero del Psychedelic Rock Bar',norte[4],rock,-.197,[bajo[1],norte[5]])
  vista('Guitarras','El mural de las dos guitarras',norte[5],p(33.061,2.614),-.081,[bajo[1]])
  const fin=vista('PuertaRock','La entrada de Séneca, 7',sur[9],rock.face,-.124,[bajo[1],bajo[2]])
  if(!inicio || !fin)return
  salaRock(city,rock,fin)
  yield

  const r=walkingPath(inicio.access)
  r.leg('Plaza Masnou',...plazoleta.slice(1,4))
  r.leg('Calle Real',...plazoleta.slice(4),real[1],sur[0])
  r.leg(calle,...sur.slice(1,6),taberna[1],...norte,bajo[1],bajo[2],fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:inicio.hour,activity:'PaseoSeneca',
    from:'Plaza Masnou',to:'Psychedelic Rock Bar',
    aliases:'Centro pubs calle Real Taberna La Buena La Mala Kutre Pub Psychedelic Séneca',
    hint:'Cruza frente a la taberna y sigue por Séneca hasta el mural de las guitarras.'}
  yield* zona.enlazar(paseo,[murillo,real,taberna,bajo],[[calle,...sur],['Calle Real',...plaza.parkWalk.points],...plaza.parkWalk.ramales])
}
