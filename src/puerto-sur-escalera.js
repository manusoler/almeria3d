import { clamp, mix } from './math.js'
import { M } from './mesh.js'
import { letters } from './lettering.js'

const azul=0x185289,gris=0xa9b8bf,blanco=0xf4f5ee,piedra=0xe3dccf
const x0=-38.475,eje=13.146,ancho=3.183,n=17,paso=.314,tramo=paso*n,descanso=1.936
const alto=5.986,largo=tramo*2+descanso,fin=x0+largo
const borde=18.713,pared=10.964,este=-7.193

function peldaño(x){
  const u=x-x0
  if(u<tramo)return clamp(Math.floor(u/paso)+1,0,n)*alto/(2*n)
  if(u<tramo+descanso)return alto*.5
  return clamp(n+1+Math.floor((u-tramo-descanso)/paso),n,2*n)*alto/(2*n)
}

function pasamanos(m,a,b){
  const tubo=(p,q,r,c)=>m.tube(p,q,r,r,c,M.metal,6,false)
  for(const [h,r,c] of [[.174,.036,gris],[.564,.035,gris],[1.113,.065,azul]]){
    const elevar=([x,y,z])=>[x,y+h,z]
    tubo(elevar(a),elevar(b),r,c)
  }
  const n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/1.35))
  for(let i=0;i<=n;i++){
    const [x,y,z]=a.map((v,j)=>mix(v,b[j],i/n))
    m.post(x,y-.08,z,1.229,.045,gris,M.metal,6)
    m.post(x,y,z,.096,.088,azul,M.metal,6)
  }
}

// La escalera y la terraza ocupan el cuerpo cerrado de poniente.
// Las tres trazas del puerto de la planta baja quedan fuera.
export function escalera({m,city,p,a,rect},base){
  const pasoY=alto/(2*n)
  const centro=x0+largo*.5,medio=(este+fin)*.5
  city.addStep(...p(centro,eje),largo+.004,ancho,a,base,u=>peldaño(centro+u))
  city.addStep(...p(medio,(borde+pared)/2),este-fin,borde-pared,a,base+alto)
  const rellano=x0+tramo+descanso*.5
  m.box(rellano,alto*.25-.08,eje,descanso,alto*.5+.16,ancho,blanco,M.plaster,false)
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
    const x=x0+j*(tramo+descanso)+(i+.5)*paso
    const y=peldaño(x)
    m.box(x,y*.5-.08,eje,paso,y+.16,ancho,piedra,M.marble,false)
    m.box(x-paso*.5+.034,y-.027,eje,.08,.063,ancho,azul,M.metal,false)
    if(i%3===0)m.box(x-paso*.5-.007,y-pasoY*.58,eje,.012,.034,1.735,0xffe6bc,M.lamp)
  }
  for(const s of [-1,1]){
    const z=eje+s*ancho*.5
    rect(centro,z,largo,.159,alto+1.132)
    for(const [u,v,h,k] of [[x0,x0+tramo,0,alto*.5],[x0+tramo,fin-tramo,alto*.5,alto*.5],[fin-tramo,fin,alto*.5,alto]]){
      const f=(x,y)=>[x,y,z]
      const w=(x,y)=>[x,y,-.101+z]
      m.quad(f(u,-2.14),f(v,-2.14),f(v,k+.12),f(u,h+.12),blanco,M.plaster)
      m.quad(f(u,h+.12),f(v,k+.12),w(v,k+.12),w(u,h+.12),gris,M.metal)
      m.tube(f(u,h-.363),f(v,k-.363),.061,.061,azul,M.metal,5)
      pasamanos(m,f(u,h+.113),f(v,k+.113))
    }
  }
  const largoTerraza=este-fin,anchoTerraza=borde-pared
  m.box(medio,(alto-2.346)*.5,(pared+borde)*.5,largoTerraza,alto+1.967,anchoTerraza,blanco,M.plaster,false)
  m.box(medio,alto-.18,(pared+borde)*.5,largoTerraza+.052,.362,anchoTerraza+.038,gris,M.metal)
  m.floor(medio,alto+.012,(pared+borde)*.5,largoTerraza,anchoTerraza,blanco,M.tile,[0,0,5.937,2.904])
  const balaustre=(x,z,u,v)=>{
    const l=Math.hypot(x-u,z-v),g=Math.atan2(v-z,u-x)
    rect((x+u)*.5,(z+v)*.5,l,.218,alto+1.2,g)
    pasamanos(m,[x,alto,z],[u,alto,v])
    m.quad([x,alto,z],[u,alto,v],[u,alto+.218,v],[x,alto+.218,z],gris,M.metal)
  }
  balaustre(fin,borde,este,borde)
  balaustre(este,pared,este,borde)
  balaustre(fin,pared,fin,eje-ancho/2)
  balaustre(fin,eje+ancho/2,fin,borde)
  rect(medio,pared,largoTerraza,.275,9.3)
  m.box(medio,alto+1.867,pared,largoTerraza,3.825,.246,0x366680,M.glass)
  for(let i=0;i<=10;i++)m.box(fin+largoTerraza*i/10,alto+1.879,pared+.133,.122,3.693,.161,gris,M.metal)
  m.box(medio,alto+2.449,pared+.245,9.013,.928,.165,azul,M.metal)
  letters(m,'VISTA DE LOS MUELLES',[medio,alto+2.47,pared+.343],[1,0],8.335,.726)
  for(let i=0;i<5;i++){
    const x=fin+(i+.5)*largoTerraza/5
    m.box(x,3.06,borde+.02,3.137,3.898,.123,0x52798b,M.glass,false)
    m.box(x,3.06,borde+.086,.139,3.898,.169,gris,M.metal,false)
    m.box(x,4.036,borde+.086,3.335,.104,.121,gris,M.metal,false)
  }
}
