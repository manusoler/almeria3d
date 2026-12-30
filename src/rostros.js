import { mix, clamp, smooth, unit, diff, cross, random, pose, TAU } from './math.js'
import { M, Mesh, STRIDE, rgb, tint } from './mesh.js'
import { interp, patch } from './surface.js'
import { portraits, topology } from './rostros-plan.js'

// Ten bytes per vertex in the source. Keep all deformations local to the
// agent's head before applying its neck, body and world transforms.
const unpack=s=>{
  const data=Uint8Array.from(atob(s),x=>x.charCodeAt(0))
  return new DataView(data.buffer)
}
const tri=unpack(topology)
const rim=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
const upperLid=[[33,246,161,160,159,158,157,173,133],[263,466,388,387,386,385,384,398,362]]
const lowerLid=[[33,7,163,144,145,153,154,155,133],[263,249,390,373,374,380,381,382,362]]
const upperLip=[78,191,80,81,82,13,312,311,310,415,308]
const lowerLip=[78,95,88,178,87,14,317,402,318,324,308]

function front(m,id) {
  const values=unpack(portraits[id])
  const coords=[],normals=[],uv=[],faces=[]
  for(let i=0;i<468;i++){
    const j=i*10
    coords.push([0,2,4].map(o=>values.getInt16(j+o,true)*.0001))
    normals.push([0,0,0])
    const q=[6,8].map(o=>values.getUint16(j+o,true)/65535)
    // Keep the edge of the cheek on the skin side of the silhouette.
    const inset=smooth(.04,.067,Math.abs(coords[i][0]))*smooth(-.02,.024,coords[i][1])*(1-smooth(.067,.093,coords[i][1]))
    q[0]+=Math.sign(coords[i][0])*inset*(id===0?.011:id<10?.006:.008)
    uv.push(q)
  }
  for(let j=0;j<tri.byteLength;j+=6){
    const a=tri.getUint16(j,true),b=tri.getUint16(j+2,true),c=tri.getUint16(j+4,true)
    const n=cross(diff(coords[b],coords[a]),diff(coords[c],coords[a]))
    for(const k of [a,b,c]){
      const normal=normals[k]
      for(let d=0;d<3;d++)normal[d]+=n[d]
    }
    faces.push(a,b,c)
  }
  const mat=id===0?M.portrait:id<10?M.neighbor:id<14?M.portraitB:M.portraitC
  for(let i=0;i<coords.length;i++)m.vertex(coords[i],unit(normals[i]),0xffffff,mat,...uv[i])
  for(let i=0;i<faces.length;i+=3)m.index(faces[i],faces[i+1],faces[i+2])
  return {coords,normals:normals.map(unit),uv,mat}
}

const rear=[
  // First outline of the cranium at the hairline, and rear profile.
  // Local coordinates in millimetres. Each row moves down on both sides.
  [0,170,-81,0,208,-2],[21,169,-78,24,206,-3],[41,164,-69,45,199,-4],
  [58,154,-55,61,187,-3],[66,141,-44,71,166,0],[70,121,-37,76,138,3],
  [72,101,-26,79,111,8],[73,84,-17,79,89,9],[73,68,-11,78,67,11],
  [72,51,-11,75,47,14],[69,32,-13,70,26,10],[64,14,-16,64,10,7],
  [58,1,-22,58,-1,4],[50,-8,-32,51,-7,0],[41,-14,-44,43,-11,-7],
  [31,-19,-54,34,-15,-15],[22,-21,-60,23,-17,-23],[12,-22,-64,12,-18,-27],
  [0,-23,-66,0,-18,-29]
]
const bearded=[0,1,2,4,5,13]
function cranium(m,f,id,skin,hair){
  const n=id===0?1:id<10?3:2
  const side=Math.abs(f.coords[454][0]-f.coords[234][0])/.137
  const scl=(f.uv[152][1]-f.uv[10][1])/(f.coords[10][1]-f.coords[152][1])
  const beard=bearded.includes(id)
  const pos=(i,t)=>{
    const l=Math.min(i,36-i),k=rim[i%36],p=f.coords[k]
    const [a,b,c,x,y,z]=rear[l],s=i>18?1:-1
    const u=[s*a*.001*side,b*.001,c*.001],v=[s*x*.001*side,y*.001,z*.001]
    if(t===0)return p
    if(t<=1)return p.map((a,j)=>mix(a,u[j],t))
    if(t<=2)return u.map((a,j)=>mix(a,v[j],t-1))
    const turn=(t-2)*Math.PI*.5
    return [v[0]*Math.cos(turn),mix(.085,v[1],Math.cos(turn)),v[2]+(.108-v[2])*Math.sin(turn)]
  }
  const rings=[0,.41,1,1.53,2,2.185,2.4,2.58,2.751,2.89,3]
  for(let j=1;j<rings.length;j++){
    const first=m.n,t0=rings[j-1],t1=rings[j]
    for(let i=0;i<=36;i++){
      const l=Math.min(i,36-i),k=rim[i%36]
      const a=pos(i,0)
      for(const t of [t0,t1]){
        const p=pos(i,t)
        const normal=unit([p[0],(p[1]-.086)*.74,p[2]-.01])
        const from=f.normals[k]
        const nn=t<1?unit(normal.map((v,d)=>mix(from[d],v,t))):normal
        if(t1<=1){
          const d=f.uv[k]
          const inset=l<6?.026:l<11?.014:.009
          const u=d[0]-clamp((p[0]-a[0])*scl,-inset/n,inset/n)
          const v=d[1]+clamp((a[1]-p[1])*scl,-.09/n,.012/n)
          m.vertex(p,nn,0xffffff,f.mat,u,v,1-.072*t)
        }else{
          const rear=smooth(.008,.066,p[2])
          const fade=smooth(.047-rear*.036,.105-rear*.061,p[1])
          const chin=beard?(1-smooth(.012,.036,p[1]))*(1-smooth(-.027,.007,p[2]))*.71:0
          const color=rgb(skin).map((v,j)=>mix(v,rgb(hair)[j],Math.max(fade,chin)))
          m.vertex(p,nn,color,M.skin,i/36,t/3,.74+.21*smooth(.018,.056,p[1]))
        }
      }
      if(i){
        const q=first+2*i
        m.index(q-2,q-1,q)
        m.index(q-1,q+1,q)
      }
    }
  }
  return side
}
function ear(m,s,side,skin,large){
  const width=large?.0167:.0141
  const X=s*.073*side
  m.at(pose(X,.066,-.006,s*1.183,.173,-.081*s),()=>{
    const k=large?1.1:1
    const warm=rgb(skin).map((v,i)=>v*[.808,.782,.813][i])
    m.ellipsoid(0,.002,0,width,.03*k,.0097,warm,M.skin,16,9)
    m.ellipsoid(-.001*s,-.019*k,-.004,.008,.01,.006,warm,M.skin,10,7)
    m.ellipsoid(.002*s,.003,-.009,width*.64,.018*k,.0019,tint(warm,.69),M.skin,12,8)
    const arc=(t,r,d)=>[s*(r*Math.cos(t)*(1+.19*Math.sin(t))+.003*Math.sin(t)),.003+.024*k*Math.sin(t),d]
    for(let j=0;j<19;j++){
      const t=TAU*j/21-.92,t1=TAU*(j+1)/21-.92
      m.tube(arc(t,width*.793,-.0069),arc(t1,width*.793,-.0069),.0025,.0025,warm,M.skin,6,false)
      if(j<9)m.tube(arc(t,width*.39,-.0103),arc(t1,width*.39,-.0103),.0018,.0018,tint(warm,.92),M.skin,6,false)
    }
    m.ellipsoid(-.004*s,-.003,-.012,.003,.006,.003,warm,M.skin,7,4)
  })
}

// La cámara de paseo ve la nuca de cerca. Los mechones siguen una curva
// desde las puntas hasta la coronilla, dentro de la malla fija de la cabeza.
function backHair(m,id,color){
  const loose=id===8
  // Altura, anchura, fondo y centro de cada sección, en metros.
  const sections=loose?[
    [-.166,.076,.008,.135],[-.103,.091,.022,.122],[-.032,.094,.035,.086],
    [.013,.093,.051,.07],[.079,.089,.057,.071],[.137,.079,.049,.062],[.195,.044,.036,.03]
  ]:[
    [-.165,.009,.006,.173],[-.108,.028,.017,.155],[-.048,.036,.023,.163],
    [.034,.045,.029,.153],[.084,.038,.03,.15],[.114,.024,.021,.131],[.124,.01,.012,.109]
  ]
  if(!loose)m.ellipsoid(0,.104,.123,.032,.024,.023,0x422a2c,M.cloth,16,8)
  patch(m,(u,v)=>{
    const a=TAU*u,t=1-v,y=mix(sections[0][0],sections.at(-1)[0],v)
    const wave=Math.sin(9*a+4*t)+.64*Math.sin(16*a-5*t)
    const w=interp(sections,y,1)+.003*wave
    const d=interp(sections,y,2)+.002*wave
    const sway=.012*t*Math.sin(8*t+id)
    const ends=(.017*wave+.012*Math.sin(3*a))*t**6
    return [sway+Math.sin(a)*w,y+ends,interp(sections,y,3)+Math.cos(a)*d]
  },56,18,color,M.hair,false,(u,v)=>1+.113*Math.cos(9*TAU*u-4*v)+.075*Math.sin(16*TAU*u+5*v))
}

// Short fades, longer fringes, curls and ponytails share a scalp but
// follow different hairlines and different combing directions.
function haircut(m,id,side,hair,far=false,detail=false){
  const fringe=[1,7,12,13].includes(id),long=[3,6,8].includes(id),steep=id===2
  const wavy=[1,7,9,12,13].includes(id),crop=id===4
  const v=fringe?.007:long?.005:.001
  const h=[.22,.232,.21,.219,.209,.231,.223,.223,.222,.232,.217,.217,.231,.23,.222,.219][id]
  const wave=fringe?.0036:steep?.001:.0018
  const rng=random((id+1)*31319)
  const point=(a,t,d=0)=>{
    const sa=Math.sin(a),ca=Math.cos(a)
    const uf=.5*(ca+1)
    const swept=id===0?-.75:id===10?.566:id===5?1.15:id===9?.95:id===14?.79:id===15?-.54:wavy?.119:.258
    const irregular=wave*(Math.sin(a*9+id+.86*t)+.602*Math.sin(a*17-4*t)+.397*Math.sin(a*43+t*11))
    const y0=ca>0?mix(.093,steep?.187:id===12?.145:fringe?.14:id===10?.161:id===11?.155:id===0?.166:.153,smooth(.03,.864,ca)):
      mix(.093,long?-.015:.013,smooth(.043,.677,-ca))
    const line=y0+irregular+sa*.007*swept
    const b=Math.sin(t*Math.PI*.5),q=Math.cos(t*Math.PI*.5)
    const k=1.0-b
    const taper=long?1:smooth(.013,.079,line*k+h*b)
    const w=(.0796*side+v+d+irregular*.577)*(.693+.307*taper)
    const x=sa*w*Math.sqrt(Math.max(0,1-Math.pow(b,ca<.1?3.5:2.31)))+swept*(.014*b+.005*Math.sin(Math.PI*t))
    const reach=ca>0?.097:.104
    const z=.01-ca*(reach+v*1.83+d+irregular-(ca<0?.044*(1-taper):0))*Math.sqrt(Math.max(0,1-Math.pow(b,ca>0?1.82:3.71)))-.012*b
    const y=line*k+(h+d)*b+.5*wave*Math.sin(16*a)*q*b+.008*swept*sa*uf*q*b
    return [x,y,z]
  }
  const rings=far?4:detail?15:9,segs=far?12:detail?57:29
  let base=m.n
  for(let i=0;i<=segs;i++){
    const a=TAU*i/segs,fade=!long&&!fringe&&!crop
    for(let j=0;j<=rings;j++){
      const t=j/rings,p=point(a,t)
      const n=unit([p[0],p[1]-.118,p[2]])
      const col=tint(hair,(fade?1+.57*(1-smooth(.047,.43,t)):1)*(.974+Math.cos(31*a)*.062))
      m.vertex(p,n,col,M.hair,a/TAU+.04*t,t)
      if(i && j){
        const k=base+i*(rings+1)+j,l=k-rings-1
        m.index(k,l,k-1)
        if(j<rings)m.index(k-1,l,l-1)
      }
    }
  }
  if(far){
    if(long)m.ellipsoid(0,.034,.106,.056,.132,.045,hair,M.hair,7,5)
    return
  }
  if(long){
    m.ellipsoid(0,.064,.076,.084,.096,.053,hair,M.hair,18,9)
    if(detail)backHair(m,id,hair)
    else if(id===8)for(const k of [-1,1])m.ellipsoid(k*.071,.017,.041,.035,.149,.061,hair,M.hair,12,8)
    else {
      m.ellipsoid(0,.102,.107,.041,.043,.039,0x542a24,M.cloth,12,7)
      m.ellipsoid(0,.016,.144,.045,.112,.031,hair,M.hair,14,9)
    }
  }
  if(crop)return
  // Arched layered ribbons over the crown. Each lock has a distinct
  // highlight, and tapers to a point where it leaves the hairline.
  const locks=detail?146:41
  for(let i=0;i<locks;i++){
    const a=(i<locks*.68?(rng()-.5)*2.59:rng()*TAU)
    const start=rng()**2*.46,fly=(wavy?.009:.004)*rng()
    const sweep=(id===0?-.517:id===10?.493:id===13?.238:id===14?.746:id===15?-.459:long?.337:.051)+(rng()-.5)*(wavy?.99:.29)
    const bangs=(fringe||id===11) && Math.cos(a)>.58
    const col=tint(hair,.882+rng()*.406),tip=bangs?(.002+(id===13?.018:.007)*rng()):rng()*.004
    const radius=.014+.052*rng()
    const length=.33+rng()*.58
    const k=m.n
    for(let j=0;j<=5;j++){
      const t=j/5,amt=Math.min(.99,start+length*t),r=radius*(.066+Math.sin(Math.PI*t)**.54)
      const angle=a+sweep*t+(wavy?.141:.035)*Math.cos(5.2*t+a*7.7)
      for(const s of [-1,0,1]){
        const p=point(angle+r*s,amt,.001+fly*Math.sin(t*Math.PI)+(s===0?.0015:-.0014))
        p[1]-=tip*(1-smooth(.032,.39,t))*(1-smooth(.01,.26,start))
        const n=unit([p[0]+s*.008,p[1]-.107,p[2]])
        m.vertex(p,n,col,M.hair,(angle+r*s)/TAU+.04*amt,amt)
        if(j&&s!==-1){
          const l=k+3*j+s+1
          m.index(l,l-1,l-3);m.index(l-1,l-4,l-3)
        }
      }
    }
  }
}

function spectacles(m,id){
  const black=0x171820
  if(id===11){
    m.tube([-.009,.097,-.101],[.009,.097,-.101],.0021,.0021,black,M.plain,6)
    for(const s of [-1,1]){
      const points=[[.008,.102],[.012,.104],[.052,.106],[.064,.105],[.065,.102],[.059,.078],[.055,.075],[.015,.075],[.011,.078],[.007,.099],[.008,.102]]
      const p=([x,y])=>[x*s,y,-.101+Math.pow(x/.065,2)*.012]
      for(let j=1;j<points.length;j++)m.tube(p(points[j-1]),p(points[j]),.0015,.0015,black,M.plain,6)
      m.tube(p(points[3]),[s*.072,.101,-.041],.0032,.0027,black,M.plain,6)
      m.tube([s*.072,.101,-.041],[s*.076,.09,0],.0027,.0021,black,M.plain,6)
      m.box(s*.064,.102,-.087,.006,.0032,.004,0x8c939a,M.metal)
    }
  }
  if(id===12){
    m.at(pose(0,.216,-.063,0,.79),()=>{
      m.box(0,.003,0,.025,.0045,.006,black,M.metal)
      for(const s of [-1,1]){
        m.ellipsoid(s*.037,0,.001,.036,.0233,.006,black,M.metal,16,6)
        m.ellipsoid(s*.037,0,-.001,.0343,.0216,.008,0x18b9dd,M.glass,16,6)
        m.tube([s*.069,.006,0],[s*.083,.018,.093],.0037,.0029,black,M.metal,6)
      }
    })
  }
}

// Guardar solo la altura y el fondo de los puntos que pueden moverse.
// Conservar las coordenadas originales para volver a la cara en reposo
// después de un parpadeo o de una frase sin acumular redondeos.
function expresion(coords){
  const eyelids=new Map()
  for(let eye=0;eye<2;eye++){
    for(let i=1;i<8;i++){
      const a=upperLid[eye][i],b=lowerLid[eye][i]
      const close=(coords[b][1]-coords[a][1])*.991
      eyelids.set(a,.788*close)
      eyelids.set(b,-.212*close)
    }
  }
  const puntos=[]
  for(let i=0;i<coords.length;i++){
    const [x,y,z]=coords[i]
    const below=smooth(-.004,.012,coords[13][1]-y)
    const dy=eyelids.get(i)||0
    let w=below*(1-smooth(.029,.069,Math.abs(x)))*(1-smooth(-.046,-.032,z))
    if(upperLip.includes(i))w=-.106
    else if(lowerLip.includes(i))w=1-smooth(.006,.026,Math.abs(x))
    if(dy || w)puntos.push(i*(STRIDE/4)+1,y,z,dy,Math.fround(w))
  }
  return new Float64Array(puntos)
}

function morph(m,data,id,renderer){
  const basic=renderer.upload(m)
  const puntos=expresion(data.coords)
  let changed=null,blink=-1,open=-1,grupos
  const animated=(time,speaking=0)=>{
    if(!renderer.update)return basic
    const clock=time+id*.512
    const t=(clock%5.337+5.337)%5.337
    const close=Math.min(Math.abs(t-1.621),Math.abs(t-4.815),id%3===0?Math.abs(t-2.057):1)
    const b=Math.round((1-smooth(.021,.11,close))*11)
    let j=0
    if(speaking){
      const vowel=.275+.48*Math.sin(20.37*time+id)+.313*Math.sin(32.69*time)+.22*Math.sin(7.7*time)
      j=Math.round(speaking*clamp(vowel,0,1)*18)
    }
    if(!b && !j)return basic
    if(blink!==b || open!==j){
      const amount=.0087*j/18
      for(let i=0;i<puntos.length;i+=5){
        const k=puntos[i],dy=puntos[i+3],w=puntos[i+4]
        m.floats[k]=puntos[i+1]+dy*b/11-amount*w
        m.floats[k+1]=puntos[i+2]+amount*w*.36-Math.abs(dy)*b*.021
      }
      if(!changed)changed=renderer.upload(m,true)
      else if(renderer.updateVertices){
        if(!grupos && renderer.vertexGroups){
          const moviles=new Uint8Array(m.n)
          for(let i=0;i<puntos.length;i+=5)moviles[(puntos[i]-1)/(STRIDE/4)]=1
          grupos=renderer.vertexGroups(m,i=>moviles[i])
        }
        renderer.updateVertices(changed,m,grupos)
      }else renderer.update(changed,m)
      blink=b;open=j
    }
    return changed
  }
  return {basic,animated}
}

export function sculpt(renderer,id,skin,hair,detail){
  const mask=new Mesh(512)
  const face=front(mask,id)
  const back=new Mesh(4096)
  const side=cranium(back,face,id,skin,hair)
  for(const s of [-1,1])ear(back,s,side,skin,id===10 || id===12)
  haircut(back,id,side,hair,false,detail)
  spectacles(back,id)
  const cap=renderer.upload(back)
  return {...morph(mask,face,id,renderer),cap}
}

// Preserve each portrait's own hairline and facial proportions at street
// scale. Reduce the mask to three rings and skip the moving eyelids.
const simpleFaces=new Map()
export function distantHead(m,id,skin,hair){
  if(!simpleFaces.has(id))simpleFaces.set(id,front(new Mesh(512),id))
  const f=simpleFaces.get(id),n=18
  const side=Math.abs(f.coords[454][0]-f.coords[234][0])/.137
  const base=m.n,tip=f.coords[1]
  m.vertex(tip,[0,0,-1],0xffffff,f.mat,...f.uv[1])
  for(const [j,t] of [.341,.763,1].entries()){
    for(let i=0;i<n;i++){
      const k=rim[i*2]
      const p=tip.map((v,l)=>mix(v,f.coords[k][l],l===2?.18+t**2.88*.82:t))
      const uv=f.uv[1].map((v,l)=>mix(v,f.uv[k][l],t))
      const normal=unit([p[0],(p[1]-.072)*.491,p[2]])
      const a=m.vertex(p,normal,0xffffff,f.mat,...uv),b=a+1-(i===n-1?n:0)
      if(!j)m.index(base,b,a)
      else{m.index(a-n,b,a);m.index(a-n,b-n,b)}
    }
  }
  for(const [j,t] of [0,1,2,3].entries()){
    for(let i=0;i<n;i++){
      const l=Math.min(i,n-i)*2
      const [x,y,z,u,v,w]=rear[l],s=i>n/2?1:-1
      const p=t===0?f.coords[rim[i*2]]:t===1?[s*x*.001*side,y*.001,z*.001]:
        t===2?[s*u*.001*side,v*.001,w*.001]:[0,.085,.108]
      const normal=unit([p[0],(p[1]-.086)*.74,p[2]-.01])
      const dark=l<8 || t>1 && l<12 || (bearded.includes(id) && l>11 && t===0)
      const a=m.vertex(p,normal,dark?hair:skin,dark?M.hair:M.skin,i/n,t/3)
      const b=a+1-(i===n-1?n:0)
      if(!j)continue
      m.index(a-n,a,b-n)
      if(j<3)m.index(a,b,b-n)
    }
  }
  haircut(m,id,side,hair,true)
}
