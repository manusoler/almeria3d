import { STRIDE } from './mesh.js'

// Vértice de las mallas estáticas en la gráfica. La posición ocupa dos
// palabras de 32 bits en lugar de tres flotantes. Cada eje se cuenta en
// pasos de 1/4096 m desde un origen de metros enteros, con 22 bits para
// X y Z (1024 m) y 20 para Y (256 m). Un flotante de 32 bits ya tiene ese
// mismo paso entre los 2 y los 4 km del origen del plano. Más cerca, el
// redondeo queda por debajo de 0,123 mm. El resto del vértice no cambia.
export const PACKED=24
export const STEP=1/4096
const WORDS=STRIDE/4,PWORDS=PACKED/4
const SIDE=(1<<22)-1,RISE=(1<<20)-1

// Con «out» escribe desde la palabra «at» de un búfer prestado. La vista
// devuelta solo vale hasta que su dueño lo reutilice.
export function packVertices(vertices,out,at=0){
  const n=vertices.byteLength/STRIDE
  if(!n || vertices.byteOffset%4)return null
  const f=new Float32Array(vertices.buffer,vertices.byteOffset,n*WORDS)
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
  for(let i=0;i<f.length;i+=WORDS){
    const x=f[i],y=f[i+1],z=f[i+2]
    if(x<x0)x0=x
    if(x>x1)x1=x
    if(y<y0)y0=y
    if(y>y1)y1=y
    if(z<z0)z0=z
    if(z>z1)z1=z
  }
  x0=Math.floor(x0);y0=Math.floor(y0);z0=Math.floor(z0)
  // También descarta los valores no finitos.
  if(!((x1-x0)*4096<=SIDE && (z1-z0)*4096<=SIDE && (y1-y0)*4096<=RISE))return null
  const src=new Uint32Array(vertices.buffer,vertices.byteOffset,n*WORDS)
  out||=new Uint32Array(n*PWORDS)
  for(let i=0,j=at;i<f.length;i+=WORDS,j+=PWORDS){
    const x=Math.round((f[i]-x0)*4096),y=Math.round((f[i+1]-y0)*4096),z=Math.round((f[i+2]-z0)*4096)
    out[j]=x|y<<22
    out[j+1]=z|y>>>10<<22
    out[j+2]=src[i+3];out[j+3]=src[i+4];out[j+4]=src[i+5];out[j+5]=src[i+6]
  }
  return {vertices:new Uint8Array(out.buffer,out.byteOffset+at*4,n*PACKED),origin:[x0,y0,z0]}
}

// Para las pruebas y el motor de medida: la posición que calcula el shader.
export function unpackPosition(words,i,origin,out=[0,0,0]){
  const a=words[i*PWORDS],b=words[i*PWORDS+1]
  out[0]=Math.fround(origin[0]+(a&SIDE)*STEP)
  out[1]=Math.fround(origin[1]+(a>>>22|b>>>22<<10)*STEP)
  out[2]=Math.fround(origin[2]+(b&SIDE)*STEP)
  return out
}
