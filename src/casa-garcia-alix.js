import { balconera, vuelo } from './escaparates-centro.js'
import { pisosSobre } from './fincas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { M } from './mesh.js'

const cal=0xffeed4,arena=0xd4b997,hierro=0x303437,ocre=0xedce92,oro=0xc9a370
const lados=[-1,1]

function taller(m,t,w,h,detalle){
  const alto=h-.384
  paño(m,0,h*.5-.211,.031,w,h+.423,arena,M.marble)
  paño(m,0,alto*.5,.087,w-.316,alto,hierro,M.iroko)
  for(const s of lados){
    const x=s*(w-.327)*.25
    paño(m,x,alto*.607,.105,w*.5-.351,alto*.627,0x293334,M.window)
    if(detalle){
      paño(m,x,alto*.608,.152,w*.5-.386,alto*.605,hierro,M.rail,[0,0,.819,2])
      m.box(s*.105,1.128,.193,.044,.482,.065,oro,M.chrome)
      m.box(x,.534,.142,w*.5-.374,.519,.056,0x604633,M.iroko)
    }
  }
  m.box(0,alto+.182,.142,.365,.327,.131,hierro,M.metal)
  letters(m,'9',[0,alto+.183,.215],[1,0],.222,.235,cal)
  const x=-w/2-.403
  m.box(x,1.641,.136,.672,.537,.064,oro,M.metal)
  letters(m,'AIRUN',[x,1.756,.173],[1,0],.559,.148,hierro)
  letters(m,'TOCADOS',[x,1.617,.173],[1,0],.594,.086,hierro)
  letters(m,'1 IZQ',[x,1.479,.174],[1,0],.386,.104,hierro)
  return true
}

// La esquina de 1926 tiene semisótano y ventanas altas a las dos calles.
// Los balcones volados se alternan con vanos de antepecho bajo.
function casa({m,i,w,y,nivel,top,detalle,cota,filas}){
  const h=(top-nivel)/2,n=i?7:5
  const paso=(w-1.339)/(n-.413),portal=filas?.[0]
  paño(m,0,(y+top)*.5,0,w,top-y,cal,M.plaster)
  paño(m,0,(y+nivel)*.5,.008,w,nivel-y,arena,M.marble,[0,0,w/3,(nivel-y)/3])
  m.box(0,nivel-.097,.122,w+.135,.254,.449,arena,M.marble)
  for(const s of lados){
    const x=s*(w/2-.337)
    m.box(x,(top+nivel)/2,.049,.643,top-nivel,.154,ocre,M.plaster)
    for(let k=0;k<8;k++){
      const d=(nivel-y)/8
      m.box(x,y+d*(k+.5),.041,.659,d-.023,.148,arena,M.marble)
    }
  }
  for(let j=0;j<n;j++){
    const x=paso*(j-(n-1)/2),v=cota(x),d=nivel-v
    if(!portal || Math.abs(x+w/2-portal.u)>1.85){
      const a=v+1.233,b=nivel-.437
      m.box(x,v+.531,.072,1.873,1.052,.172,0xa98969,M.marble)
      paño(m,x,v+.496,.163,1.312,.739,hierro,M.window)
      paño(m,x,(b+a)/2,.063,1.384,b-a,0x4e4236,M.iroko)
      m.box(x,v+1.105,.125,1.979,.198,.321,cal,M.marble)
      if(detalle){
        for(const s of lados)m.box(x+s*.778,v+d*.621,.103,.188,d*.608,.175,cal,M.marble)
        paño(m,x,(b+a)/2,.135,1.377,b-a,hierro,M.rail,[0,0,1.44,2.1])
        paño(m,x,v+.496,.174,1.316,.744,hierro,M.rail,[0,0,1.43,.898])
        m.box(x,b+.016,.114,1.916,.194,.269,cal,M.marble)
        m.box(x,b+.037,.162,.237,.329,.279,arena,M.marble)
      }
    }
    for(let k=0;k<2;k++){
      const bajo=nivel+k*h+.208,balcon=j%2===0
      balconera(m,x,bajo+(balcon?0:.487),1.36,h-(balcon?1.034:1.524),cal,detalle,true)
      if(balcon)vuelo(m,x,bajo,1.979,.567,arena,detalle)
      else m.box(x,bajo+.432,.116,1.839,.139,.247,cal,M.marble)
    }
  }
  m.box(0,top-.287,.063,w+.142,.266,.293,arena,M.marble)
  m.box(0,top-.112,.124,w+.216,.218,.534,cal,M.marble)
}

export function casaGarciaAlix(city,b){
  if(!b || b.minHeight || b.facades?.size || b.points.length!==8)return
  const puerta=alta(city,b,1,8.041,10.01,'door','','9',taller,'Calle García Alix')
  if(!puerta)return
  puerta.aliases='Airun Tocados Artesanales'
  b.levels=3
  b.frentesCentro=[casa,casa]
  pisosSobre(city,b,[[198.67,45.87],[199.28,48.9],[195.11,49.6],[194.18,44.86],
    [192.2,45.26],[191.44,40.83],[197.45,39.69]],1,3.126)
  pisosSobre(city,b,[[200.98,38.63],[204.24,38.121],[204.82,42.926],[201.67,43.35]],1,3.126)
}
