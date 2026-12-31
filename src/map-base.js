import { clamp } from './math.js'

// La cartografía del mapa grande se guarda en teselas. Al arrastrar solo se
// recolocan. Al ampliar se estiran las que hay hasta que la escala se detiene.
const SIDE=384, SETTLE=110, STRETCH=1.7
export class MapTiles {
  constructor(paint,again){
    this.paint=paint
    this.again=again
    this.tiles=new Map()
    this.old=[]
    this.scale=0
    this.since=0
  }
  // Devolver el respaldo de cada lienzo al dejar de usarlo, también si
  // el navegador tarda en recoger el objeto de JavaScript.
  discard(tile){
    if(--tile.uses===0)tile.canvas.width=tile.canvas.height=1
  }
  clear(){
    for(const tile of this.old)this.discard(tile)
    for(const tile of this.tiles.values())this.discard(tile)
    this.tiles.clear();this.old=[]
    this.scale=0
    cancelAnimationFrame(this.frame);clearTimeout(this.timer)
    this.frame=this.timer=0
  }
  // `variant` distingue lo que cambia el dibujo con la misma escala.
  draw(g,w,h,center,scale,variant){
    const dpr=g.getTransform().a,now=performance.now()
    const fresh=!this.scale || variant!==this.variant || dpr!==this.dpr
    if(fresh){this.clear();this.variant=variant;this.dpr=dpr}
    if(scale!==this.wanted){this.wanted=scale;this.since=now}
    const ratio=scale/(this.scale||scale)
    const settled=now-this.since>=SETTLE
    if(fresh || ratio!==1 && (settled || ratio>STRETCH || ratio<1/STRETCH)){
      // Lo anterior queda debajo mientras se completa la nueva escala.
      for(const tile of this.tiles.values()){
        tile.scale=this.scale
        this.old.push(tile)
      }
      while(this.old.length>48)this.discard(this.old.shift())
      this.tiles=new Map()
      this.scale=scale
    }
    const snap=v=>Math.round(v*dpr)/dpr
    const place=(t,s)=>{
      const k=scale/s,side=SIDE*k
      const x=(t.i*SIDE-center[0]*s)*k+w*.5,y=(t.j*SIDE-center[1]*s)*k+h*.5
      if(x>w || y>h || x+side<0 || y+side<0)return
      if(k===1)g.drawImage(t.canvas,snap(w*.5-center[0]*s)+t.i*SIDE,snap(h*.5-center[1]*s)+t.j*SIDE,SIDE,SIDE)
      else g.drawImage(t.canvas,x,y,side+.5,side+.5)
    }
    const s=this.scale,rx=w*.5/scale*s,rz=h*.5/scale*s
    const i0=Math.floor((center[0]*s-rx)/SIDE),i1=Math.floor((center[0]*s+rx)/SIDE)
    const j0=Math.floor((center[1]*s-rz)/SIDE),j1=Math.floor((center[1]*s+rz)/SIDE)
    const missing=[]
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const tile=this.tiles.get(i+','+j)
      if(tile)tile.used=now
      else missing.push([i,j,Math.hypot((i+.5)*SIDE-center[0]*s,(j+.5)*SIDE-center[1]*s)])
    }
    missing.sort((a,b)=>a[2]-b[2])
    // Con la escala en movimiento no se completan: se van a sustituir.
    const count=scale===s?clamp(Math.ceil(missing.length/4),1,3):0
    for(const [i,j] of missing.splice(0,count)){
      // Al invertir el gesto todavía se puede ver la misma tesela en el
      // fondo. Compartir su lienzo mientras lo usen las dos escalas.
      const copy=this.old.find(t=>t.i===i && t.j===j && t.scale===s)
      const tile=copy||{i,j,uses:0,canvas:this.render(i,j,s,dpr)}
      tile.uses++
      tile.used=now
      this.tiles.set(i+','+j,tile)
    }
    if(missing.length)for(const t of this.old)place(t,t.scale)
    else if(this.old.length){for(const tile of this.old)this.discard(tile);this.old=[]}
    for(const t of this.tiles.values())place(t,s)
    const room=(i1-i0+1)*(j1-j0+1)+10
    if(this.tiles.size>room)for(const [key,t] of [...this.tiles].sort((a,b)=>a[1].used-b[1].used)){
      if(this.tiles.size<=room || t.used===now)break
      this.discard(t)
      this.tiles.delete(key)
    }
    if(scale!==s){
      clearTimeout(this.timer)
      this.timer=setTimeout(()=>this.again(),SETTLE+5)
    }else if(missing.length && !this.frame)this.frame=requestAnimationFrame(()=>{this.frame=0;this.again()})
  }
  render(i,j,scale,dpr){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=Math.round(SIDE*dpr)
    const g=canvas.getContext('2d',{alpha:false})
    g.setTransform(canvas.width/SIDE,0,0,canvas.height/SIDE,0,0)
    this.paint(g,SIDE,(i+.5)*SIDE/scale,(j+.5)*SIDE/scale,scale)
    return canvas
  }
}
