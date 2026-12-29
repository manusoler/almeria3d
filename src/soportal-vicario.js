import { maquina } from './alzados-escorpio.js'
import { replantear } from './fincas.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfff3df,arena=0xefd8ba,ladrillo=0xc59176,cafe=0x806253,vidrio=0x46525b
const fondo=4.208,pilar=.468

// Las viviendas tienen la misma planta que la lonja original. La
// frutería abre a la galería y también a dos arcos verdes de la plaza.
function luces(w,n){
  const paso=(w-pilar)/n
  return {eje:i=>(i-n/2)*paso,r:(paso-pilar)/2}
}

function vano(m,x,z,r,top,alto,color,detalle){
  const n=detalle?16:8,base=top-alto-.283
  const p=(j,d)=>[x+r*Math.cos(j*Math.PI/n),base+alto*Math.sin(j*Math.PI/n),z-d]
  for(let i=0;i<n;i++){
    const a=p(i,0),b=p(i+1,0),c=p(i+1,pilar),d=p(i,pilar)
    m.quad(b,a,[a[0],top,z],[b[0],top,z],color,M.plaster)
    m.quad(d,c,[c[0],top,c[2]],[d[0],top,c[2]],arena,M.plaster)
    m.quad(a,b,c,d,0x985e49,M.plaster)
    if(detalle)m.quad(a,b,[b[0],b[1]+.077,z+.012],[a[0],a[1]+.077,z+.012],ladrillo,M.ashlar)
  }
}

function galeria({m,w,y,top,cota,detalle,filas}){
  const {eje,r}=luces(w,6),col=0xe6c6a9
  paño(m,0,(y+top)/2,0,w,top-y,col,M.plaster)
  m.box(0,top-.074,fondo/2,w,.15,fondo,cal,M.plaster)
  for(let j=0;j<=6;j++){
    const x=eje(j),b=cota(x)-.34
    m.box(x,(top+b)/2,fondo-pilar/2,pilar,top-b,pilar,col,M.plaster)
    if(j===6)break
    const u=eje(j+.5)
    vano(m,u,fondo,r,top,.882+.092*j,col,detalle)
    if(u+r<filas[0].l-w/2){
      const h=top-cota(u)-.267
      paño(m,u,cota(u)+h/2,.017,r*1.893,h,0x9a8d7f,M.shutter)
    }
    if(!detalle || j%2===0)continue
    m.post(u,top-.376,2.053,.259,.023,0x3f3739,M.metal,6)
    m.post(u,top-.599,2.053,.239,.083,0xffe7be,M.lamp,6,.138)
    m.post(u,top-.388,2.053,.084,.144,0x3f3739,M.metal,6,.044)
  }
  // Arco transversal que se ve desde la plaza.
  const x=w/2-pilar/2
  m.at(pose(w/2,0,fondo/2,-Math.PI/2),()=>{
    vano(m,0,0,fondo/2-pilar,top,1.31,col,detalle)
  })
  m.box(x,(top+y)/2,pilar/2,pilar,top-y,pilar,col,M.plaster)
}

function bajos({m,w,y,nivel,cota,detalle},sur){
  const n=sur?4:3,{eje,r}=luces(w,n)
  paño(m,0,(nivel+y)/2,0,w,nivel-y,arena,M.marble,[0,0,w/3,(nivel-y)/3])
  for(let i=0;i<=n;i++){
    m.box(eje(i),(nivel+y)/2,.108,pilar,nivel-y,.24,arena,M.marble)
    if(i===n)break
    const x=eje(i+.5),b=cota(x),h=nivel-b-.298
    const fruta=!sur && i<2
    const metal=fruta?0x4a873a:0x45403e
    paño(m,x,b+h/2,.026,2*r,h,metal,M.metal)
    paño(m,x,b+h/2,.048,2*r-.146,h-.143,fruta?0xcbd6bc:vidrio,M.window)
    if(fruta)paño(m,x,b+.983,.065,2*r-.149,1.841,cal,M.grocers,[.041,.507,.819,.738])
    else if(i===n-1)paño(m,x,b+h/2,.063,2*r-.151,h-.067,0x989090,M.shutter)
    if(detalle){
      m.box(x,b+h-.878,.086,2*r,.068,.093,metal,M.metal)
      if(i!==n-1)for(const s of [-1,1])m.box(x+s*r*.47,b+h/2,.089,.059,h,.083,metal,M.metal)
    }
    vano(m,x,.233,r,nivel,sur?1.122:1.383,arena,detalle)
  }
}

function viviendas({m,w,top,nivel,plantas,detalle},sur){
  const n=plantas-(sur?1:0),h=(top-nivel-.21)/n,col=sur?cafe:ladrillo
  paño(m,0,(nivel+top)/2,0,w,top-nivel,col,M.brick,[0,0,w/3,(top-nivel)/3])
  const p=w*.176
  const d=w/2-1.534*p
  for(let i=0;i<n;i++){
    const b=nivel+i*h
    if(sur)m.box(0,b+.232,.056,w,.615,.141,arena,M.plaster)
    for(const s of [-1,1]){
      const x=s*(w-p)/2,k=(i*2+(s>0?1:0))%5
      ventana(m,x,b+1.546,.074,p*.549,h*.483,cal,vidrio,detalle)
      const persiana=[1.297,.347,.49,.136,.91][k]
      paño(m,x,b+1.546+h*.237-persiana*.5,.151,p*.531,persiana,sur?0xbaa184:cal,M.shutter)
      if(detalle && k===2)maquina(m,x-s*.453,b+.471)
      const u=s*(d*.5+.109),cerrado=(i*5+s+3)%4!==2
      ventana(m,u,b+h*.519,cerrado?.599:.054,d-.145,h*.832,cal,vidrio,detalle,4)
      if(cerrado && k!==4){
        const l=d/(k%2?1:2),caida=.486+1.156*(k%3)/2
        paño(m,u+(d-l)/2,b+h-.337-caida/2,.746,l-.206,caida,cal,M.shutter)
      }
      paño(m,u,b+.583,.823,d-.072,.681,cal,M.rail,[0,0,d,.834])
      m.box(u,b+.933,.821,d,.071,.082,cal,M.metal)
    }
    m.box(0,b+.01,.432,d*2+.396,.623,.911,sur?arena:0xd9b793,M.plaster)
    if(!sur && detalle && i%4===0)maquina(m,-d-.738,b+.568)
  }
  for(const x of [-d-.22,0,d+.22])m.box(x,(nivel+top)/2,.378,x?.434:.198,top-nivel,.854,sur?cafe:0xdcba96,M.plaster)
  m.box(0,top-.113,.206,w,.264,.671,arena,M.plaster)
}

export function soportalVicario(city,finca){
  const b=finca(455.46,414.42),pisos=finca(455.73,416.26),sur=finca(465.87,473.74)
  const fila=b?.facades?.get(1)
  if(!b?.plinth || fila?.length!==2 || b.facades.size!==1 || fila[1].title!=='Frutería' ||
    pisos?.minHeight!==b.height || contorno(b).length!==4 || contorno(pisos).length!==4)return
  const pts=contorno(b),{x,z,w,yaw}=frente(pts,1)
  const q=(u,v)=>offset([x,z],u,v,yaw)
  replantear(city,b,[pts[0],q(-w/2,-fondo),q(w/2,-fondo),pts[3]])
  b.frentesCentro=[,galeria,datos=>bajos(datos,false)]
  pisos.frentesCentro=[datos=>viviendas(datos,false)]
  for(const t of fila){
    colocar(t,b,1,t.l,t.r)
    t.arrival={access:offset(t.wall,-1.147,2.172,yaw),face:t.face,carAccess:offset(t.wall,0,12.137,yaw),pitch:-.166}
  }
  const {eje}=luces(w,6),y=city.land.base(b.cx,b.cz)+b.height
  city.addCeiling(...q(0,-fondo/2),w,fondo,yaw,y-.153,true)
  for(let i=0;i<=6;i++){
    city.solid(...q(eje(i),-pilar/2),pilar,pilar,yaw,b.height+.58)
    if(i%2)city.fixture(q(eje(i+.5),2.053-fondo),y-.498,.13)
  }
  city.solid(...q(eje(6),pilar/2-fondo),pilar,pilar,yaw,b.height+.58)
  if(sur?.levels===10 && contorno(sur).length===6 && !sur.facades?.has(3)){
    ;(sur.frentesCentro??=[])[3]=datos=>{
      bajos(datos,true)
      viviendas(datos,true)
    }
  }
}

export { vano as arcoVicario }
