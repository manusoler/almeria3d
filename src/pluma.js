import { M, tint } from './mesh.js'
import { mix, pose, TAU } from './math.js'

const iron=0x343b3c,black=0x212528,amber=0xf0ac20

// Polea con dos discos y acanaladura para el cable. Su eje es X.
export function sheave(m,x,y,z,r,col){
  const axle=(a,b,k,c)=>m.tube([x+a*r,y,z],[x+b*r,y,z],r*k,r*k,c,M.metal,14)
  axle(-.221,.221,.873,black)
  axle(-.36,.36,.226,iron)
  for(const s of [-1,1])axle(s*.191,s*.267,1,col)
}

// La pluma se estrecha en las dos direcciones. Los perfiles de las cuatro
// caras llegan a los mismos nudos que las diagonales y los tirantes.
export function jib(m,length,n,base,tip,col,detail=true){
  const point=(i,s,v)=>{
    const t=i/n,w=mix(base,tip,t)
    return [s*w,v*w*.586,t*length]
  }
  for(const s of [-1,1])for(const v of [-1,1]){
    const a=point(0,s,v),b=point(n,s,v)
    m.tube(a,b,.119*base,.076*base,col,M.metal,6)
    if(v===1){
      const led=(q,k)=>[q[0]+s*k*base,q[1],q[2]]
      m.tube(led(a,.115),led(b,.074),.041,.033,0xffd24b,M.lamp,5)
    }
  }
  for(let i=0;i<n;i++){
    const s=i%2?1:-1
    for(const v of [-1,1]){
      const a=point(i,v,s),b=point(i+1,v,-s)
      m.tube(a,b,.051*base,.046*base,col,M.metal,5)
      if(!detail)continue
      m.tube(point(i,s,v),point(i+1,-s,v),.039*base,.039*base,col,M.metal,5)
      m.tube(a,point(i,v,-s),.04*base,.04*base,col,M.metal,5)
      if(i%2===0)m.tube(a,point(i,-v,s),.037*base,.037*base,col,M.metal,5)
    }
  }
  m.box(0,0,length,tip*2.37,tip*.819,tip*.89,col,M.metal)
  for(const s of [-1,1])sheave(m,s*tip,0,length,tip*.821,iron)
  m.post(0,tip*.21,length,.252,.106,0xff4130,M.lamp,8)
}

export function hoist(m,x,y,z,paint){
  m.at(pose(x,y,z),()=>{
    for(const s of [-1,1])sheave(m,s*.281,0,0,.313,paint)
    m.box(0,-.196,0,.884,.413,.48,iron,M.metal)
    for(let i=-1;i<=1;i++)m.at(pose(i*.27,-.191,0,0,0,.35),()=>m.box(0,0,0,.143,.407,.505,amber,M.metal))
    m.post(0,-.659,0,.327,.134,iron,M.metal,8)
    const p=t=>[.22*Math.cos(t),-.947+.298*Math.sin(t),0]
    m.tube([0,-.554,0],p(2.16),.101,.105,iron,M.metal)
    for(let i=0;i<11;i++){
      const a=2.16+(TAU-1.76)*i/11
      m.tube(p(a),p(a+(TAU-1.76)/11),.108-.006*i,.102-.006*i,tint(iron,1.14),M.metal,7)
    }
  })
}
