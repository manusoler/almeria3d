import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { volumen, paño, reja, cuarterones } from './levante-arquitectura.js'
import { oculo, tejado } from './portadas.js'

const cal=0xfff8ea,marfil=0xebdfd0,cantera=0xc89974,castaño=0x8d4226,negro=0x292731

function puerta(m,w,detalle){
  const r=.936,h=2.197
  cuarterones(m,0,-.139,.062,r*2,h+.139,castaño,detalle)
  oculo(m,0,h,.067,r,cantera,castaño,detalle,true)
  m.box(0,1.498,.159,.059,3.239,.046,0x563122,M.iroko)
  for(const s of [-1,1]){
    m.box(s*(r+.128),1.01,.087,.257,2.38,.16,cantera,M.ashlar)
    const x=(w/2-.729)*s
    paño(m,x,4.35,.037,.632,1.181,negro)
    oculo(m,x,4.939,.043,.32,cantera,negro,detalle,true)
    if(detalle){
      reja(m,x,4.347,.075,.645,1.184,negro)
      m.box(s*1.382,2.223,.134,.178,.325,.167,0xffdca2,M.lamp)
      for(const b of [-1,1])m.box(s*1.382,2.224+b*.196,.134,.247,.061,.232,negro,M.metal)
      m.box(s*1.382,2.492,.143,.076,.152,.069,negro,M.metal)
      for(const y of [.51,1.568,2.342])m.box(s*.698,y,.165,.373,.046,.039,0x4b372a,M.metal)
    }
  }
  for(const y of [5.684,5.842])m.box(0,y,.041,w,.147,.311,marfil,M.plaster)
}

function medianera(m,w,detalle){
  // Losa clara y franjas estrechas de vidrio a ambos lados de la
  // esquina. En el patio hay un segundo acceso con su propia cancela.
  for(let i=1;i<6;i++)paño(m,0,i+.034,.019,w,.018,0xa39a90)
  const n=Math.ceil(w/2.26)
  for(let i=1;i<n;i++)paño(m,w*(i/n-.5),2.86,.022,.015,5.72,0xa39a90)
  for(const s of [-1,1]){
    const x=s*w*.293,y=s<0?4.534:3.446
    paño(m,x,y,.025,w*.283,.533,0x415761,M.window)
    if(detalle)m.box(x,y-.297,.061,w*.283+.093,.073,.131,marfil,M.metal)
  }
  paño(m,0,1.664,.029,w*.277,.794,0x364546,M.window)
  if(detalle)reja(m,0,1.662,.074,w*.28,.804,0x797979)
}

function espadaña(m,detalle){
  // La torrecilla se ve desde el callejón del Poeta Jiménez Aquino.
  // Los dos huecos con arco quedan por encima de la nave encalada.
  m.box(0,1.637,-2.671,4.077,3.349,3.472,cal,M.plaster)
  for(const [z,giro] of [[-.935,0],[-4.407,Math.PI]])m.at(pose(0,0,z,giro),()=>{
    for(const s of [-1,1]){
      const x=.838*s
      paño(m,x,1.449,.015,.587,.974,0x3e3024)
      oculo(m,x,1.936,.014,.294,marfil,0x3e3024,detalle,true)
      if(detalle){
        m.post(x,1.215,.024,.319,.205,0x96673b,M.metal,9,.113)
        m.box(x,1.599,.034,.544,.092,.148,castaño,M.iroko)
      }
    }
    for(let i=0;i<3;i++)m.box(0,2.906+i*.132,.067,4.111+i*.153,.133,.213+.139*i,marfil,M.plaster)
  })
  tejado(m,0,3.327,-2.671,4.363,3.83,.681,detalle)
}

export function sanAnton(m,b,city,detalle,frente){
  return volumen(m,b,city,cal,({i,w,wall,base,low})=>{
    const esquina=i===6 || i===0
    wall(-w/2,w/2,low,b.height,esquina?marfil:cal,M.plaster)
    m.box(0,b.height-.041,.051,w,.183,.246,tint(cal,.91),M.plaster)
    if(i===frente){
      m.at(pose(0,base,0),()=>puerta(m,w,detalle))
      m.at(pose(0,b.height,0),()=>espadaña(m,detalle))
    }else if(esquina)medianera(m,w,detalle)
    else if(i===4){
      oculo(m,0,4,.02,.224,marfil,negro,detalle)
      const n=Math.floor(w/5.24)
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5)
        paño(m,x,base+2.436,.032,.782,1.261,0x52473d,M.window)
        if(detalle)reja(m,x,base+2.436,.083,.786,1.273)
      }
    }
  },b.height,0xbc7c53)
}
