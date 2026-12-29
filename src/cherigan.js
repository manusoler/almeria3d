import { plate } from './desayuno.js'
import { pose } from './math.js'
import { M, Mesh } from './mesh.js'
import { cafeTable } from './mobiliario.js'

// El eje de la tosta pasa por la mano. El extremo coincide con el
// punto de contacto que usa el gesto de llevarse un bocado a la boca.
export function cherigan(renderer){
  const m=new Mesh(448)
  m.at(pose(0,0,.011,.106),()=>{
    m.loft([[-.022,0,0],[-.022,.092,.032],[-.015,.104,.043],[.006,.102,.044],[.011,.095,.037]],
      0xc36a20,M.plaster,13)
    m.loft([[.009,.095,.039],[.014,.092,.037],[.016,.088,.035]],0xffe6aa,M.plaster,12)
    m.loft([[.015,.09,.036],[.022,.078,.032],[.023,.074,.029],[.0231,0,0]],0xfff9d1,M.plaster,12)
    for(let i=0;i<8;i++){
      const x=(i-3.5)*.017,z=i%2?.007:-.006
      m.at(pose(x,.024,z,i*1.217),()=>m.box(0,0,0,.026,.008,.019,i%3?0xcb8160:0xe6ab84))
    }
    for(let i=0;i<7;i++)m.box((i-3)*.016,.03,Math.sin(i*3.377)*.014,.006,.003,.006,0x697d2c)
  })
  return renderer.upload(m)
}

export function platosBarro(m){
  for(const s of [-1,1]){
    m.at(pose(-s*plate.x,cafeTable.surface,s*plate.z,s>0?.23:Math.PI+.23),()=>{
      m.post(0,0,0,.022,.129,0xece1cf,M.porcelain,16,.146)
      m.post(0,.022,0,.009,.138,0xfffcf4,M.marble,16)
      for(let j=0;j<2;j++)for(let i=-3;i<=3;i++){
        const d=(i+j)%3*.014
        m.at(pose(i*.026,.042+.017*j,d,j?.893:-.723),()=>{
          m.box(0,0,0,.016,.018,.12+d,(j+i)%2?0xf9cf63:0xffe99c)
        })
      }
    })
  }
}
