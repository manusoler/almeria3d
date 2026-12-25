import { area, distance } from './math.js'
import { letters } from './lettering.js'
import { M, tint, UP } from './mesh.js'

// Los usos proceden del tipo de la huella y del nombre, cuando está
// identificado. Un pabellón sin nombre no recibe un rótulo inventado.
const tipos=new Set(['university','college','school','kindergarten','hospital','public','civic','sports_centre','office','government'])
const auxiliares=[0x476965,0x537787,0x536979,0x56605c]
const aulas=[0xb9492c,0x3d777d,0x6a8248,0xc88937]
const mineral=[0x315977,0x336b76,0x386f59,0x556465]
const blanco=0xf5f2e7,cemento=0xcec6b8,marco=0x46525b

function estilo(b,campus,p){
  const k=Math.abs(b.seed||0)%4,nombre=b.name||''
  if(b.type==='hospital' || /hospital|salud|sanitari|ambulatorio|urgencias|alta resolución|transfusión|resonancia|clínica/i.test(nombre))
    return {tipo:'salud',mat:M.plaster,pared:blanco,color:k%2?0x106d66:0x287a86,ventana:0x52808b}
  if(b.type==='sports_centre'||/pabellón|p[aá]del|polideportivo/i.test(nombre))
    return {tipo:'deporte',mat:M.plaster,pared:0xe6e1d7,color:auxiliares[k],ventana:0x497182}
  if(campus || b.type==='university' || b.type==='college')
    return {tipo:'campus',mat:k%2?M.buffBrick:M.plaster,pared:blanco,color:mineral[k],ventana:0x345766}
  if(b.type==='school'||b.type==='kindergarten'||/escuela|colegio|guardería|^I\.?[EP]\.?[PS]|^C\.?[EP]\.?[I]|formación/i.test(nombre))
    return {tipo:'aulas',mat:k===0?M.buffBrick:M.brick,pared:0xfff7f1,color:aulas[k],ventana:0x435f63}
  if(!nombre && Math.abs(area(p))<71 && b.height<6.02)
    return {tipo:'anexo',mat:M.plaster,pared:0xf0e3c9,color:auxiliares[k],ventana:0x343e43}
  if(b.type==='office'||b.type==='government'||b.type==='civic'||nombre||k<2)
    return {tipo:'oficinas',mat:k===3?M.buffBrick:M.plaster,pared:0xede8db,color:mineral[k],ventana:0x3c596a}
  return {tipo:'patio',mat:M.brick,pared:0xffebe1,color:auxiliares[k],ventana:0x586f7d}
}

// Buscar un frente con espacio para abrir las hojas, preferiblemente a
// una calle. Se descartan medianeras y desniveles frente a la puerta.
// El vuelo sólo crece si también queda margen en las dos esquinas.
function acceso(b,p,city,techo,altura){
  let mejor=-Infinity,elegido
  for(let i=0;i<p.length;i++){
    const a=p[i],f=p[(i+1)%p.length],w=distance(a,f)
    if(w<4.207 || b.facades?.has(i))continue
    const dx=(f[0]-a[0])/w,dz=(f[1]-a[1])/w
    const q=(u,v)=>[a[0]+u*dx-v*dz,a[1]+u*dz+v*dx]
    for(const t of w>14?[.5,.273,.727]:[.5]){
      const u=w*t,ancho=Math.min(u-.288,w-u-.288,altura*.797,3.713)
      const suelo=city.land.base(...q(u,0))
      const vano=Math.min(techo-.681,suelo+3.03)
      if(vano-suelo<2.142 || Math.abs(city.land.base(...q(u-ancho,0))-city.land.base(...q(u+ancho,0)))>.52)continue
      const centro=q(u,1.853)
      if(city.collision?.(...centro,.578))continue
      let fondo=1.617
      for(const d of [-ancho,0,ancho]){
        const v=q(u+d,0)
        const via=city.net?.surface?.(...v,2.117,true)
        if(via?.delta!=null)fondo=Math.min(fondo,via.delta-.254)
        if(city.buildingAt?.(...q(u+d,.602),.327))fondo=0
        if(city.buildingAt?.(...q(u+d,1.47),.436))fondo=Math.min(fondo,.832)
      }
      if(fondo<.484)continue
      const cerca=city.net?.surface?.(...centro,22)
      const puntos=Math.min(34,w)*.281+fondo-(Number.isFinite(cerca?.delta)?Math.min(17,Math.abs(cerca.delta))*.42:7.7)-
        Math.abs(t-.5)*8.321
      if(puntos<=mejor)continue
      // En las calles en cuesta, una arista del alero puede quedar
      // demasiado baja incluso si la puerta está en un tramo llano.
      for(let j=0;j<=8 && fondo>.48;j++){
        for(const v of [.35*fondo,fondo]){
          const pie=q(u+ancho*(j/4-1),v)
          if(city.land.base(...pie)>Math.min(suelo+.29,vano-2.034) || city.buildingAt?.(...pie,.175) || city.net?.surface?.(...pie,.178,true)){
            fondo=0
            break
          }
        }
      }
      if(!fondo)continue
      elegido={i,u,ancho,fondo,suelo,vano}
      mejor=puntos
    }
  }
  return elegido
}

export function centroPublico(city,b,p,base,techo,plantas){
  const campus=b.cx>4980 && b.cx<5700 && b.cz>985 && b.cz<1330
  if(!campus && !tipos.has(b.type))return
  const forma=estilo(b,campus,p)
  const altura=(techo-base-.22)/plantas
  if(!b.minHeight && !b.passages && !b.facades?.size && altura>2.53)
    forma.entrada=acceso(b,p,city,Math.min(techo,base+altura),altura)
  return forma
}

function portal({m,panel,pos,n,detalle,b,forma}){
  const {color,tipo,entrada:{u,ancho,fondo,suelo,vano}}=forma
  const inicio=u-ancho,fin=u+ancho
  const lateral=ancho*.719
  panel(inicio,fin,suelo-.159,vano+.429,.049,color,M.metal)
  panel(u-lateral,u+lateral,suelo-.071,vano,.088,0x263e47,M.window)
  if(!detalle)return
  const horizontal=(h,l,r,d,c)=>m.quad(pos(l,h,0),pos(r,h,0),pos(r,h,fondo),pos(l,h,fondo),c,M.metal,undefined,d)
  const eje=[n[2],-n[0]]
  for(let i=-2;i<=2;i++){
    const x=u+lateral*.5*i
    panel(x-.041,x+.041,suelo-.013,vano,.11,blanco,M.metal)
    if(i===0)continue
    const centro=x-Math.sign(i)*lateral*.25
    panel(centro-lateral*.21,centro+lateral*.21,suelo+.942,suelo+1.013,.115,0xecdbc0,M.plain)
  }
  for(const s of [-1,1]){
    const x=u+s*ancho
    m.quad(pos(x,vano,0),pos(x,vano,fondo),pos(x,vano+.248,fondo),pos(x,vano+.248,0),color,M.metal,
      undefined,[eje[0]*s,0,eje[1]*s])
    panel(x-s*.25-.221,x-s*.25+.221,suelo+.139,vano-.023,.095,cemento,M.ashlar)
    const v=u+s*.123
    m.tube(pos(v,suelo+.739,.152),pos(v,suelo+1.295,.152),.026,.026,blanco,M.metal,5)
  }
  panel(u-lateral,u+lateral,vano-.328,vano-.277,.129,blanco,M.metal)
  horizontal(vano,inicio,fin,[0,-1,0],tint(color,.716))
  horizontal(vano+.248,inicio,fin,UP,cemento)
  panel(inicio,fin,vano,vano+.248,fondo,color,M.metal)
  const rotulo=b.name
  if(rotulo){
    const w=2*ancho
    panel(inicio,fin,vano+.247,vano+.655,fondo,color,M.metal)
    letters(m,rotulo,pos(u,vano+.382,fondo+.014),eje,w-.177,.558,blanco)
  }
  if(tipo==='salud'){
    const x=u+ancho*.866
    for(const [w,h] of [[.433,.118],[.118,.433]])
      panel(x-w/2,x+w/2,suelo+1.681-h/2,suelo+1.681+h/2,.132,color,M.metal)
  }
}

function franja(t,l,r,y,h,j){
  const {forma:{tipo,color,ventana},detalle,panel,pos,m}=t
  const ancho=r-l
  if(ancho<1.135 || h<1.511)return
  const gimnasio=tipo==='deporte',aula=tipo==='aulas',galeria=tipo==='patio'
  const pie=y+Math.max(.391,h*(gimnasio?.532:galeria?.347:tipo==='salud'?.309:.243))
  const techo=y+h*.842
  if(techo-pie<.376)return
  const paso=gimnasio?4.7:aula||galeria?3.952:tipo==='campus'?3.375:2.789
  const n=Math.max(1,Math.round(ancho/paso)),d=ancho/n
  panel(l,r,pie,techo,.021,ventana,M.window)
  if(!detalle)return
  if(tipo==='salud' || tipo==='oficinas'){
    panel(l,r,pie-.114,pie+.084,.052,color,M.metal)
    panel(l,r,techo-.376,techo-.328,.052,blanco,M.metal)
  }
  const voladizo=tipo==='campus'?.421:aula?.3:.174
  m.quad(pos(l,techo,0),pos(r,techo,0),pos(r,techo,voladizo),pos(l,techo,voladizo),tint(cemento,.694),M.plain,undefined,[0,-1,0])
  panel(l,r,techo,techo+.128,voladizo,tipo==='campus'||gimnasio?color:blanco,M.metal)
  for(let i=0;i<n;i++){
    const a=l+d*i,f=a+d,k=(i*17+j*7+t.i)%9
    const inicio=.5*(a+f)
    if(aula || galeria){
      const margen=d*(galeria?.143:.074)
      for(const x of [a,f])panel(Math.max(l,x-margen),Math.min(r,x+margen),pie-.142,techo,.065,cemento,M.plaster)
      if(k<4)panel(a+margen,f-margen,techo-(techo-pie)*(.163+.097*k),techo,.047,
        k?blanco:color,M.shutter,[0,0,d*.723,.56+.261*k])
      panel(inicio-.039,inicio+.039,pie,techo,.061,marco,M.metal)
    }else{
      const ancho=k===2 && tipo!=='campus'?.239:.077
      panel(a,a+ancho,pie,techo,.086,gimnasio?color:blanco,M.metal)
      if(k===6 || tipo==='salud' && k===1)panel(a+.117,f-.073,techo-h*.21,techo,.067,cemento,M.shutter)
    }
    if(tipo==='campus' || gimnasio){
      const x=a+d*.262
      m.quad(pos(x,pie-.037,.044),pos(x+.197,pie-.037,voladizo),pos(x+.197,techo,voladizo),
        pos(x,techo,.044),k%3?cemento:color,M.metal)
    }
  }
}

export function fachadaPublica(t){
  const {forma:{mat,pared,color,tipo,entrada},pos,n,m,detalle,base,plantas,ancho:w,alto:top,sueloA,sueloB,ya,yb,panel}=t
  const puerta=t.exterior && entrada?.i===t.i
  const estructura=t.b.passages || t.b.minHeight
  const h=(top-base-.22)/plantas
  m.quad(pos(0,sueloA,0),pos(w,sueloB,0),pos(w,top,0),pos(0,top,0),pared,mat,[0,0,w/5,(top-base)/5],n,[.67,.67,1,1])
  if(w<1.447 || top-Math.max(sueloA,sueloB)<1.751)return
  const borde=Math.min(w*.121,tipo==='anexo'?.39:1.027)
  const bajo=Math.max(base,estructura?base:Math.max(ya,yb))
  const inicio=t.filas && !estructura?1:0
  if(puerta)portal(t)
  if(detalle){
    panel(.01,w-.01,top-.189,top+.036,.123,tipo==='deporte'?color:cemento,M.metal)
    if(!estructura && !inicio && bajo+.537<top){
      m.quad(pos(0,ya-.319,.015),pos(w,yb-.319,.015),pos(w,yb+.479,.015),pos(0,ya+.479,.015),
        cemento,M.ashlar,[0,0,w/3,.256],n)
    }
  }
  if(tipo==='anexo'){
    if(detalle && !puerta){
      const alto=Math.min(.591,(top-bajo)*.263)
      panel(borde,w-borde,top-.639-alto,top-.639,.041,color,M.shutter,[0,0,w,.419])
    }
    return
  }
  for(let j=inicio;j<plantas;j++){
    const pie=Math.max(bajo,base+h*j),alto=base+h*(j+1)-pie
    if(puerta && !j){
      franja(t,borde,entrada.u-entrada.ancho-.243,pie,alto,j)
      franja(t,entrada.u+entrada.ancho+.243,w-borde,pie,alto,j)
    }else franja(t,borde,w-borde,pie,alto,j)
  }
}
