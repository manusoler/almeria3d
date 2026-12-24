import { capacity, fruit } from './balanza.js'

export class ScalePanel {
  constructor(root){
    this.root=root
    const tray=root.querySelector('#produce')
    // Crear los botones antes de que Input asigne los controles compartidos.
    this.buttons=fruit.map(({name,grams},i)=>{
      const b=document.createElement('button')
      b.dataset.action='fruit'+i
      b.innerHTML='<i aria-hidden="true"></i><span>'+name+'<b>'+grams+' g</b></span>'+
        '<span class="keyCap">'+(i+1)+'</span><small></small>'
      tray.append(b)
      return b
    })
  }
  update(s){
    const root=this.root
    if(root.hidden===!!s)root.hidden=!s
    if(!s)return
    const key=[s.target,s.selected,s.grams,s.edits,s.finished].join('/')
    if(key===this.last)return
    this.last=key
    const gap=s.target-s.grams,full=s.items.length===capacity,done=s.finished
    const locked=gap<=0 || full
    const text=(id,value)=>{root.querySelector('#'+id).textContent=value}
    text('orderNumber',done?'Pedidos':'Pedido '+(s.index+1)+' de '+s.targets.length)
    text('orderGrams',done?s.index+' de '+s.targets.length:s.target+' g')
    text('fruitGrams',s.grams+' g')
    text('pieceCount',done?s.edits+(s.edits===1?' ajuste':' ajustes'):
      full && gap?'Plato lleno':s.items.length+' de '+capacity+' piezas')
    text('difference',done?'¡Completado!':gap>0?'Faltan '+gap+' g':gap<0?'Sobran '+(-gap)+' g':'¡Peso exacto!')
    root.classList.toggle('exact',gap===0)
    root.classList.toggle('over',gap<0 || gap>0 && full)
    for(const [i,b] of this.buttons.entries()){
      const n=s.items.filter(p=>p.kind===i).length
      b.lastElementChild.textContent=n?'×'+n:''
      b.disabled=locked
      b.classList.toggle('chosen',s.selected===i && !locked)
    }
    for(const b of root.querySelectorAll('.scaleEdits button'))b.disabled=done || !s.items.length
    root.querySelector('.scaleEdits').hidden=done
    root.querySelector('[data-action=parkWalk]').hidden=!done
    const ok=root.querySelector('[data-action=weigh]')
    ok.disabled=gap!==0 && locked
    text('orderAction',done?'Otra tanda':gap===0?'Entregar':'Añadir')
  }
}
