import { offset, seedAt } from './math.js'
import { contorno, frente, parcela } from './levante-arquitectura.js'
import { bodega, cafeteria, estanco, floristeria, fruteria, instrumentos, muebles,
  papeleria, pasteleria, taller } from './comercios-norte-escaparates.js'
import { hotelSol } from './comercios-norte-sol.js'
import { vistaBarrio } from './vistas-barrio.js'

// Cada fila usa el punto del comercio de la cartografía incluida. En el
// plano local se reparten las tiendas entre fachadas libres de la misma zona.
const comercios=[
  [1021.23,-447.79,'Talleres el Pechinero',taller],
  [1333.57,-246.23,'Pastelería Yemadi',pasteleria],
  [1348.5,-245.61,'Cafetería Fortunata y Jacinta',cafeteria],
  [1078.9,204.97,'Frama',papeleria],
  [1096.9,217.27,'Música Asensio',instrumentos],
  [1106.43,217.48,'Confitería Rex',pasteleria],
  [1256.44,180.8,'Floristería Carmona',floristeria],
  [1253.62,154.86,'Muebles Amate',muebles],
  [2007.13,-698.58,'Frutas y Verduras Juan',fruteria],
  [2003.84,-696.56,'Estanco Los Molinos',estanco],
  [2160.89,-737.11,'Bodega Gálvez',bodega],
  [2198.33,-758.24,'Café Bar María José',cafeteria],
  [1698.78,-1600.54,'Panadería del Águila',pasteleria],
  [1697.31,-1586.37,'Bar Aguamarga',cafeteria],
  [1697.55,-1560.47,'Viejo Café de Manila',cafeteria],
  [458.76,-1126.15,'Bar Mora',cafeteria]
]

function planoLocal(city,x,z,i,ids){
  const b=parcela(city,x,z,'')
  if(!b)return
  const p=contorno(b),f=frente(p,i)
  const w=Math.min((f.w-.412)/ids.length,10.814),a=f.yaw
  const filas=ids.map((id,j)=>{
    const [,,title,modelo]=comercios[id]
    const u=w*(j+.5-ids.length/2),c=f.w/2+u
    const wall=offset([f.x,f.z],u,0,a)
    return {title,modelo,wall,kind:'store',seed:seedAt(...wall),dx:Math.cos(a),dz:Math.sin(a),
      l:c-w/2+.065,r:c+w/2-.065}
  })
  // Sólo afecta al dibujo. No introduce direcciones nuevas en el buscador
  // ni cambia el orden de los comercios guardados en la partida.
  b.outer=p
  b.facades=new Map([[i,filas]])
}

export function tiendasNorte(city){
  hotelSol(city)
  if(city.survey){
    for(const [x,z,title,modelo] of comercios){
      for(const b of city.blocks.near(x,z,9)){
        for(const lista of b.facades?.values()||[])for(const t of lista){
          if(!t.modelo && t.kind!=='door' && Math.hypot(t.x-x,t.z-z)<.038){
            t.modelo=modelo
            // Conserva también la grafía del extracto para que las
            // búsquedas anteriores abran la misma ficha de la bodega.
            if(modelo===bodega && t.title==='Bodega Gávez'){
              t.aliases=(t.aliases||'')+' '+t.title
              t.title=title
            }else if(title!==t.title)t.aliases=(t.aliases||'')+' '+title
          }
        }
      }
    }
    return
  }
  planoLocal(city,1020.24,-461.39,2,[0])
  planoLocal(city,1340.44,-241.78,3,[2,1])
  planoLocal(city,1093.87,184.66,0,[3])
  planoLocal(city,1104.19,225.17,3,[5,4])
  planoLocal(city,1280.2,185.54,3,[7,6])
  planoLocal(city,2007.89,-685.6,3,[9,8])
  planoLocal(city,2153.12,-738.64,2,[10,11])
  planoLocal(city,1702.3,-1604.33,3,[13,12])
  planoLocal(city,1702.18,-1569.51,3,[14])
  planoLocal(city,454.05,-1123.1,3,[15])
}

const rincones=[
  ['Regiones Devastadas','SolRonda','Hotel Sol · Carretera de Ronda','talleres Pechinero',9.642,
    [[1036.615,-421.864],[1020.762,-431.699],-.18],[[1037.658,-404.766],[1020.219,-414.728],-.229]],
  ['Regiones Devastadas','PerezGaldos','Café y pastelería · Pérez Galdós','Fortunata y Jacinta Yemadi',14.817,
    [[1335.558,-248.559],[1334.827,-243.311],-.043],[[1338.311,-252.978],[1333.402,-249.112],-.042]],
  ['Nueva Andalucía','MusicaAsensio','Instrumentos y confitería · Calzada de Castro','música Asensio Rex Frama papelería',14.642,
    [[1099.891,213.638],[1101.671,217.847],-.046],[[1103.927,213.819],[1101.215,216.546],-.047]],
  ['Nueva Andalucía','Floristeria','Flores y decoración · Calzada de Castro','Floristería Carmona Muebles Amate',11.583,
    [[1251.791,185.587],[1255.868,181.536],-.026],[[1280.004,196.243],[1285.093,193.802],-.029]],
  ['Los Molinos','Cauce','La frutería del Cauce Cantareros','frutas y verduras Juan estanco',10.383,
    [[2015.909,-693.363],[2008.424,-698.195],-.042],[[1999.852,-675.62],[2001.664,-679.924],-.046,[1997.728,-665.592]]],
  ['Los Molinos','Bodega','Bodega de la Carretera del Mamí','Gálvez María José',15.284,
    [[2164.191,-739.857],[2161.498,-738.463],-.114],[[2158.282,-726.383],[2154.41,-729.196],-.049]],
  ['La Loma','FelipeII','Panadería y bares · Felipe II','Villablanca del Águila Aguamarga Viejo Café de Manila',15.342,
    [[1695.07,-1606.207],[1698.599,-1601.922],-.046],[[1711.124,-1614.105],[1708.795,-1608.801],-.056]],
  ['Los Ángeles','Espana','El bar de la calle España','Mora',10.685,
    [[460.828,-1124.441],[457.214,-1121.864],-.019],[[455.621,-1135.4],[451.625,-1132.604],-.041]]
]

export function vistasTiendas(city){
  for(const [barrio,key,description,aliases,hour,real,local] of rincones){
    const [access,face,pitch,carAccess]=city.survey?real:local
    vistaBarrio(city,barrio,{key,description,aliases,hour,access,face,pitch,carAccess})
  }
}
