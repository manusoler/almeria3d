import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { M, UP } from './mesh.js'
import { SURFACE } from './terrain.js'

// Las calles de servicio ya son transitables. La ortofoto permite
// reconocer las isletas dobles entre ellas y los huecos de los accesos.
// x,z son el inicio de la línea que separa ambas hileras de coches.
const patios=[
  {
    edificio:[1759.92,-3061.93],centro:[1701,-3112],radio:107,
    asfalto:[[1678,-3199],[1730,-3196],[1726,-3136],[1739,-3126],[1733,-3029],
      [1663,-3033],[1664,-3059],[1643,-3062],[1645,-3089],[1672,-3088]],
    filas:[[1689.01,-3190.31,1.628,22,4.659],[1681.37,-3120.14,.058,17,4.837],
      [1681.23,-3102.89,.058,17,4.817],[1678.37,-3051.73,.062,18,4.04],
      [1649.72,-3073.69,.06,8,4.508]]
  },{
    edificio:[1365.14,-3740.89],centro:[1426,-3733],radio:94,
    asfalto:[[1401,-3799],[1439,-3797],[1434,-3653],[1392,-3656]],
    filas:[[1406.61,-3788.36,.059,10,4.627],[1405.79,-3773.43,.059,10,4.617],
      [1404.97,-3758.96,.059,10,4.584],[1404.04,-3744.13,.059,10,4.599],
      [1403.21,-3728.86,.059,10,4.627],[1402.02,-3712.71,.059,10,4.625],
      [1401.28,-3697.15,.059,10,4.684],[1400.32,-3681.56,.059,10,4.615],
      [1399.44,-3666.02,.059,10,4.582]]
  },{
    edificio:[1531.41,-3651.31],centro:[1493,-3695],radio:66,
    asfalto:[[1438,-3719],[1493,-3717],[1490,-3675],[1435,-3677]],
    filas:[[1444.02,-3706.51,.062,16,4.874],[1443.09,-3690.43,.062,16,4.787]]
  },{
    edificio:[226.2,-1022.56],centro:[219,-1016],radio:78,
    filas:[[184.9,-1053.8,.708,10,4.743],[183.04,-995.22,.708,12,4.754]]
  },{
    edificio:[1656.2,-1710.29],centro:[1656,-1693],radio:31,
    filas:[[1637.25,-1697.61,.086,7,4.365,true],[1666.72,-1695.07,.086,7,4.365,true]]
  },{
    edificio:[1447.04,441.34],centro:[1440,411],radio:66,
    asfalto:[[1414,402],[1473,387],[1491,457],[1436,473]],
    filas:[[1427.41,402.51,-.229,11,4.429,true],[1467.83,407.82,1.344,16,4.517,true]]
  }
]

// Sólo se ocupan algunas plazas interiores en los dos parques del norte.
// El coche entero, incluidos sus extremos, queda fuera de los carriles.
function estacionar(city,plano,u,v,a,estilo){
  const [x,z]=plano(u,v),h=city.land.base(x,z)
  for(const s of [-1,0,1]){
    const p=plano(u,v+1.236*s)
    if(city.net.surface(...p,1.836)||city.collision(...p,1.423)||
      Math.abs(h-city.land.base(...p))>.146)return
  }
  const coche=city.prop('parked',x,z,a,1.26,1.56,estilo)
  coche.padHeight=-.108
  return coche
}

function pintar(m,city,[x,z,a,n,d,sencilla],vehiculos){
  const c=Math.cos(a),s=Math.sin(a),w=2.573,blanco=0xf5f2db
  const plano=(u,v)=>[x+u*c-v*s,z+u*s+v*c]
  const punto=(u,v,dh=0)=>{
    const [x,z]=plano(u,v)
    return [x,city.land.triangleHeight(x,z)-.089+dh,z]
  }
  const marca=(l,r,b,t,color=blanco,dh=0)=>{
    m.quad(punto(l,t,dh),punto(r,t,dh),punto(r,b,dh),punto(l,b,dh),color,M.stripe,undefined,UP)
  }
  let plazas=0
  for(const signo of sencilla?[1]:[-1,1]){
    let anterior=false
    const fondo=d*signo
    for(let i=0;i<n;i++){
      const l=i*w,r=l+w
      let libre=true
      for(const u of [l,(r+l)/2,r])for(const v of [0,fondo*.5,fondo]){
        const q=plano(u,v)
        if(city.net.surface(...q,.176)||city.buildingAt(...q,.132)||city.land.type(...q)!==SURFACE.parking)libre=false
      }
      if(!libre){anterior=false;continue}
      const limite=u=>{
        for(let k=0;k<2;k++){
          const a=fondo*k/2,b=fondo*(k+1)/2
          marca(u-.052,u+.052,Math.min(a,b),Math.max(a,b))
        }
      }
      if(!anterior)limite(l)
      limite(r)
      marca(l+.048,r-.048,signo<0?-.098:0,signo>0?.098:0)
      if(!i && signo>0){
        const y=fondo*.559
        marca(l+.441,r-.441,y-.845,y+.845,0x29659b)
        letters(m,'P',null,null,1.081,1.549,blanco,(u,v)=>punto(l+w*.5+u,y-v,.017))
      }
      if(z< -3000 && d>4.49 && i>0 && (i+Math.round(x*11+z*13)+signo*3)%11===0){
        const estilo=Math.abs(Math.round(x*17+z*3)+i+signo)%9
        const coche=estacionar(city,plano,(l+r)*.5,fondo*.5,estilo%2?a+Math.PI:a,estilo)
        if(coche)vehiculos.push(coche)
      }
      anterior=true
      plazas++
    }
  }
  return plazas
}

export function* aparcamientosComerciales(world){
  const {city}=world
  for(const {edificio:[x,z],centro,radio,asfalto,filas} of patios){
    const b=city.blocks.cell(x,z).find(b=>b.comercio&&Math.hypot(b.cx-x,b.cz-z)<.03)
    if(!b)continue
    if(asfalto)city.land.paint(asfalto,SURFACE.parking)
    const m=new LandmarkMesh(),vehiculos=[]
    let plazas=0
    for(const fila of filas){
      plazas+=pintar(m,city,fila,vehiculos)
      yield
    }
    if(!plazas)continue
    b.comercio.plazas=plazas
    if(vehiculos.length)b.comercio.vehiculos=vehiculos
    world.attachLandmark(...centro,m,radio,274,.37,false)
  }
}
