import { clamp } from './math.js'

// Canción original. Una unidad de la partitura es medio pulso.
// Las sílabas, las luces y el sonido usan el mismo reloj de simulación.
export const medioPulso=.251
export const versos=[
  ['Luces en la Rambla',['Lu','ces','en','la','Ram','bla'],[0,2,4,6,8,11],[69,66,71,69,76,73]],
  ['Brisa sobre el mar',['Bri','sa','so','bre','el','mar'],[0,2,4,6,9,12],[71,66,69,67,66,62]],
  ['Suena, Almería',['Sue','na','Al','me','rí','a'],[0,2,5,7,9,11],[62,69,71,73,78,76]],
  ['¡Hoy vamos a cantar!',['Hoy','va','mos','a','can','tar'],[0,3,5,7,9,12],[73,76,69,71,64,62]]
]
const piezas=versos.flatMap(([,texto,pasos,notas],i)=>pasos.map((j,k)=>({
  paso:i*16+j,nota:notas[k],silaba:texto[k]
})))
const entrada=8,final=16*versos.length
export const notas=piezas.length
const antes=.158,despues=.199

export function preparar(sitio){
  return {sitio,side:false,espera:true,tiempo:0,ultimo:-entrada-1,fin:false,turno:0,estado:Array(notas).fill(0),
    aciertos:0,racha:0,record:0,combos:0,ultimoToque:-1,reanudar:0,aviso:'',hasta:0}
}

const paso=p=>p.tiempo/medioPulso-entrada
const diferencia=p=>(paso(p)-piezas[p.turno].paso)*medioPulso
const aviso=(p,msg)=>{p.aviso=msg;p.hasta=p.tiempo+.433}

export function cantar(p){
  if(p.fin || p.tiempo-p.ultimoToque<.174)return false
  p.ultimoToque=p.tiempo
  if(p.espera){
    p.espera=false
    return true
  }
  if(p.turno>=notas)return false
  const d=diferencia(p)
  if(d< -antes || d>despues || p.tiempo<p.reanudar){
    if(paso(p)>-1){
      // Tras un toque fuera de pulso deja un pequeño silencio. No
      // se consume la sílaba y los rebotes del botón se ignoran arriba.
      aviso(p,p.tiempo<p.reanudar?'Espera a que baje la bola':'Un poco antes de tiempo')
      p.reanudar=p.tiempo+antes+despues
      p.racha=0
    }
    return false
  }
  p.estado[p.turno++]=1
  p.aciertos++
  p.racha++
  p.record=Math.max(p.record,p.racha)
  if(Math.abs(d)<.068)p.combos++
  aviso(p,Math.abs(d)<.068?'¡Clavada!':'¡A tiempo!')
  return true
}

export function ensayar(p,dt,sonar){
  if(p.espera || p.fin)return
  p.tiempo+=dt
  const n=paso(p)
  for(;p.ultimo<Math.min(final,Math.floor(n+1e-8));){
    const t=++p.ultimo
    if(t<final)sonar(t)
  }
  while(p.turno<notas && diferencia(p)>despues){
    p.estado[p.turno++]=-1
    p.racha=0
    aviso(p,'Sigue con la siguiente')
  }
  if(n>=final-1e-8)p.fin=true
}

// Avanza entre los centros de dos sílabas. En un silencio largo hay
// tiempo para leer el siguiente verso antes de que caiga la primera bola.
export function guia(p){
  const n=paso(p),linea=clamp(Math.floor((n+2.35)/16),0,versos.length-1)
  const [letra,silabas,tramos]=versos[linea],u=n-16*linea
  let i=0
  while(i+1<tramos.length && u>=tramos[i+1])i++
  const a=tramos[i],b=tramos[i+1]??16
  const k=clamp((u-a)/(b-a),0,1)
  const x=i+(i<5?k:0)
  const y=u<0?Math.abs(Math.sin(u*Math.PI/2)):Math.sin(k*Math.PI)
  const ahora=!p.espera && p.tiempo>=p.reanudar && p.turno<notas && diferencia(p)>=-antes && diferencia(p)<=despues
  const cuenta=Math.ceil(-n/2)
  return {linea,letra,silabas,x,y,ahora,cuenta}
}

const tono=n=>440*Math.pow(2,(n-69)/12)
const armonia=[[50,57,61,66],[47,54,57,62],[43,50,59,66],[45,52,59,64],
  [47,54,62,69],[43,50,57,59],[45,52,61,67],[50,57,62,66]]
export function sonarBrutus(sound,t){
  if(t<0){
    if(!(t%2))sound.hit(t===-2?1011:716,.085,.108,false,'triangle',.917)
    return
  }
  const i=t%8,[bajo,...acorde]=armonia[Math.floor(t/8)]
  if(i===0 || i===4)sound.hit(145,.119,.242,false,'sine',.312)
  if(i===2 || i===6)sound.hit(1712,.051,.172,true)
  if(i%2)sound.hit(6589,.022,i===7?.177:.078,true)
  if(i===0 || i===3 || i===6)sound.hit(tono(bajo-(i===3?5:12)),.085,.414,false,'triangle',.989)
  if(i===0 || i===5)for(const n of acorde)sound.hit(tono(n),.031,.574)
  const voz=piezas.find(q=>q.paso===t)
  if(voz){
    const f=tono(voz.nota)
    sound.hit(f,.118,.584,false,'triangle',1.002)
    sound.hit(2*f,.032,.356,false,'sine',.996)
    sound.hit(f*.501,.042,.334)
  }
}
