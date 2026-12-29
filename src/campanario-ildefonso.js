import { paño, reja } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const cal=0xfffaeb,piedra=0xe6d9c5,hierro=0x293038,sombra=0x493f3a
const piso=16.202,r=1.957
export const remateIldefonso=piso+3.965

function campana(m,detalle){
  const y=piso+1.963,z=.251
  for(const s of [-1,1]){
    m.box(0,piso+1.592,s*.949,3.319,.123,.093,hierro,M.metal)
    m.box(0,piso+2.842,s*.949,3.299,.159,.119,hierro,M.metal)
    if(detalle)m.tube([-1.512,piso+1.619,s*.949],[1.56,piso+2.805,s*.949],.037,.037,hierro,M.metal,6)
    m.box(s*.638,piso+2.858,0,.098,.118,2.184,hierro,M.metal)
  }
  m.box(0,y+.859,z,1.532,.129,.219,0x523c2f,M.iroko)
  m.loft([[0,.468],[.072,.491],[.128,.425],[.294,.346],[.571,.299],[.759,.243],[.827,.114]]
    .map(([h,d])=>[y+h,d,d,0,z]),0x886141,M.metal,detalle?16:8)
  m.post(0,y-.174,z,.726,.029,hierro,M.metal,6)
  m.ellipsoid(0,y-.156,z,.076,.086,.076,0xb58a52,M.metal,7,4)
  if(detalle){
    m.post(0,y+.073,z,.035,.484,0xc79953,M.metal,16)
    m.post(0,y+.494,z,.033,.326,0xa37c45,M.metal,16)
    m.box(0,y+.99,z,.189,.285,.147,hierro,M.metal)
  }
}

// En la cara de Enrique Granados, las tres ranuras largas se alternan
// con dos interrumpidas. El cuerpo superior queda abierto por las cuatro caras.
export function campanarioIldefonso(m,detalle){
  m.box(0,12.067,0,2*r,8.48,2*r,cal,M.plaster)
  m.box(0,piso-.091,0,4.882,.249,4.882,piedra,M.marble)
  m.box(0,remateIldefonso-.212,0,3.568,.362,3.568,cal,M.plaster)
  m.box(0,remateIldefonso-.053,0,3.844,.106,3.844,piedra,M.marble)
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
    m.box(1.532,piso+1.889,1.532,.242,3.808,.242,cal,M.plaster)
    for(const v of [.114,1.337])m.box(0,piso+v,2.363,4.797,.084,.085,hierro,M.metal)
    if(detalle)reja(m,0,piso+.783,2.364,4.731,1.481,hierro)
    else for(let j=-4;j<=4;j++)m.box(.526*j,piso+.771,2.364,.069,1.415,.078,hierro,M.metal)
    if(i===1 || i===3)return
    for(let j=-2;j<=2;j++){
      const x=j*.668
      paño(m,x,13.314,r+.018,.228,4.738,sombra)
      paño(m,x+.033,13.303,r+.029,.135,4.713,0x302d2c,M.window)
      if(Math.abs(j)===1)m.box(x,13.616,r+.059,.269,.847,.073,cal,M.plaster)
    }
    if(detalle)for(const y of [12.034,15.231])m.box(0,y,r+.05,3.207,.035,.042,piedra,M.metal)
  })
  campana(m,detalle)
}
