import { escaparates, vuelo } from './escaparates-centro.js'
import { goiania } from './goiania.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { bibabuk } from './librerias.js'
import { fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { portalesLibreria, ramblaTerriza } from './rambla-terriza.js'
import { santosZarate } from './santos-zarate.js'

const cal=0xfff3db,arena=0xddcdb3,forja=0x433332,malva=0x834951,marco=0x563339

function barandaCurva(m,x,y,detalle){
  const n=detalle?8:4
  const p=(j,h,t=0)=>[x-.821*Math.cos(j*Math.PI/n),y+h,.047+(.641+t)*Math.sin(j*Math.PI/n)]
  for(let i=0;i<n;i++){
    const j=i+1
    m.tri(p(i,0),[x,y,.047],p(j,0),cal,M.marble,[0,1,0])
    m.quad(p(i,-.18),p(j,-.18),p(j,0),p(i,0),arena,M.marble)
    m.quad(p(i,0),p(j,0),p(j,.896),p(i,.896),forja,M.rail,[i*2.35/n,0,j*2.35/n,1])
    if(detalle)m.quad(p(i,.862,.012),p(j,.862,.012),p(j,.919,.012),p(i,.919,.012),forja,M.metal)
  }
}

function hueco(m,x,y,h,tipo,orden,detalle){
  const ancho=tipo==='ancho',balcon=tipo!=='ventana'
  const w=ancho?2.425:1.161,z=ancho?.419:.042
  const pie=balcon?y+.062:y+.827,alto=y+h-.512-pie
  const cierre=alto*[.082,.511,.932,.24,.673,.117,.863,.357,.491][orden%9]
  if(ancho){
    m.box(x,y+h/2,.196,w+.253,h,.418,malva,M.plaster)
    m.box(x,y+h-.083,.277,w+.338,.335,.671,cal,M.marble)
  }
  paño(m,x,pie+alto/2,z,w+.151,alto+.133,marco)
  paño(m,x,pie+alto/2,z+.017,w,alto,0x4f5355,M.window)
  if(detalle){
    paño(m,x,pie+alto/2,z+.026,.062,alto,marco)
    paño(m,x,pie+alto-cierre/2,z+.035,w,cierre,malva,M.shutter,[0,0,w,cierre])
    if(tipo==='arco' || tipo==='curvo'){
      const dintel=u=>[x+u*.739,pie+alto+.127+.155*(1-u*u),.094]
      for(let j=0;j<4;j++){
        const a=j*.5-1,b=a+.5
        m.quad([x+a*.739,pie+alto,.092],[x+b*.739,pie+alto,.092],dintel(b),dintel(a),cal,M.marble)
      }
    }
  }
  if(tipo==='curvo')barandaCurva(m,x,y,detalle)
  else if(balcon)vuelo(m,x,y,ancho?3.071:1.729,ancho?.939:.508,cal,detalle)
  else if(detalle)m.box(x,pie-.097,.072,w+.209,.076,.157,cal,M.marble)
}

// Los tres cuerpos que dan a la fuente comparten el ritmo de ventanas.
// El ladrillo se interrumpe en los dos pisos de arriba. En los inferiores
// las balconeras curvas alternan con cuerpos salientes de doble hoja.
function balcones({m,w,y,cota,filas,nivel,top,semilla,detalle}){
  const h=(top-nivel-1.071)/7,d=w/3
  paño(m,0,(y+top)/2,0,w,top-y,0xffccb1,M.brick,[0,0,w/3.192,(top-y)/3.192])
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
  m.box(0,nivel-.128,.1,w,.224,.353,arena,M.marble)
  for(let i=0;i<7;i++){
    const b=nivel+i*h
    if(i===5)m.box(0,b-.134,.188,w,.143,.57,cal,M.marble)
    else if(i>0 && detalle)paño(m,0,b-.217,.015,w,.036,arena)
    for(let j=0;j<3;j++){
      const u=(j-1)*d,k=i*29+j*13
      if(i>=5)paño(m,u,b+h/2,.02,d*.795,h,cal,M.marble,[0,0,d*.198,h*.25])
      hueco(m,u-d*.431,b,h,'arco',k,detalle)
      hueco(m,u+d*.431,b,h,'arco',k+4,detalle)
      for(const s of [-1,1]){
        hueco(m,u+s*d*.337,b,h,'ancho',k+2+s,detalle)
        hueco(m,u+s*d*.241,b,h,i<5?'curvo':'ventana',k+7+s,detalle)
        hueco(m,u+s*d*.15,b,h,'ancho',k+13+s,detalle)
        hueco(m,u+s*d*.061,b,h,'ventana',k+16+s,detalle)
      }
    }
  }
  m.box(0,top-.99,.241,w,.221,.728,cal,M.marble)
  m.box(0,top-.894,.233,w,.107,.817,arena,M.marble)
  m.box(0,top-.064,.156,w,.132,.344,cal,M.marble)
}

export function balconesRambla(city){
  const finca=fincasCentro(city),b=finca(387.75,-2.92)
  goiania(city,finca)
  ramblaTerriza(city,finca)
  santosZarate(city,finca)
  const libreria=b?.facades?.get(0)?.find(t=>t.title==='Librería Bibabuk')
  if(libreria && libreria.r-libreria.l>9 && Math.abs(frente(contorno(b),0).w-86.56)<.18){
    libreria.modelo=bibabuk
    b.frentesCentro=[balcones,'ladrillo']
    b.dintelesCentro=Array(2).fill(city.land.base(...contorno(b)[1])+2.931)
    portalesLibreria(city,b)
  }
}
