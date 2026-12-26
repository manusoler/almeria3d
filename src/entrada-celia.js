import { M, UP } from './mesh.js'
import { walkLevel } from './suelo.js'

const granito=0xc8bcac,canto=0x9a8b7b,pasamanos=0x333735
const rellano=.656,ancho=1.284,arranque=4.217,fin=11.153

// Las dos barandillas de la rampa quiebran en el descansillo para
// rodear la basa de la columna sin cerrar el paso hasta el portal.
function baranda({m,rect},x,z,u,v,a,b,vidrio=false){
  const d=Math.hypot(u-x,v-z),n=Math.ceil(d/2.39)
  rect((x+u)/2,(z+v)/2,d,.066,Math.max(a,b)+1.028,Math.atan2(v-z,u-x))
  const p=(t,h)=>[x+(u-x)*t,a+(b-a)*t+h,z+(v-z)*t]
  for(let i=0;i<=n;i++){
    const [l,h,r]=p(i/n,0)
    m.post(l,h-.041,r,1.04,.034,pasamanos,M.metal,6)
    m.post(l,h,r,.061,.084,pasamanos,M.metal,6)
    if(!i || !vidrio)continue
    const s=(i-1)/n,t=i/n
    m.quad(p(s,.08),p(t,.08),p(t,.782),p(s,.782),0x88a39a,M.glass)
  }
  for(const h of [.803,.991])m.tube(p(0,h),p(1,h),.034,.034,pasamanos,M.metal,7)
}

function rampa(site){
  const {m,p,city,y,a}=site
  const pie=walkLevel(city,...p(fin,ancho/2))-y+.015
  const largo=fin-arranque,mitad=(arranque+fin)/2
  city.addStep(...p(mitad,ancho/2),largo,ancho,a,y,u=>rellano+(pie-rellano)*(u/largo+.5))
  m.quad([arranque,rellano,ancho],[fin,pie,ancho],[fin,pie,0],[arranque,rellano,0],
    granito,M.marble,[0,0,3.8,1])
  m.quad([arranque,-.17,ancho],[fin,-.17,ancho],[fin,pie,ancho],[arranque,rellano,ancho],canto,M.marble)
  for(const z of [.188,ancho])baranda(site,arranque,z,fin,z,rellano,pie,z===ancho)
  baranda(site,arranque,ancho,arranque,2.1,rellano,rellano,true)
  baranda(site,1.74,2.1,arranque,2.1,rellano,rellano,true)
  baranda(site,3.236,.188,arranque,.188,rellano,rellano)
}

export function entradaCelia(site){
  const {city,m,p,rect,y,a}=site
  const real=city.survey
  for(const s of [-1,1])rect(s*2.569,.489,1.205,1.005,6.35)
  // En Javier Sanz las huellas se ensanchan hacia el lado de la rampa.
  // La manzana más corta del plano aproximado solo admite la escalinata.
  const d=real?2.1:.838,huella=.337,iz=-2.306,der=real?arranque:2.306
  for(let j=0;j<4;j++){
    const h=rellano-j*.142,fondo=d+j*huella,b=der-j*(real?.431:0)
    const x=(b+iz)/2,w=b-iz
    city.addStep(...p(x,fondo/2),w,fondo,a,y+h)
    m.box(x,h-.087,fondo/2,w,.174,fondo,granito,M.marble)
    m.box(x,h-.109,fondo-.017,w,.053,.048,canto,M.marble)
    if(real)for(let k=0;k<2;k++)
      m.floor(x,h+.007,fondo-.054-k*.049,w-.112,.024,0xfcf1df,M.marble)
  }
  if(!real)return
  m.box(der-.649,.238,1.05,1.291,.511,2.099,canto,M.marble)
  rampa(site)
  baranda(site,iz,1.351,iz,2.088,rellano,rellano)
  baranda(site,iz,2.088,iz,3.138,rellano,.108)
  const banco=site.tree(-7.821,2.786,'bench',.956,Math.PI)
  if(banco){
    banco.y=walkLevel(city,banco.x,banco.z)
    banco.finish={family:'acero',paint:pasamanos}
  }
  for(let j=0;j<5;j++){
    const v=3.232+j*.097
    m.quad([-2.386,.114,v],[3.432,.114,v],[3.432,.114,v-.043],[-2.386,.114,v-.043],0xfff0d7,M.marble,undefined,UP)
  }
}
