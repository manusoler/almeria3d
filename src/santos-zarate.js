import { escaparates } from './escaparates-centro.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { along, bounds, pose } from './math.js'
import { pisosSobre } from './fincas.js'
import { colocar } from './locales-centro.js'
import { fondoFarmacia, paresZarate } from './pares-zarate.js'
import { M } from './mesh.js'

const gris=0x5d6570,plomo=0x404855,aluminio=0x8c939b,vidrio=0x354655
const ladrillo=0xffbea1,caliza=0xe6dac9

// Mirador de planta redonda. Los nervios del cerramiento continúan
// por los pisos altos y vuelven por la calle Santos Zárate.
function curva(m,x,y,h,detalle){
  const n=detalle?12:6,r=1.181
  const p=(j,t,d=r)=>{
    const a=2.673*j/n-.422
    return [x+Math.sin(a)*d,t,.133+Math.cos(a)*d]
  }
  for(let i=0;i<n;i++){
    const j=i+1
    const banda=(a,b,d,c,mat=M.metal)=>{
      m.quad(p(i,a,d),p(j,a,d),p(j,b,d),p(i,b,d),c,mat)
    }
    banda(y,y+h,r,gris)
    banda(y+.717,y+h-.484,r+.023,vidrio,M.window)
    banda(y-.045,y+.163,r+.049,plomo)
    if(detalle)m.tube(p(i,y,r+.042),p(i,y+h,r+.042),.044,.044,aluminio,M.metal,5)
    m.tri(p(i,y),p(j,y),[x,y,.133],plomo,M.metal,[0,-1,0])
    m.tri(p(j,y+h),p(i,y+h),[x,y+h,.133],gris,M.metal,[0,1,0])
  }
}

function ventana(m,x,y,z,w,h,k,detalle){
  paño(m,x,y,z,w+.117,h+.117,plomo)
  paño(m,x,y,z+.016,w,h,vidrio,M.window)
  if(!detalle)return
  const n=Math.max(1,Math.round(w/.912))
  for(let i=1;i<n;i++)paño(m,x+w*(i/n-.5),y,z+.037,.057,h,aluminio,M.metal)
  const cierre=(k%7)*h/6
  if(cierre>.11)paño(m,x,y+(h-cierre)/2,z+.061,w,cierre,gris,M.shutter,[0,0,w,cierre])
}

function pisos({m,i,w,base,top,plantas,detalle}){
  const h=(top-base-.621)/plantas
  paño(m,0,(base+top)/2,0,w,top-base,ladrillo,M.brick,[0,0,w/3.131,(top-base)/3.131])
  for(let j=0;j<plantas;j++){
    const y=base+h*j
    if(i===2){
      ventana(m,0,y+.54*h,.047,1.334,1.321,j+4,detalle)
      ventana(m,w*.321,y+.56*h,.047,2.4,1.742,j*3,detalle)
      continue
    }
    for(const [u,a] of [[.166,.164],[.494,.156],[.862,.16]]){
      const x=(u-.5)*w,d=w*a
      if(u>.8 && j>3)continue
      m.box(x,y+.5*h,.317,d,h,.658,gris,M.metal)
      m.box(x,y+.083,.356,d+.172,.192,.781,plomo,M.metal)
      ventana(m,x,y+.564*h,.683,d-.377,h*.453,Math.round(u*106)+3*j,detalle)
      if(detalle)for(const s of [-1,1]){
        m.at(pose(x+s*d/2,y+.564*h,.323,-s*Math.PI/2),()=>{
          ventana(m,0,0,.027,.421,h*.453,0,false)
        })
      }
    }
    for(const t of [.057,.312,.408,.694,.761]){
      const ancho=t===.761 || t===.312?.659:1.324
      ventana(m,(t-.5)*w,y+.538*h,.042,ancho,ancho<1?1.103:1.487,Math.round(51*t)+j,detalle)
    }
    if(j>=4)curva(m,w*.5-.486,y,h,detalle)
  }
  m.box(0,top-.629,.385,w,.268,.841,plomo,M.metal)
  if(i===1)m.box(0,top-.06,.13,w,.129,.358,caliza,M.marble)
}

function bajos({m,w,y,nivel,cota,filas,semilla,detalle}){
  paño(m,0,(nivel+y)*.5,0,w,nivel-y,caliza,M.marble,[0,0,w/2.331,(nivel-y)/2.331])
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
  m.box(0,nivel-.101,.186,w,.217,.43,gris,M.metal)
}

// El extracto agrupa en un solo contorno la manzana entera. Conservar
// el zócalo de los comercios y escalonar los dos volúmenes del frente.
export function santosZarate(city,finca){
  const b=finca(409.09,-149.46)
  const farmacia=b?.facades?.get(2)?.find(t=>t.title==='Rambla 91')
  if(!farmacia || b.plinth || b.holes || b.minHeight)return
  const p=contorno(b).slice()
  if(p.length!==8 || Math.abs(frente(p,2).w-56.37)>.18)return
  // El chaflán del plano se adelantaba sobre la franja peatonal en
  // Santos Zárate. Seguir las alineaciones del Catastro hasta la medianera.
  p[2]=[449.12,-106.46]
  p[3]=[474.26,-153.27]
  Object.assign(b,bounds(p),{points:p,outer:p})
  const ancho=frente(p,2).w
  colocar(farmacia,b,2,ancho-9.48,ancho-.053)
  farmacia.number='91'
  const altura=b.height
  const cota=Math.max(city.land.base(...p[3]),city.land.base(...p[4]))
  const zocalo=cota+3.254-city.land.base(b.cx,b.cz)
  b.height=zocalo
  b.levels=1
  b.frentesCentro=[]
  b.frentesCentro[2]=b.frentesCentro[3]=bajos
  const a=along(p[2],p[1],.083),d=along(p[3],p[4],fondoFarmacia/frente(p,3).w)
  const corte=along(p[2],p[3],.534),fondo=along(a,d,.534)
  paresZarate(city,b,finca,p,{lateral:a,d,fondo,altura})
  const bajo=pisosSobre(city,b,[a,p[2],corte,fondo],3,9.623)
  bajo.frentesCentro=[]
  bajo.frentesCentro[1]='ladrillo'
  const alto=pisosSobre(city,b,[fondo,corte,p[3],d],7,21.514)
  alto.frentesCentro=[]
  alto.frentesCentro[1]=alto.frentesCentro[2]=pisos
}
