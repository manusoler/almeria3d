import { M, Mesh } from './mesh.js'
import { cross, dot, len2, offset, unit } from './math.js'
import { lampPose, lampSpots } from './faros.js'

// Conservar solo las fuentes que admite el shader. Si dos quedan a la
// misma distancia, mantener el orden en que llegaron, como al ordenar
// la lista entera. Los halos se siguen dibujando para las más lejanas.
class NearestLights {
  constructor(size){
    this.distances=new Float64Array(size)
    this.values=new Array(size)
  }
  clear(limit){
    this.limit=Math.min(limit,this.values.length)
    this.count=0
  }
  add(d,value){
    const {distances,values,limit}=this
    let i=this.count
    if(i===limit){
      if(d>=distances[i-1])return
      i--
    }else this.count++
    while(i>0 && d<distances[i-1]){
      distances[i]=distances[i-1];values[i]=values[i-1]
      i--
    }
    distances[i]=d;values[i]=value
  }
}

export class StreetLights {
  constructor(renderer){
    this.batch=new Mesh()
    this.renderer=renderer
    // Capacidad de uLamp y uTraffic en sceneFragment.
    this.lamps=new NearestLights(16)
    this.traffic=new NearestLights(5)
    this.corners=Array.from({length:4},()=>[0,0,0])
    this.gpu=renderer.upload(this.batch,true)
  }
  prepare(scene,items,camera,player,night,right,up,time=0){
    const {eye}=camera,m=this.batch,r=this.renderer
    const {lamps,traffic}=this
    lamps.clear(4+r.quality*4)
    traffic.clear(2+r.quality)
    m.clear()
    if(night>.004){
      // Todos los halos miran a la cámara. La orientación es la misma
      // en los cuatro vértices y la malla copia cada esquina al añadirla.
      const [a,b,c,d]=this.corners,normal=unit(cross(right,up))
      const halo=(x,y,z,rad,col,shift=.14)=>{
        const dist=Math.hypot(eye[0]-x,eye[1]-y,eye[2]-z)||1
        for(let i=0;i<3;i++){
          const v=i===0?x:i===1?y:z,mid=v+(eye[i]-v)/dist*shift
          const s=(right[i]+up[i])*rad,t=(right[i]-up[i])*rad
          a[i]=mid-s;b[i]=mid+t;c[i]=mid+s;d[i]=mid-t
        }
        m.quad(a,b,c,d,col,M.lampGlow,undefined,normal)
      }
      const lamp=camera.rider
      if(lamp?.on && !camera.inside){
        const {x,y,z,dx,dz}=lamp
        const face=(eye[0]-x)*dx+(eye[2]-z)*dz
        if(face>.25)halo(x,y,z,.191,0xc3eeff,.062)
      }
      const pulse=time%12
      if(pulse<.3 || (pulse>2 && pulse<2.3))for(const [x,y,z] of r.beacons||[]){
        const d=len2(eye[0]-x,eye[2]-z)
        halo(x,y,z,1.26+.008*d,0xffffee,1.12)
      }
      // Desde el aire la cámara queda lejos de la calle que enseña: las
      // farolas se piden y se recortan alrededor del punto mirado.
      const aerial=camera.aerial && camera.target
      const cx=aerial?camera.target[0]:eye[0],cz=aerial?camera.target[2]:eye[2]
      for(const obj of r.lightSources?.(cx,cz)||[]){
        const [x,y,z]=obj,d=len2(cx-x,cz-z)
        if(d>153)continue
        lamps.add(d,obj)
        halo(x,y,z,Math.min(3.13,.91+.021*(aerial?len2(eye[0]-x,eye[2]-z):d)),0xffcf91)
      }
      const taillights=(car,own)=>{
        const d=len2(car.x-eye[0],car.z-eye[2])
        if(d>140 || (own && camera.inside && d<2))return
        if(!own && d<73)traffic.add(d,car)
        const spots=lampSpots(car,own),braking=car.brake||car.braking
        for(const front of [true,false]){
          if(front && own && !car.lights)continue
          const {d:length,side,y}=front?spots.front:spots.rear
          const {x,y:base,z,yaw,pitch}=lampPose(car,front),f=front?-1:1
          const [cx,cz]=offset([x,z],0,f*length,yaw)
          const view=-f*dot([Math.sin(yaw),0,-Math.cos(yaw)],unit([eye[0]-cx,0,eye[2]-cz]))
          if(view<.24)continue
          for(const s of [-1,1]){
            const [u,v]=offset([x,z],s*side,f*length,yaw)
            const size=front?.58:braking?.39:.22
            halo(u,base+y-(pitch||0)*f*length,v,(size+d*.012)*view,front?0xfff1cf:0xff2616)
          }
        }
      }
      // La carrocería, las llantas, el pasaje y los cristales de un
      // vehículo comparten los halos y un único haz sobre la calzada.
      const seen=new Set()
      for(const {vehicle,lights} of items){
        if(vehicle && !seen.has(vehicle)){
          seen.add(vehicle)
          taillights(vehicle,false)
        }
        // Los faroles de la faluca y las boyas se mueven con el oleaje.
        if(lights)for(const obj of lights){
          const [x,y,z]=obj,d=len2(eye[0]-x,eye[2]-z)
          if(d<93)lamps.add(d,obj)
          if(d<216)halo(x,y,z,.629+.021*d,0xffd186,.287)
        }
      }
      taillights(player,true)
    }
    const n=lamps.count,k=traffic.count
    this.cerca=lamps.values.slice(0,n)
    scene.int('uLampCount',n);scene.int('uTrafficCount',k)
    for(let i=0;i<n;i++){
      const light=lamps.values[i]
      scene.vec4('uLamp['+i+']',light[0],light[1],light[2],light[3])
      lamps.values[i]=null
    }
    for(let i=0;i<k;i++){
      const c=traffic.values[i]
      traffic.values[i]=null
      scene.vec4('uTraffic['+i+']',c.x,c.y,c.z,c.yaw)
    }
    if(!m.count)return null
    r.update(this.gpu,m)
    return {mesh:this.gpu,blend:true}
  }
}
