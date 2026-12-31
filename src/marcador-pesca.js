import { acierto, apretar, especies, picada, potencia, tension } from './pesca.js'

const el=id=>document.getElementById(id)
function escribe(id,valor){
  const nodo=el(id)
  if(nodo.textContent!==valor)nodo.textContent=valor
}
const pasos={
  apunta:['Ajusta el lance','Pulsa al entrar en la zona dorada.','Lanzar'],
  vuelo:['El lance','Sigue la boya.','Lanzando…','espera'],
  espera:['Atento a la boya','Espera a que se hunda del todo.','Espera…','espera'],
  picada:['¡Ha picado!','Tira ahora para engancharlo.','¡Tira!','picada'],
  tira:['Recoge poco a poco','Si se tensa el sedal, espera.','Recoger','bien'],
  sale:['¡Ya lo tienes!','Vamos a medirlo.','Sacando…','espera'],
  mostrar:['','','Devolver al mar','bien'],
  suelta:['¡Hasta pronto!','El pez vuelve al agua.','Soltando…','espera'],
  vuelta:['Se ha escapado','','Recogiendo…','espera'],
  fin:['','','Preparar otro lance']
}

let visible=false
export function mostrarPesca(j,pad,touch){
  if(!j&&!visible)return
  if(visible!==!!j){
    visible=!!j
    el('pesca').hidden=!j
    document.body.classList.toggle('pesca',!!j)
    if(!j)return
  }
  const {fase:f,t,desde,puesto,piezas,mejor,cm,pez,motivo}=j
  const apunta=f==='apunta',tira=f==='tira',mide=el('medidorPesca')
  let [titulo,frase,boton,estado='normal']=pasos[f]
  let barra
  if(apunta){
    barra=potencia(j)
    mide.style.setProperty('--sitio',100*j.zona+'%')
    if(acierto(j))estado='bien'
  }else if(f==='picada'){
    barra=1-(t-desde)/picada
  }else if(tira){
    titulo='Recogida · '+j.recogido+' de '+j.tirones
    barra=tension(j)
    mide.style.setProperty('--sitio',100*(1-j.fuerza)+'%')
    if(!apretar(j)){
      estado='rojo'
      frase='Suelta el botón hasta volver al verde.'
      boton='¡Afloja!'
    }
  }else if(f==='vuelo'||f==='espera'){
    titulo=(j.perfecto?'¡Buen lance!':'Lance')+' · '+Math.round(j.distancia)+' m'
  }else if(f==='mostrar'){
    titulo=especies[pez].nombre+' · '+cm+' cm'
    frase=cm===mejor?'Tu mayor captura de esta partida.':'A '+(mejor-cm)+' cm de tu mejor captura.'
  }else if(f==='fin'||f==='vuelta'){
    if(f==='fin')titulo=motivo?'Prueba otra vez':'¡De vuelta al mar!'
    frase=motivo||especies[pez].nombre+' · '+cm+' cm'
  }
  const panel=el('puestoPesca')
  if(panel.dataset.estado!==estado)panel.dataset.estado=estado
  if(mide.dataset.fase!==f)mide.dataset.fase=f
  mide.hidden=barra==null
  if(barra!=null)mide.style.setProperty('--valor',(100*barra).toFixed(2)+'%')
  escribe('tituloPesca',titulo)
  escribe('pistaPesca',frase)
  escribe('teclaPesca',pad?'A':touch?'':'F')
  escribe('accionPesca',boton)
  escribe('dondePesca',puesto.titulo)
  escribe('cuentaPesca',piezas?(piezas===1?'1 captura':piezas+' capturas')+' · Mejor '+mejor+' cm':'Lance '+j.veces)
}
