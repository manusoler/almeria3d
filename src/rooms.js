import { places } from './almeria.js'
import { clamp, identity, offset, pose } from './math.js'
import { Mesh, uploadCached } from './mesh.js'
import { roomSize } from './room-size.js'

// Los recintos de barrio tienen su propio número de iluminación. No
// ocupan posiciones en la lista de lugares descubiertos de la partida.
export const districtRooms=Object.freeze({museum:1001,cistern:1002,theatre:1003,mill:1004,guitar:1005,refugio:1006,climbbox:1007,o3:1008,jayran:1009,puga:1010,apolo:1011,voz:1012,bonillo:1013,arte:1014,cip:1015,baraka:1016,pizza:1017,cupula:1018,naranjos:1019,neuro:1020,marbe:1021,rachid:1022,rachidVega:1023,pescaderias:1024,paloSanto:1025,psychedelic:1026,porron:1027,mala:1028,trece:1029,brutus:1030,masterpool:1031,patioLuces:1032})

// Interiors have their own collision space. They share the horizontal origin
// and heading of the model on the street. On a smaller imported lot we still
// keep the indoor aisles and stairs at human scale.
class Interior {
  constructor(id,site,y,settings,prepared,drafts) {
    Object.assign(this,settings)
    const [x,z,scale,a]=site
    this.prepared=prepared
    this.drafts=drafts
    this.id=id
    this.name=settings.name||places[id].name
    this.x=x;this.z=z;this.y=y;this.yaw=a+(this.rotate||0)
    this.cos=Math.cos(this.yaw);this.sin=Math.sin(this.yaw)
    // The entrance normally opens on the positive local z side.
    this.approach=a+(this.front||0)
    this.doors=settings.doors.map(([u,v,r=4,turn,entry])=>[...offset([x,z],u*scale,v*scale,a),
      Math.max(2.4,r*scale),turn==null?this.approach:a+turn,entry])
    this.deck=0
    this.obstacles=[]
    this.guests=[]
  }
  point(u,v){return [this.x+u*this.cos-v*this.sin,this.z+u*this.sin+v*this.cos]}
  local(x,z){
    const dx=x-this.x,dz=z-this.z
    return [dx*this.cos+dz*this.sin,dz*this.cos-dx*this.sin]
  }
  block(u,v,w,d,h=this.h,angle=0){
    this.obstacles.push({u,v,w:w/2,d:d/2,h,angle,cos:Math.cos(angle),sin:Math.sin(angle),storey:this.storey})
  }
  person(u,v,angle,style=1) {
    const [x,z]=this.point(u,v)
    this.guests.push({x,z,y:this.y+(this.level?.(u,v,this.storey||0)||0),yaw:this.yaw+angle,style,
      phase:Math.abs(u+v*1.98),speed:0,gait:0})
    this.block(u,v,.44,.44,1.81)
    this.obstacles.at(-1).visitor=true
  }
  doorAt(x,z) {
    return this.doors.find(([a,b,r])=>(x-a)**2+(z-b)**2<r*r)
  }
  nearby(x,z) {return !!this.doorAt(x,z)}
  // Don't let a held forward key make the visitor slide off the door.
  approaching(dx,dz,x,z){
    const a=this.doorAt(x,z)?.[3]??this.approach
    return dx*Math.sin(a)-dz*Math.cos(a)>.90*Math.hypot(dx,dz)
  }
  floor(x,z) {return this.level?this.y+this.level(...this.local(x,z),this.deck):this.y}
  blocked(x,z,r=.32,y=null,visitors=true) {
    const [u,v]=this.local(x,z)
    if(Math.abs(u)+r>this.w || Math.abs(v)+r>this.d)return true
    if(y!=null && (y>this.y+(this.ceiling?.(u,v,this.deck)??this.h)-.24 || y<this.floor(x,z)+.2))return true
    for(const b of this.obstacles){
      if(!visitors && b.visitor)continue
      if(b.storey!=null && (y==null?Math.abs(this.deck-b.storey)>1.73:y<this.y+b.storey || y>this.y+b.storey+b.h))continue
      const ax=u-b.u,az=v-b.v
      if(Math.abs(ax*b.cos+az*b.sin)<b.w+r && Math.abs(az*b.cos-ax*b.sin)<b.d+r &&
        (y==null || b.storey!=null || y-b.h<this.floor(x,z)))return true
    }
    return false
  }
  advance(p,dx,dz,visitors=true,dt=0) {
    if(this.conveyor && p.jump<.08){
      const amount=this.conveyor(...this.local(p.x,p.z))*dt
      dx-=this.sin*amount;dz+=this.cos*amount
    }
    const move=(a,b)=>{
      if(this.blocked(p.x+a,p.z+b,.32,null,visitors))return false
      if(this.stacked){
        const h=this.floor(p.x+a,p.z+b)-this.y
        if(Math.abs(this.deck-h)>.208)return false
        this.deck=h
      }
      p.x+=a;p.z+=b
      return true
    }
    if(!move(dx,dz)){
      const u=dx*this.cos+dz*this.sin,v=dz*this.cos-dx*this.sin
      move(u*this.cos,u*this.sin)
      move(-v*this.sin,v*this.cos)
    }
  }
  // Creating a detailed auditorium or a hypermarket would delay startup.
  // Build its mesh and collision plan only when someone walks in.
  // Una reserva por ciudad. Cada interior se queda la suya durante el
  // montaje, hasta que el motor ha copiado los datos, incluso si se
  // preparan dos salas antes del siguiente dibujo.
  borrow(size){
    if(!size)return null
    let bytes=0
    for(let i=0;i<size.length;i+=2)bytes+=Mesh.storage(size[i],size[i+1])
    const data=this.drafts.data?.byteLength>=bytes?this.drafts.data:new ArrayBuffer(bytes)
    this.drafts.data=null
    return {data,offset:0}
  }
  ensure(){
    if(!this.ready){
      const start=performance.now()
      this.initialFrame=this.frame
      // La reserva inicial es orientativa. Si cambia un local o el plano,
      // Mesh sigue admitiendo todos los vértices e índices adicionales.
      const size=roomSize[this.id],draft=this.draft=this.borrow(size)
      const m=this.mesh=new Mesh(size?.[0]??32768,size?.[1],draft)
      const roof=this.roof=new Mesh(size?.[2]??8192,size?.[3],draft)
      const frame=pose(this.x,this.y,this.z,this.yaw)
      if(this.polished || this.glazed || this.pool!=null){
        const tiles=this.tiles=new Mesh(size?.[4]??64,size?.[5],draft)
        const glazing=this.glazing=new Mesh(size?.[6]??2048,size?.[7],draft)
        m.at(frame,()=>roof.at(frame,()=>tiles.at(frame,()=>glazing.at(frame,()=>this.draw(m,this,roof,tiles,glazing)))))
      }else m.at(frame,()=>roof.at(frame,()=>this.draw(m,this,roof)))
      this.buildMs=performance.now()-start
      this.prepared.add(this)
      this.ready=true
    }
    return this
  }
  upload(renderer,time=0,state,hour){
    this.ensure()
    if(!this.handle) {
      // Algunas funciones de animación se crean en el mismo ámbito que
      // las mallas. Al terminar la copia, soltar sus búferes de trabajo
      // aunque una función conserve el objeto que se usó al construirlas.
      const upload=m=>{
        const mesh=uploadCached(renderer,m)
        if(mesh!==m)m.bytes=m.floats=m.indices=null
        else this.draft=null
        return mesh
      }
      this.handle=[{mesh:upload(this.mesh),cast:true}]
      if(this.roof.count){
        const roof={mesh:upload(this.roof),cast:false}
        this.handle.push(roof)
        // El segundo vaso de Santa Isabel refleja las bóvedas en el agua.
        // Los dos motores comparten la misma malla y la liberan una sola vez.
        if(this.pool!=null){
          const model=identity()
          model[5]=-1
          model[13]=2*(this.y+this.pool)
          this.reflection={...roof,model}
        }
      }
      if(this.mobiles)for(const {mesh,motion,copies} of this.mobiles)
        this.handle.push({mesh:upload(mesh),cast:true,motion,copies})
      if(this.tiles?.count)this.handle.push({mesh:upload(this.tiles),blend:!!renderer.gl,floor:true})
      if(this.glazing?.count)this.handle.push({mesh:upload(this.glazing),blend:true})
      this.mesh=this.roof=this.tiles=this.glazing=null
      this.mobiles=null
      if(this.draft && (this.drafts.data?.byteLength||0)<this.draft.data.byteLength)
        this.drafts.data=this.draft.data
      this.draft=null
      this.bytes=this.handle.reduce((sum,o)=>sum+(o.mesh.bytes||0),0)
    }
    const items=[],frame=this.frame?.(time,state,hour)
    for(const item of this.handle){
      if(item.copies){
        for(const model of item.copies(time,state,frame))items.push({...item,model})
      }else if(!item.motion)items.push(item)
      else {
        const model=item.motion(time,state,frame)
        if(model)items.push({...item,model})
      }
    }
    if(this.reflection)items.push(this.reflection)
    return items
  }
  release(renderer){
    if(!this.ready)return
    // El reflejo de la piscina comparte la malla del techo. Puede haber
    // también una entrada interrumpida, antes del primer dibujo.
    if(this.handle)for(const obj of this.handle)renderer.free(obj.mesh)
    this.prepared.delete(this)
    this.draft=null
    this.mesh=this.roof=this.tiles=this.glazing=this.mobiles=null
    this.frame=this.initialFrame
    this.bytes=0
    this.handle=this.reflection=null
    this.obstacles.length=this.guests.length=0
    this.storey=undefined
    this.ready=false
  }
  drawMap(g,size,sim){
    const [u,v]=this.local(sim.player.x,sim.player.z)
    const scale=size/clamp(this.w*1.18,26,56)
    g.save()
    g.fillStyle='#13222f';g.fillRect(0,0,size,size)
    g.translate(size/2,size/2)
    g.save()
    g.rotate(this.yaw-sim.camera.yaw)
    g.scale(scale,scale);g.translate(-u,-v)
    g.fillStyle='#52616a';g.fillRect(-this.w,-this.d,this.w*2,this.d*2)
    g.strokeStyle='#fcf5e5';g.lineWidth=.28
    g.strokeRect(-this.w,-this.d,this.w*2,this.d*2)
    for(const b of this.obstacles){
      if(b.visitor && !sim.traffic?.enabled || b.storey!=null && Math.abs(this.deck-b.storey)>2.651)continue
      g.save();g.translate(b.u,b.v);g.rotate(b.angle)
      g.fillStyle=b.visitor?'#ffe9b6':'#22323f'
      g.fillRect(-b.w,-b.d,b.w*2,b.d*2)
      g.restore()
    }
    this.drawPlan?.(g,this.deck,sim.roomState)
    const [x,z,angle=0]=this.exit
    g.translate(x,z);g.rotate(angle);g.fillStyle='#61efb3'
    g.fillRect(-1.85,-.41,3.7,.82)
    g.restore()
    g.lineWidth=2;g.fillStyle='#ffcb56';g.strokeStyle='#1b2832'
    g.beginPath();g.moveTo(0,-10);g.lineTo(7,8);g.lineTo(0,5);g.lineTo(-7,8);g.closePath();g.stroke();g.fill()
    g.restore()
  }
}

export function registerRoom(city,id,site,y,settings){
  city.rooms??=new Map()
  city.preparedRooms??=new Set()
  city.roomPool??={data:null}
  city.rooms.set(id,new Interior(id,site,y,settings,city.preparedRooms,city.roomPool))
}
