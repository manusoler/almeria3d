import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { bars } from './precinct.js'
import { cruzFarmacia } from './tiendas.js'
import { cristalera } from './ventanas.js'

const oscuro=0x34302e,cal=0xfcf1da,verde=0x188059,metal=0x857a66,madera=0x684d39

export function liceo(m,t,w,h,detalle){
  const z=Math.min(h-.781,2.973)
  paño(m,0,h/2-.224,.019,w,h+.458,0x443b39,M.marble,[0,0,w/3,h/3])
  cristalera(m,0,.097,2.214,z-.108,oscuro,0x435769,detalle)
  for(const s of [-1,1]){
    const x=(w/4+.547)*s,d=w/2-1.42
    paño(m,x,z/2+.24,.052,d+.122,z-.564,madera,M.iroko)
    paño(m,x,z/2+.24,.083,d,z-.685,0xc0d9eb,M.grocers,[s<0?.026:.621,.013,s<0?.379:.971,.243])
    if(detalle){
      m.box(x,z*.5+.191,.116,.066,z-.713,.107,oscuro,M.metal)
      m.box(x,.552,.125,d+.164,.117,.273,0xaf9270,M.marble)
      m.box(x,z*.765,.133,d,.049,.086,oscuro,M.metal)
      m.box(1.256*s,1.96,.144,.161,.287,.097,cal,M.metal)
    }
  }
  m.box(0,z+.281,.121,w-.09,.611,.197,0x253d4d,M.metal)
  letters(m,'CAFÉ BAR',[1.76,z+.284,.234],[1,0],1.703,.302,cal)
  letters(m,'LICEO',[-.414,z+.277,.244],[1,0],2.352,.775,cal)
  if(detalle){
    paño(m,-w/2+.361,2.017,.143,.348,.372,cal,M.marble)
    letters(m,'6',[-w/2+.361,2.017,.155],[1,0],.236,.274,oscuro)
    for(const s of [-1,1])m.box(0,z+.282+.264*s,.222,w-.13,.029,.026,0xd3af72,M.metal)
  }
  return true
}

// En la esquina del 29 el escaparate queda al fondo del último arco.
export function waisen(m,t,w,h,detalle){
  const x=w*.226,y=Math.min(3.127,h-.425)
  paño(m,0,h*.5-.24,.024,w,h+.478,0xc1ab90,M.ashlar,[0,0,w/2,h/2])
  paño(m,x,1.818,.053,2.259,1.829,madera,M.iroko)
  paño(m,x,1.818,.076,2.135,1.723,cal,M.services,[.374,.014,.963,.245])
  m.box(x,.918,.119,2.344,.119,.24,cal,M.marble)
  letters(m,'FARMACIA',[x,y,.062],[1,0],2.419,.533,verde,null,M.backlit)
  letters(m,'WAISEN',[-1.475,y,.062],[1,0],1.761,.325,verde)
  const l=.722-w/2
  paño(m,l,1.698,.056,1.089,1.544,oscuro,M.window)
  paño(m,l+1.336,1.347,.073,1.219,2.644,madera,M.metal)
  paño(m,l+1.336,1.439,.096,1.082,2.309,0x434a46,M.glass)
  if(detalle){
    m.at(pose(l,0,.15),()=>bars(m,1.172,0,.894,1.589,metal,.132))
    m.box(l+1.716,1.172,.163,.048,.411,.113,cal,M.chrome)
    paño(m,l+2.189,2.181,.101,.375,.327,cal,M.marble)
    letters(m,'29',[l+2.189,2.181,.118],[1,0],.315,.264,oscuro)
    m.box(x,1.886,.127,.067,1.613,.05,metal,M.metal)
  }
  cruzFarmacia(m,w/2-.087,2.983)
  return true
}
