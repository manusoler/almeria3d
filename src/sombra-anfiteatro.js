import { M } from './mesh.js'
import { along, distance } from './math.js'
import { paving, ribbon } from './suelo.js'
import { losaRambla } from './ejes-centro.js'

// Pares de extremos de las vigas. La galería hace una media vuelta
// por detrás de las gradas y continúa, recta, hasta San Juan Bosco.
const vuelta=[
  [-25.84,-72.18,-27.52,-75.66],[-21.08,-73.25,-22.67,-78.07],[-16.12,-74.32,-17.31,-79.6],
  [-11.59,-74.78,-11.79,-80.16],[-7.04,-74.43,-6.24,-79.72],[-2.59,-73.36,-.86,-78.31],
  [1.50,-71.35,4.18,-75.97],[5.23,-68.72,8.71,-72.77],[8.42,-65.49,12.61,-68.82],
  [11.31,-62.04,15.83,-64.06],[12.94,-57.25,18.11,-58.79],[13.97,-52.66,19.38,-53.19],
  [14.15,-47.96,19.59,-47.45],[13.45,-43.3,18.72,-41.78],[11.88,-38.85,16.82,-36.36],
  [9.2,-34.31,13.56,-30.84],[7.51,-32.47,11.63,-28.73]
]
const paso=[
  [6.083,-28.439,10.881,-27.91],[7.48,-21.29,12.22,-23.92],[8.77,-12.52,13.68,-15.44],
  [9.77,-5.69,14.73,-7.4],[10.61,2.4,15.64,1.255],[11,7.89,16.01,7.63],
  [11.52,16.67,16.5,16.56],[11.63,22.47,16.52,20.83],[11.297,29.3,16.24,29.3],
  [10.923,36.64,15.85,36.64],[10.545,43.97,15.448,43.97],[10.168,51.305,15.04,51.305],
  [9.791,58.64,14.643,58.64],[9.42,65.97,14.249,65.97],[9.08,72.2,13.95,72.44]
]

function cubierta(site,pares,metal,altura){
  const {m,h,city,prop,p,soffit}=site
  let prev
  for(const [x,z,u,v] of pares){
    const y=altura+Math.max(h(x,z),h(u,v)),l=[x,z],r=[u,v]
    for(const [a,b] of [l,r]){
      const suelo=h(a,b),pos=p(a,b)
      if(!city.collision(...pos,.314) && !city.net.surface(...pos,.452)){
        prop(a,b,.149,y-suelo)
        m.post(a,suelo-.214,b,y-suelo+.265,.097,metal,M.metal,9)
        m.post(a,suelo-.19,b,.437,.159,0xe4c6a9,M.marble,8)
        m.post(a,y-.252,b,.216,.135,metal,M.metal,8)
      }
    }
    const punto=([x,z],y)=>[x,y,z]
    m.tube(punto(l,y),punto(r,y),.13,.13,metal,M.metal,6)
    if(prev){
      const a=prev.l,b=prev.r,k=prev.y
      for(const f of [.031,.472,.959])
        m.tube(punto(along(a,b,f),k+.077),punto(along(l,r,f),y+.077),.109,.109,metal,M.metal,6)
      const n=Math.ceil((distance(l,a)+distance(r,b))/.745)
      for(let j=0;j<n;j++){
        const f=(j+.5)/n,z=k+(y-k)*f+.205
        m.tube(punto(along(a,l,f),z),punto(along(b,r,f),z),.093,.093,0xded7c6,M.metal,4)
      }
      const c=along(a,b,.5),d=along(l,r,.5)
      soffit(...along(c,d,.5),distance(l,r),distance(c,d),Math.min(y,k)-.128,Math.atan2(v-z,u-x))
    }
    prev={l,r,y}
  }
}

export function sombraGradas(site){
  // Escotar el suelo hasta el trasdós de las gradas para conservar
  // el cuenco hundido y las dos escaleras del plano incluidas en él.
  const camino=[[-15.948,-34],[-17.92,-36.404],[-21.174,-50.5],[-18.79,-50.9],[-19.45,-56.15]]
  for(let i=1;i<=16;i++){
    const t=-.118+i*1.031/16
    camino.push([-16.54+25.35*Math.sin(t),-30.89-25.35*Math.cos(t)])
  }
  camino.push([-.67,-43.16],[1.56,-39.43],[-10.15,-34],[18.311,-34],[20.94,-45.42],[19.63,-58.84],
    [13.52,-73.65],[1.774,-88.735],[-12.548,-90.31],[-30.385,-82.469],[-24.708,-62.132],[-19.621,-42.33])
  paving(site,camino,0xdbbca2,M.tile,losaRambla,3.98,[],1.396)
  for(const lado of [0,2])ribbon(site,vuelta.map(q=>q.slice(lado,lado+2)),.38,0xf4e7d0,M.marble,losaRambla+.016)
  cubierta(site,vuelta,0xa34b38,3.213)
}

export function sombraCalistenia(site){
  cubierta(site,paso,0x69746d,3.718)
}
