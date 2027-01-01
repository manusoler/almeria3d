// Planos de edificios y copias de recuperación de WebGL. Los datos son
// internos y efímeros. Trabajar con los bits, sin redondear las coordenadas,
// ni convertir a números JS los flotantes que puedan contener otros datos.
// Una marca de 16 bits distingue los literales de las referencias. Cada
// referencia usa 12 bits de distancia y 4 de longitud (palabras de 32 bits).
const previous=new Uint32Array(65536)
let cursor=0

// Un edificio o un vehículo comprime varias mallas consecutivas. Reusar
// el espacio de trabajo durante ese turno. Ningún plano apunta a él.
let codes,differences
function release(){codes=differences=null}

export function compact(data,delta=false){
  const n=data.byteLength>>>2
  if(n<32 || data.byteOffset%4)return data.slice()
  const words=new Uint32Array(data.buffer,data.byteOffset,n)
  if(!codes)queueMicrotask(release)
  if(!codes || codes.length<n*2)codes=new Uint16Array(n*2)
  const tmp=codes
  // Cada llamada usa un intervalo distinto, incluso si abandona la
  // compresión. Así el orden de carga no cambia el tamaño de otro plano.
  if(cursor+n>0xffffffff){previous.fill(0);cursor=0}
  const base=cursor
  cursor+=n
  let a=words
  if(delta){
    // Los índices crecen de triángulo en triángulo. Sus diferencias se
    // repiten tanto en las mallas de 32 bits como en las parejas de 16.
    if(!differences || differences.length<n)differences=new Uint32Array(n)
    a=differences
    a[0]=words[0]
    for(let i=1;i<n;i++)a[i]=words[i]-words[i-1]
  }
  let i=0,j=0
  while(i<n){
    if(j+33>n*2)return data.slice()
    const flag=j++
    let mask=0
    for(let bit=1;bit<65536 && i<n;bit<<=1){
      const x=a[i],key=Math.imul(x^x>>>16,0x9e3779b1)>>>16
      const start=previous[key]-base-1,d=i-start
      previous[key]=base+i+1
      if(start>=0 && d<=4096 && x===a[start]){
        let len=1
        while(len<16 && i+len<n && a[i+len]===a[start+len])len++
        tmp[j++]=(d-1)<<4|len-1
        mask|=bit
        i+=len
      }else{
        tmp[j++]=x
        tmp[j++]=x>>>16
        i++
      }
    }
    tmp[flag]=mask
  }
  const tail=data.byteLength%4
  const bytes=new Uint8Array(j*2+tail)
  bytes.set(new Uint8Array(tmp.buffer,0,j*2))
  if(tail)bytes.set(new Uint8Array(data.buffer,data.byteOffset+n*4,tail),j*2)
  return {bytes,Type:data.constructor,length:data.length,byteLength:bytes.byteLength,delta}
}

// «data» permite restaurar sobre un búfer prestado: una vista del tipo y
// la longitud del bloque, alineada a cuatro bytes. No hace falta vaciarla.
export function expand(block,data){
  if(!block.Type)return block
  const {Type,length,bytes,delta}=block
  data||=new Type(length)
  const n=data.byteLength>>>2
  const words=new Uint32Array(data.buffer,data.byteOffset,n)
  const codes=new Uint16Array(bytes.buffer,0,bytes.length>>>1)
  let i=0,j=0
  while(i<n){
    const mask=codes[j++]
    for(let bit=1;bit<65536 && i<n;bit<<=1){
      const code=codes[j++]
      if(mask&bit){
        const end=i+(code&15)+1,d=(code>>>4)+1
        while(i<end){words[i]=words[i-d];i++}
      }else words[i++]=code|codes[j++]<<16
    }
  }
  if(delta)for(let k=1;k<n;k++)words[k]+=words[k-1]
  if(data.byteLength%4)new Uint8Array(data.buffer,data.byteOffset+n*4,data.byteLength%4).set(bytes.subarray(j*2))
  return data
}
