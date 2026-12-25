import { M, tint } from './mesh.js'
import { offset } from './math.js'
import { contorno, cuarterones, frente, maceta, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'

const blanco=0xfff6df,cerrajeria=0x384043,burdeos=0x844635

function toldo(m,x,y,w,c){
  const u=x-w/2,d=y-.391
  for(let i=0;i<9;i++){
    const l=u+i*w/9,r=l+w/9,color=i%2?blanco:c
    m.quad([l,d,1.016],[r,d,1.016],[r,y,.086],[l,y,.086],color,M.cloth)
    m.quad([l,d-.163,1.016],[r,d-.163,1.016],[r,d,1.016],[l,d,1.016],color,M.cloth)
  }
  for(const s of [-1,1]){
    const u=x+s*(w*.5-.043)
    m.tube([u,d-.474,.059],[u,d-.013,1.016],.027,.027,blanco,M.metal,5)
  }
}

function portal(m,x,base,ancho,tono,detalle){
  const w=Math.min(1.184,ancho-.628)
  paño(m,x,base+1.106,.037,w+.329,2.447,blanco,M.marble)
  cuarterones(m,x,base-.121,.067,w,2.319,tono,detalle)
  if(detalle){
    m.box(x,base+2.35,.265,w+.423,.124,.597,0xebb78c,M.ashlar)
    m.box(x+w*.661,base+1.428,.128,.133,.28,.079,cerrajeria,M.metal)
    m.box(x+w*.656,base+1.448,.169,.062,.047,.03,blanco,M.metal)
  }
}

function ventanas(m,x,y,w,balcon,c,detalle,modo){
  const l=Math.min(w*.699,2.067),h=balcon?2.045:1.518
  paño(m,x,y,.026,l+.221,h+.234,blanco)
  ventana(m,x,y,.063,l,h,0xe9e0ca,0x506671,detalle,l>1.591?3:2)
  if(!detalle)return
  const persiana=.214+.146*(modo%4)
  paño(m,x,y+h*.5-persiana*.5-.041,.161,l-.14,persiana,0xdfd7c6,M.plaster)
  for(let j=.08;j<persiana;j+=.119)paño(m,x,y+h*.5-j-.047,.17,l-.159,.014,0xaa9e92)
  if(balcon){
    const suelo=y-h/2-.078
    m.box(x,suelo,.338,l+.422,.184,.754,blanco,M.marble)
    reja(m,x,suelo+.549,.679,l+.29,.934,cerrajeria)
    for(const s of [-1,1]){
      for(const alto of [.138,.997])m.box(x+s*(l+.29)*.5,suelo+alto,.372,.057,.061,.612,cerrajeria,M.metal)
    }
    if(modo%3===0)maceta(m,x-l*.342,suelo+.085,.402,.198)
    if(modo%3!==1)toldo(m,x,y+h*.5+.192,Math.min(w-.086,l+.483),c)
  }else if(modo%3===1)reja(m,x,y,.216,l+.056,h+.067)
}

// Las dos filas tienen retranqueos de patios y fachadas muy estrechas.
// Cada frente se modula por separado, sin abrir huecos hacia una medianera.
function duplex(m,b,city,detalle,lados,indice){
  const ladrillo=[0xcd865a,0xe6a66f,0xc58263,0xe6b18b][indice%4]
  const toldos=[0x336d54,0xb64c3c,0x325779,0xc99644]
  const color=toldos[indice%4],tono=indice%3?burdeos:0x36615c
  return volumen(m,b,city,blanco,({i,x,z,w,yaw,low,base,wall})=>{
    const h=b.height,n=Math.round(h/3.37),piso=h/n
    wall(-w/2,w/2,low,h,ladrillo,M.brick)
    if(!lados.has(i))return
    const lateral=lados.get(i)
    m.box(0,h-.071,.045,w+.029,.151,.323,tint(ladrillo,.77),M.ashlar)
    paño(m,0,(low+base+.653)*.5,.018,w,base+.653-low,0xc0ad9b,M.ashlar)
    for(let j=1;j<n;j++)m.box(0,j*piso-.114,.037,w+.026,.184,.194,blanco,M.marble)
    const columnas=Math.max(1,Math.round(w/(lateral?4.543:2.912))),ancho=w/columnas
    for(let k=0;k<columnas;k++){
      const u=(k+.5)*ancho-w*.5,modo=indice+k
      const nivel=base+city.land.base(...offset([x,z],u,0,yaw))-city.land.base(x,z)
      const entrada=!lateral && (columnas===1?w>2.914:k%2===0)
      if(entrada)portal(m,u,nivel,ancho,tono,detalle)
      else ventanas(m,u,nivel+1.649,ancho,false,color,detalle,1)
      for(let j=1;j<n;j++){
        const balcon=!lateral && !entrada && ancho>2.283 && j===1
        ventanas(m,u,(j+.5)*piso-(balcon?.246:0),ancho,balcon,color,detalle,modo+j)
      }
    }
  },b.height,0xb46042)
}

export function* adosadosBernardino(city,centro){
  const [x,z,a]=centro
  let total=0
  for(const b of city.blocks.scan(x-92,z-92,x+92,z+92)){
    const [u,v]=offset([0,0],b.cx-x,b.cz-z,-a)
    if(Math.abs(u)>44)continue
    if(city.survey){
      if(b.type!=='house' || b.height<6 || b.height>7.268 ||
        !(v>-61 && v< -55 || Math.abs(v)<18 && Math.abs(v)>10))continue
    }else if(b.type!=='yes' || v<5 || v>14)continue
    if(!parcela(city,b.cx,b.cz,''))continue
    const lados=new Map(),p=contorno(b)
    for(let i=0;i<p.length;i++){
      const {x,z,yaw,w}=frente(p,i),lateral=Math.abs(Math.sin(yaw-a))>.831
      if(w<(lateral?4.037:2.389))continue
      if([-.386,0,.386].some(t=>city.buildingAt(...offset([x,z],t*w,.692,yaw),.246)))continue
      lados.set(i,lateral)
    }
    if(!lados.size)continue
    const indice=total++
    b.modelo=(m,b,city,detalle)=>duplex(m,b,city,detalle,lados,indice)
    if(total%7===0)yield
  }
}
