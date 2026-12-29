import { M, UP, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { distance, offset, pose, random, TAU } from './math.js'
import { alongBeach, promenadeOrigin, promenadeV } from './carmen-plan.js'
import { promenade } from './paseantes.js'
import { plant } from './landscape.js'
import { places } from './almeria.js'

const white=0xf7f3e8,limestone=0xe6d6c3,silver=0xb6b8b2,slate=0x46525a,blue=0x1682a5
const coral=0xc07869

// OSM shower and drinking water positions, measured along the path.
const wash=[[-928.6,19.6],[-912.6,18.9],[-867.8,16.9],[-826.1,15.1],[-781.3,13.2],[-722.9,10.6],
  [-678.1,8.7],[-596.5,7],[-551.6,6.1],[-485.4,6.5],[-408.4,6.6],[-308.1,5.9],[-263.3,6],[-167.1,6.1],
  [-136.8,6.2],[-63.1,6.3],[10.7,6.5],[51.4,6.5],[96.2,6.6],[162.9,8.1],[207.8,9.1],[286.5,12.3],
  [331.3,14.6],[555.2,14.7],[599.5,17.5],[691.9,23.5],[738,26.4],[830.6,32.4],[902.9,37.1],
  [1006.8,43.7],[1052.6,46.7]]
const fountains=[[-890.1,18.8],[-803.7,15],[-700.5,10.5],[-446.8,11.1],[-285.7,6.8],[-144.6,7.1],
  [-26.2,6.4],[73.8,7.5],[308.8,14.3],[866.6,36.5]]
export const palmeral=90.881,puntoBano=115.68,pasoColombine=169.592
export const accesses=[-940,-897.2,-831.8,-788.33,-704.11,-619.62,-574.3,-498.61,-431.55,-344.67,
  -287.86,-222.58,-151.505,-92.54,-59.13,4.935,57.85,palmeral,puntoBano,pasoColombine,201.95,257.52,291.91,324.889,358,
  409.7,480.7,549.52,575.292,597.84,650.14,696.54,733.37,802.19,834.242,898.617,979.84,1009.43,1048,1112.93]

export function beachBlock(world,start,end,draw,radius=0,range=511,light=.156,origin=promenadeOrigin){
  const city=world.city,land=city.land,m=new LandmarkMesh()
  const [x0,z0,turn]=origin,p=(u,v)=>offset(origin,u,v,turn)
  const y=(u,v)=>land.base(...p(u,v))
  const ground=(u,v)=>land.height(...p(u,v))-.094
  const loc=(u,v,h=0)=>[u,y(u,v)+h,v]
  const at=(u,v,yaw,fn)=>m.at(pose(u,ground(u,v),v,yaw),fn)
  const tree=(u,v,kind='palm',height=8.5,yaw=0)=>plant(city,...p(u,v),kind,height,turn+yaw)
  const prop=(u,v,r,h)=>city.prop('wall',...p(u,v),turn,r,h)
  const rect=(u,v,w,d,h,a=0)=>city.solid(...p(u,v),w,d,a+turn,h)
  const clear=(u,v,r)=>!city.collision(...p(u,v),r) && !city.net.surface(...p(u,v),r)
  const rng=random(Math.floor(start+8174+x0-1464))
  const contains=u=>u>=start && u<end
  const zone={city,land,m,p,y,ground,loc,at,tree,prop,rect,clear,start,end,rng,contains,turn}
  m.at(pose(x0,0,z0,turn),()=>draw(zone))
  const [x,z]=origin===promenadeOrigin?alongBeach((start+end)*.5):p((start+end)*.5,0)
  world.attachLandmark(x,z,m,radius||((end-start)*.5+17),range,light)
}

// Keep the centre of the red and cream zigzag band continuous, even where
// the alignment changes over a dropped kerb.
function promenadeTiles(zone){
  const {m,loc,start,end}=zone
  const tile=(u,d,t)=>loc(u,promenadeV(u)+d,t)
  const opening=u=>accesses.some(x=>Math.abs(u-x)<2.437)||wash.some(([x])=>Math.abs(u-x)<1.852)||
    fountains.some(([x])=>Math.abs(u-x)<1.395)||Math.abs(u+10)<8.88||u>372.7&&u<389.2
  for(let u=start;u<end;u++){
    const v=promenadeV(u),v1=promenadeV(u+1)
    const inner=u< -18?-1.446:u<182?-3.122:-1.873
    const band=(l,r,c,mat,dim,h=-.043)=>{
      m.quad(tile(u,r,h),tile(u+1,r,h),tile(u+1,l,h),tile(u,l,h),c,mat,[u/dim,l/dim,(u+1)/dim,r/dim],UP)
    }
    band(-7.153,-4.51,0xc17a6a,M.paving,3.2,-.067)
    band(-4.51,inner-.414,coral,M.paving,3.2,-.067)
    band(inner-.414,inner,limestone,M.marble,3.2)
    for(let d=inner;d<3.498;d+=1.619)band(d,Math.min(3.498,d+1.619),0xfffdfb,M.maritime,3.05)
    band(3.498,3.913,limestone,M.marble,3.1)
    band(3.913,4.662,coral,M.paving,3.2)
    if(opening(u+.5))continue
    const pt=(s,d,h)=>loc(u+s,(s?v1:v)+4.404+d,h)
    const a=pt(0,0,0),b=pt(1,0,0)
    const w=Math.hypot(1,v1-v)
    const dir=Math.atan(v1-v)
    const cap=(lo,hi,h,k,c,mat=M.marble)=>{
      m.quad(pt(0,lo,h),pt(1,lo,h),pt(1,hi,k),pt(0,hi,k),c,mat,[u*.84,0,(u+1)*.84,.522])
    }
    for(const d of [-1,1]){
      cap(.169*d,.169*d,-1.23,.519,0xc48e79,M.brick)
      cap(.254*d,.254*d,.491,.631,limestone)
      cap(.254*d,.169*d,.631,.681,white)
      if(opening(u+(d<0?-.5:1.5))){
        const s=d===1?1:0
        m.quad(pt(s,-.17,-.151),pt(s,.17,-.151),pt(s,.17,.673),pt(s,-.17,.673),limestone,M.marble)
      }
    }
    cap(-.17,.17,.681,.681,white)
    if(zone.clear(u+.5,(a[2]+b[2])*.5,.221)){
      zone.rect(u+.5,(a[2]+b[2])*.5,w+.013,.431,.68,dir)
    }
  }
}

export function shower(zone,x,z,index){
  const {m,ground,clear,prop,at}=zone
  if(!clear(x,z,.284))return
  const rng=zone.rng
  for(let i=0;i<5;i++){
    const point=(u,v)=>[u,ground(u,v)+.079,v]
    const a=z-2.833+i*1.022,b=a+1.018
    m.quad(point(x-1.566,b),point(x+1.566,b),point(x+1.566,a),point(x-1.566,a),coral,M.paving,[0,i*.32,.996,(i+1)*.32],UP)
  }
  at(x,z,0,()=>{
    m.post(0,-.116,0,.235,.588,limestone,M.marble,14)
    m.post(0,.104,0,2.351,.103,0xcbd6d6,M.chrome,9,.089)
    m.post(0,2.373,0,.136,.11,blue,M.metal,9)
    for(const d of [-1,1]){
      for(const h of [.593,2.267]){
        m.tube([0,h,0],[.462*d,h-.059,0],.042,.037,silver,M.chrome,7)
        m.post(d*.439,h-.1,0,.074,.107,slate,M.metal,10,.041)
      }
      m.ellipsoid(.103*d,1.193,0,.054,.053,.051,blue,M.metal,6,3)
      if(index%5===3 && d<0){
        for(let i=0;i<8;i++){
          const a=[d*.439+rng()*.114-.054,2.153,rng()*.129-.061]
          const b=[d*.636+rng()*.336,.083,rng()*.496-.247]
          m.tube(a,b,.006,.003,0xaccbd4,M.jet,4,false)
        }
      }
      m.box(d*.93,.126,0,.491,.037,.571,slate,M.metal)
      for(let j=0;j<7;j++)m.box(d*.93,.153,j*.077-.231,.463,.012,.014,silver,M.metal)
    }
  })
  prop(x,z,.159,2.47)
}

export function fountain(zone,x,z){
  const {m,at,clear,prop}=zone
  if(!clear(x,z,.319))return
  at(x,z,0,()=>{
    m.post(0,-.286,0,1.176,.176,0x24708a,M.metal,8,.139)
    m.post(0,.858,0,.172,.143,silver,M.metal,15,.337)
    m.post(0,1.026,0,.032,.347,white,M.marble,18)
    m.post(0,1.054,0,.022,.286,0x829ea1,M.metal,18)
    m.tube([0,1,.226],[0,1.162,.172],.039,.028,slate,M.chrome)
  })
  prop(x,z,.292,1.12)
}

function beachLight(zone,u,v){
  if(!zone.clear(u,v,.366))return
  const {prop,m,loc,city,p}=zone
  const base=loc(u,v,-.046),arm=1.417,height=8.638
  m.at(pose(...base),()=>{
    m.post(0,-.188,0,9.063,.138,0x848786,M.metal,8,.071)
    m.post(0,-.114,0,.881,.219,slate,M.metal,9,.169)
    for(let i=0;i<4;i++){
      const a=i*Math.PI*.5,c=Math.cos(a),s=Math.sin(a)
      m.tube([0,8.082,0],[c*1.294,8.683,s*1.294],.057,.042,silver,M.metal,6)
      m.ellipsoid(c*arm,height,s*arm,.443,.17,.43,white,M.lamp,8,4)
      m.ellipsoid(c*arm,8.729,s*arm,.478,.176,.463,slate,M.metal,8,4)
    }
  })
  // Una sola luz bajo el brazo que mira al mar deja sitio para los
  // postes siguientes incluso con el límite de cuatro luces de Fluido.
  city.fixture(p(u,v+arm),base[1]+height-.17,1.42)
  prop(u,v,.183,8.923)
}

function roadside(zone){
  const {m,tree,clear,prop,start,end,rng}=zone
  const inland=u=>u< -46?-5.56:u< -19?-5.35:u<186?-5.133:u<374?-6.137:-3.796
  for(let i=Math.ceil(start/8);i*8<end;i++){
    const u=i*8,v=promenadeV(u)+inland(u)
    if(!clear(u,v,.622))continue
    if(i%4===0){
      beachLight(zone,u,v)
      continue
    }
    tree(u,v,'palm',6.726+3.371*rng(),rng()*TAU)
    m.at(pose(...zone.loc(u,v,-.054)),()=>{
      m.box(0,-.023,0,1.469,.102,1.47,slate,M.metal)
      for(let j=-5;j<=5;++j)m.box(j*.126,.047,0,.074,.032,1.39,0x647071,M.metal)
    })
    if(i%4===1){
      const x=u+3.986,z=promenadeV(x)+inland(x)
      if(!clear(x,z,.377))continue
      m.at(pose(...zone.loc(x,z,-.038)),()=>{
        m.post(0,-.12,0,1.174,.357,0x23756e,M.metal,12,.344)
        m.post(0,1.061,0,.086,.36,silver,M.metal,12)
        m.post(0,1.143,0,.014,.261,0x161e23,M.rubber,12)
      })
      prop(x,z,.34,1.12)
    }
  }
}
function boardwalk(zone,x){
  const {m,ground}=zone,z=promenadeV(x)
  for(let i=0;i<14;i++){
    const a=z+3.842+i*.465,b=a+.461
    const pt=(u,v,h)=>[u,ground(u,v)+h,v]
    m.quad(pt(x-1.726,b,.113),pt(x+1.726,b,.113),pt(x+1.726,a,.113),pt(x-1.726,a,.113),coral,M.paving,[0,i*.147,1.022,(i+1)*.147],UP)
  }
  let end=z+10.365
  for(let i=0;i<109 && !zone.land.water(...zone.p(x,z+14+i*.205));i++){
    const a=z+10.365+i*.205,b=a+.203
    if(ground(x,b)<.39)break
    if(!zone.clear(x,b,.37)){
      // El ramal peatonal de la Falúa termina sobre la primera tabla.
      // No cortar la pasarela por el solape con el final de esa acera.
      const q=zone.p(x,b)
      if(x!==-59.13 || zone.city.collision(...q,.37) ||
        zone.city.net.surface(...q,.37)?.e.road.hw!=='footway')break
    }
    end=b
    const pt=(u,v)=>[u,ground(u,v)+.092,v]
    m.quad(pt(x-.946,b),pt(x+.946,b),pt(x+.946,a),pt(x-.946,a),tint(0xe6c398,.827+zone.rng()*.187),M.iroko,[0,0,3.2,.347],UP)
  }
  if(x>=-344.67 && x<=358){
    // Desde El Zapillo hasta el Auditorio se pisa la misma rasante
    // que dibujan las tablas. Incluye el embarque de El Palmeral.
    const add=(a,b,w,level)=>{
      const v=(a+b)*.5
      if(b>a)zone.city.addStep(...zone.p(x,v),w,b-a,zone.turn,level,(l,d)=>ground(x+l,v+d))
    }
    add(z+3.842,z+10.365,3.452,.113)
    add(z+10.365,end,1.892,.092)
  }
}

// En el plano aproximado el resto del paseo lo forma la vía peatonal
// del propio plano. Añadir sólo las pasarelas de los tramos visitables.
export function pasarelasPlaya(world,accesos){
  for(const u of accesos)beachBlock(world,u,u,zone=>boardwalk(zone,u),36,258)
}

function sections(site){
  promenadeTiles(site)
  roadside(site)
  wash.forEach(([u,v],i)=>{if(site.contains(u))shower(site,u,v,i)})
  for(const [u,v] of fountains)if(site.contains(u))fountain(site,u,v)
  for(const u of accesses)if(site.contains(u))boardwalk(site,u)
}

function strollers(city){
  const ground=(x,z)=>city.land.base(x,z)-.036
  for(const [start,end] of [[-926,-785],[-737,-632],[-563,-448],[-394,-298],[-227,-118],[-92,-5],
    [6,84],[97,158],[182,267],[276,358],[415,519],[624,690],[727,815],[911,1006],[1039,1101]]){
    const from=alongBeach(start,1.12),to=alongBeach(end,1.12)
    const length=distance(from,to),rng=random(714+start)
    const p=(from[0]+to[0])*.5,q=(from[1]+to[1])*.5
    const n=Math.floor(length/14)+2
    const group=Array.from({length:n},(_,i)=>[(i+rng()*.63)*length*2/n,1+(i+3)%7,1.05+rng()*.88])
    promenade(city,p,ground,q,Math.atan2(to[1]-from[1],to[0]-from[0]),length,1.122,group)
  }
}

export function* paseoMaritimo(world){
  const {city}=world
  for(let u=-951;u<1145;u+=147){
    beachBlock(world,u,Math.min(1145,u+147),sections)
    yield
  }
  strollers(city)
  city.entrances.set(4,{...places[4],p:alongBeach(-45.483,2.17),access:alongBeach(-103.41,1.353),
    face:alongBeach(-210,2),pitch:-.024,carAccess:alongBeach(28.647,-30.89)})
}
