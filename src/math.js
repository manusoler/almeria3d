// One unit is one metre. X points east, Z south, positive yaw turns clockwise from north.
export const TAU = Math.PI * 2
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
export const mix = (a, b, t) => a + (b - a) * t
export const damp = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt))
// Closed form for a damped spring with a constant target over one
// simulation tick. Frequency is in Hz, damping is a fraction of critical.
export function spring(state,target,hz,damping,dt) {
  const w=TAU*hz,loss=w*damping,wd=w*Math.sqrt(1-damping*damping)
  const fade=Math.exp(-loss*dt),cs=Math.cos(wd*dt),sn=wd?Math.sin(wd*dt)/wd:dt
  const x=state.value-target,v=state.velocity
  state.value=target+fade*(x*cs+(v+loss*x)*sn)
  state.velocity=fade*(v*cs-(w*w*x+loss*v)*sn)
  return state.value
}
export const angle = x => Math.atan2(Math.sin(x), Math.cos(x))
export const turn = (a, b, k, dt) => a + angle(b - a) * (1 - Math.exp(-k * dt))
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
// Planar cubic path with a heading tangent to the curve.
export function curvePose({A,B,C,D},t){
  const v=1-t
  const sample=i=>A[i]*v*v*v+3*C[i]*v*v*t+3*D[i]*v*t*t+B[i]*t*t*t
  const tangent=i=>(C[i]-A[i])*v*v+2*(D[i]-C[i])*v*t+(B[i]-D[i])*t*t
  return [sample(0),sample(1),Math.atan2(tangent(0),-tangent(1))]
}
export function random(seed) {
  let n = seed | 0
  return () => {
    n = (n + 0x6d2b79f5) | 0
    let x = Math.imul(n ^ (n >>> 15), 1 | n)
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}
export const seedAt = (x, z) => Math.imul(Math.round(x * 13), 73856093) ^ Math.imul(Math.round(z * 13), 19349663)
export const pick = (r, list) => list[Math.floor(r() * list.length)]
export const len2 = (x, z) => Math.sqrt(x * x + z * z)
export const distance = (a, b) => len2(a[0] - b[0], a[1] - b[1])
export const along = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
export function unit3(x,y,z,out){
  const d=Math.hypot(x,y,z)||1
  if(!out)return [x/d,y/d,z/d]
  out[0]=x/d;out[1]=y/d;out[2]=z/d
  return out
}
export const unit = a => {
  // En las normales de las mallas hay millones de vectores de tres
  // componentes. Evitar el callback por punto sin cambiar la precisión.
  if(a.length===3 && Array.isArray(a))return unit3(a[0],a[1],a[2])
  const d = Math.hypot(...a) || 1
  return a.map(x => x / d)
}
export const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
export const diff = (a, b) => a.length===3 && Array.isArray(a)?
  [a[0]-b[0],a[1]-b[1],a[2]-b[2]]:a.map((v,i)=>v-b[i])
export const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2]
export function normal(a,b,c){
  // Con puntos ordinarios solo hace falta guardar el vector final. Los
  // vectores tipados conservan el redondeo de cada resta en su formato.
  if(!Array.isArray(b) || !Array.isArray(c))return unit(cross(diff(b,a),diff(c,a)))
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
  return unit3(y*w-z*v,z*u-x*w,x*v-y*u)
}
export const offset = (a, x, z, yaw) => [a[0] + x * Math.cos(yaw) - z * Math.sin(yaw), a[1] + x * Math.sin(yaw) + z * Math.cos(yaw)]
export const heading = (a, b) => Math.atan2(b[0]-a[0], a[1]-b[1])
// Un círculo queda fuera del campo de visión solo si lo está entero. `front`
// es su avance en el eje de la mirada y `cutoff`, el coseno del semiángulo.
export function outOfView(front,dist,cutoff,radius){
  if(dist<=radius || front>=dist*cutoff)return false
  const side=Math.sqrt(Math.max(0,dist*dist-front*front)),sine=Math.sqrt(Math.max(0,1-cutoff*cutoff))
  return front*cutoff+side*sine<0 || side*cutoff-front*sine>radius
}
// En los barridos de polígonos solo hace falta la distancia. Cuando
// se va a usar el punto de contacto, se puede proporcionar su destino.
export function segmentDistance(x, z, a, b, point) {
  const dx = b[0]-a[0], dz = b[1]-a[1]
  const t = clamp(((x-a[0])*dx + (z-a[1])*dz) / (dx*dx + dz*dz || 1), 0, 1)
  const px = a[0]+t*dx, pz = a[1]+t*dz
  if(point){point.x=px;point.z=pz;point.t=t}
  return len2(x-px,z-pz)
}
export function nearest(x,z,a,b,point={}){
  point.d=segmentDistance(x,z,a,b,point)
  return point
}
export function intersection(a, b, c, d) {
  const ax = b[0] - a[0], az = b[1] - a[1], bx = d[0] - c[0], bz = d[1] - c[1]
  const det = ax*bz - az*bx
  if (Math.abs(det) < 1e-8) return
  const dx = c[0]-a[0], dz = c[1]-a[1]
  const u = (dx*bz - dz*bx)/det
  const v = (dx*az - dz*ax)/det
  if (u >= -1e-6 && u <= 1.000001 && v >= -1e-6 && v <= 1.000001) return [u,v]
}
export function bounds(points) {
  let x0=Infinity, x1=-Infinity, z0=Infinity, z1=-Infinity
  for (const p of points) {
    const x=p[0],z=p[1]
    x0 = Math.min(x0, x); x1 = Math.max(x1, x)
    z0 = Math.min(z0, z); z1 = Math.max(z1, z)
  }
  return {x0,z0,x1,z1,cx:(x0+x1)/2,cz:(z0+z1)/2}
}
export function inside(x, z, poly) {
  let result = false
  for (let i=0, j=poly.length-1; i<poly.length; j=i++) {
    const a=poly[i], b=poly[j]
    if ((a[1]>z)!==(b[1]>z) && (x < (b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])) result = !result
  }
  return result
}
// Un segmento solo queda descartado si los dos extremos rebasan el
// mismo lado del rectángulo. Las diagonales pueden atravesarlo entero.
export function outsideBox(a,b,x0,z0,x1,z1){
  return a[0]<x0 && b[0]<x0 || a[0]>x1 && b[0]>x1 ||
    a[1]<z0 && b[1]<z0 || a[1]>z1 && b[1]>z1
}
export function nearRing(points,x,z,r){
  // Descarta solo los lados enteros fuera del alcance. El margen
  // cubre el redondeo de la proyección en un extremo. La prueba final
  // conserva la distancia estricta, también en patios y esquinas.
  const pad=r+1e-8
  const x0=x-pad,x1=x+pad,z0=z-pad,z1=z+pad
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length]
    if(outsideBox(a,b,x0,z0,x1,z1))continue
    if(segmentDistance(x,z,a,b)<r)return true
  }
  return false
}
export function area(p) {
  let a = 0
  for (let i=0, j=p.length-1; i<p.length; j=i++) a += p[j][0]*p[i][1] - p[i][0]*p[j][1]
  return a/2
}
const orient = (a,b,c) => (b[0]-a[0])*(c[1]-a[1]) - (c[0]-a[0])*(b[1]-a[1])
// Ear clipping on a single simple ring. Clip collinear vertices before testing the ear.
export function triangulate(p) {
  const idx = p.map((_,i)=>i), out = []
  if (area(p) < 0) idx.reverse()
  while (idx.length > 2) {
    let found = false
    for (let i=0; i<idx.length; i++) {
      const a=idx[(i+idx.length-1)%idx.length], b=idx[i], c=idx[(i+1)%idx.length]
      const cross = orient(p[a],p[b],p[c])
      if (cross < -0.00001) continue
      if (cross > 0.00001) {
        if (idx.some(j => j!==a && j!==b && j!==c && orient(p[a],p[b],p[j])>=0 &&
          orient(p[b],p[c],p[j])>=0 && orient(p[c],p[a],p[j])>=0)) continue
        out.push(a,c,b)
      }
      idx.splice(i,1)
      found = true
      break
    }
    if (!found) break
  }
  return out
}
export class Grid {
  constructor(size=48) {
    this.size=size
    this.cells=new Map()
  }
  key(x,z) { return Math.floor(x/this.size) + Math.floor(z/this.size)*65536 }
  cell(x,z) { return this.cells.get(this.key(x,z)) || [] }
  visit(x0,z0,x1,z1,fn) {
    const s = this.size
    for (let z=Math.floor(z0/s); z<=Math.floor(z1/s); ++z)
      for (let x=Math.floor(x0/s); x<=Math.floor(x1/s); ++x) fn(x + z*65536)
  }
  insert(obj, box, pad=0) {
    this.visit(box.x0-pad,box.z0-pad,box.x1+pad,box.z1+pad,key=>{
      const list=this.cells.get(key)
      // Muchas celdas sólo reciben un objeto. Reservar más al añadir el segundo.
      if(list)list.push(obj)
      else this.cells.set(key,[obj])
    })
  }
  remove(obj,box,pad=0) {
    this.visit(box.x0-pad,box.z0-pad,box.x1+pad,box.z1+pad,key=>{
      const list=this.cells.get(key),i=list?list.indexOf(obj):-1
      if(i>=0)list.splice(i,1)
    })
  }
  // Al crecer con push, una celda pequeña puede reservar muchos más
  // huecos de los que usa. Ajustar sus listas al acabar de poblar el plano.
  *compact(){
    let count=0
    for(const [key,list] of this.cells){
      if(list.length>1)this.cells.set(key,list.slice())
      if(++count%1024===0)yield
    }
  }
  // For a read-only scan within one cell, its list is already unique.
  scan(x0,z0,x1,z1) {
    const key=this.key(x0,z0)
    if(key===this.key(x1,z1))return this.cells.get(key)||[]
    return this.rect(x0,z0,x1,z1)
  }
  rect(x0,z0,x1,z1) {
    const res = new Set()
    this.visit(x0,z0,x1,z1,key=>{
      const list=this.cells.get(key)
      if (list) for (const obj of list) res.add(obj)
    })
    return res
  }
  near(x,z,r) { return this.rect(x-r,z-r,x+r,z+r) }
}

// Column-major transforms for WebGL.
export const identity = () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1])
function product(a,b,c) {
  for(let i=0;i<16;i+=4){
    const x=b[i],y=b[i+1],z=b[i+2],w=b[i+3]
    c[i]=a[0]*x+a[4]*y+a[8]*z+a[12]*w
    c[i+1]=a[1]*x+a[5]*y+a[9]*z+a[13]*w
    c[i+2]=a[2]*x+a[6]*y+a[10]*z+a[14]*w
    c[i+3]=a[3]*x+a[7]*y+a[11]*z+a[15]*w
  }
  return c
}
export function mul(a,b) {
  return product(a,b,new Float32Array(16))
}
// La matriz local es de un solo uso. Leer una columna entera antes
// de sustituirla por la misma columna en coordenadas del mundo.
export function mulLocal(parent,local) {
  return product(parent===local?parent.slice():parent,local,local)
}
export function pose(x,y,z,yaw=0,pitch=0,roll=0) {
  const c=Math.cos(yaw),s=Math.sin(yaw),p=Math.cos(pitch),q=Math.sin(pitch),r=Math.cos(roll),t=Math.sin(roll)
  const m=new Float32Array(16)
  m[0]=c*r-s*q*t;m[1]=p*t;m[2]=s*r+c*q*t
  m[4]=-c*t-s*q*r;m[5]=p*r;m[6]=-s*t+c*q*r
  m[8]=-s*p;m[9]=-q;m[10]=c*p
  m[12]=x;m[13]=y;m[14]=z;m[15]=1
  return m
}
// Escribir cada eje en su columna evita concatenar y copiar cuatro vectores.
export function basis(x,y,z,p) {
  const m=new Float32Array(16)
  m[0]=x[0];m[1]=x[1];m[2]=x[2]
  m[4]=y[0];m[5]=y[1];m[6]=y[2]
  m[8]=z[0];m[9]=z[1];m[10]=z[2]
  m[12]=p[0];m[13]=p[1];m[14]=p[2];m[15]=1
  return m
}
// Matrices de un solo fotograma. Cada figura articulada pide unas veinte
// y con la calle llena eran cientos de reservas de 16 números por dibujo.
// Las vistas se crean una vez sobre bloques grandes y un cursor las
// reparte. Solo se entregan entre `abrirMatrices` y `cerrarMatrices`,
// mientras se monta la lista de piezas, y valen hasta la apertura
// siguiente: todas las cámaras de ese dibujo (sombras, reflejos, espejos)
// leen la misma lista ya terminada. Fuera de ese tramo, o con la reserva
// agotada, cada función devuelve una matriz propia como `pose` y `mul`.
// Quien guarde una matriz más allá del fotograma debe seguir usando estas.
const TANDA=512,TOPE=8192
const vistas=[]
let cursor=0,abierta=false,falta=0,serie=0
function ampliar(n){
  const bloque=new Float32Array(16*n)
  for(let i=0;i<n;i++)vistas.push(bloque.subarray(16*i,16*i+16))
}
export function abrirMatrices(){
  // Crecer solo al empezar: los bloques ya repartidos no se mueven.
  const pedir=vistas.length?falta:TANDA
  if(pedir && vistas.length<TOPE)ampliar(Math.min(TOPE-vistas.length,Math.ceil(pedir/TANDA)*TANDA))
  cursor=falta=0
  abierta=true
  serie++
}
export function cerrarMatrices(){abierta=false}
// Número del tramo abierto, o cero fuera de él. Quien reutilice otros
// objetos con la misma vida sabe así cuándo empieza un fotograma nuevo.
export const serieMatrices=()=>abierta?serie:0
// Para las pruebas y el diagnóstico: vistas repartidas, capacidad, las
// que hubo que reservar aparte y si el tramo sigue abierto.
export const reservaMatrices=()=>({usadas:cursor,total:vistas.length,falta,abierta})
function vista(){
  if(!abierta)return new Float32Array(16)
  if(cursor<vistas.length)return vistas[cursor++]
  falta++
  return new Float32Array(16)
}
export function mulF(a,b) {
  return product(a,b,vista())
}
// Mismas operaciones y orden que `pose`. La vista puede traer la matriz
// de otro fotograma: escribir también los ceros.
export function poseF(x,y,z,yaw=0,pitch=0,roll=0) {
  const c=Math.cos(yaw),s=Math.sin(yaw),p=Math.cos(pitch),q=Math.sin(pitch),r=Math.cos(roll),t=Math.sin(roll)
  const m=vista()
  m[0]=c*r-s*q*t;m[1]=p*t;m[2]=s*r+c*q*t;m[3]=0
  m[4]=-c*t-s*q*r;m[5]=p*r;m[6]=-s*t+c*q*r;m[7]=0
  m[8]=-s*p;m[9]=-q;m[10]=c*p;m[11]=0
  m[12]=x;m[13]=y;m[14]=z;m[15]=1
  return m
}
export function basisF(x,y,z,p) {
  const m=vista()
  m[0]=x[0];m[1]=x[1];m[2]=x[2];m[3]=0
  m[4]=y[0];m[5]=y[1];m[6]=y[2];m[7]=0
  m[8]=z[0];m[9]=z[1];m[10]=z[2];m[11]=0
  m[12]=p[0];m[13]=p[1];m[14]=p[2];m[15]=1
  return m
}
export function point(m,v) {
  const x=v[0], y=v[1], z=v[2]
  return [x*m[0]+y*m[4]+z*m[8]+m[12],x*m[1]+y*m[5]+z*m[9]+m[13],x*m[2]+y*m[6]+z*m[10]+m[14]]
}
export function look(eye,target) {
  const z = unit(diff(eye,target)), x = unit(cross([0,1,0],z)), y = cross(z,x)
  return new Float32Array([x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -dot(x,eye),-dot(y,eye),-dot(z,eye),1])
}
export function perspective(fov,aspect,n,f) {
  const t = 1/Math.tan(fov/2)
  return new Float32Array([t/aspect,0,0,0, 0,t,0,0, 0,0,(f+n)/(n-f),-1, 0,0,2*n*f/(n-f),0])
}
export function ortho(w,h,n,f) {
  return new Float32Array([1/w,0,0,0, 0,1/h,0,0, 0,0,-2/(f-n),0, 0,0,-(f+n)/(f-n),1])
}
