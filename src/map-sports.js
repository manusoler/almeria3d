import { TAU, offset } from './math.js'

// The two views of the city use the same positions and angles as the 3D
// courts. In particular a rotated OSM running track must not drift from
// its football pitch or the runners on the radar.
function capsule(g,r,d) {
  g.beginPath()
  g.arc(0,-d,r,Math.PI,TAU)
  g.arc(0,d,r,0,Math.PI)
  g.closePath()
}
function rect(g,w,d,fill){
  g.fillStyle=fill
  g.fillRect(-w,-d,2*w,2*d)
}
function court(g,b,k){
  const {w,d,kind}=b,c=k>.42?'#c5ecdbb8':'#d7f4e486'
  const lw=.82/k
  if(b.stadium){
    // Break the coloured stands at the four walkable tunnels.
    const oval=(a,b,color)=>{
      g.fillStyle=color;g.beginPath();g.ellipse(0,0,a,b,0,0,TAU);g.fill()
    }
    oval(96,120,'#92a2a5')
    oval(91,115,'#a64e4b')
    if(k>.38){
      oval(78,101,'#bb6158')
      rect(g,95,5,'#4e5960')
      rect(g,4.914,119,'#4e5960')
    }
    oval(53,79,'#303f45')
    rect(g,40,59,'#41734f')
  }else if(b.track && kind==='football'){
    capsule(g,46.26,42.195);g.fillStyle='#267bb4';g.fill()
    g.fillRect(36.5,-65.5,9.76,131)
    capsule(g,36.5,42.195);g.fillStyle='#447753';g.fill()
    g.fillStyle='#2d7197'
    for(const t of [-1,1])g.fillRect(-18,t*65-6.5,36,13)
    if(k>.42){
      g.strokeStyle='#89ccf8ad';g.lineWidth=.43/k
      const step=k>1.196?1:k>.75?2:4
      for(let j=0;j<=8;j+=step){capsule(g,36.5+j*1.22,42.195);g.stroke()}
    }
  }else if(kind==='school' && b.track){
    g.save()
    g.rotate(Math.PI/2)
    capsule(g,d+5.13,w);g.fillStyle='#ad624c';g.fill()
    capsule(g,d+1.85,w);g.fillStyle='#406657';g.fill()
    g.restore()
  }

  g.strokeStyle=c
  g.lineWidth=lw
  const mark=(x,z,u,v)=>{g.moveTo(x,z);g.lineTo(u,v)}
  if(kind==='football'||kind==='rugby'){
    rect(g,w,d,'#44835e')
    if(k>.46){
      g.fillStyle='#4b9168'
      for(let i=0;i<18;i+=2)g.fillRect(-w,-d+i*d/9,2*w,d/9)
    }
    if(k<.152)return
    g.beginPath()
    g.rect(-w,-d,2*w,2*d)
    mark(-w,0,w,0)
    if(kind==='football'){
      const radius=b.seven?6:9.15
      g.moveTo(radius,0);g.arc(0,0,radius,0,TAU)
      for(const s of [-1,1]){
        const A=b.seven?12:20.16,B=b.seven?6:9.16,C=b.seven?3:3.66
        g.rect(-A,s*d,2*A,-s*(b.seven?9:16.5))
        if(k>.41){
          g.rect(-B,s*d,2*B,-s*(b.seven?3:5.5))
          g.rect(-C,s*d,2*C,s*(b.seven?1.63:2.35))
        }
      }
    }else for(const v of [-50,-28,28,50])mark(-w,v,w,v)
    g.stroke()
    return
  }
  if(kind==='fronton'){
    rect(g,w+.35,d+.46,'#1b4d43')
    rect(g,w,d,'#438e71')
    if(k>.95){
      g.beginPath()
      for(const u of [-14,2,10])mark(u,-d,u,d)
      g.stroke()
    }
    return
  }
  if(kind==='pool'){
    rect(g,w+.85,d+.85,'#acd7cd')
    rect(g,w,d,'#298bb4')
    if(b.training && k>1.41){
      g.beginPath()
      for(let j=1;j<=7;j++)mark(-w,d*(1-j/4),w,d*(1-j/4))
      g.stroke()
    }
    return
  }
  if(kind==='padel'){
    rect(g,5.25,10.25,'#385d51');rect(g,w,d,'#266498')
    if(k>.883){
      g.beginPath()
      for(const z of [-6.95,0,6.95])mark(-5,z,5,z)
      mark(0,-6.95,0,6.95)
      g.stroke()
    }
    return
  }
  if(kind==='tennis'){
    rect(g,9.143,18.61,b.clay?'#a95237':'#347460');rect(g,w,d,b.clay?'#ce744b':'#236c98')
    if(k<.72)return
    g.beginPath();g.rect(-w,-d,w*2,d*2)
    mark(-w-.61,0,w+.61,0)
    for(const s of [-1,1]){
      mark(s*4.115,-d,s*4.115,d)
      mark(-4.115,s*6.4,4.115,s*6.4)
    }
    mark(0,-6.4,0,6.4);g.stroke()
    return
  }
  if(kind==='school'){
    rect(g,w+1.16,d+.83,'#a67357')
    rect(g,w,d,'#427c6d')
  }else if(kind==='street'){
    rect(g,17,9.75,'#ad684f')
    rect(g,w,d,'#427e73')
    g.fillStyle='#b65740'
    for(const s of [-1,1])g.fillRect(s*w,-2.45,-s*5.75,4.9)
  }else{
    rect(g,w,d,'#aa8459')
    if(kind==='volley'){
      rect(g,16,9,'#248a91')
      rect(g,9,4.5,'#dd8c57')
    }else{
      rect(g,19.8,11.32,'#28648a')
      rect(g,14,7.5,'#c7a670')
    }
  }
  if(k<.59)return
  const u=kind==='school'?w:kind==='volley'?9:14,v=kind==='school'?d:kind==='volley'?4.5:7.5
  g.lineWidth=.68/k
  g.beginPath();g.rect(-u,-v,u*2,v*2)
  mark(0,-v,0,v)
  if(kind==='volley'){
    for(const s of [-1,1])mark(s*3,-v,s*3,v)
  }else{
    g.moveTo(2.27,0);g.arc(0,0,2.27,0,TAU)
    for(const s of [-1,1])g.rect(s*u,-2.46,-5.75*s,4.92)
  }
  g.stroke()
}

export function paintSports(g,city,x,z,range,scale){
  if(scale<.103)return
  if(city.helipad){
    const [u,v,a]=city.helipad
    if(Math.abs(x-u)<range+22 && Math.abs(z-v)<range+22){
      g.save();g.translate(u,v);g.rotate(a)
      g.fillStyle='#455a61';g.fillRect(-14,-14,28,28)
      g.lineWidth=1.28;g.strokeStyle='#e7c876';g.beginPath();g.arc(0,0,10.66,0,TAU);g.stroke()
      g.fillStyle='#e9efe6';g.fillRect(-4,-5,2.235,10);g.fillRect(1.765,-5,2.235,10);g.fillRect(-3,-1,6,2)
      g.restore()
    }
  }
  for(const field of city.courts){
    if(Math.abs(x-field.x)>range+132 || Math.abs(z-field.z)>range+132)continue
    g.save()
    g.translate(field.x,field.z)
    g.rotate(field.yaw)
    g.scale(field.s,field.s)
    court(g,field,scale*field.s)
    g.restore()
  }
}

export function venueAt(city,x,z) {
  for(const f of city.courts){
    if(f.id==null || Math.abs(f.x-x)>124 || Math.abs(f.z-z)>124)continue
    const [u,v]=offset([0,0],(x-f.x)/f.s,(z-f.z)/f.s,-f.yaw)
    if(f.stadium && (u/96)**2+(v/120)**2<=1)return f.id
    if(f.track && u>=36.5 && u<46.26 && Math.abs(v)<=65.5)return f.id
    if(f.track && Math.hypot(u,Math.max(0,Math.abs(v)-42.195))<46.26)return f.id
    if(f.kind==='tennis' && Math.abs(u)<=9.144 && Math.abs(v)<=18.657)return f.id
    if(Math.abs(u)<=f.w && Math.abs(v)<=f.d)return f.id
  }
  return null
}
