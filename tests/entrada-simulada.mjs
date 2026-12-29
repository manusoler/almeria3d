import { Input } from '../src/input.js'

// Eventos mínimos de la palanca, los pedales y la vista. En el navegador
// cada dedo conserva su identificador al salir del control que lo capturó.
function nodo(dataset={}){
  const events=new Map(),clases=new Set()
  clases.remove=nombre=>clases.delete(nombre)
  return {
    dataset,isConnected:true,firstElementChild:{style:{}},classList:clases,
    addEventListener(tipo,fn){
      if(!events.has(tipo))events.set(tipo,[])
      events.get(tipo).push(fn)
    },
    emitir(tipo,pointerId,extra={}){
      const e={pointerId,pointerType:'touch',button:0,clientX:50,clientY:50,target:this,
        preventDefault(){},...extra}
      for(const fn of events.get(tipo)||[])fn(e)
    },
    getBoundingClientRect:()=>({x:0,y:0,width:100,height:100}),
    setPointerCapture(){},matches:()=>false,hasAttribute:()=>false,
    contains(n){return this===n},
    closest(selector){if(selector.startsWith('button'))return this},
    click(){this.onclick?.({detail:0})}
  }
}

export function entorno(t){
  const ventana=nodo(),doc=nodo(),palanca=nodo(),escena=nodo()
  const gas=nodo({hold:'KeyW'}),freno=nodo({hold:'Space'}),vista=nodo({action:'view'})
  const marcha=nodo({hold:'KeyS'})
  const pedales=[gas,freno,marcha],acciones=[],giros=[],mandos=[]
  doc.body=nodo()
  doc.getElementById=id=>id==='joystick'?palanca:null
  doc.querySelectorAll=selector=>({
    '[data-hold]':pedales,'[data-action]':[vista],'#scene,#planB':[escena],
    '.held':pedales.filter(b=>b.classList.has('held'))
  })[selector]||[]
  doc.elementFromPoint=()=>vista
  for(const [key,value] of Object.entries({document:doc,window:ventana,navigator:{getGamepads:()=>mandos}})){
    const previo=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{value,configurable:true})
    t.after(()=>previo?Object.defineProperty(globalThis,key,previo):delete globalThis[key])
  }
  const input=new Input({act:x=>acciones.push(x),look:(x,y)=>giros.push([x,y]),
    unlock(){},active:()=>true,drive:()=>true})
  return {input,ventana,doc,palanca,escena,gas,freno,marcha,vista,acciones,giros,mandos}
}

export const mando=()=>({mapping:'standard',connected:true,index:0,axes:[0,0,0,0],
  buttons:Array.from({length:16},()=>({pressed:false,value:0}))})
