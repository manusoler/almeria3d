import { rambla } from './ejes-centro.js'
import { pisosSobre, replantear } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'

const cal=0xf5eddf,piedra=0xe3d6c1,bronce=0x5b4f48,aluminio=0x383939
const cristal=0x455665,claro=0x849196,ambar=0xffe0ac,lados=[-1,1]
const paso=3.046

function porcelanico(m,x,y,w,h,tinte=piedra){
  paño(m,x,y+h/2,0,w,h,tinte,M.plaster,[0,0,w/4.86,h/4.19])
}

function juntas(m,w,a,b){
  for(let y=a+paso/7;y<b-.06;y+=paso/7)paño(m,0,y,.009,w-.018,.016,0xb6ab97)
}

function portal(m,t,w,h,detalle){
  const u=-.313,d=(w-.956)/2
  paño(m,0,h/2-.224,.019,w,h+.451,bronce,M.siding,[0,0,w,h/.384])
  paño(m,u,h/2,.033,d*2+.169,h-.184,aluminio,M.metal)
  paño(m,u,(h+2.617)/2,.052,d*2-.074,h-2.873,cristal,M.window)
  for(const s of lados){
    const x=u+s*d/2
    paño(m,x,1.365,.063,d-.098,2.411,cristal,M.glass)
    if(detalle){
      m.box(x,1.018,.094,d-.087,.035,.038,cal,M.metal)
      m.box(u+s*.112,1.384,.157,.034,1.869,.163,claro,M.chrome)
    }
  }
  const x=w/2-.382
  letters(m,t.number,[x,2.024,.061],[1,0],.596,.411,cal)
  if(detalle){
    m.box(x,1.367,.059,.269,.573,.06,aluminio,M.metal)
    for(let i=0;i<8;i++)paño(m,x,1.584-i*.058,.093,.172,i?.022:.06,claro,M.chrome)
    m.box(u,.102,.136,d*2+.215,.129,.333,0xb7b2aa,M.marble)
    m.box(u,h-.065,.19,d*2+.143,.027,.293,ambar,M.lamp)
  }
  return true
}

// La lonja se queda detrás del vuelo de la sala. El dintel es
// horizontal y las lunas llegan hasta la acera de cada calle.
function lonja({m,y,top,w,cota,filas,detalle}){
  porcelanico(m,0,y,w,top-y,bronce)
  const puerta=filas?.[0]
  const huecos=puerta?[[.12,puerta.l-.12],[puerta.r+.105,w-.183]]:
    [[.227,4.274],[4.823,10.433],[11.066,17.356],[18.058,w-1.389]]
  for(const [a,b] of huecos){
    const x=(a+b-w)*.5,d=b-a,umbral=cota(x)+.078,h=top-.376-umbral
    paño(m,x,umbral+h/2,.026,d,h,aluminio,M.metal)
    const n=Math.max(1,Math.round(d/1.428)),hoja=(d-.08)/n
    for(let j=0;j<n;j++){
      const u=x+hoja*(j+.5-n/2)
      paño(m,u,umbral+h/2,.053,hoja-.059,h-.139,j%3===0?0x445159:0x526167,M.glass)
      if(!detalle)continue
      paño(m,u,umbral+.543,.069,hoja-.064,.755,0x69716e,M.window)
      paño(m,u,umbral+h-.224,.077,hoja-.081,.261,0x848078,M.briseSoleil,[0,0,hoja,.681])
      paño(m,u,umbral+1.14,.096,hoja-.062,.067,0xc3b7a4,M.metal)
      if(!puerta && j===1)m.box(u+.451,umbral+1.284,.165,.046,.836,.159,claro,M.chrome)
    }
    m.box(x,umbral,.086,d,.152,.212,0x948a7e,M.marble)
    if(detalle)m.box(x,top-.404,.106,d,.042,.201,ambar,M.lamp)
  }
  if(!puerta && detalle)placaCalle(m,w/2-.699,top-.87,'POETA PACO AQUINO')
  m.box(0,top-.131,.07,w,.26,.184,aluminio,M.metal)
}

function medianera({m,w,nivel,top}){
  porcelanico(m,0,nivel,w,top-nivel,bronce)
}

function celosia(m,x,y,z,w,h,detalle){
  paño(m,x,y,z,w,h,0x645e58,detalle?M.briseSoleil:M.metal,[0,0,w,h*3.82])
  if(detalle)for(const s of lados)
    m.box(x+s*w/2,y,z,.048,h,.103,aluminio,M.metal)
}

// Siete cristaleras superpuestas sobre el acceso del 100. Una hoja
// corredera perforada protege las ventanas centrales de cada salón.
function mirador({m,nivel,top,w,plantas,detalle}){
  porcelanico(m,0,nivel,w,top-nivel)
  if(detalle)juntas(m,w,nivel,top)
  const d=w-1.059,h=paso-.292
  for(let i=0;i<plantas;i++){
    const y=nivel+.314+i*paso,a=y+h/2
    paño(m,0,a,.018,d+.114,h+.165,aluminio,M.metal)
    paño(m,0,a,.038,d,h,i===2 || i===5?0xc2ac8a:cristal,i===2 || i===5?M.lamp:M.window)
    if(detalle){
      const cierre=[.122,.861,.228,.446,.173,.341,.675][i]*h
      paño(m,d*.332,y+h-cierre/2,.073,d*.336,cierre,0xb4a995,M.shutter,[0,0,2.1,cierre])
      paño(m,0,y+.927,.097,d,.059,aluminio,M.metal)
      for(let j=-2;j<=2;j++)paño(m,j*d/6,a,.106,.055,h,aluminio,M.metal)
    }
    celosia(m,-d*.17,a,.154,d*.335,h+.124,detalle)
    if(i)m.box(0,y-.15,.134,d+.142,.27,.337,aluminio,M.metal)
  }
  m.box(0,top-.273,.095,w+.046,.542,.233,piedra,M.plaster)
  m.box(0,nivel+.084,.052,w,.161,.253,cal,M.marble)
  m.box(0,top-.077,.047,w,.149,.174,cal,M.metal)
}

// Una banda clara se repliega alternativamente hacia cada lado de
// Poeta Paco Aquino. Su profundidad varía entre el paño y las terrazas.
function lateral({m,w,nivel,top,plantas,detalle}){
  porcelanico(m,0,nivel,w,top-nivel)
  if(detalle)juntas(m,w,nivel,top)
  const sep=(w-4.824)/9
  const l=-w*.5+.769
  const banda=[[0,4],[2,6],[0,5],[3,7],[0,4],[4,9],[2,6]]
  for(let i=0;i<plantas;i++){
    const y=nivel+i*paso,[a,b]=banda[i]
    const iz=l+sep*a,der=l+sep*b
    paño(m,(iz+der)/2,y+paso/2,.052,der-iz,paso,bronce,M.siding,[0,0,(der-iz)*.7,7])
    const vuelo=.493
    m.box((iz+der)/2,y+.081,vuelo/2,der-iz+.295,.252,vuelo+.089,cal,M.marble)
    const extremo=i%2?der:iz
    m.box(extremo,y+paso*.5,vuelo/2,.268,paso,vuelo+.094,cal,M.marble)
    if(i===plantas-1 || i%2===1)m.box((iz+der)/2,y+paso-.098,vuelo/2,der-iz+.295,.262,vuelo+.089,cal,M.marble)
    for(let j=0;j<10;j++){
      const n=(5*i+j*3)%11,abierto=j>=a && j<b
      if(!abierto && j!==9 && n<3)continue
      const x=l+(j+.5)*sep,h=paso-.529,d=abierto?sep-.346:j===9?1.539:.94
      const alto=y+.238+h/2,z=abierto?.079:.033
      paño(m,x,alto,z,d,h,aluminio,M.metal)
      const luz=n===5 || n===1
      paño(m,x,alto,z+.021,d-.118,h-.137,luz?0xbf9f7a:cristal,luz?M.lamp:M.window)
      if(j===9){
        // Tres aletas separan las hojas del retorno del ventanal.
        for(const s of [-1,0,1])m.box(x+s*d/4,alto,.118,.098,h,.261,cal,M.marble)
        continue
      }
      if(n===4 || n===10)paño(m,x,alto+h*.19,z+.043,d-.082,h*.608,bronce,M.shutter,[0,0,d,h])
      if(detalle){
        paño(m,x,y+1.183,z+.062,d,.071,aluminio,M.metal)
        if(abierto)paño(m,x,alto,z+.064,.052,h,aluminio,M.metal)
      }
    }
    if(i!==5)celosia(m,l+(i%2?b-.54:a+.54)*sep,y+paso*.5,.34,sep-.351,paso-.389,detalle)
    m.box((iz+der)/2,y+1.131,.401,der-iz,.046,.058,aluminio,M.metal)
  }
  m.box(0,top-.086,.043,w,.182,.169,cal,M.metal)
}

function fondo({m,w,nivel,top,plantas,detalle}){
  porcelanico(m,0,nivel,w,top-nivel,bronce)
  for(let i=0;i<plantas;i++){
    const y=nivel+(i+.5)*paso
    paño(m,0,y,.033,w-.429,paso-.492,cristal,M.window)
    if(detalle)for(const s of lados)paño(m,s*w/6,y,.056,.06,paso-.492,aluminio,M.metal)
    m.box(0,y-paso*.5+.092,.098,w,.18,.238,piedra,M.marble)
  }
}

// La envolvente del plano incluía el mirador en la planta baja y
// cerraba el patio. Retranquear la lonja y devolver la proyección a
// los pisos, con dos descensos de altura hacia el edificio contiguo.
export function ramblaCien(city,b){
  if(!b || b.minHeight || b.plinth || b.facades?.size || b.holes || b.roof)return
  const p=contorno(b)
  if(p.length!==8 || Math.abs(frente(p,7).w-7.16)>.12)return
  const q=rambla,a=q(33.564,-157.891),d=q(54.793,-158.197),e=q(57.317,-158.232)
  replantear(city,b,[a,...p.slice(2,7)])
  b.levels=1
  b.height=4.282
  b.frentesCentro=[lonja,,,,,lonja]
  const t=alta(city,b,0,4.732,7.621,'door','','100',portal,'Avenida Federico García Lorca')
  if(t)t.aliases='Edificio Rambla 100 Poeta Paco Aquino'
  const f=q(54.858,-155.593),g=q(57.361,-155.638),h=q(59.266,-155.682),k=q(59.545,-138.513)
  const principal=pisosSobre(city,b,[...p.slice(0,5),q(48.692,-138.463),q(48.598,-146.506),
    q(55.354,-146.595),q(55.436,-138.49),k,h,f,d,p[7]],7,paso*7+.39)
  const intermedio=pisosSobre(city,b,[d,f,g,e],6,paso*6+.39)
  const bajo=pisosSobre(city,b,[e,g,h,k,p[5],p[6]],5,paso*5+.39)
  principal.frentesCentro=contorno(principal).map(()=>medianera)
  principal.frentesCentro[12]=lateral
  principal.frentesCentro[13]=mirador
  for(const i of [5,6,7])principal.frentesCentro[i]=fondo
  intermedio.frentesCentro=[medianera,medianera,medianera,fondo]
  bajo.frentesCentro=[medianera,medianera,medianera,medianera,medianera,fondo]
}
