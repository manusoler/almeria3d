import { balconera, vuelo } from './escaparates-centro.js'
import { balcones, muro, numero, porton, vitrina } from './huecos-tiendas.js'
import { contorno, frente, maceta, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { luzDePub, mama, parada, serafin, vertice } from './pubs-eduardo.js'

const cal=0xfff6df,crema=0xeed4b2,roble=0x794435,hierro=0x3e3739

function dos(o){
  const {m,w,cota,nivel,detalle}=o
  muro(o,0xf5ebd7,cal,0xe3c7a6)
  balcones(o,5,1,{curvo:true,salida:.384,marco:cal,ancho:1.168,persiana:roble})
  for(let i=-2;i<=2;i++){
    const x=i*w/5,y=cota(x),h=Math.min(2.959,nivel-y-.262)
    porton(m,x,y+(i?.571:0),i?1.267:1.724,h-(i?.571:0),detalle,i?hierro:roble,!!i)
  }
  numero(m,1.173,cota(1.173)+2.16,'2')
}

function cuatro(o){
  const {m,w,cota,nivel,top,detalle}=o
  muro(o,0xf7d492,cal)
  const h=(top-nivel-.218)/5
  for(let i=0;i<5;i++){
    const y=nivel+i*h
    for(const s of [-1,0,1]){
      const x=w*.299*s
      balconera(m,x,y+.77,s?2.515:1.819,1.637,cal,detalle,false)
      if(s>0)vuelo(m,x,y+.258,3.911,.596,cal,detalle)
    }
  }
  porton(m,w/2-.794,cota(5.713),1.142,2.669,detalle,hierro,true)
  numero(m,4.817,cota(4.817)+2.2,'4')
}

function esquina(o){
  const {m,i,w,cota,nivel,detalle}=o
  muro(o,cal,crema,0xd2c6af)
  const pares=i===15?2:5
  balcones(o,pares,3,{persiana:0xb8a290,salida:.367,ancho:1.072,curvo:true})
  const n=i===15?2:3
  for(let j=0;j<n;j++){
    const x=-w/2+1.414+j*2.849,y=cota(x)
    vitrina(m,x,y+.073,2.399,nivel-y-.428,detalle,hierro,M.services,0,.227,j===1)
  }
}

function salmon(o){
  const {m,w,cota,nivel,top,detalle}=o
  muro(o,0xe7a18a,cal,0xdfb797)
  porton(m,-.191,cota(-.191),1.431,2.604,detalle,hierro,true)
  const h=(top-nivel-.23)/4
  for(let i=0;i<4;i++){
    const y=nivel+i*h
    for(const k of [-1.5,-.5,.5,1.5]){
      const x=k*w/4,lateral=Math.abs(k)>1
      balconera(m,x,y+(lateral?.127:.625),1.657,lateral?2.39:1.417,crema,detalle,false)
      if(!lateral)continue
      vuelo(m,x,y,2.287,.63,0xe69d82,detalle)
      if(detalle && !i)for(const d of [-.51,0,.51])maceta(m,x+d,y+.067,.356,.211)
    }
  }
}

function siete(o){
  const {m,w,top,nivel,detalle}=o
  muro(o,0xe5c7a7,cal)
  const h=(top-nivel-.113)/5
  for(let i=0;i<5;i++){
    const y=nivel+i*h
    for(const s of [-1,1])balconera(m,w*.234*s,y+.254,2.218,2.258,crema,detalle,false)
    vuelo(m,0,y,w-.389,.747,cal,detalle)
    if(detalle)m.box(w*.351,y+.403,.732,1.233,.816,.091,cal,M.briseSoleil)
  }
}

export function fachadasEduardo(city){
  return (x,z,i,ancho,modelo)=>{
    const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.013 && !t.modelo && !t.modelled && !t.passages)
    if(!b || typeof b.frentesCentro?.[i]==='function')return
    const p=contorno(b)
    if(!p[i] || Math.abs(frente(p,i).w-ancho)>.074)return
    b.outer=p
    ;(b.frentesCentro??=[])[i]=modelo
    return b
  }
}

export function* frentesEduardo(city,bares){
  const finca=fincasCentro(city)
  const fachada=fachadasEduardo(city)
  const calle='Calle Eduardo Pérez'
  const casa=fachada(-153.615,211.67,16,15,esquina)
  const local=casa?.facades?.get(16)?.find(t=>t.title==='La Parada')
  if(local && casa.facades.get(16).length===1){
    local.anterior={p:local.wall,nombre:facadeLabel(local)}
    bares.parada=colocar(local,casa,16,8.678,14.881)
    Object.assign(local,{modelo:parada,number:'5',aliases:'Sonido Giratorio'})
    luzDePub(city,local,-2.841,3.713)
    fachada(-153.615,211.67,15,5.97,esquina)
  }
  const rosa=fachada(-163.84,207.885,7,9.699,salmon)
  if(rosa)bares.serafin=alta(city,rosa,7,5.998,9.519,'studio','Peluquería Serafín','',serafin,calle)
  yield
  const sieteBajo=fachada(-178.5,206.555,6,7.919,o=>muro(o,crema))
  const pub=sieteBajo?.facades?.get(6)?.find(t=>t.title==='Mamá Ya Lo Sabe')
  if(pub && sieteBajo.facades.get(6).length===1){
    pub.anterior={p:pub.wall,nombre:facadeLabel(pub)}
    bares.mama=colocar(pub,sieteBajo,6,.189,7.795)
    Object.assign(pub,{modelo:mama,number:'7'})
    luzDePub(city,pub,3.611,3.41,.379)
    fachada(-178.5,206.59,12,7.737,siete)
  }
  yield
  fachada(-150.84,189.995,9,15.368,dos)

  // El punto del extracto estaba en la casa del Mayorazgo. Conservar
  // su ficha y la referencia de las partidas que apuntan al antiguo muro.
  const antiguo=finca(-200.775,161.69),destino=fachada(-164.23,184.145,1,13.029,cuatro)
  const fila=antiguo?.facades?.get(2),t=fila?.[0]
  if(destino && !destino.facades?.has(1) && fila?.length===1 && t.title==='Vértice'){
    t.anterior={p:t.wall,nombre:facadeLabel(t)}
    antiguo.facades.delete(2)
    bares.vertice=colocar(t,destino,1,.086,11.156)
    ;(destino.facades??=new Map()).set(1,[t])
    luzDePub(city,t,-1.944,3.805,.526)
    Object.assign(t,{modelo:vertice,number:'4',aliases:'Bar Vértice rock'})
  }
}
