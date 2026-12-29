import { misiones,turnos as orden } from './misiones.js'

export const claveAgenda='almeria.hoy.v1'
const jornada=86400000
const estreno=Date.UTC(2026,11,28)/jornada
const calendario=new Intl.DateTimeFormat('es-ES',{
  timeZone:'Europe/Madrid',year:'numeric',month:'numeric',day:'numeric'
})

// Se cuentan fechas de calendario, no intervalos desde que se abrió el
// juego. También hay una sola fecha en los días de 23 o 25 horas.
export function diaAlmeria(ahora=Date.now()){
  const fecha={}
  for(const {type,value} of calendario.formatToParts(ahora))fecha[type]=value
  return Date.UTC(+fecha.year,fecha.month-1,+fecha.day)/jornada
}

const catalogo=new Map(misiones.map(m=>[m.id,m]))
// La numeración del álbum es permanente. Las sugerencias alternan las
// colecciones para que una actividad nueva pueda salir desde el principio.
export function misionDelDia(dia){
  const n=orden.length
  return orden[((dia-estreno)%n+n)%n]
}

export function rotuloDia(dia){
  return new Date(dia*jornada).toLocaleDateString('es-ES',{timeZone:'UTC',day:'numeric',month:'long'})
}

const valida=({dia,id,paso,color}={},hoy)=>dia===hoy && catalogo.has(id) &&
  Number.isInteger(paso) && paso>=0 && paso<catalogo.get(id).pasos.length &&
  (color==null || Number.isInteger(color) && color>=0 && color<=2)
const nueva=(dia,id,turno=0)=>({dia,id,turno,paso:0,activa:false,salida:false})

// La primera postal de cada día se conserva en «dias», como en la primera
// versión. «postales» conserva el orden de todas, incluidas las adicionales.
export class Agenda {
  constructor(dia=diaAlmeria(),store){
    this.store=store
    this.dias=new Map()
    this.postales=new Set()
    this.sugerencias=true
    this.cambiar(dia)
  }
  cambiar(dia){
    this.hoy=nueva(dia,misionDelDia(dia).id)
    this.destacada=null
    this.pausadas=new Map()
    this.sombra=null
    this.leer()
    if(this.dias.has(dia)){
      if(!this.hoy.turno)this.hoy=nueva(dia,this.dias.get(dia))
    }else if(this.completa){
      const otra=this.siguiente()
      this.hoy=nueva(dia,otra?.id||[...this.postales].at(-1))
    }
    this.destacada??=this.hoy.id
  }
  get actual(){return catalogo.get(this.hoy.id)}
  get completa(){return this.postales.has(this.hoy.id)}
  get agotada(){return this.postales.size===misiones.length}
  // Los distintivos ya ganados al completar días se respetan incluso si
  // el antiguo ciclo había otorgado la misma postal más de una vez.
  get logros(){return Math.max(this.dias.size,this.postales.size)}
  siguiente(disponible=()=>true){
    const despues=orden.indexOf(this.actual)+1
    for(let i=0;i<orden.length-1;i++){
      const m=orden[(despues+i)%orden.length]
      if(!this.postales.has(m.id) && disponible(m))return m
    }
  }
  leer(){
    let datos
    try{datos=JSON.parse((this.store||globalThis.localStorage).getItem(claveAgenda))}catch{return}
    if(Array.isArray(datos?.postales))for(const id of datos.postales)if(catalogo.has(id))this.postales.add(id)
    if(Array.isArray(datos?.dias))for(const par of datos.dias){
      if(!Array.isArray(par))continue
      const [dia,id]=par
      if(!Number.isInteger(dia) || Math.abs(dia)>1e8 || !catalogo.has(id) || this.dias.has(dia))continue
      this.dias.set(dia,id)
      this.postales.add(id)
    }
    if(this.sinGuardar)return
    this.sugerencias=datos?.sugerencias!==false
    const h=this.hoy,p=datos?.hoy
    if(p && valida(p,h.dia)){
      const turno=Number.isSafeInteger(p.turno) && p.turno>0?p.turno:0
      if(turno>h.turno || turno===h.turno && p.paso>=h.paso){
        this.hoy={dia:p.dia,id:p.id,turno,paso:p.paso,activa:p.activa===true,salida:p.salida===true,color:p.color}
        this.destacada=catalogo.has(datos.destacada)?datos.destacada:p.id
        this.pausadas.clear()
        if(Array.isArray(datos.pausadas))for(const otra of datos.pausadas){
          if(otra && valida(otra,h.dia) && otra.id!==p.id && !this.postales.has(otra.id)){
            this.pausadas.set(otra.id,{paso:otra.paso,salida:otra.salida===true,color:otra.color})
          }
        }
      }
    }
    if(this.completa)this.hoy.activa=false
    const color=datos?.sombra?.dia===h.dia?datos.sombra.color:
      this.dias.get(h.dia)==='sombrilla' && p?.dia===h.dia?p.color:null
    if(Number.isInteger(color) && color>=0 && color<=2 && this.postales.has('sombrilla'))this.sombra={dia:h.dia,color}
  }
  escribir(){
    try{
      const pausadas=Array.from(this.pausadas,([id,p])=>({dia:this.hoy.dia,id,...p}))
      const data={dias:[...this.dias],postales:[...this.postales],hoy:this.hoy,destacada:this.destacada,pausadas,
        sugerencias:this.sugerencias,sombra:this.sombra}
      ;(this.store||globalThis.localStorage).setItem(claveAgenda,JSON.stringify(data))
      this.sinGuardar=false
    }catch{this.sinGuardar=true}
  }
  avisos(mostrar){
    this.leer()
    this.sugerencias=mostrar
    this.escribir()
  }
  elegir(id,sustituir=false){
    const antes=this.hoy
    this.leer()
    if(!catalogo.has(id) || this.postales.has(id) || this.hoy.id!==antes.id || antes.turno!==this.hoy.turno ||
      this.hoy.activa || this.hoy.id===id)return false
    const {paso,salida,color}=this.hoy
    if(!this.completa && (paso || salida))this.pausadas.set(antes.id,{paso,salida,color})
    if(sustituir && this.destacada===antes.id)this.destacada=id
    this.hoy={...nueva(antes.dia,id,antes.turno+1),...this.pausadas.get(id)}
    this.pausadas.delete(id)
    this.escribir()
    return true
  }
  guardar(cambios,fin=false){
    // Otra pestaña puede haber ganado la postal o elegido otro encargo.
    const antes=this.hoy
    this.leer()
    const {dia,id,turno}=this.hoy
    if(this.completa || antes.id!==id || antes.turno!==turno || antes.paso!==this.hoy.paso)return false
    if(fin){
      if(!this.dias.has(dia))this.dias.set(dia,id)
      this.postales.add(id)
      if(id==='sombrilla')this.sombra={dia,color:this.hoy.color??0}
      this.hoy.activa=false
    }else this.hoy={...this.hoy,...cambios}
    this.escribir()
    return true
  }
}
