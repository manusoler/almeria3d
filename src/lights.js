import { M, Mesh } from './mesh.js'
import { diff, dot, len2, offset, unit } from './math.js'
import { lampPose, lampSpots } from './faros.js'

// Fixed-size local light list. Halo sprites are depth tested against the scene.
// Light falloff is evaluated at the world position, including on vertical façades.
export class StreetLights {
  constructor(renderer){
    this.batch=new Mesh()
    this.renderer=renderer
    this.gpu=renderer.upload(this.batch,true)
  }
  prepare(scene,items,camera,player,night,right,up,time=0){
    const {eye}=camera,m=this.batch,r=this.renderer
    const lamps=[],traffic=[]
    m.clear()
    if(night>.004){
      const halo=(x,y,z,rad,col,shift=.14)=>{
        const dir=unit(diff(eye,[x,y,z]))
        const p=(s,t)=>dir.map((v,i)=>[x,y,z][i]+v*shift+(right[i]*s+up[i]*t)*rad)
        m.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),col,M.lampGlow)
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
      for(const obj of r.lightSources?.(eye[0],eye[2])||[]){
        const [x,y,z,w]=obj,d=len2(eye[0]-x,eye[2]-z)
        if(d>153)continue
        lamps.push({d,obj})
        halo(x,y,z,Math.min(3.13,.91+.021*d),0xffcf91)
      }
      const taillights=(car,own)=>{
        const d=len2(car.x-eye[0],car.z-eye[2])
        if(d>140 || (own && camera.inside && d<2))return
        if(!own && d<73)traffic.push({d,car})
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
      // Body, rims, passenger and glazing can share a vehicle. They all
      // belong to one pair of lamps and a single projected beam.
      const seen=new Set()
      for(const {vehicle,lights} of items){
        if(vehicle && !seen.has(vehicle)){
          seen.add(vehicle)
          taillights(vehicle,false)
        }
        // Los faroles de la faluca y las boyas se mueven con el oleaje.
        if(lights)for(const obj of lights){
          const [x,y,z]=obj,d=len2(eye[0]-x,eye[2]-z)
          if(d<93)lamps.push({d,obj})
          if(d<216)halo(x,y,z,.629+.021*d,0xffd186,.287)
        }
      }
      taillights(player,true)
    }
    const nearest=(a,b)=>a.d-b.d
    lamps.sort(nearest);traffic.sort(nearest)
    const n=Math.min(lamps.length,4+r.quality*4),k=Math.min(traffic.length,2+r.quality)
    scene.int('uLampCount',n);scene.int('uTrafficCount',k)
    for(let i=0;i<n;i++)scene.vec4('uLamp['+i+']',...lamps[i].obj)
    for(let i=0;i<k;i++){
      const c=traffic[i].car
      scene.vec4('uTraffic['+i+']',c.x,c.y,c.z,c.yaw)
    }
    if(!m.count)return null
    r.update(this.gpu,m)
    return {mesh:this.gpu,blend:true}
  }
}
