import { entradaModa, exposicion, vitrina } from './escaparate-moda.js'
import { pisosPaseo } from './galerias-paseo.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { optica } from './opticas-paseo.js'
import { primorPaseo } from './primor-paseo.js'
import { paseo23 } from './paseo-23.js'

const calle='Paseo de Almería',blanco=0xfff8e6,rojo=0xc32036,tinta=0x1d2b37

function pepco(m,t,w,h,detalle){
  const azul=0x0b599c,celeste=0x37a8c3,alto=h-.819
  paño(m,0,h*.5-.241,.021,w,h+.482,azul)
  m.box(0,h-.413,.116,w,.861,.363,azul,M.metal)
  m.box(0,h-.803,.19,w,.071,.296,celeste,M.metal)
  const d=(w-2.218)*.5
  for(const s of [-1,1]){
    const x=s*(d+2.218)/2
    letters(m,t.title,[x,h-.383,.313],[1,0],4.741,.688,blanco,null,M.backlit)
    if(s<0)exposicion(m,x,d,alto,7,detalle)
    else paño(m,x,alto*.5,.071,d,alto,0xe9ddd5,M.workshops,[.021,.76,.978,.993])
    vitrina(m,x,0,d,alto,detalle)
    paño(m,s*.534,alto*.5,.057,1.025,alto,0x40525d,M.glass)
    if(detalle)m.box(s*.098,1.104,.102,.049,.838,.127,blanco,M.chrome)
  }
  return true
}

function retranqueo({m,w,i,y,top,cota,detalle}){
  const h=top-y,izquierda=i===5
  paño(m,0,(y+top)/2,.022,w,h,0xd1c4ad,M.marble,[0,0,w/2,h/2])
  m.box(0,top-.162,.17,w,.327,.393,0xe3e1d3,M.marble)
  if(i===7)return
  if(i===6 || i===8){
    paño(m,0,top-1.727,.05,w-.48,2.411,0xe5dfcf,M.grocers,[.038,.759,.97,.99])
    vitrina(m,0,top-2.932,w-.438,2.411,detalle)
    m.box(0,top-.409,.121,w,.147,.38,rojo,M.metal)
    return
  }
  const x=(izquierda?1:-1)*.18,alto=top-cota(x)-.638
  paño(m,x,top-.447-alto/2,.055,w-.596,alto,tinta,M.window)
  if(detalle)for(const s of [-1,1])m.box(x+s*.651,top-.452-alto/2,.107,.079,alto,.211,blanco,M.metal)
  // Vitrinas a ambos lados de la entrada, que se retira 5,7 metros.
  m.box(x,top-.747,.113,w-.522,.699,.263,rojo,M.metal)
  letters(m,'PRIMAPRIX',[x,top-.747,.263],[1,0],w-.834,.532,blanco,null,M.backlit)
  m.box(x,top-alto-.38,.09,w-.512,.232,.3,0x746e64,M.marble)
}

function primaPrix(city,finca){
  const b=finca(52.64,-79.74)
  if(!b || b.facades?.has(7) || contorno(b).length!==15)return
  const t=alta(city,b,7,.077,8.166,'grocery','PrimaPrix','7',null,calle)
  t.colorRotulo=rojo
  b.frentesCentro=[]
  for(let i=5;i<=9;i++)b.frentesCentro[i]=retranqueo
}

function escaparateCerrado(m,t,w,h,detalle){
  const madera=0xc7b99f
  paño(m,0,h*.5-.228,.02,w,h+.456,madera,M.marble)
  const d=w/3
  for(let k=-1;k<=1;k++){
    const x=k*d
    paño(m,x,h*.5,.044,d-.226,h-.154,0x969387,M.shutter,[0,0,d,h])
    m.box(x,h-.616,.098,d-.16,.512,.151,0xe7e5df,M.metal)
    if(detalle){
      m.box(x,.12,.099,d-.172,.138,.136,0x636260,M.metal)
      m.box(x,1.229,.136,.484,.248,.085,0x6a6561,M.metal)
    }
  }
  return true
}

function ganso(m,t,w,h,detalle){
  entradaModa(m,t,w,h,detalle)
  for(const s of [-1,1]){
    m.box(s*(w/2-.133),h/2,.211,.284,h,.36,tinta,M.iroko)
    m.box(s*(w/2-.411),h-.472,.388,.092,.702,.061,rojo,M.metal)
  }
  m.box(0,h-.043,.227,w,.112,.512,tinta,M.iroko)
  return true
}

function trasladoGanso(city,finca){
  const antes=finca(4.84,-51.45),ahora=finca(63.36,-1.52)
  const lista=antes?.facades?.get(6),t=lista?.find(t=>t.title==='El Ganso')
  const antiguo=lista?.find(q=>q.title==='Primadora')
  if(!t || !antiguo || lista.length!==2 || !ahora || ahora.facades?.has(0))return
  const w=frente(contorno(ahora),0).w
  colocar(t,ahora,0,.187,w-.187)
  Object.assign(t,{modelo:ganso,number:'17',aliases:'Antigua Joyería Miras'})
  ;(ahora.facades??=new Map()).set(0,[t])
  const resto=frente(contorno(antes),6).w
  antes.facades.set(6,[colocar(antiguo,antes,6,.193,resto-.174)])
  Object.assign(antiguo,{kind:'door',title:'',number:'10',aliases:'Antigua Primadora',modelo:escaparateCerrado})
}

export function* paseoImpares(city){
  const finca=fincasCentro(city),b=finca(50.51,-94.67)
  if(b && !b.facades?.has(7))alta(city,b,7,.185,14.883,'store','Pepco','5',pepco,calle)
  primaPrix(city,finca)
  primorPaseo(city,finca)
  yield
  const local=finca(57.58,-48.47),t=finca(49.91,-48.44)
  if(local && !local.facades?.has(0)){
    alta(city,local,0,.118,2.284,'door','','11',null,calle)
    alta(city,local,0,2.359,12.681,'optics','Soloptical','11',optica,calle)
    if(t?.datum?.[0]===local.cx){
      t.frentesCentro=[]
      t.frentesCentro[3]=datos=>pisosPaseo(datos,0xdfcdb0,3.396,2)
    }
  }
  trasladoGanso(city,finca)
  const moda=finca(61.15,11.18),gafas=finca(66.48,23.8)
  if(moda && !moda.facades?.has(0))
    alta(city,moda,0,.127,13.245,'fashion','Scalpers','19',entradaModa,calle).colorRotulo=0x46382f
  if(gafas && !gafas.facades?.has(0)){
    const t=alta(city,gafas,0,.167,12.905,'optics','Óptica Universitaria','21',optica,calle)
    t.colorRotulo=0x9a2330
    t.aliases='Audiología Universitaria'
  }
  yield
  paseo23(city,finca)
  yield
}
