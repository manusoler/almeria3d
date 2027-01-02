// True while the focus is moved with the keyboard or the gamepad, not with
// a pointer: the panels then carry it to the next useful control.
export const focusNav=()=>['padNav','keyNav'].some(name=>document.body.classList.contains(name))

// Con teclado físico, lo que se teclee al abrir el mapa va al buscador.
// En una pantalla táctil enfocarlo abriría el teclado en pantalla, y con
// el mando el foco debe seguir libre para recorrer el panel.
export const searchOnOpen=(doc=document,media=globalThis.matchMedia)=>
  !doc.body.classList.contains('padInput') && !media?.('(pointer:coarse)').matches

// Gamepad navigation for the DOM panels: map, pause, cartography and garage.
// The D-pad or the left stick moves the focus to the nearest control in
// that direction. A activates it and B closes the panel.
// The pad button that does what each keyboard key does, as shown in the
// hints while a gamepad is in use. An empty glyph hides the key.
export const padGlyphs={F:'A',E:'A',Espacio:'B',Esc:'B',R:'X',V:'Y',M:'⧉',WASD:'L','W/↑':'L↑',G:'✚↑',B:'✚↓',Y:'✚←',U:'✚→',L:'R3',W:'✚',S:''}
export function labelKeys(root,on){
  for(const el of root.querySelectorAll('kbd')){
    const glyph=on?padGlyphs[el.textContent.trim()]:undefined
    if(glyph===undefined)delete el.dataset.pad
    else if(el.dataset.pad!==glyph)el.dataset.pad=glyph
  }
}
const focusable='button,select,input,summary,a[href]'

// Index of the rectangle nearest to `from` along (dx,dy), or -1. Screen
// axes: x to the right and y downwards. Distance across the direction
// counts triple so rows and columns are followed before jumping aside.
export function nearest(rects,from,dx,dy){
  const cx=from.x+from.width*.5,cy=from.y+from.height*.5
  let best=-1,score=Infinity
  rects.forEach((r,i)=>{
    if(r===from)return
    const x=r.x+r.width*.5-cx,y=r.y+r.height*.5-cy
    const along=x*dx+y*dy,across=Math.abs(x*dy)+Math.abs(y*dx)
    if(along<2)return
    // A control that overlaps the current one across the axis is in line.
    const overlap=dx?r.y<from.y+from.height && from.y<r.y+r.height:r.x<from.x+from.width && from.x<r.x+r.width
    const s=along+(overlap?0:across*3)
    if(s<score){score=s;best=i}
  })
  return best
}

const direction=pad=>{
  const b=i=>!!pad.buttons[i]?.pressed,x=pad.axes[0]||0,y=pad.axes[1]||0
  if(b(12) || y<-.6)return [0,-1]
  if(b(13) || y>.6)return [0,1]
  if(b(14) || x<-.6)return [-1,0]
  if(b(15) || x>.6)return [1,0]
  return null
}
const visible=el=>!el.disabled && el.tabIndex>=0 && el.getClientRects().length>0 && !el.closest('[hidden]')
function inPanel(el){
  if(!visible(el))return false
  const list=el.parentElement
  if(!list?.hasAttribute('data-pad-list'))return true
  const r=el.getBoundingClientRect(),clip=list.getBoundingClientRect()
  return r.bottom>clip.top && r.top<clip.bottom
}
function focusControl(target){
  if(!target)return
  target.ownerDocument.body.classList.add('padNav')
  target.focus({preventScroll:true})
  target.scrollIntoView?.({block:'nearest',inline:'nearest'})
}

export class PadMenu {
  constructor(){this.last=null;this.next=0}
  reset(){this.last=null}
  // Returns true when a direction was consumed.
  move(pad,root,now=performance.now()){
    const dir=direction(pad)
    if(!dir){this.last=null;return false}
    const key=dir.join()
    if(this.last===key && now<this.next)return true
    this.next=now+(this.last===key?130:380)
    this.last=key
    const [dx,dy]=dir,active=root.ownerDocument.activeElement
    const current=root.contains(active)?active:null
    if(current && dx && this.adjust(current,dx))return true
    // Al llegar al borde de la lista, sigue en la siguiente fila aunque
    // esté fuera del área desplazable y haya un botón justo debajo.
    if(dy && current?.parentElement?.hasAttribute('data-pad-list')){
      const step=dy>0?'nextElementSibling':'previousElementSibling'
      for(let el=current[step];el;el=el[step]){
        if(!visible(el))continue
        if(current.dataset?.padColumn && el.dataset?.padColumn!==current.dataset.padColumn)continue
        if(current.parentElement.hasAttribute('data-pad-grid') && el.offsetLeft!==current.offsetLeft)continue
        focusControl(el)
        return true
      }
    }
    const items=[...root.querySelectorAll(focusable)].filter(inPanel)
    if(!items.length)return true
    let target
    if(!current || !items.includes(current))target=items.find(el=>el.matches('.primary'))||items.find(el=>!el.matches('.close'))||items[0]
    else target=items[nearest(items.map(el=>el.getBoundingClientRect()),current.getBoundingClientRect(),dx,dy)]
    if(target)focusControl(target)
    // Bajo el último control puede quedar texto de ayuda por leer.
    else if(dy)root.querySelector?.('.panel')?.scrollBy({top:dy*120})
    return true
  }
  // Left and right change a list or a slider in place.
  adjust(el,dx){
    if(el.matches('select')){
      for(let i=el.selectedIndex+dx;i>=0 && i<el.options.length;i+=dx){
        const option=el.options[i]
        if(option.hidden || option.disabled)continue
        el.selectedIndex=i
        el.dispatchEvent(new Event('change',{bubbles:true}))
        break
      }
      return true
    }
    if(el.matches('input[type=range]')){
      const before=el.value
      for(let i=0;i<5;i++)dx>0?el.stepUp():el.stepDown()
      if(el.value!==before){
        el.dispatchEvent(new Event('input',{bubbles:true}))
        el.dispatchEvent(new Event('change',{bubbles:true}))
      }
      return true
    }
    return false
  }
  press(root){
    const el=root.ownerDocument.activeElement
    if(!el || !root.contains(el) || !visible(el))return
    const {padFocus,padConfirm}=el.dataset
    const target=padFocus || padConfirm?root.querySelector(padFocus || padConfirm):el
    if(!target || !visible(target))return
    if(padFocus)focusControl(target)
    else {
      // En el tutorial se puede llegar a la ficha con A sin haber movido
      // la cruceta. El siguiente panel debe saber que ya se usa el mando.
      root.ownerDocument.body.classList.add('padNav')
      target.click()
    }
  }
}
