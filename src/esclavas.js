import { aEscala } from './fincas.js'
import { broadleaf } from './forecourt.js'
import { cuarterones, paño, reja, volumen } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { oculo } from './portadas.js'

const sillar=0xd4b997,ocre=0xc6a583,claro=0xf3dbbc,cal=0xf7decd,marfil=0xfff0d7
const nogal=0x49332b,hierro=0x3f3c3a,cristal=0x3f5061,teja=0xc57c58
const ancho=13.25,alero=10.655,cima=14.357

// Arco escarzano de los dos huecos del coro y del ventanal superior.
function vano(m,x,y,w,h,vidrio,detalle){
  const n=detalle?8:4
  const p=(j,d,z)=>[x+w*(j/n-.5)*d,y+h+.118*(1-(2*j/n-1)**2)*d,z]
  const z=vidrio?.147:.118
  paño(m,x,y+h/2,z,w,h,vidrio?cristal:nogal,vidrio?M.window:M.iroko)
  for(let j=0;j<n;j++){
    const a=p(j,1,z),b=p(j+1,1,z)
    m.quad([a[0],y+h,z],[b[0],y+h,z],b,a,vidrio?cristal:nogal,vidrio?M.window:M.iroko)
    m.quad(a,b,p(j+1,1,.231),p(j,1,.231),ocre,M.ashlar)
    m.quad(p(j,1,.231),p(j+1,1,.231),p(j+1,1,.231).map((u,i)=>i===1?y+h+.574:u),
      p(j,1,.231).map((u,i)=>i===1?y+h+.574:u),sillar,M.ashlar)
  }
  for(const s of [-1,1]){
    const a=x+s*w/2
    m.box(a+s*.199,y+h/2,.095,.398,h,.271,sillar,M.ashlar)
    if(detalle)m.box(a+s*.063,y+h/2,.234,.074,h,.056,claro,M.marble)
  }
  if(vidrio){
    m.box(x,y+h/2,.179,.047,h+.193,.049,claro,M.metal)
    for(let i=1;i<=3;i++)m.box(x,y+h*i/4,.179,w,.046,.043,claro,M.metal)
  }else if(detalle){
    for(let i=1;i<5;i++)paño(m,x,y+h*i/5,.153,w,.038,0x27232a)
    paño(m,x,y+h/2,.16,.038,h,0x27232a)
  }
}

function portada(m,base,detalle){
  cuarterones(m,0,base,.061,2.117,4.031-base,hierro,detalle)
  for(const s of [-1,1]){
    const x=s*1.391
    m.box(x,(3.69+base)/2,.135,.623,3.69-base,.283,sillar,M.ashlar)
    for(const [y,w,h] of [[base+.228,.676,.483],[3.768,.669,.265],[3.953,.761,.096]])
      m.box(x,y,.173,w,h,.349,claro,M.ashlar)
    if(detalle){
      for(let j=-2;j<=2;j++)m.box(x+j*.113,2.131,.276,.061,2.864,.072,ocre,M.ashlar)
      for(let j=-1;j<=1;j++)oculo(m,x+j*.177,3.782,.347,.047,marfil,ocre,false)
    }
  }
  m.box(0,4.348,.127,3.561,.684,.348,sillar,M.ashlar)
  if(detalle)for(let j=-3;j<=3;j++){
    const x=j*.467
    m.box(x,4.361,.304,.427,.437,.056,ocre,M.ashlar)
    m.box(x,4.361,.336,.342,.342,.062,claro,M.ashlar)
    oculo(m,x,4.361,.369,.073,marfil,sillar,false)
  }
  for(const [y,d,w] of [[4.031,.382,3.737],[4.696,.557,3.891],[4.864,.779,4.159]])
    m.box(0,y,.178,w,.153,d,claro,M.ashlar)
  for(const s of [-1,1])vano(m,s*.751,4.912,1.161,2.819,false,detalle)
  m.box(0,8.398,.133,3.596,.174,.391,claro,M.marble)
  vano(m,0,9.127,1.418,2.127,true,detalle)
  m.box(0,11.821,.173,2.456,.2,.509,claro,M.marble)
  oculo(m,0,11.926,.196,.24,marfil,sillar,detalle,true)
  oculo(m,0,12.784,.071,.39,marfil,cal,detalle)
  if(detalle)for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const p=t=>[s*(.671+.273*Math.cos(t)),12.292+.168*Math.sin(t)+.18*t,.247]
      m.tube(p((i-3)*.517),p((i-2)*.517),.061,.059,marfil,M.marble,5,false)
    }
  }
}

function cubierta(m,d,detalle){
  const w=ancho/2,fin=-d+w
  const a=[0,cima,-.025],b=[0,cima,fin]
  for(const s of [-1,1]){
    const u=s*(w+.136)
    m.tri([0,alero,.006],[u,alero,.006],[0,cima,.006],cal,M.plaster)
    m.tube([u,alero,.083],[0,cima,.083],.132,.132,ocre,M.ashlar,6)
    m.quad([u,alero,0],a,b,[u,alero,-d],teja,M.tile,[0,0,3.34,d*.443],[s*.52,.86,0])
    if(detalle)for(const v of [.158,.361])
      m.tube([u,alero-v,.082],[0,cima-v,.082],.074,.074,v>.3?claro:sillar,M.ashlar,5,false)
  }
  m.tri([-w,alero,-d],[w,alero,-d],b,teja,M.tile)
  m.tube(a,b,.131,.131,0xe29b6c,M.plaster,7)
  if(d<20 || !detalle)return
  const p=(t,z)=>[t,alero+(cima-alero)*(1-t/(w+.136))+.037,z]
  for(let j=0;j<14;j++){
    const z=-3.826-j*1.025
    for(const t of [.831,2.41])m.quad(p(t,z),p(t+1.528,z),p(t+1.528,z-.984),p(t,z-.984),
      0x38485c,M.photovoltaic,[0,0,1,1],[.52,.86,0])
  }
}

export function esclavas(m,b,city,detalle,frente,s){
  return volumen(m,b,city,sillar,({i,w,base,low,wall})=>{
    const portal=i===frente,lateral=i===(city.survey?0:1)
    wall(-w/2,w/2,low,alero*s,sillar,M.ashlar)
    m.box(0,base+.337,.015,w,.832,.131,ocre,M.ashlar)
    m.box(0,alero*s-.122,.052,w+.051,.188,.243,claro,M.ashlar)
    if(portal){
      aEscala(m,0,0,0,s,()=>{
        cubierta(m,city.survey?25.217:10.367/s,detalle)
        portada(m,base/s,detalle)
      })
    }else if(lateral){
      const n=city.survey?4:2
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5)
        m.box(x,7.816*s,.024,1.419*s,2.242*s,.15,claro,M.ashlar)
        paño(m,x,7.816*s,.114,1.136*s,1.938*s,cristal,M.window)
        if(detalle)reja(m,x,7.816*s,.163,1.136*s,1.938*s,hierro)
      }
    }
  },alero*s,0xceb7a1)
}

// Las jardineras quedan a ambos lados de la entrada, sin invadir el
// recorrido accesible. El mismo centro se usa para la maceta y su tope.
export function jardinerasEsclavas(s,escala){
  const {m,p,city}=s
  for(const dir of [-1,1]){
    const u=dir*3.915*escala,v=.729
    const [x,z]=p(u,v)
    m.at(pose(u,city.land.base(x,z)-s.y,v),()=>{
      m.box(0,.27,0,1.249,.493,.788,0x706d6d,M.ashlar)
      m.box(0,.526,0,1.104,.035,.683,0x554634,M.dirt)
      for(let i=-1;i<=1;i++)m.at(pose(i*.329,.499,0),()=>broadleaf(m,3148+dir*6+i,.893-.174*Math.abs(i),0))
    })
    s.rect(u,v,1.25,.795,.64)
  }
}
