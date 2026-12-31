import assert from 'node:assert/strict'
import { districtRooms } from '../src/rooms.js'

const alturas=[.75,1.2,1.55]

// Copia independiente de la sala. Construirla no toca la malla ni los
// obstáculos que ya usan otras pruebas.
function copia(room){
  const r=Object.create(room)
  Object.assign(r,{ready:false,obstacles:[],guests:[],mobiles:null,deck:0})
  r.ensure()
  r.drawExterior?.(r.mesh)
  return r
}

// Trazas de la malla a la altura del cuerpo, en una rejilla de un metro.
function paredes(r){
  const grid=new Map()
  for(const {floats:f,indices,count} of [r.mesh,r.roof])for(let i=0;i<count;i+=3){
    const t=[0,1,2].map(k=>{
      const a=indices[i+k]*7,[u,v]=r.local(f[a],f[a+2])
      return [u,f[a+1]-r.y,v]
    })
    const [a,b,c]=t
    const nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    const ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
    if(Math.hypot(nx,nz)<1e-6 || Math.abs(ny)>3*Math.hypot(nx,nz))continue
    const lados=[0,2].map(k=>[Math.min(a[k],b[k],c[k])-.12,Math.max(a[k],b[k],c[k])+.12].map(Math.floor))
    for(let x=lados[0][0];x<=lados[0][1];x++)for(let z=lados[1][0];z<=lados[1][1];z++){
      const k=x+','+z
      if(!grid.has(k))grid.set(k,[])
      grid.get(k).push(t)
    }
  }
  return (u,v,y)=>{
    let cerca=Infinity
    for(const t of grid.get(Math.floor(u)+','+Math.floor(v))||[]){
      const p=[]
      for(let i=0;i<3;i++){
        const a=t[i],b=t[(i+1)%3]
        if((a[1]>y)===(b[1]>y))continue
        const k=(y-a[1])/(b[1]-a[1])
        p.push([a[0]+(b[0]-a[0])*k,a[2]+(b[2]-a[2])*k])
      }
      if(p.length<2)continue
      const [[a,b],[c,d]]=p,l=(c-a)**2+(d-b)**2
      const k=l?Math.max(0,Math.min(1,((u-a)*(c-a)+(v-b)*(d-b))/l)):0
      cerca=Math.min(cerca,Math.hypot(u-a-k*(c-a),v-b-k*(d-b)))
    }
    return cerca
  }
}

// Avanza como el jugador y anota también dónde lo detiene cada pared.
function recorrido(r){
  // La fuente y el mobiliario del patio dejan pasos entre pilares.
  // Muestrear también los huecos entre sillas y los muebles de las salas pequeñas.
  const sillas=[districtRooms.pizza,districtRooms.cupula,districtRooms.neuro,districtRooms.marbe,districtRooms.rachid,districtRooms.rachidVega,districtRooms.psychedelic,districtRooms.porron,districtRooms.trece,districtRooms.brutus].includes(r.id)
  // En La Mala solo se recorre el pasillo entre la barra y los taburetes.
  const paso=r.id===districtRooms.mala?.117:sillas?.151:r.id===districtRooms.baraka?.24:.35
  const seen=new Map(),cola=[],topes=[]
  const add=p=>{
    const k=[Math.round(p[0]/paso),Math.round(p[1]/paso),Math.round(p[2]/1.5)].join()
    if(!seen.has(k)){seen.set(k,p);cola.push(p)}
  }
  add([r.entry[0],r.entry[1],r.entry[4]||0])
  while(cola.length){
    const [u,v,deck]=cola.pop()
    // Solo se cambia de planta donde se puede accionar el ascensor.
    // El resto de cada terraza debe poder recorrerse desde su desembarco.
    const destino=r.lift?.(u,v,deck)
    if(destino)add(destino)
    for(const [a,b] of [[paso,0],[-paso,0],[0,paso],[0,-paso]]){
      const [x,z]=r.point(u,v),o={x,z,jump:0}
      r.deck=deck
      for(let i=0;i<8;i++)r.advance(o,(a*r.cos-b*r.sin)/8,(a*r.sin+b*r.cos)/8,false)
      const [s,t]=r.local(o.x,o.z),p=[s,t,r.deck]
      if(Math.hypot(s-u-a,t-v-b)<.04)add(p)
      else topes.push(p)
    }
  }
  return {puntos:[...seen.values()],topes}
}

export function checkRooms(check,city){
  check('Salas · Ninguna pared dibujada alcanza el centro del jugador y todas las acciones siguen a mano',()=>{
    const ids=[3,8,15,18,23,30,49,...Object.values(districtRooms)]
    assert.deepEqual([...city.rooms.keys()].sort((a,b)=>a-b),ids)
    for(const room of city.rooms.values()){
      const r=copia(room),cerca=paredes(r),{puntos,topes}=recorrido(r)
      // En el Bonillo solo se recorre el espacio de público hasta la barra.
      assert.ok(puntos.length>(r.id===districtRooms.bonillo?88:500),r.name)
      for(const [u,v,deck] of [...puntos,...topes]){
        const y=r.level?r.level(u,v,deck):0
        for(const h of alturas){
          const d=cerca(u,v,y+h)
          if(d<.1)assert.fail(`${r.name}: pared a ${d.toFixed(3)} m en ${u.toFixed(2)}, ${v.toFixed(2)}, altura ${(y+h).toFixed(2)}`)
        }
      }
      // Las entradas, las llegadas directas y cada salida se alcanzan a pie.
      const llegadas=[r.entry,...r.doors.map(d=>d[4]).filter(Boolean),...Object.values(r.arrivals||{})]
      for(const [u,v,,,deck=0] of llegadas){
        r.deck=deck
        assert.ok(!r.blocked(...r.point(u,v)),r.name+' · llegada '+[u,v,deck])
        assert.ok(puntos.some(p=>Math.hypot(p[0]-u,p[1]-v)<.4 && Math.abs(p[2]-deck)<1),r.name+' · sin paso '+[u,v,deck])
      }
      for(let i=0;i<(r.exitLabels?.length||0);i++)
        assert.ok(puntos.some(p=>r.exitAt(...p)===i),r.name+' · '+r.exitLabels[i])
      if(r.action){
        const state=r.start?.(0)
        assert.ok(puntos.some(p=>r.action(state,...p)),r.name+' · acción')
      }
    }
  })
}
