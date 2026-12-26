import { faldones } from './cubiertas-colegios.js'
import { letters } from './lettering.js'
import { contorno, cuarterones, frente, paño, reja, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { area, offset, pose } from './math.js'
import { M, tint } from './mesh.js'
import { ventana } from './ventanas.js'

const piedra=0xceb7a0,marfil=0xf6ebd9,hierro=0x3e4444,azul=0x234568
const tonos=[0x414c50,0x535f64,0x39464b,0x5c6366,0x66696a]

function portal(m,x,y,num,detalle){
  const madera=num==='2'?0x58473c:0x684031
  m.box(x,y+1.414,.066,2.553,3.019,.211,piedra,M.ashlar)
  cuarterones(m,x,y-.054,.181,2.136,2.443,madera,detalle)
  ventana(m,x,y+2.598,.195,2.158,.411,hierro,0x333336,detalle,5)
  m.box(x,y+3.024,.128,2.784,.194,.454,marfil,M.marble)
  if(!detalle)return
  m.box(x+1.527,y+2.317,.081,.345,.258,.047,azul,M.metal)
  letters(m,num,[x+1.527,y+2.316,.11],[1,0],.265,.184,marfil)
  m.box(x-1.159,y+1.275,.208,.151,.297,.073,0xc0ad83,M.metal)
}

function ventanas(m,w,y0,y1,n,color,detalle,puerta,cota){
  if(w<1.708)return
  const ancho=Math.max(1,Math.round(w/3.152)),d=w/ancho,h=(y1-y0)/n
  const base=!!cota,oscuro=tint(color,.792)
  for(let k=0;k<n;k++){
    const pie=y0+h*k,techo=pie+h,baja=base && k===0
    if(!baja)paño(m,0,pie,.031,w,.156,oscuro)
    for(let j=0;j<ancho;j++){
      const x=d*(j-(ancho-1)*.5),suelo=baja?cota(x):pie
      if(baja && puerta && Math.abs(x-puerta.x)<1.972)continue
      const alto=Math.min(baja?1.637:1.886,(techo-suelo)*.539)
      if(alto<.58)continue
      const a=Math.min(d*.492,baja?1.367:1.487)
      const y=baja?suelo+(techo-suelo)*.546:pie+h*.508
      paño(m,x,y,.048,a+.194,alto+.182,marfil)
      ventana(m,x,y,.063,a,alto,hierro,tonos[(j*3+k)%tonos.length],detalle,2,true)
      if(!detalle)continue
      if(baja)reja(m,x,y,.149,a+.071,alto+.089)
      else if((k*5+j)%4!==2){
        const persiana=alto*(.118+.137*((k+j*3)%4))
        paño(m,x,y+(alto-persiana)*.5,.128,a-.065,persiana,0xb5ab9e,M.metal)
      }
    }
  }
}

function galerias(m,b,y,alero,color,detalle){
  for(const anillo of b.holes||[]){
    const q=area(anillo)>0?anillo:[...anillo].reverse()
    for(let i=0;i<q.length;i++){
      const f=frente(q,i)
      m.at(pose(f.x,y,f.z,f.yaw),()=>{
        ventanas(m,f.w,b.minHeight,alero,b.levels,color,false)
        if(detalle)m.box(0,alero-.15,.063,f.w,.203,.241,marfil,M.marble)
      })
    }
  }
}

// El paño bajo sigue la pendiente y los dinteles superiores comparten
// forjado. La torre se apoya entre los dos patios, fuera de sus huecos.
export function anexo(city,b,color,{fachadas,acceso,anillo,relieve=0,leonardo}={}){
  const p=contorno(b),alero=b.height
  const y=city.land.base(...(b.datum||[b.cx,b.cz]))
  if(acceso){
    const {i,x,num}=acceso,u=x+frente(p,i).w*.5
    const t=alta(city,b,i,u-1.278,u+1.278,'door','',num,undefined,'Calle San Leonardo')
    if(t)t.aliases=num==='4'?'Casa de la Orden Compañía de María Residencia Universitaria Orberá':'Compañía de María'
  }
  b.height+=relieve
  b.modelo=(m,b,city,detalle)=>{
    volumen(m,b,city,color,l=>{
      const {x,z,yaw,w,i,low,wall}=l
      if(w<.7)return wall()
      const cota=u=>city.land.base(...offset([x,z],u,0,yaw))-y
      const puerta=i===acceso?.i?acceso:null
      // Los dos pabellones cierran su contorno por San Leonardo.
      if(leonardo && i===p.length-1){
        leonardo(m,l,b,alero,cota,puerta,detalle)
        if(puerta)portal(m,puerta.x,cota(puerta.x),puerta.num,detalle)
        return
      }
      wall()
      if(!b.minHeight){
        const alto=Math.max(cota(-w/2),cota(w/2))+.626
        paño(m,0,(low+alto)/2,.014,w,alto-low,0xad9481,M.ashlar,[0,0,w/3,(alto-low)/3])
      }
      if(!fachadas || fachadas.includes(i))
        ventanas(m,w,b.minHeight||0,alero,b.levels,color,detalle,puerta,b.minHeight?null:cota)
      m.box(0,alero-.128,.073,w,.227,.294,marfil,M.marble)
      if(detalle)m.box(0,alero-.319,.042,w,.083,.169,piedra,M.marble)
    },alero,0xc58b71)
    galerias(m,b,y,alero,color,detalle)
    if(anillo)faldones(m,p,anillo,y+alero,relieve,detalle)
    return true
  }
}
