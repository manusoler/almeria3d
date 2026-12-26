import { M, UP } from './mesh.js'
import { offset, pose } from './math.js'
import { arco, paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { arcoPaso, almena, corona, saetera } from './muralla-alcazaba.js'
import { campana, giroVela, juntoVela } from './fortress-plan.js'

const cal=0xffeed2,piedra=0xeed4b3,ocre=0xc88d65,bronce=0x5a4a34

function campanil(m){
  m.box(0,.068,0,4.264,.288,1.923,piedra,M.ashlar)
  for(const s of [-1,1]){
    for(let i=0;i<8;i++){
      m.box(s*1.563,.35+.371*i,0,1.047,.368,1.61,i%3?cal:piedra,M.ashlar)
    }
    m.box(s*1.563,3.184,0,1.217,.196,1.782,piedra,M.marble)
    m.box(s*1.563,3.076,0,1.112,.077,1.756,ocre,M.plaster)
  }
  // El perfil ondulado del remate y la rosca interior comparten
  // la misma serie de cortes. El vano atraviesa la espadaña.
  const vano=(t,s)=>[1.043*Math.cos(t*Math.PI),3.282+Math.sin(t*Math.PI)*1.066,s*.806]
  const remate=(t,s,h=0)=>[2.087*Math.cos(t*Math.PI),4.271+1.236*Math.sin(t*Math.PI)**4+h,s*.81]
  for(let i=0;i<24;i++){
    const l=i/24,r=(i+1)/24
    for(const s of [-1,1]){
      const p=vano(l,s),q=vano(r,s)
      m.quad(p,q,remate(r,s),remate(l,s),cal,M.plaster,undefined,[0,0,s])
      m.quad(remate(l,s),remate(r,s),remate(r,s,.127),remate(l,s,.127),ocre,M.plaster,undefined,[0,0,s])
    }
    m.quad(vano(l,-1),vano(r,-1),vano(r,1),vano(l,1),piedra,M.plaster)
    m.quad(remate(l,-1,.127),remate(r,-1,.127),remate(r,1,.127),remate(l,1,.127),ocre,M.plaster,undefined,UP)
  }
  for(const i of [0,1]){
    for(const s of [-1,1]){
      const q=remate(i,s)
      m.tri(vano(i,s),[q[0],3.281,q[2]],q,cal,M.plaster,[0,0,s])
    }
    const l=remate(i,-1),r=remate(i,1)
    m.quad([l[0],3.281,l[2]],[r[0],3.281,r[2]],r,l,cal,M.plaster)
  }
  m.box(0,6.135,0,.222,1.233,.251,piedra,M.marble)
  m.box(0,6.28,0,.884,.225,.245,piedra,M.marble)
  m.box(0,3.063,0,2.127,.167,.33,0x42342d,M.iroko)
  for(const s of [-1,1])m.box(.242*s,2.968,0,.061,.48,.367,bronce,M.metal)
  const perfil=[[1.675,.733],[1.82,.746],[1.963,.593],[2.242,.496],[2.667,.419],[2.761,.325],[2.893,.117]]
  for(let i=1;i<perfil.length;i++){
    const [y,r]=perfil[i-1],[h,d]=perfil[i]
    m.post(0,y,0,h-y,r,bronce,M.metal,24,d)
  }
  m.post(0,1.852,0,.033,.706,0xb48449,M.metal,24,.677)
  m.post(0,2.623,0,.052,.452,0x967649,M.metal,24)
  m.ellipsoid(0,1.557,0,.154,.245,.154,bronce,M.metal)
}

function lienzo(m,city,p,yaw,u,v,base){
  const n=Math.round((v-u)/1.524)
  for(let i=0;i<n;i++){
    const w=(v-u)/n,x=u+(i+.5)*w
    const h=9.81+(Math.abs(x)>19?.36:0)+(Math.abs(x)>32?.454:0)
    const y=city.land.base(...p(x,0))-base
    m.at(pose(x,0,0),()=>{
      for(const s of [-1,1])m.at(pose(0,0,s*.556,s<0?Math.PI:0),()=>{
        paño(m,0,(y+h-10.584)/2,0,w,h-y+5.416,piedra,M.ashlar,[x/2.157,0,(x+w)/2.157,(h-y+5.416)/2.157])
        paño(m,0,h-1.292,0,w,2.584,cal)
        if(i%2===0)paño(m,0,h-.636,.023,.049,.714,0x694e37)
        paño(m,0,h-2.28,.018,.112,.129,0x936a4e)
      })
      for(const s of [-1,1]){
        m.quad([s*w/2,h-2.584,-.556],[s*w/2,h-2.584,.556],[s*w/2,h,.556],[s*w/2,h,-.556],cal,M.plaster)
      }
      m.floor(0,h,0,w,1.112,cal,M.plaster)
      m.at(pose(0,h,0),()=>almena(m))
    })
  }
  city.solid(...p((u+v)/2,0),v-u,1.112,yaw,11.86)
}

// La torre lateral y el vano contiguo tienen huellas distintas en
// el mapa. El pequeño adarve que los rodea queda libre por las dos caras.
function torre(m,city,p,a,y,u,v,w,d,h){
  m.at(pose(u,0,v),()=>{
    for(const s of [-1,1]){
      const frente=ancho=>{
        paño(m,0,h/2-3,0,ancho,h+6,piedra,M.ashlar,[0,0,ancho/2.95,(h+6)/2.95])
        paño(m,0,h-2.441,.012,ancho,4.882,cal)
        saetera(m,0,h-2.623,.267,.957)
      }
      m.at(pose(0,0,s*d/2,s>0?0:Math.PI),()=>frente(w))
      m.at(pose(s*w/2,0,0,-s*Math.PI/2),()=>frente(d))
    }
    m.at(pose(0,h,0),()=>corona(m,w,d,4,3))
  })
  city.solid(...p(u,v),w,d,a,h+y-city.land.base(...p(u,v)))
}

function paso(m,city,p,a,y,u,v,w,d,r,alto){
  const retorno=.267,entrada=r*Math.cos(retorno),centro=1.437+.926*r
  m.at(pose(u,0,v+d/2),()=>arcoPaso(m,w,alto,d,r,centro,retorno))
  for(const s of [-1,1]){
    m.at(pose(u+s*w/2,0,v,-s*Math.PI/2),()=>{
      paño(m,0,alto/2-1.42,0,d,alto+2.84,piedra,M.ashlar,[0,0,d/2.45,(alto+2.84)/2.45])
    })
    city.solid(...p(u+s*(w/2+entrada)/2,v),w/2-entrada,d,a,alto+.35)
    m.at(pose(u,0,v+s*d/2,s>0?0:Math.PI),()=>{
      paño(m,0,alto-1.25,.019,w,2.5,cal)
      for(const x of [-1.4,0,1.4])paño(m,x,alto-1.328,.042,.083,.392,0x765540)
    })
  }
  m.at(pose(u,alto,v),()=>corona(m,w,d,Math.round(w/1.49)+1,Math.ceil(d/1.65)))
  city.addCeiling(...p(u,v),2*entrada,d,a,y+centro+.56*r)
  city.fixture(p(u,v),y+centro+.24,1.187)
}

// Queda la rosca de un vano cegado en la fábrica de la Vela.
function huella(m){
  const r=1.448,c=0xdfba97
  arco(m,0,1.847,.011,r,.233,c)
  for(const s of [-1,1])for(let i=0;i<8;i++){
    const w=i%3?.232:.347
    paño(m,s*(r+w*.5),1.724-i*.247,.012,w,.237,c,M.ashlar)
  }
  for(let i=0;i<4;i++)paño(m,.157*i,2.964-i*.214,.016,1.144+i*.216,.212,0xd3a780,M.stone)
}

function muroReal(m,city){
  const p=juntoVela,a=giroVela,y=city.land.base(...p(0,2.357))
  m.at(pose(campana[0],y,campana[1],a),()=>{
    const ala=(l,r,v)=>m.at(pose(0,0,v),()=>lienzo(m,city,(u,t)=>p(u,v+t),a,l,r,y))
    ala(-24.84,21.476,2.36)
    ala(28.424,40.826,2.36)
    m.at(pose(9.925,0,2.918),()=>huella(m))
    // El saliente de la espadaña envuelve el pequeño balcón del
    // adarve superior. Sus laterales dejan pasar la ronda por detrás.
    ala(20.971,28.929,4.852)
    for(const u of [21.487,28.416]){
      m.box(u,2.892,3.519,1.041,9.748,1.911,piedra,M.ashlar)
      m.box(u,8.925,3.519,1.069,2.576,1.91,cal,M.plaster)
      m.at(pose(u,10.213,3.566),()=>almena(m))
      city.solid(...p(u,3.519),1.069,1.91,a,10.29)
    }
    m.at(pose(24.948,10.153,4.751),()=>campanil(m))
    torre(m,city,p,a,y,-33.562,2.454,4.817,3.117,12.047)
    torre(m,city,p,a,y,50.298,1.842,4.164,4.091,11.632)
    paso(m,city,p,a,y,-27.37,2.474,5.06,2.852,1.395,10.183)
    paso(m,city,p,a,y,43.957,2.562,6.262,4.384,1.568,10.624)
    for(const [u,v,nombre] of [[-23.73,2.917,'TORRE SUR'],[39.847,2.917,'TORRE NORTE'],[24.945,5.413,'MURO DE LA VELA']]){
      m.box(u,1.771,v+.053,1.567,.356,.086,0x28504b,M.metal)
      letters(m,nombre,[u,1.771,v+.101],[1,0],1.409,.158)
    }
    for(const u of [-21.614,-3.454,18.176,32.904]){
      m.box(u,.184,3.126,.429,.354,.234,0x413b30,M.metal)
      m.floor(u,.364,3.126,.311,.142,0xffddb4,M.lamp)
      city.fixture(p(u,3.605),y+1.714,1.628)
    }
    // Fábrica sobre las estrechas pasarelas de acceso a las torres.
    for(const [x,w,h] of [[-30.53,1.278,10.17],[47.68,1.219,10.6]]){
      m.box(x,(h+4.62)/2,2.46,w,h-4.62,1.972,cal,M.ashlar)
      city.addCeiling(...p(x,2.46),w,1.972,a,y+4.62)
    }
  })
}

export function muroVela(m,city){
  if(city.survey)return muroReal(m,city)
  const a=-Math.PI/2,o=[-641.4,-76.31],y=city.land.base(...o)
  const p=(u,v)=>offset(o,u,v,a)
  m.at(pose(o[0],y,o[1],a),()=>{
    if(city.map.source==='local'){
      // La única calle peatonal del croquis cruza por el centro.
      lienzo(m,city,p,a,-45,-4.502,y)
      lienzo(m,city,p,a,4.502,59,y)
      paso(m,city,p,a,y,0,0,9.004,2.042,3.242,9.81)
    }
    m.at(pose(0,9.81,0),()=>campanil(m))
  })
}
