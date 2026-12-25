import { offset } from './math.js'
import { casas } from './norte-urbano-casas.js'
import { vistaBarrio } from './vistas-barrio.js'

// Las dos filas de la Yuca terminan en la calle Acacia. Las parcelas
// pequeñas de los patios intermedios se mantienen en el modelo de base.
const yuca=[
  [1956.23,-2068.37,[3,4],[4,-1,'YUCA']],[1950.97,-2074.2,[1,8]],
  [1946.64,-2082.14,[1,5]],[1942.45,-2088.07,[4,8]],[1942.23,-2092.96,[3,4]],
  [1966.85,-2075.36,[4,5],[5,1,'ACACIA']],[1960.11,-2081.25,[2]],
  [1957.21,-2090.74,[0,2,12]],[1952.84,-2063.71,[5]],[1972.42,-2077.31,[6]]
]
const local=[
  [1948.32,-2074.37,[0,1,2,3],[2,1,'YUCA']],[1961.65,-2088.68,[0,1,2,3]],
  [1919.98,-2078.39,[0,1,2,3]],[1919.86,-2058.77,[0,1,2,3]]
]

export function* eucalipto(world){
  const {city}=world,real=city.survey
  const p=(u,v)=>real?offset([1955.14,-2080.62],u,v,1):offset([1955,-2080],u,v,.176)
  yield* casas(city,real?yuca:local,[0xfff8ea,0xffe6c1,0xf6e6db,0xd4e7e4,0xffefd8],
    [0x89b0ad,0xe29d6b,0xb5977e,0x899899])
  vistaBarrio(city,'Torrecárdenas',{
    key:'Eucalipto',description:'El Eucalipto · Casas de la Yuca',
    access:real?p(16.146,-3.599):p(-12.684,-11.734),
    face:real?p(10.23,1.724):p(-6.436,-2.871),pitch:-.081,hour:11.264,
    carAccess:real?p(20.31,-11.282):p(-20.512,-11.476)
  })
}
