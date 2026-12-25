import { prism } from './facade.js'
import { letters } from './lettering.js'
import { along, distance, pose } from './math.js'
import { M } from './mesh.js'
import { panel } from './viviendas.js'

const rojo=0xd83e32,claro=0xfff3dc,acero=0x9ca6a6,plata=0xd1d3cb,vidrio=0x2d3e50,negro=0x3e3330

function frente(m,a,b,fn){
  const [x,z]=along(a,b,.5)
  m.at(pose(x,0,z,Math.atan2(b[1]-a[1],b[0]-a[0])),()=>fn(distance(a,b)))
}

function mirador(m,x,y,w,h,filas,detalle){
  panel(m,x,y,.048,w,h,negro,M.metal)
  panel(m,x,y+.086,.067,w-.183,h-.172,vidrio,M.window)
  if(!detalle)return
  const n=Math.max(2,Math.round(w/1.065))
  for(let i=1;i<n;i++)panel(m,x+(i/n-.5)*w,y,.091,.072,h,0x714139,M.metal)
  for(let j=1;j<filas;j++)panel(m,x,y+h*j/filas,.112,w,.094,0x643a36,M.metal)
  m.box(x,y+.033,.063,w+.113,.108,.223,acero,M.metal)
}

function portal(m,w,detalle){
  panel(m,0,-.238,.057,w*.593,3.588,negro,M.metal)
  panel(m,0,-.123,.087,w*.552,3.39,vidrio,M.window)
  for(const s of [-1,1]){
    panel(m,s*1.229,-.121,.121,.083,3.41,acero,M.metal)
    panel(m,s*.079,.857,.139,.043,.697,plata,M.metal)
  }
  panel(m,0,-.133,.118,.089,3.414,plata,M.metal)
  panel(m,0,2.532,.123,w*.55,.08,acero,M.metal)
  m.box(0,3.458,.551,w*.7,.189,1.148,negro,M.metal)
  letters(m,'CASI',[0,8.805,.188],[1,0],w*.716,2.406,claro,null,M.backlit)
  if(!detalle)return
  letters(m,'PARTIDORES',[0,2.932,.161],[1,0],3.264,.516,claro)
  for(const s of [-1,1]){
    m.box(s*1.732,3.347,.67,.91,.057,.16,0xffefb5,M.lamp)
    panel(m,s*w*.374,1.092,.075,.583,.841,acero,M.metal)
    for(let i=0;i<4;i++)panel(m,s*w*.374,1.135+.17*i,.092,.44,.066,negro,M.metal)
  }
}

function anexo(m,pts,detalle){
  const caras=[...pts.slice(4,8),[133.5,-15.31],[113.54,-12.29]]
  const cima=7.626
  prism(m,caras,-.49,cima,0xcc3a2f,M.plaster,0xc3b9ab)
  for(let i=0;i<3;i++)frente(m,caras[i],caras[i+1],w=>{
    panel(m,0,-.24,.039,w,.713,acero,M.plaster)
    if(detalle)m.box(0,cima-.115,.061,w+.053,.238,.174,plata,M.metal)
    m.box(0,3.97,.196,w,.253,.401,0x586348,M.metal)
    const n=Math.max(1,Math.round(w/3.625))
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      const vano=Math.min(2.633,w/n-.651)
      if(!i && !j){
        mirador(m,x,-.243,1.689,2.803,1,detalle)
        panel(m,x+.588,.813,.135,.071,.541,plata,M.metal)
      }else mirador(m,x,.974,vano,1.562,1,detalle)
      mirador(m,x,4.746,vano,1.727,2,detalle)
      if(detalle && (i+j)%3===1)
        panel(m,x,5.407,.147,vano,1.08,claro,M.shutter,[0,0,vano,.764])
    }
  })
}

// Los tres paños del frente y el encuentro con el cuerpo bajo se apoyan
// en los vértices originales. Las alturas de la torre de Partidores y el
// anexo son estimaciones visuales, independientes del alero de la nave.
export function torrePartidores(m,pts,detalle){
  const torre=[...pts.slice(1,5),[115.761,-5.181],[111.262,-10.541],[104.264,-10.478],[99.343,-5.366]]
  const cima=13.42
  prism(m,torre,-.637,cima,rojo,M.plaster,0xc2b7ab)
  for(let i=0;i<torre.length;i++)frente(m,torre[i],torre[(i+1)%torre.length],w=>{
    if(i<=2)panel(m,0,-.24,.023,w,.693,0xaf9587,M.plaster)
    if(detalle)m.box(0,cima-.098,.041,w+.087,.233,.21,0x992d27,M.metal,false)
    else panel(m,0,cima-.217,.119,w,.223,0x992d27,M.metal)
    if(i===1)portal(m,w,detalle)
    else if(i===0 || i===2){
      const x=(i===0?1:-1)*w*.149
      mirador(m,x,2.108,Math.min(w*.443,3.012),10.156,5,detalle)
      if(detalle)for(const s of [-1,1])m.box(x+s*1.591,7.23,.083,.132,10.597,.224,0x992d27,M.metal)
    }else if(i>2 && i!==5)mirador(m,0,9.568,w*.549,2.743,2,detalle)
    if(detalle)for(let j=1;j<5;j++)panel(m,0,cima-j*2.568,.017,w,.026,0xaa2f29,M.metal)
  })
  if(detalle){
    for(const z of [-3.418,1.346]){
      m.box(106.5,cima+.422,z,1.257,.837,1.097,plata,M.metal)
      m.box(110.57,cima+.186,z,6.879,.231,.332,acero,M.metal)
      m.floor(106.5,cima+.851,z,1.101,.893,negro,M.shutter,[0,0,1,.65])
    }
  }
  anexo(m,pts,detalle)
}
