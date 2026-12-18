import { M } from './mesh.js'

// Architectural details in a frame looking out of the flat along +Z.
const porcelain=0xf5ebd6,white=0xf4f3ea,enamel=0xefe9dc
export function panel(m,x,y,z,w,h,color,material=M.plain,uv,ao){
  const l=x-w*.5,r=x+w*.5
  m.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],color,material,uv,[0,0,1],ao)
}
function strip(m,x1,y1,x2,y2,z,w,color){
  const a=.5*w/Math.hypot(x1-x2,y1-y2),dx=(y2-y1)*a,dy=(x1-x2)*a
  m.quad([x1+dx,y1+dy,z],[x2+dx,y2+dy,z],[x2-dx,y2-dy,z],[x1-dx,y1-dy,z],color,M.metal)
}

export function compressor(m,x,y,z,variation=0){
  m.box(x,y,z+.23,.824,.574,.384,variation%3?0xe4dfd1:0xbab5a8,M.metal)
  const f=z+.427
  const p=(a,r)=>[x-.098+r*Math.cos(a*Math.PI/6),y+r*Math.sin(a*Math.PI/6),f]
  for(let i=0;i<12;i++){
    m.tri(p(i,.225),p(i+1,.225),[x-.098,y,f],0x383e3d,M.metal)
  }
  for(let i=-3;i<=3;i++)panel(m,x-.098,y+i*.053-.01,f+.009,(4.15-.125*i*i)*.108,.014,0x939192,M.metal)
  panel(m,x+.249,y+.067,f,.147,.072,variation%2?0x39527d:0x9d3330,M.metal)
  for(const s of [-1,1])m.box(x+.298*s,y-.302,z+.215,.041,.049,.432,0x86867b,M.metal)
}

export function windowFrame(m,x,y,v,w,h,seed,blind=true,tone=white){
  const tint=[0x354754,0x445661,0x5e7782,0x374957,0x35434b,0x71665a][seed%6]
  panel(m,x,y-.054,v,w+.135,h+.129,0x3c3934,M.metal)
  panel(m,x,y-.022,v+.014,w+.074,h+.063,tone,M.metal)
  panel(m,x,y+.029,v+.027,w-.069,h-.068,tint,M.window)
  const panes=Math.max(2,Math.round(w/.826))
  for(let i=1;i<panes;i++)panel(m,x+w*(i/panes-.5),y,v+.039,.051,h,tone,M.metal)
  if(blind){
    const dh=h*[.086,.164,.644,.398,.073,.976,.973,.128,.321,.039,.614,.043,.298][(seed>>3)%13]
    panel(m,x,y+h-dh,v+.06,w-.019,dh,seed%2?0xe8e5d7:0xfaf1d9,M.shutter,[0,0,w,dh])
    panel(m,x,y+h-dh-.027,v+.072,w,.036,0xe4ddd2,M.metal)
  }
  m.box(x,y-.033,v+.068,w+.161,.082,.241,porcelain,M.marble)
}

export function diamondRail(m,x,y,z,width,height=.81,color=enamel){
  const count=Math.max(3,Math.round(width/.481))
  panel(m,x,y,z,width,.045,color,M.metal)
  panel(m,x,y+height-.057,z,width,.057,color,M.metal)
  for(let j=0;j<count;j++){
    const u=x-width/2+width*j/count,r=u+width/count
    strip(m,u,y,r,y+height,z,.036,color)
    strip(m,u,y+height,r,y,z,.036,color)
  }
  for(const v of [x-width/2,x,x+width/2])panel(m,v,y,z+.006,.04,height,color,M.metal)
}

export function coolingShade(m,x,y,z,w,c,span=1.16){
  const bottom=y-.896,front=z+span
  m.quad([x-w/2,bottom,front],[x+w/2,bottom,front],[x+w/2,y,z],[x-w/2,y,z],c,M.cloth)
  m.quad([x-w/2,y-.019,z],[x+w/2,y-.019,z],[x+w/2,bottom-.019,front],[x-w/2,bottom-.019,front],c,M.cloth)
  panel(m,x,bottom-.17,front,w,.17,c,M.cloth)
  panel(m,x,bottom-.132,front+.011,w,.024,0xf6eacf,M.cloth)
  for(const k of [-1,1]){
    const u=x+k*(w/2-.055)
    m.tube([u,y-1.144,z],[u,bottom-.032,front],.022,.022,white,M.metal,4,false)
  }
}
