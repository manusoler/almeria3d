import { M } from './mesh.js'

// Fixed atlas slots allow every street name to be lettered without creating
// a canvas texture (or an extra WebGL draw call) per road.
export const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚÜÑ0123456789.,-ªº/&+·'
export function glyphs(g) {
  g.font='bold 70px Arial, sans-serif'
  g.fillStyle='white'
  g.textBaseline='middle'
  g.textAlign='center'
  for(let i=0;i<alphabet.length;i++){
    const x=(i%16)*64+32,y=392+Math.floor(i/16)*122+65
    g.fillText(alphabet[i],x,y,58)
  }
}
export function streetLabel(s) {
  return s.toUpperCase().replace(/^AVENIDA /,'AV. ').replace(/^CALLE /,'C. ')
    .replace(/^CARRETERA /,'CTRA. ').replace(/^PASEO /,'P.º ').replace(/^PLAZA /,'PZA. ')
    .replace(/^CAMINO /,'CNO. ').replace(/^BULEVAR /,'BLVR. ').slice(0,32)
}
export function letters(m,s,origin,horizontal,span,height,color=0xffffff,ground=null,material=M.decal){
  const name=s.toUpperCase().trim().slice(0,40)
  const advance=ch=>'ÍI1'.includes(ch)?.53:' .-·’'.includes(ch)?.58:'MW'.includes(ch)?1.21:1
  let width=0
  for(const ch of name)width+=advance(ch)
  const step=Math.min(height*.57,span/Math.max(1,width)),halfW=step*.587
  let cursor=-width*step*.5
  const p=ground||((u,v)=>[origin[0]+horizontal[0]*u,origin[1]+v,origin[2]+horizontal[1]*u])
  const n=ground?[0,1,0]:[-horizontal[1],0,horizontal[0]]
  for(const ch of name){
    const i=alphabet.indexOf(ch),d=advance(ch)*step,mid=cursor+.5*d
    cursor+=d
    const l=mid-halfW,r=mid+halfW,hh=height*.5
    // Punctuation gets a raised stroke, keeping the shop logo slot free.
    if(ch==='’'||ch==="'"){
      const w=halfW*.176
      m.quad(p(mid-w,hh*.24),p(mid+.39*w,hh*.24),p(mid+w,hh*.51),p(mid-.57*w,hh*.51),color,M.plaster)
      continue
    }
    if(i===-1)continue
    const u=i%16*64+1,v=392+Math.floor(i/16)*122+13
    m.quad(p(l,-hh),p(r,-hh),p(r,hh),p(l,hh),color,material,[u/1024,v/1024,(u+62)/1024,(v+98)/1024],n)
  }
}
