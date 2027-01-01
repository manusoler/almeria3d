import { random,smooth } from './math.js'
import { densidad } from './humo.js'
import { lampSpots } from './faros.js'
import { TargetError } from './render.js'

// Ruido en tres dimensiones que se repite sin costuras. Las celdas dan los
// bultos redondeados del humo y la rejilla fina, los jirones.
export function ruidoHumo(lado=32){
  const datos=new Uint8Array(lado**3)
  for(const _ of formarRuido(datos,lado));
  return datos
}
// Cede tras cada capa para repartir el cálculo entre fotogramas.
function *formarRuido(datos,lado){
  const azar=random(911)
  const celdas=n=>{
    const puntos=Float32Array.from({length:n*n*n*3},azar)
    return (x,y,z)=>{
      const u=x*n/lado,v=y*n/lado,w=z*n/lado,i=u|0,j=v|0,k=w|0
      let cerca=9
      for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){
        const q=(((i+a+n)%n)+n*(((j+b+n)%n)+n*((k+c+n)%n)))*3
        const dx=i+a+puntos[q]-u,dy=j+b+puntos[q+1]-v,dz=k+c+puntos[q+2]-w
        cerca=Math.min(cerca,dx*dx+dy*dy+dz*dz)
      }
      return 1-Math.min(1,Math.sqrt(cerca))
    }
  }
  const grande=celdas(4),chica=celdas(8)
  for(let z=0,i=0;z<lado;z++){
    for(let y=0;y<lado;y++)for(let x=0;x<lado;x++,i++)
      datos[i]=255*smooth(.12,.86,.66*grande(x,y,z)+.34*chica(x,y,z))
    yield
  }
}

const datosPorBocanada=15,lado=32

// La luz que llega a cada bocanada: el sol a través de las demás, las farolas
// y los pilotos. Se calcula una vez por imagen, también para los espejos.
export function iluminarHumo(humo,luz,faroles,coche){
  const b=humo.bocanadas,[sx,sy,sz]=luz.sun
  const pilotos=luz.night>.004 && coche?.lights
  const atras=pilotos?lampSpots(coche,true).rear:null
  for(const p of b)p.densa=densidad(p)
  for(const p of b){
    let grosor=0
    for(const o of b){
      if(o===p)continue
      const x=o.x-p.x,y=o.y-p.y,z=o.z-p.z,s=x*sx+y*sy+z*sz
      if(s<=0)continue
      const q=(x*x+y*y+z*z-s*s)/(o.r*o.r)
      if(q<2.2)grosor+=o.densa*o.r*1.1*Math.exp(-1.6*q)*Math.min(1,s/o.r)
    }
    let r=0,g=0,a=0
    if(luz.night>.004){
      for(const [x,y,z,fuerza] of faroles||[]){
        const alto=y-p.y,dd=(x-p.x)**2+alto*alto+(z-p.z)**2
        if(dd>=280 || alto<=-1)continue
        const f=luz.night*fuerza*smooth(-1,3,alto)*(1-smooth(74,280,dd))*27/(21+dd)
        r+=f;g+=f*.633;a+=f*.28
      }
      if(atras){
        const x=p.x-coche.x+Math.sin(coche.yaw)*atras.d,z=p.z-coche.z-Math.cos(coche.yaw)*atras.d
        const f=luz.night*(coche.brake?.62:.17)/(1+.8*(x*x+z*z+(p.y-coche.y-atras.y)**2))
        r+=f;g+=f*.03;a+=f*.02
      }
    }
    p.luz=[r,g,a,grosor]
  }
}

// Ordena las bocanadas del fondo hacia la cámara y rellena los atributos.
export function prepararHumo(humo,{eye,forward},datos){
  const visibles=[]
  for(const p of humo.bocanadas){
    const x=p.x-eye[0],y=p.y-eye[1],z=p.z-eye[2]
    const frente=x*forward[0]+y*forward[1]+z*forward[2]
    if(p.densa*p.r>.002 && frente>-p.r-p.largo)visibles.push({p,d:x*x+y*y+z*z})
  }
  visibles.sort((a,b)=>b.d-a.d)
  let k=0
  for(const {p} of visibles){
    datos[k++]=p.x;datos[k++]=p.y;datos[k++]=p.z;datos[k++]=p.r
    datos[k++]=p.ex;datos[k++]=p.ez;datos[k++]=p.r+p.largo;datos[k++]=p.densa
    datos.set(p.luz,k);k+=4
    datos[k++]=p.semilla;datos[k++]=p.edad
    datos[k++]=.72+.55*smooth(0,.8,p.edad/p.vida)
  }
  return visibles.length
}

// Pase propio a media resolución. Necesita leer la profundidad de la escena
// para cortar cada rayo, y WebGL no deja leer un búfer mientras se usa.
export class PaseHumo{
  constructor(renderer,programa){
    const g=renderer.gl
    this.r=renderer
    this.programa=programa
    this.datos=new Float32Array(datosPorBocanada*256)
    this.vao=g.createVertexArray()
    this.vb=g.createBuffer()
    g.bindVertexArray(this.vao)
    g.bindBuffer(g.ARRAY_BUFFER,this.vb)
    g.bufferData(g.ARRAY_BUFFER,this.datos.byteLength,g.DYNAMIC_DRAW)
    for(const [i,n,desde] of [[0,4,0],[1,4,4],[2,4,8],[3,3,12]]){
      g.enableVertexAttribArray(i)
      g.vertexAttribPointer(i,n,g.FLOAT,false,datosPorBocanada*4,desde*4)
      g.vertexAttribDivisor(i,1)
    }
    g.bindVertexArray(null)
    this.ruido=null
    this.grano=new Uint8Array(lado**3)
    this.etapas=formarRuido(this.grano,lado)
    this.destino=null
    this.imagen=null
    this.usado=0
    this.w=this.h=0
  }
  // Cuatro capas del grano por fotograma, hasta tener la textura.
  preparado(){
    if(this.ruido)return true
    for(let i=0;i<4;i++)if(this.etapas.next().done){
      this.subirGrano()
      return true
    }
    return false
  }
  subirGrano(){
    const g=this.r.gl,t=g.createTexture()
    if(!t)throw new TargetError('No se pudo reservar el grano del humo.')
    this.ruido=t
    this.r.textureSizes.set(t,Math.round(lado**3*8/7))
    g.activeTexture(g.TEXTURE0)
    g.bindTexture(g.TEXTURE_3D,t)
    // Las filas miden 32 bytes, múltiplo de la alineación habitual.
    g.texImage3D(g.TEXTURE_3D,0,g.R8,lado,lado,lado,0,g.RED,g.UNSIGNED_BYTE,this.grano)
    g.texParameteri(g.TEXTURE_3D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
    g.texParameteri(g.TEXTURE_3D,g.TEXTURE_MAG_FILTER,g.LINEAR)
    g.generateMipmap(g.TEXTURE_3D)
    g.bindTexture(g.TEXTURE_3D,null)
    this.grano=this.etapas=null
  }
  // Devolver la imagen auxiliar y conservar lo pequeño para otro derrape.
  soltar(){
    if(this.imagen)this.r.deleteTexture(this.imagen)
    if(this.destino)this.r.gl.deleteFramebuffer(this.destino)
    this.imagen=this.destino=null
    this.w=this.h=0
  }
  liberar(){
    const g=this.r.gl
    this.soltar()
    if(this.ruido)this.r.deleteTexture(this.ruido)
    g.deleteBuffer(this.vb)
    g.deleteVertexArray(this.vao)
  }
  preparar(w,h){
    if(this.w===w && this.h===h)return
    const g=this.r.gl
    if(this.imagen)this.r.deleteTexture(this.imagen)
    this.imagen=null
    this.w=this.h=0
    this.imagen=this.r.texture(w,h)
    this.destino??=g.createFramebuffer()
    g.bindFramebuffer(g.FRAMEBUFFER,this.destino)
    g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.imagen,0)
    this.r.checkBuffer()
    this.w=w;this.h=h
  }
  // `suave` dibuja en el búfer propio y corta con la profundidad. En los
  // espejos se mezcla directamente sobre la imagen con la prueba habitual.
  dibujar(humo,vista,luz,time,suave){
    const {r,datos,programa:p}=this,g=r.gl
    const n=prepararHumo(humo,vista,datos)
    if(!n)return false
    const {eye,forward,right,up,matrix,near}=vista
    if(suave){
      this.preparar(Math.ceil(r.width/2),Math.ceil(r.height/2))
      g.bindFramebuffer(g.FRAMEBUFFER,this.destino)
      g.viewport(0,0,this.w,this.h)
      g.clear(g.COLOR_BUFFER_BIT)
      g.disable(g.DEPTH_TEST)
    }
    p.use()
    r.environment(p,time,luz)
    p.mat('uMatrix',matrix)
    p.vec3('uEye',eye)
    p.vec3('uFrente',forward)
    p.vec3('uDerecha',right)
    p.vec3('uArriba',up)
    p.float('uNear',near)
    p.int('uSuave',suave?1:0)
    p.int('uPasos',suave?[2,3,4,6][r.quality]:2)
    if(suave)p.mat('uLight',vista.shadow)
    g.activeTexture(g.TEXTURE8)
    g.bindTexture(g.TEXTURE_3D,this.ruido)
    r.bindTexture(9,r.zbuffer)
    r.bindTexture(3,r.shadow)
    p.int('uRuido',8)
    p.int('uDepth',9)
    p.int('uShadow',3)
    g.bindVertexArray(this.vao)
    g.bindBuffer(g.ARRAY_BUFFER,this.vb)
    g.bufferSubData(g.ARRAY_BUFFER,0,datos,0,n*datosPorBocanada)
    g.enable(g.BLEND)
    g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)
    g.depthMask(false)
    g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,n)
    g.depthMask(true)
    g.disable(g.BLEND)
    g.bindVertexArray(null)
    r.drawCalls++
    r.triangles+=2*n
    return true
  }
}
