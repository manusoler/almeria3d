import { times } from './tiempos.js'
import { fasesCarga } from './inicio-fluidez.mjs'

// El visor acepta archivos del dispositivo. Comprueba las unidades y
// vuelve a calcular el resumen a partir de las muestras que va a dibujar.
const numero=n=>Number.isFinite(n) && n>=0
const nombre=s=>typeof s==='string' && s.length>0 && s.length<=100
const medida=n=>Number.isInteger(n) && n>0
const exigir=ok=>{if(!ok)throw Error('Faltan datos de la medición o no coinciden los tiempos.')}
function comprobarPausas(p,fin){
  exigir(Number.isSafeInteger(p?.cantidad) && p.cantidad>=0 && numero(p.mayorMs) &&
    p.mayorMs<=fin && (p.cantidad?p.mayorMs>50:p.mayorMs===0))
}

export function leerMedicion(json){
  const r=JSON.parse(json)
  if(r?.version!==1)throw Error('Se necesita una medición de Almeria-fluidez, versión 1.')
  const {ajustes:a,seriesMs:s,perfiles,memoriaBytes:m,peor}=r
  exigir(['Software','WebGL 2'].includes(a?.motor) && nombre(a.mapa) && nombre(a.calidad) &&
    nombre(a.fotogramas) && typeof a.trafico==='boolean')
  exigir(numero(m?.mallas) && numero(m.picoMallas) && numero(m.proyeccion) && numero(m.limites) &&
    numero(r.cargaMs) && numero(r.duracionMs))
  // Los informes anteriores solo guardaban la duración completa.
  const {inicio}=r
  if(inicio!==undefined){
    exigir(inicio && typeof inicio==='object' && !Array.isArray(inicio))
    const {etapasMs:e,pausas:p,primerDibujoMs:d}=inicio
    if(e!==undefined){
      exigir([e?.preparacion,e?.ciudad,e?.mundo,e?.vista].every(numero))
      exigir(Math.abs(e.preparacion+e.ciudad+e.mundo+e.vista-r.cargaMs)<.01)
    }
    if(p!==undefined)comprobarPausas(p,r.cargaMs)
    if(p?.porEtapa!==undefined){
      exigir(e && p.porEtapa && typeof p.porEtapa==='object' && !Array.isArray(p.porEtapa))
      let cantidad=0,mayorMs=0
      for(const k of Object.keys(fasesCarga)){
        const tramo=p.porEtapa[k]
        comprobarPausas(tramo,r.cargaMs)
        cantidad+=tramo.cantidad
        mayorMs=Math.max(mayorMs,tramo.mayorMs)
      }
      exigir(cantidad===p.cantidad && mayorMs===p.mayorMs)
    }
    if(d!==undefined)exigir(numero(d))
  }
  const n=s?.intervalo?.length
  exigir(medida(n) && n<=50000)
  const resumenMs={}
  for(const key of ['intervalo','dibujo','trafico','animacion','ciudad']){
    const series=s[key]
    exigir(Array.isArray(series) && series.length===n && series.every(numero))
    resumenMs[key]=times(series)
  }
  const finales=new Float64Array(n)
  let max=0,ms=0
  for(let i=0;i<n;i++){
    ms+=s.intervalo[i]
    finales[i]=ms
    if(s.intervalo[i]>s.intervalo[max])max=i
  }
  exigir(r.duracionMs>=30000 && Math.abs(ms-r.duracionMs)<.01 && peor?.indice===max &&
    peor.intervaloMs===s.intervalo[max] && numero(peor.finMs) && Math.abs(finales[max]-peor.finMs)<.01 &&
    [peor.camara?.x,peor.camara?.y,peor.camara?.z,peor.hora].every(Number.isFinite))
  exigir(Array.isArray(perfiles) && perfiles[0]?.ms===0 && perfiles.length<=n+1)
  for(const [i,p] of perfiles.entries()){
    exigir(medida(p?.ancho) && medida(p.alto) && nombre(p.nombre) && numero(p.ms) && p.ms<=r.duracionMs &&
      (!i || p.ms>=perfiles[i-1].ms))
  }
  return {ajustes:a,cargaMs:r.cargaMs,inicio,duracionMs:ms,memoriaBytes:m,seriesMs:s,perfiles,resumenMs,peor,
    finales,fps:1000*n/ms}
}

// El instante seleccionado pertenece al intervalo que termina en ese
// momento o inmediatamente después. Admitir leves errores de redondeo.
export function intervaloEn(finales,ms){
  let i=0,j=finales.length-1
  while(i<j){
    const mitad=(i+j)>>1
    if(finales[mitad]<ms-.000001)i=mitad+1
    else j=mitad
  }
  return i
}
