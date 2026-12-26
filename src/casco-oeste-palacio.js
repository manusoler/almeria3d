import { M, tint } from './mesh.js'
import { mix, offset, pose, smooth } from './math.js'
import { forecourt } from './forecourt.js'
import { masonry } from './architecture.js'
import { paving, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet } from './paseos.js'
import { pasoVela } from './fortress-plan.js'
import { esparto } from './levante-cite.js'

const tapial=0xf5c49e,piedra=0xffdbad,arena=0xefd9bb,cal=0xf6e6c6,roca=0xe7be96
const barro=0xbf7a52

// Dos huecos abiertos en el cuerpo conservado del pabellón. En ambos se
// aprecia el grosor del muro y de las dovelas desde el interior del patio.
function vano({m,rng},r,h,d,alto){
  for(let j=0;j<20;j++){
    const arco=(i,v,e=0)=>{
      const t=i*Math.PI/20
      return [(r+e)*Math.cos(t),h+(r+e)*Math.sin(t),v]
    }
    const a=arco(j,0),b=arco(j+1,0),c=arco(j+1,-d),e=arco(j,-d)
    m.quad(a,b,c,e,barro,M.brick,[0,0,.138,1])
    for(const v of [0,-d]){
      const p=arco(j,v),q=arco(j+1,v)
      const esquina=(x,y)=>m.vertex([x,y,v],[0,0,v?-1:1],tapial,M.buffBrick,(x-r)/4.173,(10.677-y)/4.173)
      const i=esquina(p[0],p[1])
      esquina(q[0],q[1]);esquina(q[0],alto);esquina(p[0],alto)
      m.index(i,i+1,i+2);m.index(i,i+2,i+3)
    }
    const g=.271+rng()*.106,col=tint(j%3?barro:roca,.884+rng()*.191)
    m.quad(arco(j,.034),arco(j+1,.034),arco(j+1,.035,g),arco(j,.035,g),col,M.plaster,undefined,[0,0,1])
  }
}

function odalisca(s){
  const {m,rect,rng,city,p,y}=s
  const h=10.677,w=13.869,d=2.044,r=1.204
  rect(0,-d*.5,w,d,h+1.419)
  for(const sign of [-1,1]){
    const ancho=w/2-r,u=sign*(r+ancho/2)
    masonry(m,u,-6.641,-d/2,ancho,h+6.641,d,tapial,M.buffBrick,4.173)
    const pilar=sign<0?-5.167:6.421
    const fondo=sign<0?4.557:3.161,alto=sign<0?11.889:9.33
    masonry(m,pilar,-6.221,fondo/2-1.164,1.956,alto+6.221,fondo+1.596,roca,M.ashlar,3.825)
    rect(pilar,fondo/2-1.164,1.956,fondo+1.596,alto)
    for(let i=0;i<6;i++)m.box(pilar+sign*(i%2-.5)*.418,alto-.144-i*.485,fondo-.351,1.336,.457,.167,roca,M.ashlar)
    masonry(m,sign*10.381,-7.12,-.844,7.15,sign>0?16.123:11.744,2.348,roca,M.stone,4.436)
    rect(sign*10.381,-.844,7.156,2.361,sign>0?11.254:7.221)
    // Los mechinales se concentran a las cotas del antiguo forjado.
    for(let nivel=0;nivel<5;nivel++)for(let i=0;i<4;i++){
      const x=sign*(1.696+i*.985+.412*rng()),z=.026
      const v=1.572+nivel*1.917+.22*rng(),t=.126+rng()*.063
      if(rng()<.41 && nivel!==2)continue
      m.box(x,v,z,t,t*1.13,.052,0x68422b,M.rubber)
      m.box(x,v-t*.51,z,t*1.381,.046,.069,barro,M.plaster)
    }
    for(const [h0,h1] of [[.096,2.284],[5.383,7.369]]){
      for(let j=0;j<9;j++){
        const k=.127+rng()*.302
        m.box(sign*(r+k/2-.012),mix(h0,h1,(j+.5)/9),.056,k,(h1-h0)/9-.017,.161,tint(barro,.837+.391*rng()),M.plaster)
      }
    }
    for(let i=0;i<28;i++){
      const t=i/28*5.311+.773,h=sign>0?9.071:4.768
      m.box(sign*(6.78+t),h-.059+rng()*.231,-.593,.265+rng()*.271,.374,1.524,roca,M.ashlar)
    }
    city.fixture(p(3.627*sign,1.817),y+.221,.42)
  }
  vano(s,r,2.239,d,4.583)
  vano(s,r,7.392,d,h)
  for(const [top,low] of [[.722,-6.551],[5.346,4.583]])masonry(m,0,low,-d*.5,2*r,top-low,d,roca,M.brick,2.552)
  m.floor(0,h,-d/2,w,d,roca,M.plaster)
}

// El patio se lee por sus cimentaciones. Las cuatro parcelas excavadas
// dejan libres los andenes del crucero y el labio de la alberca vacía.
function crucero({m,rng,rect,city,p,y,a}){
  for(const s of [-1,1]){
    for(const v of [11.342,18.555]){
      const x=s*4.183
      m.box(x,.019,v,6.419,.066,5.366,0xd2a273,M.dirt)
      rect(x,v,6.428,5.365,.29)
      for(let j=0;j<44;j++){
        const u=x+(rng()-.5)*6.32,w=v+(rng()-.5)*5.181
        if(j%8===0)esparto(m,u,.038,w,.267+rng()*.29,rng)
        else m.box(u,.054,w,.106+rng()*.288,.042+rng()*.102,.119+rng()*.211,tint(arena,.792+rng()*.261),M.stone)
      }
      for(const q of [-1,1]){
        m.box(x+q*3.23,.118,v,.289,.227,5.674,roca,M.ashlar)
        m.box(x,.129,v+q*2.694,6.248,.242,.253,roca,M.ashlar)
      }
    }
    m.box(s*4.249,.063,14.943,6.143,.096,1.62,cal,M.tile)
    city.addStep(...p(s*4.249,14.943),6.143,1.62,a,y+.111)
    m.box(s*3.192,.229,5.756,.517,.451,3.417,barro,M.brick)
    m.box(0,.224,5.756+s*1.659,6.894,.467,.481,piedra,M.ashlar)
    rect(s*9.382,11.077,1.627,23.284,1.745)
    for(let i=0;i<13;i++){
      const x=s*(9.437+.121*rng()),z=.078+i*1.741,h=.484+rng()*1.103
      masonry(m,x,-4.477,z,1.614,h+4.477,1.756,roca,M.stone,2.342)
      for(let j=0;j<3;j++)
        m.box(x+s*(rng()-.5)*.652,h+.073,z+(j-1)*.517,1.137*rng()+.276,.311*rng(),.493,tint(piedra,.916+rng()*.139),M.ashlar)
    }
    // Testigos de los arranques de pilar a ambos lados de la sala.
    for(let i=0;i<3;i++){
      const x=(3.956+1.714*i)*s
      m.box(x,.251,5.544,.869,.493,.921,roca,M.ashlar)
      m.box(x,.547,5.544,.691,.157,.741,cal,M.marble)
      m.post(x,.626,5.544,.057+rng()*.267,.266,cal,M.marble,10)
      rect(x,5.544,.877,.887,.79)
    }
  }
  m.box(0,.071,5.756,5.909,.101,2.91,0xb27c5d,M.brick)
  rect(0,5.756,6.846,3.748,.53)
  m.box(0,.063,14.968,1.622,.104,14.039,cal,M.tile)
  m.box(0,.139,14.968,2.106,.102,2.162,piedra,M.ashlar)
  city.addStep(...p(0,14.968),1.622,14.039,a,y+.115)
  city.addStep(...p(0,14.968),2.106,2.162,a,y+.19)
}

function pabellon(s){
  // El terreno simplificado cae hacia la rambla por el fondo de la pieza.
  // El estrado se prolonga en talud sin alterar el camino perimetral.
  const {m,city}=s
  const nivel=s.h(0,22)+(city.survey?.246:1.824)
  const h=(u,v)=>{
    const inicial=s.h(u,v)+.029
    const t=smooth(0,5.477,29.783-v)*smooth(0,4.296,13.41-Math.abs(u))*smooth(0,3.017,v+3.183)
    return mix(inicial,Math.max(inicial,nivel),t)
  }
  const perfil={...s,h,on:(u,v,t)=>[u,h(u,v)+t,v]}
  const patio=[[-13.441,-3.183],[13.441,-3.183],[13.441,26.327],[8.712,29.783],[-8.712,29.783],[-13.441,26.327]]
  paving(perfil,patio,arena,M.paving,0,4.113,[],1.147)
  surface(perfil,patio,0)
  m.at(pose(0,nivel,0),()=>{
    const plataforma={...s,y:s.y+nivel}
    odalisca(plataforma)
    crucero(plataforma)
  })
}

export function palacio(world){
  const {city}=world,real=city.survey
  const [x,z,a]=real?[-685.47,-112.38,.358]:[-641,-76,.35]
  const u=real?-94.843:-94.11,v=real?-35.632:-53.871
  const {p}=forecourt(world,[...offset([x,z],u,v,a),a],pabellon,39,511)
  const vista={key:'Odalisca',description:'Alcazaba · Torre de la Odalisca',access:p(2.315,23.46),face:p(0,0),pitch:-.091,hour:15.523}
  const camino=[p(2.315,-v)]
  if(real)camino.unshift(...pasoVela)
  connectStreet(city,vista,...camino)
  vistaBarrio(city,'Casco histórico',vista)
}
