import { contorno } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { mix } from './math.js'

// La calle se estrecha al norte de Minero y se abre en Padre Santaella.
// Intersecar el tirante con cada pared a su altura, incluidos los pisos
// retirados respecto de la planta baja. Las bocacalles quedan a cielo abierto.
function apoyo({city,p,a,y},v,h,s){
  const [x,z]=p(0,v),c=Math.cos(a),r=Math.sin(a)
  let distancia=8.77
  for(const b of city.blocks.scan(x-9,z-9,x+9,z+9)){
    const base=b.datum?city.land.base(...b.datum):city.land.base(b.cx,b.cz)
    if(base+b.height<y+h+.067 || base+b.minHeight>y+h-.067)continue
    const medir=puntos=>{
      let u,t
      for(let i=0;i<=puntos.length;i++){
        const [l,d]=puntos[i%puntos.length],q=(l-x)*c+(d-z)*r,f=(d-z)*c-(l-x)*r
        if(i && (f>0)!==(t>0)){
          const k=s*mix(u,q,t/(t-f))
          if(k>2.42 && k<distancia)distancia=k
        }
        u=q
        t=f
      }
    }
    medir(contorno(b))
    if(b.miradorReyes)medir(b.miradorReyes)
  }
  return distancia<8.76?distancia*s:null
}

const cable=0x5c5b55,lona=0xfff9f0
function paño(m,a,b,s){
  // La pendiente de la lona acompaña la calle. Cuatro puntos tensados
  // y una pequeña flecha en cada borde evitan que parezca una cubierta rígida.
  const punto=(u,v)=>{
    const y=mix(a.y,b.y,v),l=mix(a.l,b.l,v),r=mix(a.r,b.r,v)
    const x=mix((l+r)*.5+s*.099,s<0?l+.601:r-.601,u)
    const onda=v*(1-v)
    return [x-s*onda*(u-.5)*.371,y-.227*u*(1-u)-.427*onda,mix(a.z,b.z,v)+(.5-v)*(.112+.328*u*(1-u))]
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const u=i/4,v=j/4,l=s<0?u:u+.25,r=s<0?u+.25:u
    m.quad(punto(l,v),punto(r,v),punto(r,v+.25),punto(l,v+.25),
      lona,M.cloth,[u,v,u+.25,v+.25])
    if(i===3 || i===0){
      const borde=i?1:0
      m.tube(punto(borde,v),punto(borde,v+.25),.013,.013,0xd3cfc6,M.cloth,4,false)
    }
  }
}

export function entoldado(site,inicio,fin){
  const {m,world,h}=site
  const n=Math.max(1,Math.round((fin-inicio)/4.617))
  let anterior
  for(let i=0;i<=n;i++){
    const z=mix(inicio,fin,i/n),y=h(0,z)+6.71
    const l=apoyo(site,z,y,-1),r=apoyo(site,z,y,1)
    if(l==null || r==null){anterior=null;continue}
    const actual={l,r,y,z}
    for(const x of [l,r]){
      const s=Math.sign(x)
      m.box(x-.04*s,y,z,.135,.202,.176,cable,M.metal)
      m.box(x-.106*s,y,z,.166,.064,.067,cable,M.metal)
    }
    if(world.entoldado || i%3===0)m.tube([l,y,z],[r,y,z],.012,.012,cable,M.metal,4,false)
    if(anterior && world.entoldado)for(const s of [-1,1])paño(m,anterior,actual,s)
    anterior=actual
  }
}
