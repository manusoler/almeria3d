import { guia, notas } from './karaoke-ritmo.js'
import { pulso } from './entrenamiento.js'
import { siguiente } from './escalada.js'
import { clamp } from './math.js'

const tiempo=t=>t.toFixed(1).replace('.',',')+' s'
const sentido=['Izquierda','Arriba','Derecha','Bajar']
const texto=(el,s)=>{if(el.textContent!==s)el.textContent=s}

export function entrenamientoHelp(p,pad,touch){
  const salir=pad?'Y cambia la vista, X reinicia y B sale.':touch?
    'Usa los botones de cámara, reinicio y salida.':'V cambia la vista, R reinicia y F sale.'
  if(p.sitio.tipo==='karaoke')return (pad?'Pulsa A':touch?'Toca Cantar':'Pulsa Espacio')+
    ' una vez por sílaba cuando la bola amarilla baje al recuadro. No hace falta micrófono. '+salir
  if(p.sitio.tipo==='billar')return 'Mete la 1, la 2 y la 8 en cualquier orden. Si cae la blanca, suma un golpe. '+
    (pad?'Gira con la palanca o la cruceta. Pulsa A para fijar y otra vez para tirar.':
      touch?'Toca el paño o gira con las flechas. Toca Fijar y después Tirar cuando tengas la fuerza deseada.':
      'Apunta con el ratón, las flechas o A y D. Pulsa Espacio para fijar y otra vez para tirar.')+' '+salir
  if(p.sitio.tipo==='dardos')return 'Juega tres rondas de tres dardos. '+(pad?'Pulsa A':touch?
    'Toca Fijar':'Pulsa Espacio')+' para detener la línea vertical. '+(touch?'Toca Lanzar':'Vuelve a pulsar')+
    ' a la altura que quieras. El centro rojo vale 50 y el triple 20 vale 60. '+salir
  if(p.sitio.tipo==='futbolin')return 'Mueve las barras azules con '+(pad?'la palanca o la cruceta y chuta con A.':
    touch?'las flechas y pulsa Chutar.':'las flechas o A y D. Chuta con Espacio.')+' Gana quien marque tres goles. '+salir
  if(p.sitio.apoyos)return 'Sigue el aro de la siguiente presa. '+(pad?
    'Usa la palanca izquierda o la cruceta.':touch?'Pulsa la flecha que se ilumina.':
      'Usa las flechas o A, W y D. Con S destrepas un paso.')+' Cada fallo suma dos segundos. '+salir
  return 'Haz una repetición con '+(pad?'A':touch?'el botón inferior':'Espacio')+
    '. Repite cuando la aguja entre en el verde. Si pierdes el ritmo puedes retomar la serie. '+salir
}

export class MarcadorSala {
  constructor(el){
    this.el=el
    for(const id of ['Lugar','Titulo','Cuenta','Dato','Reloj','Pista','Aviso','Pulso','Barras','Flechas','Accion','Verbo','Verso'])
      this[id]=el.querySelector('#sala'+id)
    this.botones=Array.from(this.Flechas.querySelectorAll('button'))
  }
  karaoke(p,pad,touch){
    const {espera,fin,aciertos,racha,tiempo}=p
    const {linea,letra,silabas,x,y,ahora,cuenta}=guia(p)
    this.el.style.setProperty('--tono','#6debc8')
    texto(this.Lugar,'Brutus')
    texto(this.Titulo,fin?'Fin de la canción':p.sitio.nombre)
    texto(this.Cuenta,aciertos+' / '+notas)
    texto(this.Dato,espera?'Karaoke':fin?'Mejor racha · '+p.record:'Racha · '+racha)
    texto(this.Reloj,espera?'18 s':fin?p.combos+' al pulso':(linea+1)+' / 4')
    this.Flechas.hidden=this.Pulso.hidden=this.Barras.hidden=true
    const manuscrito=this.Verso
    if(manuscrito.hidden!==fin)manuscrito.hidden=fin
    if(!fin){
      const pasos=manuscrito.children
      for(let j=0;j<6;j++){
        const estado=p.estado[6*linea+j],el=pasos[j]
        texto(el,silabas[j])
        el.classList.toggle('acierto',estado===1)
        el.classList.toggle('omitida',estado===-1)
        el.classList.toggle('ahora',ahora && p.turno===6*linea+j)
      }
      pasos[6].hidden=espera
      pasos[6].style.left=(100*(x+.5)/6).toFixed(3)+'%'
      pasos[6].style.transform='translateY('+(-y*14).toFixed(1)+'px)'
    }
    const pulso=cuenta>0 && !espera
    const accion=pad?'Pulsa A':touch?'Toca Cantar':'Pulsa Espacio'
    const cierre=aciertos===notas?'¡Las 24 sílabas!':aciertos>=18?'¡Qué ritmo!':'¿Otra ronda?'
    const ayuda=espera?'Una pulsación por sílaba. No hace falta micrófono.':
      pulso?'Prepárate · '+cuenta:tiempo<p.hasta?p.aviso:accion+' cuando baje la bola'
    texto(this.Aviso,fin?cierre:letra)
    texto(this.Pista,fin?'Mejor de la visita · '+p.mejor+' / '+notas:ayuda)
    texto(this.Verbo,fin?'Repetir':espera?'Empezar':'Cantar')
    this.Accion.hidden=false
    this.Accion.classList.toggle('lista',fin || espera || ahora)
  }
  billar(p,pad,touch){
    const {fase,fin,golpes,faltas,metidas}=p
    const apuntar=fase==='apuntar',fuerza=fase==='fuerza'
    const porcentaje=Math.round(p.fuerza*100)
    const total=golpes+faltas
    this.el.style.setProperty('--tono','#ffba70')
    texto(this.Lugar,p.sitio.sala||'Calle 13')
    texto(this.Titulo,total+(total===1?' golpe':' golpes'))
    texto(this.Cuenta,metidas.length+' / 3')
    texto(this.Dato,metidas.length?'Dentro · '+metidas.join(' · '):'Bolas 1, 2 y 8')
    texto(this.Reloj,faltas?'+'+faltas+' blanca':'')
    this.Flechas.hidden=true
    this.Barras.hidden=!apuntar && !fuerza
    this.Pulso.hidden=!fuerza
    this.el.classList.toggle('cargando',fuerza)
    if(fuerza){
      this.Pulso.firstElementChild.style.width=porcentaje+'%'
      this.Pulso.lastElementChild.style.left=porcentaje+'%'
    }
    this.Accion.hidden=false
    this.Accion.classList.toggle('lista',fin || apuntar || fuerza)
    const ayuda=pad?'Palanca o cruceta':touch?'Toca el paño o usa ← →':'Ratón, ← → o A y D'
    const aviso=p.aviso && p.t<1.6?p.aviso:'Apunta la blanca'
    texto(this.Aviso,fin?'¡Mesa limpia!':apuntar?aviso:fuerza?'Fuerza · '+porcentaje+' %':'En juego')
    texto(this.Pista,fin?'Mejor de la visita · '+p.mejor:apuntar?ayuda:fuerza?
      pad?'Pulsa A para tirar':touch?'Toca Tirar al elegir la fuerza':'Tira con Espacio':
      p.bolas[0].fuera?'Blanca · +1 golpe':p.anotadas?'¡Dentro!':'Espera a que paren')
    texto(this.Verbo,fin?'Repetir':apuntar?'Fijar':fuerza?'Tirar':'Rodando')
  }
  dardos(p,pad,touch){
    const {tirados,total,fin,fase}=p
    const tiro=tirados.at(-1),dentro=fase==='puntos'
    const n=tirados.length-(dentro?1:0)
    const ronda=Math.floor(n/3)+1
    const boton=pad?'A':touch?'Fijar':'Espacio'
    const lado=fase==='lado',altura=fase==='altura'
    const puntos=tiro?tiro.nombre+' · +'+tiro.puntos:''
    this.el.style.setProperty('--tono','#5de6bb')
    texto(this.Lugar,'El Porrón')
    texto(this.Titulo,'Ronda '+ronda+' de 3')
    texto(this.Cuenta,total+' pts')
    texto(this.Dato,'Dardo '+(n%3+1)+' de 3')
    texto(this.Reloj,tirados.slice((ronda-1)*3).map(t=>t.puntos).join(' + '))
    this.Barras.hidden=this.Flechas.hidden=this.Pulso.hidden=true
    this.Accion.hidden=false
    this.Accion.classList.toggle('lista',fin || lado || altura)
    texto(this.Verbo,fin?'Repetir':lado?'Fijar':altura?'Lanzar':dentro?'+'+tiro.puntos:'En vuelo')
    texto(this.Aviso,dentro?puntos:lado?'Elige la posición':altura?'Fija la altura':'¡Allá va!')
    texto(this.Pista,fin?'Mejor de la visita · '+p.mejor+' pts':lado?'Pulsa '+boton+' para parar la línea':
      altura?touch?'Toca Lanzar al cruzar el objetivo':'Pulsa '+boton+' para lanzar':
      dentro && n%3===2?'Siguiente ronda':'Dardo '+(n%3+1)+' de 3')
  }
  futbolin(p,pad,touch){
    const {sitio:s,goles:[azul,rojo],fin,espera,iniciado}=p
    const gol=espera>0,tuyo=!!p.saque
    const titulo=fin?azul>rojo?'¡Has ganado!':'Gana el rojo':gol?tuyo?'¡Gol azul!':'Gol del rojo':
      iniciado?'Ataca hacia arriba':'Tú llevas el azul'
    const accion=fin?'Repetir':gol?'Gol':iniciado?'Chutar':'Sacar'
    const pista=fin?'El primero en llegar a tres gana':gol?tuyo?'Saca el rojo':'Te toca sacar':
      pad?'Mueve con la palanca o la cruceta':touch?'Mueve con ← y →':'Mueve las barras con ← → o A y D'
    this.el.style.setProperty('--tono','#55daed')
    texto(this.Lugar,'Psychedelic')
    texto(this.Titulo,s.nombre+' · A tres goles')
    texto(this.Cuenta,azul+' – '+rojo)
    texto(this.Dato,'Azul contra rojo')
    texto(this.Reloj,tiempo(p.tiempo))
    this.Flechas.hidden=this.Pulso.hidden=true
    this.Barras.hidden=!!fin
    this.Accion.hidden=false
    this.Accion.classList.toggle('lista',fin || !gol && !p.chute[0])
    texto(this.Aviso,titulo)
    texto(this.Pista,pista)
    texto(this.Verbo,accion)
  }
  update(p,pad,touch){
    if(this.el.hidden===!!p)this.el.hidden=!p
    if(!p)return
    const {sitio:s,fin}=p,via=!!s.apoyos
    const futbolin=s.tipo==='futbolin'
    this.el.classList.toggle('futbolin',futbolin)
    this.el.classList.toggle('dardos',s.tipo==='dardos')
    this.el.classList.toggle('billar',s.tipo==='billar')
    this.el.classList.toggle('karaoke',s.tipo==='karaoke')
    if(s.tipo!=='karaoke' && !this.Verso.hidden)this.Verso.hidden=true
    if(s.tipo==='karaoke')return this.karaoke(p,pad,touch)
    if(s.tipo==='billar')return this.billar(p,pad,touch)
    if(s.tipo==='dardos')return this.dardos(p,pad,touch)
    if(futbolin)return this.futbolin(p,pad,touch)
    this.Barras.hidden=true
    const n=via?p.paso:p.reps,total=via?s.pasos:s.meta
    texto(this.Lugar,via?'Climbbox':'CrossFit O3')
    texto(this.Titulo,s.nombre)
    texto(this.Cuenta,n+' / '+total)
    texto(this.Dato,via?(s.apoyos[n+1].mano[1].toFixed(2).replace('.',',')+' m de altura'):
      n===1?'1 repetición':n+' repeticiones')
    texto(this.Reloj,tiempo(p.tiempo+(via?p.fallos*2:0)))
    this.el.style.setProperty('--tono','#'+s.color.toString(16).padStart(6,'0'))
    this.Flechas.hidden=!via || !!fin
    this.Pulso.hidden=via || !!fin || !p.iniciado
    this.Accion.hidden=via && !fin
    if(via || fin)this.Accion.classList.remove('lista')
    texto(this.Verbo,fin?'Repetir':p.iniciado?'Repetición':'Empezar')
    if(fin){
      texto(this.Aviso,via?'¡Vía completada!':'¡Serie completada!')
      texto(this.Pista,(via?p.fallos?'Penalización +'+p.fallos*2+' s':'Sin fallos':
        p.perfectas+' a tiempo')+' · Mejor marca '+tiempo(p.mejor))
    }else if(via){
      const dir=p.mov<0?2:siguiente(p).direccion
      this.botones.forEach((b,i)=>b.classList.toggle('activa',i===dir+1))
      texto(this.Aviso,p.error?'Busca la presa marcada':p.mov?'En movimiento':sentido[dir+1])
      texto(this.Pista,p.error?'Fallo · +2 s':pad?'Palanca izquierda o cruceta':touch?'Toca la flecha amarilla':'Flechas o A W D · S para bajar')
    }else{
      const {listo,periodo,margen}=pulso(p)
      const accion=pad?'Pulsa A':touch?'Toca Empezar':'Pulsa Espacio'
      this.Accion.classList.toggle('lista',listo)
      const zona=margen/(periodo+margen)*2
      this.Pulso.firstElementChild.style.width=(100*zona).toFixed(2)+'%'
      this.Pulso.lastElementChild.style.left=(100*clamp(p.t/(periodo+margen),0,1)).toFixed(2)+'%'
      texto(this.Aviso,!p.iniciado?'Primera repetición':p.aviso?p.texto:listo?'¡Ahora!':p.activo?'En movimiento':'Prepara la siguiente')
      texto(this.Pista,!p.iniciado?touch?'Sigue el ritmo de la barra':accion+' para empezar':touch?'Toca Repetición en verde':(pad?'A':'Espacio')+' al entrar en verde')
    }
  }
}
