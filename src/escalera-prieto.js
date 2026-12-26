import { M } from './mesh.js'
import { clamp, distance, heading, mix, offset, pose, random } from './math.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { macizoFlor, seto } from './jardineria-alcazaba.js'
import { fuentesJardin } from './fuentes-alcazaba.js'
import { planoJardin, planoLevante, planoVela } from './fortress-plan.js'

const losa=0xefdcc3,cal=0xffebce,teja=0xe6a57b,cesped=0x647643
const nivel=.05

// Dos escaleras separadas por un caz. La distancia a la primera
// tabica y el paso se usan tanto para la malla como para el apoyo.
// Tras la última tabica queda un rellano hasta el siguiente bancal.
function escalones(m,city,plano,t0,t1,ancho,n,acequia){
  const {p,h,a}=plano
  const d=t1-t0,y=h(t0)+nivel,alto=(h(t1)-h(t0))/n
  const paso=d/n*(acequia?.792:1),primera=paso*.5
  const corte=i=>!i?t0:i>n?t1:t0+primera+(i-1)*paso
  const centro=(t0+t1)/2
  city.addStep(...p(0,centro),ancho*2,d+.0001,a,y,(u,v)=>{
    const i=clamp(1+Math.floor((d/2-v-primera)/paso),0,n)
    return i*alto
  })
  for(let i=0;i<=n;i++){
    const l=corte(i),r=corte(i+1),d=r-l,z=-(l+r)*.5,b=y+i*alto
    const suelo=(x,w,c)=>m.floor(x,b,z,w,d,c,M.ashlar,[0,l/2.63,w/2.63,r/2.63])
    if(acequia){
      for(const s of [-1,1]){
        suelo(s*(ancho+.316)/2,ancho-.316,losa)
        suelo(s*.242,.148,0xc0ad99)
        const x=s*.168
        m.quad([x,b,-l],[x,b,-r],[x,b-.061,-r],[x,b-.061,-l],0x917865,M.plaster)
      }
      m.floor(0,b-.046,z,.336,d,0x459590,M.lake)
      if(i){
        // La lámina está unida a los dos niveles. Sólo se mueven las
        // burbujas, para no abrir rendijas en las caídas de agua.
        m.quad([-.168,b-alto-.046,-l+.057],[.168,b-alto-.046,-l+.057],[.168,b-.046,-l],[-.168,b-.046,-l],
          0x75b4b1,M.lake,undefined,[0,.385,.923])
        m.ellipsoid(0,b-alto-.047,-l+.061,.123,.021,.057,0xadd7d9,M.jet,5,3)
      }
    }else suelo(0,2*ancho,losa)
    if(!i)continue
    for(const s of [-1,1]){
      const x=s*ancho,u=acequia?s*.168:0
      m.quad([x,b-alto,-l],[u,b-alto,-l],[u,b,-l],[x,b,-l],cal,M.ashlar,
        [0,0,ancho/2.46,.071],[0,0,1],[.738,.738,1,1])
      if(!acequia)m.quad([x,b-.526,-l],[x,b-.526,-r],[x,b,-r],[x,b,-l],losa,M.ashlar,undefined,[s,0,0])
    }
  }
}

function rellano(m,city,{p,h,a},t0,t1,ancho){
  const d=t1-t0,y=h(t0)+nivel,t=(t0+t1)/2
  m.floor(0,y,-t,2*ancho,d,0xd8c6b0,M.dirt)
  city.addStep(...p(0,t),2*ancho,d+.0001,a,y)
  for(const s of [-1,1]){
    for(const x of [ancho-.294,ancho-.18])m.floor(s*x,y+.007,-t,.094,d,0xc48b62,M.brick)
    for(const z of [t0+.097,t1-.097])m.floor(0,y+.004,-z,2*ancho-.747,.164,0xc48b62,M.brick)
    m.box(s*(ancho-.038),y-.421,-t,.075,.84,d,0xcdb393,M.plaster)
  }
}

function caz(m,h,t0,t1){
  const z=-(t0+t1)/2,d=t1-t0,y=h(t0)+nivel
  for(const s of [-1,1])m.box(.242*s,y+.026,z,.148,.053,d,0xc0ad99,M.marble)
  m.floor(0,y+.013,z,.336,d,0x448a87,M.lake)
}

function jardinera(m,city,{p,h,a,ancho,real},t,k,s,rng){
  const w=real?7.636:4.437,x=s*(ancho+w/2),y=h(t+2)
  city.solid(...p(x,t+2),w,4,a,1.454)
  m.box(x,y-.706,-t-2,w,1.772,4,0xd7b08a,M.stone,false)
  m.floor(x,y+.186,-t-2,w,4,cesped,M.grass)
  const tono=k%2?0x4b6734:0x5d772d
  seto(m,x,y+.18,-t-.794,w-.409,.852,.598,tono)
  seto(m,x-s*(w*.5-.794),y+.18,-t-2.484,.876,2.52,.553,tono)
  for(let j=0;j<2;j++){
    const z=-t-1-j*2,u=s*(ancho+.169),b=h(-z)+.388
    // Frente de ladrillo con tapa de piedra y farol empotrado.
    m.at(pose(u,b,z,s*Math.PI/2),()=>{
      m.quad([-1,-1.741,.177],[1,-1.741,.177],[1,0,.177],[-1,0,.177],teja,M.brick,[0,0,1.169,1.021])
      m.box(0,0,0,2.042,.118,.398,cal,M.marble)
      m.box(-s*.919,-.694,0,.163,1.316,.351,teja,M.brick)
      if(j)return
      m.box(0,-.243,.199,.336,.324,.066,0x3a3733,M.metal)
      m.box(0,-.24,.232,.264,.253,.039,0xffdb94,M.lamp)
      city.fixture(p(s*(ancho-.326),-z),b-.22,.924)
    })
  }
  m.quad([x-w/2,y-1.583,-t],[x+w/2,y-1.583,-t],[x+w/2,y+.178,-t],[x-w/2,y+.178,-t],
    teja,M.brick,[0,0,w/1.763,1.086])
  m.box(x,y+.209,-t,w,.086,.341,cal,M.marble)
  if(k%2===(s===1?1:0) || k===0){
    const arbol=city.prop(k===0?'cypress':'tree',...p(x+s*.548,t+2.406),a,.216,k===0?8.353:4.68+rng()*1.893)
    arbol.y=y+.165
    if(k%3)arbol.copa='naranjo'
  }
  for(let j=0;j<(real?5:3);j++){
    const u=s*(ancho+1.732+(w-2.201)*rng()),v=-t-1.491-rng()*2.087
    macizoFlor(m,u,y+.21,v,.314+rng()*.403,[0xb293c8,0xe47276,0xe3c160,0xb7bd78][(k+j)%4],rng)
  }
}

export function* escaleraPrieto(world){
  const {city}=world,real=!!city.land.ascent
  const plano=planoJardin(real),{p,h,a,inicio,fin,ancho,culebra,estrella}=plano
  const origen=p(0,0),eje=pose(origen[0],0,origen[1],a)
  if(real){
    city.land.platform(...p(-.75,44),14.471,40.31,a,9.37,0,v=>h(44-v))
    city.land.platform(...p(-16.1,50),5.226,22.17,a,9.263,0,v=>h(50-v))
  }
  else city.land.platform(...p(12,37),22.28,28,a,4.52,0,v=>h(37-v))
  const m=new LandmarkMesh(),rng=random(3042)
  city.land.solado(...p(0,(inicio+fin)/2),2*ancho+2,fin-inicio+8,a)
  m.at(eje,()=>{
    if(real)escalones(m,city,plano,4.2,21,2.273,24,false)
    rellano(m,city,plano,real?21:9,inicio,real?5.179:10.08)
    rellano(m,city,plano,fin,fin+(real?6:8),real?5.189:10.08)
    caz(m,h,culebra+1.446,inicio)
    caz(m,h,fin,estrella-1.326)
    fuentesJardin(m,city,plano)
  })
  yield
  const macizos=new LandmarkMesh()
  for(let t=inicio;t<fin;t+=4){
    m.at(eje,()=>escalones(m,city,plano,t,t+4,ancho,real?8:4,true))
    macizos.at(eje,()=>{
      for(const s of [-1,1])jardinera(macizos,city,plano,t,(t-inicio)/4,s,rng)
    })
    if((t-inicio)%12===8)yield
  }
  const centro=p(0,(inicio+fin)*.5),radio=real?58:36
  world.attachLandmark(...centro,m,radio,609,.151)
  world.attachLandmark(...centro,macizos,radio,389,.146)
  if(real){
    ramalVela(world)
    enlaceSaliente(world,plano)
  }
}

function ramalVela(world){
  const {city}=world,ramal=planoVela(),{a,p,h}=ramal,m=new LandmarkMesh()
  city.land.platform(...p(0,27.5),2.055,13.5,a,5.017,0,v=>h(27.5-v))
  city.land.solado(...p(0,10.5),4.09,21,a)
  const [x,z]=p(0,0)
  m.at(pose(x,0,z,a),()=>{
    rellano(m,city,ramal,0,21,2.04)
    escalones(m,city,ramal,21,30,2.04,17,false)
    rellano(m,city,ramal,30,41,2.04)
  })
  world.attachLandmark(...p(0,20),m,26,458,.166)
}

function enlaceSaliente(world,plano){
  const {city}=world,levante=planoLevante(),m=new LandmarkMesh()
  const o=levante.p(24,32.14),fin=plano.p(14.106,29.384)
  const a=heading(o,fin),d=distance(o,fin)
  const p=(u,t)=>offset(o,u,-t,a)
  const h=t=>mix(levante.h(32.14),plano.h(29.384),clamp(t/d,0,1))
  city.land.platform(...p(0,d/2),1.743,d/2,a,3.535,0,v=>h(d/2-v))
  city.land.solado(...p(0,d/2),3.548,d,a)
  m.at(pose(o[0],0,o[1],a),()=>escalones(m,city,{p,h,a},0,d,1.726,22,false))
  world.attachLandmark(...p(0,d/2),m,12,409,.188)
}
