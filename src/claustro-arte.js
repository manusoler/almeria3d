import { area, offset, pose } from './math.js'
import { M } from './mesh.js'
import { arcadeTop } from './architecture.js'
import { frente, paño } from './levante-arquitectura.js'
import { columna } from './portadas.js'
import { broadleaf, forecourt } from './forecourt.js'
import { postal } from './postales.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'
import { paving, ribbon, surface } from './suelo.js'

const cal=0xffeed4,piedra=0xe6cfb0,basamento=0xcdac88,caoba=0x5b3324

function balaustres(m,w,h){
  for(const v of [.113,.873])m.box(0,h+v,.065,w,.132,.187,piedra,M.marble)
  const n=Math.floor(w/.26)
  // El perfil se estrecha en el cuello y se repite a ambos lados.
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    for(const s of [-1,1]){
      const a=(v,d)=>[x+s*d,h+v,.066],q=(v,d)=>[x-s*d,h+v,.066]
      for(const [a0,w0,a1,w1] of [[.157,.054,.336,.093],[.336,.093,.65,.028],[.65,.028,.84,.079]])
        m.quad(q(a0,w0),a(a0,w0),a(a1,w1),q(a1,w1),cal,M.marble,undefined,[0,0,s])
    }
  }
}

function galeria(site,x,z,w,d,n,yaw,altura){
  const {m,h,prop}=site
  const anchura=w/n,r=anchura*.5-.129
  const pos=(u,v)=>offset([x,z],u,v,yaw)
  const alto=altura*.699
  // Cada esquina pertenece a una sola hilera. Las columnas y sus
  // colisiones nacen del mismo punto, incluso en la versión reducida.
  for(let i=0;i<n;i++){
    const u=w*(i/n-.5),p=pos(u,0)
    prop(...p,.213,altura)
    const suelo=h(...p)
    m.at(pose(p[0],0,p[1],yaw),()=>{
      columna(m,0,suelo-.082,0,alto-suelo+.098,.159,piedra,true)
      columna(m,0,altura-.023,0,alto+.052,.146,piedra,true)
    })
    const v=u+anchura/2
    m.at(pose(x+Math.cos(yaw)*v,0,z+Math.sin(yaw)*v,yaw),()=>{
      for(const y of [0,altura]){
        arcadeTop(m,0,y+alto,.125,r,y+altura-.128,.302,.109,cal,piedra,12)
        for(const s of [-1,1])m.box(s*(r+.067),y+(alto+altura)*.5,-.029,.138,altura-alto,.302,piedra,M.ashlar)
      }
      balaustres(m,anchura,altura)
    })
  }
  m.at(pose(x,0,z,yaw),()=>{
    for(const y of [altura,altura*2]){
      m.box(0,y-.123,-d/2,w+d*2,.263,d+.217,piedra,M.ashlar)
      m.box(0,y-.258,.116,w+.285,.101,.203,cal,M.marble)
    }
    m.box(0,altura*2+.334,-.099,w+.32,.668,.343,cal,M.plaster)
    m.box(0,altura*2+.652,-.104,w+.435,.107,.415,basamento,M.marble)
  })
  const q=pos(0,-d*.5)
  site.soffit(...q,w,d+.171,altura-.38,yaw)
}

function exposicion(site,ring,altura,real){
  const {m,h}=site
  const puntos=area(ring)<0?ring.slice().reverse():ring
  for(let i=0;i<puntos.length;i++){
    const {x,z,w,yaw}=frente(puntos,i)
    const n=real?5:3
    for(let j=0;j<n;j++){
      const [u,v]=offset([x,z],w*((j+.5)/n-.5),0,yaw)
      const y=h(u,v)
      m.at(pose(u,0,v,yaw),()=>{
        for(const alto of [y,altura]){
          // La galería baja desemboca en el zaguán. No cerrar el hueco
          // con cuadros ni con las puertas laterales de las aulas.
          if(alto===y && (real?Math.abs(u+2.657)<2.767 && v>-14.05:Math.abs(u)<1.9 && v>-3.6))continue
          const ancho=w/n-.039
          paño(m,0,alto+1.201,.017,ancho,2.487,real?0x9c4337:0xbd7562)
          m.box(0,alto+2.446,.029,ancho,.047,.063,basamento,M.marble)
          if(j===1 || j===3){
            paño(m,0,alto+1.204,.033,1.473,2.669,caoba,M.ashlar)
            paño(m,0,alto+1.228,.044,1.28,2.47,0x382921)
            for(const s of [-1,1])for(const v of [.697,1.762])
              paño(m,.301*s,alto+v,.062,.51,.967,caoba,M.plaster)
          }else{
            const marco=real?1.896:1.248,index=(i*3+j+(alto===altura?1:0))%8
            paño(m,0,alto+1.67,.031,marco+.233,marco*.5+.237,caoba)
            paño(m,0,alto+1.67,.042,marco+.17,marco*.5+.178,cal)
            postal(m,index,0,alto+1.67,.056,marco)
          }
        }
      })
    }
  }
}

// En el plano real el hueco del claustro no es rectangular. Mantener el
// perímetro levantado y los dos árboles y ajustar las arcadas por dentro.
export function claustro(world,b,f){
  const {city}=world,real=city.survey
  const {u,r}=b.zaguan,origin=[f.x,f.z,f.yaw]
  const patio=b.holes[0].map(([x,z])=>offset([0,0],x-f.x,z-f.z,-f.yaw))
  const [x,z]=real?[-8.893,-22.56]:[0,-6.228]
  const w=real?12.226:5.053,d=real?11.74:3.413,alto=real?4.738:3.688
  const limite=real?-13.849:-3.51
  const {p}=forecourt(world,origin,site=>{
    const {m,p,h}=site
    const suelo=(ring,mat,c)=>{
      paving(site,ring,c,mat,.012,3.8)
      surface(site,ring,.012)
    }
    suelo(patio,M.paving,0xd3beaa)
    const largo=-limite
    const pasillo=[[u-r,.224],[u+r,.224],[u+r,limite],[u-r,limite]]
    suelo(pasillo,M.tile,0xebd2b4)
    for(const s of [-1,1])ribbon(site,[[u+s*(r-.207),.207],[u+s*(r-.207),limite]],.083,caoba,M.marble,.02)
    site.soffit(u,limite*.5,r*2,largo,b.clearance+city.land.base(b.cx,b.cz)-site.y)
    for(const s of [-1,1]){
      galeria(site,x,z-d*s/2,w,real?3.5:1.221,real?5:3,s===1?0:Math.PI,alto)
      galeria(site,x+w*s/2,z,d,real?3.7:1.499,real?5:2,s*Math.PI/2,alto)
    }
    exposicion(site,patio,alto,real)
    const borde=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
    ribbon(site,borde,real?.371:.173,0xb47c55,M.marble,.026,true)
    if(real)for(const [a,v] of [[-13.94,-22.76],[-9.04,-24.36]]){
      const ring=Array.from({length:16},(_,i)=>offset([a,v],.757,0,Math.PI*i/8))
      paving(site,ring,0x745a3d,M.dirt,.037)
      ribbon(site,ring,.107,basamento,M.ashlar,.053,true)
      for(const [u,w] of ring)m.ellipsoid(u,h(u,w)+.241,w,.221,.247,.211,0x487537,M.grass,7,4)
    }
    if(real)for(const [a,v] of [[-13.12,-17.638],[-3.896,-27.406],[-14.01,-27.293]]){
      site.at(a,v,0,()=>broadleaf(m,a*23,1.311,0xb35e38))
      site.prop(a,v,.472,1.843)
    }
    // Apliques a media altura en lugar de cruzar el hueco con lámparas.
    if(real)for(const i of [3.6,7.2,10.8]){
      const y=h(u,-i)+2.657
      for(const s of [-1,1]){
        m.box(u+s*(r-.041),y,-i,.102,.592,.228,0x7d5635,M.metal)
        m.box(u+s*(r-.111),y,-i,.077,.511,.172,0xffd690,M.lamp)
      }
    }
    for(const s of [-1,1]){
      const q=p(x,z+s*d/2)
      city.fixture(q,site.y+alto-.681,real?.775:.58)
    }
  },real?37:16,155)
  const paso=real?x+w/5:-.354
  const view={key:'Claustro',description:'Patio de la Escuela de Arte',aliases:['Claustro de Santo Domingo','Patio de Artes y Oficios'],
    access:p(paso,real?-19.119:-5.658),face:p(real?-12.95:-.187,real?-26.56:-7.76),pitch:real?-.286:-.237,
    streetGate:p(u,1.961),hour:13.33}
  if(real)connectStreet(city,view,p(u,2.988),p(u,-15.006),p(paso,-15.006))
  vistaBarrio(city,'Centro',view)
}
