import { clamp, mix, smooth, nearest } from './math.js'
import { sidewalk } from './aceras.js'

// The Andarax is channelled through the eastern plain. Sample its centre
// once per metre of northing, preserving gaps in incomplete exports.
const north=-4700,south=2490

// El eje de la corriente serpentea entre las dos motas. Donde queda
// descentrado, ajustar la sección de obra a las vías de ambas márgenes.
// Desplazamientos en metros al este para la cartografía incluida.
const tramos=[
  [-2780,0],[-2590,5],[-2448,9],[-2380,14],[-2250,18],[-2100,24],
  [-1930,30],[-1750,34],[-1640,32],[-1480,26],[-1344,26],[-1220,17],[-1130,13],
  [-995,10],[-800,0],[-590,-6],[-328,-4],[20,0],
  [1120,0],[1300,-6],[1400,-14],[1520,-21],[1810,-28],[2040,-32],
  [2230,-29],[2380,-19],[2491,-13]
]

export class Channel {
  constructor(lines,survey=false){
    this.survey=survey
    this.east=new Float32Array(south-north+1)
    this.top=south;this.bottom=north
    for(const line of lines||[])for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i]
      const length=b[1]-a[1]
      if(Math.abs(length)<.001 || Math.abs((b[0]-a[0])/length)>4)continue
      const start=Math.max(north,Math.ceil(Math.min(a[1],b[1])))
      const end=Math.min(south,Math.floor(Math.max(a[1],b[1])))
      for(let z=start;z<=end;z++){
        const x=mix(a[0],b[0],(z-a[1])/length)
        if(x<2560 || x>4850)continue
        this.east[z-north]=x
        this.top=Math.min(this.top,z)
        this.bottom=Math.max(this.bottom,z)
      }
    }
    let previous=0
    for(let i=0;i<this.east.length;i++){
      if(this.east[i]===0)continue
      if(previous && i-previous<54 && Math.abs(this.east[previous]-this.east[i])<76) {
        for(let j=previous+1;j<i;j++)this.east[j]=mix(this.east[previous],this.east[i],(j-previous)/(i-previous))
      }
      previous=i
    }
    if(survey)for(let i=1;i<tramos.length;i++){
      const [a,u]=tramos[i-1],[b,v]=tramos[i]
      for(let z=a;z<b;z++)if(this.east[z-north])this.east[z-north]+=mix(u,v,(z-a)/(b-a))
    }
    this.outlines=[]
    let left=[],right=[]
    for(let z=this.top;z<=this.bottom+8;z+=8){
      const x=this.center(z),r=this.radius(z)
      if(!x){
        if(left.length>1)this.outlines.push(left.concat(right.reverse()))
        left=[];right=[]
      }else{
        left.push([x-r,z]);right.push([x+r,z])
      }
    }
  }
  center(z){
    if(z<this.top || z>this.bottom)return 0
    const i=Math.floor(z)-north
    const a=this.east[i],b=this.east[i+1]
    return a && b?mix(a,b,z-Math.floor(z)):a
  }
  radius(z){
    const viator=this.survey?21.34*smooth(222,76,Math.abs(z+4507)):0
    return 54+viator+6*smooth(-1650,-300,z)+(this.survey?5:12)*smooth(1840,2120,z)
  }
  edge(x,z){
    if(x<2080 || x>5260)return Infinity
    const u=this.center(z)
    return u?Math.abs(x-u)-this.radius(z):Infinity
  }
  lift(x,z,h){
    const e=this.edge(x,z)
    if(e>185)return h
    // Damp the slopes of the approach roads. The drivable surface continues
    // over the lowered terrain all the way from one abutment to the other.
    const delta=clamp(4.09-h*.22,0,3.8)*smooth(this.top,this.top+98,z)*smooth(this.bottom,this.bottom-127,z)
    return h+delta*(1-smooth(5,185,e))
  }
  bed(x,z,h){
    const e=this.edge(x,z)
    if(e>0)return h
    const lado=x<this.center(z)?0:1
    const rampas=this.rampas?.[lado]
    const i=Math.floor(z)-north
    const vado=rampas?mix(rampas[i],rampas[i+1]||0,z-Math.floor(z)):0
    const r=1-smooth(-8-vado,0,e)
    const cut=Math.min(h-.22,5.641)*smooth(this.top,this.top+98,z)*smooth(this.bottom,this.bottom-39,z)
    const natural=h-cut*r
    if(!this.firme)return natural
    // Conservar la cota exacta de la mota. La transición gradual
    // evita un resalto donde el camino se incorpora a la carretera.
    const destino=this.firme.height(x,z,natural)
    const pendiente=clamp(-e/14.24,0,1)
    return mix(natural,destino,pendiente)
  }
  // En la cartografía solo cruzan por encima las vías con tablero.
  // El resto discurre por el lecho. Ensanchar el talud en la margen
  // por la que entra cada pista, sin tocar la vía del lado opuesto.
  *separarPasos(net){
    if(this.top>this.bottom)return
    this.rampas=[new Float32Array(this.east.length),new Float32Array(this.east.length)]
    this.pistas=[]
    for(const e of net.edges){
      if(e.id%4096===0)yield
      if(Math.max(e.a[0],e.b[0])<2350 || Math.min(e.a[0],e.b[0])>5050)continue
      const {road}=e
      if(road.bridge || !this.survey && road.hw!=='track'){
        e.puente=true
        continue
      }
      if(road.hw!=='track' && road.hw!=='service')continue
      const n=Math.max(1,Math.ceil(e.len/4))
      for(let j=0;j<=n;j++){
        const x=mix(e.a[0],e.b[0],j/n),z=mix(e.a[1],e.b[1],j/n)
        const d=this.edge(x,z)
        if(d>3.75)continue
        if(!e.vado)this.pistas.push(e)
        e.vado=true
        if(d< -3.2)continue
        const margen=this.rampas[x<this.center(z)?0:1]
        for(let k=Math.max(north,Math.ceil(z-52));k<=Math.min(south,z+52);k++){
          margen[k-north]=Math.max(margen[k-north],31*smooth(52,12,Math.abs(z-k)))
        }
      }
    }
  }
}

// Reservar el gálibo de los pasos inferiores antes de suavizar la
// rasante, incluso al atravesar un estribo junto a la mota.
export function rasanteVado(city,x,z){
  let cota=city.land.height(x,z)
  for(const e of city.net.grid.cell(x,z))if(e.puente){
    const p=nearest(x,z,e.a,e.b)
    const d=p.d-e.road.width*.5-sidewalk(e.road)
    if(d<18)cota=Math.min(cota,city.land.base(p.x,p.z)-5.29+.126*Math.max(0,d-3.1))
  }
  return cota
}

// Las dos alturas pueden compartir la misma X y Z. Al llegar desde el
// mapa se elige el tablero. En movimiento se conserva el nivel de entrada.
export function pasoCerrado(city,x,z,y){
  const alto=city.land.base(x,z)
  let arriba=false,abajo=false
  for(const e of city.net.grid.cell(x,z))if(e.puente || e.vado){
    const d=nearest(x,z,e.a,e.b).d-e.road.width*.5
    if(e.puente && d<sidewalk(e.road)+.48)arriba=true
    if(e.vado && d<2.02)abajo=true
  }
  if(y<alto-1.52)return arriba && !abajo
  return abajo && !arriba && y-cotaPista(city.land,x,z)>1.52
}

export function distintoNivel(city,a,b){
  return Math.abs(a.y-b.y)>2.68 && a.x>2080 && a.x<5260 &&
    city?.land?.channel?.edge(a.x,a.z)<0
}

export function sueloVado(city,x,z,y){
  const {land}=city,rio=land.channel
  if(!rio?.rampas || rio.edge(x,z)>6)return
  let d=Infinity
  for(const e of city.net.grid.cell(x,z)){
    if(!e.vado && !e.puente)continue
    const delta=nearest(x,z,e.a,e.b).d-e.road.width*.5
    if(e.puente && delta<sidewalk(e.road)+.48 && !(y<land.base(x,z)-1.52))return
    if(e.vado)d=Math.min(d,delta)
  }
  if(d<2.64)return cotaPista(land,x,z)-mix(.027,.1,smooth(0,.71,d))
}

export function cotaPista(land,x,z){
  const d=land.channel.edge(x,z)
  if(d>=6)return land.base(x,z)
  if(d<=2)return land.triangleHeight(x,z)
  return mix(land.triangleHeight(x,z),land.base(x,z),smooth(2,6,d))
}
