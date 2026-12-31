import { plate } from './desayuno.js'
import { pose } from './math.js'
import { M, Mesh } from './mesh.js'
import { cafeTable } from './mobiliario.js'

// El eje de la tosta pasa por la mano. El extremo coincide con el
// punto de contacto que usa el gesto de llevarse un bocado a la boca.
export const cherigan=renderer=>rebanada(renderer,false)
export const mediaAtun=renderer=>rebanada(renderer,true)
export const panTomate=renderer=>rebanada(renderer,false,true)
function rebanada(renderer,queso,tomate=false){
  const m=new Mesh(448)
  m.at(pose(0,0,.011,.106),()=>{
    m.loft([[-.022,0,0],[-.022,.092,.032],[-.015,.104,.043],[.006,.102,.044],[.011,.095,.037]],
      0xc36a20,M.plaster,13)
    m.loft([[.009,.095,.039],[.014,.092,.037],[.016,.088,.035]],0xffe6aa,M.plaster,12)
    if(tomate){
      m.loft([[.015,.09,.036],[.022,.079,.031],[.0231,0,0]],0xd34721,M.plaster,12)
      for(let j=0;j<13;j++){
        const a=j*2.399,x=.064*Math.sin(a),z=.021*Math.cos(a)
        m.ellipsoid(x,.023,z,.012,.005,.009,j%3?0xf35a1d:0xf5b23a,M.plaster,6,3)
      }
      return
    }
    m.loft([[.015,.09,.036],[.022,.078,.032],[.023,.074,.029],[.0231,0,0]],0xfff9d1,M.plaster,12)
    for(let i=0;i<8;i++){
      const x=(i-3.5)*.017,z=i%2?.007:-.006
      m.at(pose(x,.024,z,i*1.217),()=>m.box(0,0,0,.026,.008,.019,i%3?0xcb8160:0xe6ab84))
    }
    if(queso){
      for(const s of [-1,1])m.at(pose(s*.038,.03,-.001,s*.123),()=>{
        m.box(0,0,0,.081,.008,.057,0xffdc76,M.plaster)
        for(let i=-1;i<2;i++)m.ellipsoid(.018*i,.003,.013*(i%2),.009,.002,.006,0xd18c33,M.plaster,6,3)
      })
      return
    }
    for(let i=0;i<7;i++)m.box((i-3)*.016,.03,Math.sin(i*3.377)*.014,.006,.003,.006,0x697d2c)
  })
  return renderer.upload(m)
}

export function platosTosta(m,desayuno=false){
  for(const s of [-1,1]){
    m.at(pose(-s*plate.x,cafeTable.surface,s*plate.z,s>0?.23:Math.PI+.23),()=>{
      m.post(0,0,0,.022,.129,0xece1cf,M.porcelain,16,.146)
      m.post(0,.022,0,.009,.138,0xfffcf4,M.marble,16)
      if(desayuno){
        // Servilleta roja y cuchillo en lugar de la guarnición del bar.
        m.box(.175,.006,.003,.062,.007,.164,0xc22c33,M.cloth)
        m.box(.173,.015,.025,.018,.012,.113,0x423431,M.iroko)
        m.box(.171,.014,-.068,.022,.005,.087,0xcacdd0,M.metal)
        m.post(0,.034,0,.034,.057,0xf5ebda,M.porcelain,10,.072)
        return
      }
      for(let j=0;j<2;j++)for(let i=-3;i<=3;i++){
        const d=(i+j)%3*.014
        m.at(pose(i*.026,.042+.017*j,d,j?.893:-.723),()=>{
          m.box(0,0,0,.016,.018,.12+d,(j+i)%2?0xf9cf63:0xffe99c)
        })
      }
    })
  }
}
