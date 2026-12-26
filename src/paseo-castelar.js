import { pisosPaseo } from './galerias-paseo.js'
import { alturaZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { colocar, fincasCentro } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { obrasPaseo } from './obras-paseo.js'
import { terminal } from './tiendas.js'

const plata=0xd4d3c9,piedra=0xc9b7a3,vidrio=0x465964,rojo=0xb01430,blanco=0xfff9ea

function oficina(m,w,h,detalle,cajero){
  const azul=0x153844,verde=0x60b645
  const n=Math.max(2,Math.round(w/1.524)),y=h-.774
  paño(m,0,(h-.44)/2,.022,w,h+.44,azul,M.metal)
  m.box(0,h-.368,.167,w,.717,.394,azul,M.metal)
  letters(m,'UNICAJA',[0,h-.39,.379],[1,0],w-.362,.526,blanco,null,M.backlit)
  for(const s of [-1,1])m.ellipsoid(s*1.556,h-.369,.368,.168,.184,.046,verde,M.metal,6,4)
  paño(m,0,y/2,.055,w-.104,y,vidrio,M.window)
  if(!detalle)return
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    m.box(x-w/(2*n),y/2,.093,.076,y,.113,azul,M.metal)
    if(i===n-1 && cajero)continue
    if(i!==0){
      paño(m,x,1.103,.101,w/n-.086,.155,0xc0e2d4,M.glass)
      continue
    }
    const a=w/n-.102
    paño(m,x,y/2,.077,a,y-.066,0xacc4b8,M.metal)
    m.quad([x-a/2,.172,.089],[x+a/2,1.494,.089],[x+a/2,y-.062,.089],[x-a/2,y-.062,.089],verde,M.metal)
    m.tri([x-a/2,.158,.092],[x+.104,y-.062,.092],[x-a/2,y-.062,.092],0x17836e,M.metal)
  }
  if(cajero)terminal(m,w*(.5-.5/n))
  else for(const s of [-1,1])m.box(.324+s*.125,1.159,.163,.048,.848,.094,plata,M.chrome)
}

function rubi({m,w,y,top,cota,filas,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,piedra,M.marble,[0,0,w/3,(top-y)/3])
  m.box(0,top-.197,.056,w,.273,.431,piedra,M.marble)
  const portal=filas.find(t=>t.kind==='door')
  const x=portal.r/2,d=w-portal.r-.106
  const a=cota(x)
  m.at(pose(x,a,0),()=>oficina(m,d,top-a-.344,detalle,true))
  const u=portal.u-w/2
  m.box(u,top-.531,.139,portal.r-portal.l+.104,.934,.528,plata,M.metal)
  if(detalle)for(let k=0;k<8;k++)m.box(u,top-.152-k*.111,.43,portal.r-portal.l+.15,.051,.165,0xa69e90,M.metal)
  letters(m,'12',[u,top-.56,.516],[1,0],.568,.292,0x282b2c)
}

function unicajaCastelar(city,finca){
  const b=finca(-1.23,-36.62),pisos=finca(6.4,-37.55)
  const banco=b?.facades?.get(2),puertas=b?.facades?.get(3)
  if(banco?.length!==1 || banco[0].title!=='Unicaja Banco' || puertas?.length!==1 ||
    puertas[0].number!=='12' || pisos?.datum?.[0]!==b.cx)return
  const [t]=banco,portal=colocar(puertas[0],b,3,7.708,10.447)
  colocar(t,b,3,.116,7.604)
  t.modelo=(m,_,w,h,detalle)=>{
    oficina(m,w,h-.245,detalle,false)
    return true
  }
  b.facades.delete(2)
  b.facades.set(3,[t,portal])
  alturaZocalo(city,b,4.393)
  b.frentesCentro=[]
  b.frentesCentro[3]=rubi
  pisos.frentesCentro=[datos=>pisosPaseo(datos,0xe3d3bf,4.145,3,true)]
}

function supermercado(m,t,w,h,detalle){
  const d=w/4,alto=h-.973
  paño(m,0,(h-.966)/2,.017,w,h+.966,0x7d7772,M.metal)
  m.box(0,h-.487,.154,w,.986,.426,0xd7d4cf,M.metal)
  for(let k=0;k<4;k++){
    const x=d*(k-1.5)
    paño(m,x,alto/2,.058,d,alto,0xf3eddd,M.grocers,[.012,.753,.983,.993])
    if(k===1 || k===3){
      m.box(x,h-.471,.289,d,.932,.24,rojo,M.metal)
      letters(m,'CARREFOUR',[x,h-.305,.424],[1,0],d-.122,.558,blanco,null,M.backlit)
      letters(m,'MARKET',[x,h-.726,.424],[1,0],d-.422,.375,blanco,null,M.backlit)
    }
    if(!detalle)continue
    for(const s of [-1,1]){
      m.box(x+s*d*.494,alto/2,.093,.132,alto,.154,0x6a6964,M.metal)
      m.box(x+s*d*.189,alto/2,.102,.049,alto,.126,plata,M.metal)
    }
    if(k===2){
      paño(m,x,alto/2,.096,2.597,alto,0x425658,M.glass)
      m.box(x,alto/2,.137,.071,alto,.086,plata,M.metal)
      paño(m,x,1.177,.194,2.576,.098,rojo)
    }else{
      paño(m,x,1.066,.186,d-.165,.792,rojo,M.metal)
      letters(m,k===1?'MERCADO':'ALIMENTACIÓN',[x,1.061,.193],[1,0],d-.417,.366,blanco)
      m.box(x,.188,.142,d,.376,.247,0x635659,M.marble)
    }
  }
  return true
}

export function paseoCastelar(city){
  const finca=fincasCentro(city)
  unicajaCastelar(city,finca)
  const b=finca(2.53,-10.54),lista=b?.facades?.get(1)
  if(lista?.length!==1 || lista[0].title!=='Carrefour Market')return
  const w=frente(contorno(b),1).w
  const local=colocar(lista[0],b,1,.087,w-.091)
  Object.assign(local,{number:'18',modelo:supermercado})
  b.dintelesCentro=[]
  b.dintelesCentro[1]=city.land.base(...local.wall)+3.922
  b.frentesCentro=[]
  b.frentesCentro[1]=datos=>{
    const {m,y,nivel}=datos
    paño(m,0,(y+nivel)/2,0,w,nivel-y,plata,M.metal)
    pisosPaseo(datos,0xeeeae0,4.152,4)
  }
  obrasPaseo(city,finca,b)
}
