import { kart } from './body-spec.js'
import { M } from './mesh.js'
import { along, distance, offset, TAU } from './math.js'
import { letters } from './lettering.js'
import { parcela, paño, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'
import { arboles, cartel, flores, isla, pergola, plaza, solado, visita } from './plazas.js'
import { ribbon, surface } from './suelo.js'

// Recinto de educación vial junto a la calle de la Merced. Los ejes de
// la pista son independientes del viario general. Sólo circulan el
// patinete y el pequeño coche de prácticas del recinto.
const recinto={real:[1356.98,-569.1,-.652],local:[1392.5,-602.5,.128]}
const blanco=0xfff9df,azul=0x235975,teja=0xad5843,asfalto=0xc4c5c6

function plano(real){
  const [x,n,s,r,ancho]=real?[20.42,-27.107,25.72,5.51,3.42]:[6.39,-18.919,18.483,4.212,2.93]
  const a=real?-13.444:3.164,b=real?.742:-3.164
  const stops=[[-x,a],[x,b]],points=[[-x,s-r],stops[0],[-x,n+r]]
  const curva=(u,v,k)=>{
    for(let i=1;i<=9;i++){
      const t=(k+i/9)*TAU/4
      points.push([u+r*Math.cos(t),v+r*Math.sin(t)])
    }
  }
  curva(-x+r,n+r,2)
  points.push([x-r,n])
  curva(x-r,n+r,3)
  points.push(stops[1],[x,s-r])
  curva(x-r,s-r,0)
  points.push([-x+r,s])
  curva(-x+r,s-r,1)
  points[points.length-1]=points[0]
  const ramales=real?[
    [[-x,-9.843],[x,-9.843]],[[-x,4.343],[x,4.343]],[[.415,n],[.415,s]]
  ]:[[[-x,0],[x,0]]]
  return {x,n,s,points,ramales,ancho,stops,access:[-x-2.484,s-r]}
}

function marca(site,p,q,w=.087,color=blanco,h=.019){
  ribbon(site,[p,q],w,color,M.stripe,h)
}

function pasos(site,x,z,a,ancho){
  for(let i=-4;i<=4;i++){
    const u=i*ancho*.0974
    marca(site,offset([x,z],u,-.871,a),offset([x,z],u,.871,a),.185)
  }
}

function cruce(site,[x,z],a,ancho){
  const {m,city,on,p}=site
  const q=(u,v)=>offset([x,z],u,v,a)
  const pie=q(ancho/2+.451,0)
  city.prop('sign',...p(...pie),site.a+a,.091).sign='stop'
  marca(site,q(.098,0),q(ancho/2-.118,0),.145)
  letters(m,'STOP',[0,0,0],[1,0],ancho*.422,.512,blanco,(u,v)=>on(...q(ancho/4+u,.804-v),.029))
}

function salida(site,[x,z],ancho){
  const {m,at,prop}=site,d=(ancho-.181)/12
  for(let i=0;i<12;i++){
    const u=x+(i-6)*d
    for(let j=0;j<2;j++){
      const v=z+(j-.5)*d
      marca(site,[u,v],[u+d,v],d,(i+j)%2?blanco:0x20232b,.032)
    }
  }
  const u=x-ancho*.5-.977,v=z-2.37
  at(u,v,-.282,()=>{
    m.post(0,-.191,0,2.215,.049,0x646e6b,M.metal,7)
    m.box(0,1.816,0,1.483,.546,.082,blanco,M.metal)
    paño(m,0,1.816,.049,1.411,.478,azul,M.metal)
    letters(m,'SALIDA',[0,1.815,.061],[1,0],1.295,.333,blanco)
  })
  prop(u,v,.091,2.097)
}

function cochera(site,trazado){
  const {m,p,city,a,at,rect}=site
  const {points,ancho}=trazado
  const [x,z]=points[0],u=x+ancho/2+1.137,v=z-4.675
  const pos=p(u,v)
  site.patch(u,v,1.843,2.781,0x697778,M.road,-.013,1.97)
  surface(site,[[u-.922,v-1.39],[u+.922,v-1.39],[u+.922,v+1.39],[u-.922,v+1.39]],-.013)
  for(const s of [-1,1]){
    marca(site,[u+s*.861,v-1.355],[u+s*.861,v+1.355],.076)
    marca(site,[u-.861,v+1.332*s],[u+.861,v+1.332*s],.076)
  }
  rect(u,v,kart.ancho,kart.largo,.808)
  at(u,v-1.349,0,()=>{
    m.post(0,-.116,0,2.156,.044,0x5d6866,M.metal,7)
    m.box(0,1.833,0,1.364,.534,.074,azul,M.metal)
    letters(m,'COCHE',[0,1.839,.042],[1,0],1.242,.423)
    letters(m,'COCHE',[0,1.839,-.042],[-1,0],1.242,.423)
  })
  site.prop(u,v-1.349,.06,2.096)
  const parque=city.parqueTrafico
  parque.kart={x:pos[0],z:pos[1],yaw:a,access:p(u-1.31,v),face:pos}
  // En el plano local se entra por el lado opuesto de la pista.
  parque.hastaKart=city.survey?[p(x,-8.315),p(x,v)]:[...parque.points.slice(-20),p(x,v)]
}

// Situarlas en las rectas, fuera de los pasos y de los ramales. El
// contorno y el aviso al pasar se distinguen también sin ver el color.
function figuras(site,{x,ancho},real){
  const u=x-ancho*.25,radio=ancho*.171
  const marcas=[
    [-u,real?14.89:9.671,'Rombo',0x1e697d,4],
    [u,real?-8.116:-10.413,'Estrella',0xf3b732,10],
    [u,real?13.886:11.572,'Círculo',0xb64c3c,24]
  ]
  return marcas.map(([x,z,nombre,color,n])=>{
    const centro=site.on(x,z,.034)
    const punto=(j,r)=>{
      const t=TAU*j/n,d=r*(n===10 && j%2?.472:1)
      return site.on(x+Math.sin(t)*d,z+Math.cos(t)*d,.034)
    }
    for(let i=0;i<n;i++){
      const a=punto(i,radio),b=punto(i+1,radio)
      const c=punto(i+1,radio*.826),d=punto(i,radio*.826)
      site.m.quad(a,b,c,d,blanco,M.stripe)
      site.m.tri(centro,d,c,color,M.stripe)
    }
    return {p:site.p(x,z),nombre}
  })
}

function pista(site,trazado){
  const {x,n,s,points,ramales,ancho,stops}=trazado
  const real=site.city.survey,w=real?24.914:9.518,d=real?4.637:2.654
  const oeste=real?-26.557:-w
  const borde=[[oeste,n+d],[oeste+2.931,n-d],[w-3.416,n-d],[w,n+d],[w,s-.446],[w-3.183,s+d],[-w+2.881,s+d],[-w,s-.446]]
  solado(site,borde,0xe1ccb6,M.paving,-.042)
  // El mismo trazado alimenta la cinta de rodadura, la pintura y el recorrido.
  const lados=ribbon(site,points.slice(0,-1),ancho,asfalto,M.road,-.013,true)
  surface(site,lados.map(row=>row[1]),-.013,[lados.map(row=>row[0])])
  ribbon(site,lados.map(row=>row[1]),.081,blanco,M.stripe,.013,true)
  for(let i=1;i<points.length;i++){
    const p=points[i-1],q=points[i],longitud=distance(p,q)
    if(longitud<1.17)continue
    for(let u=.452;u<longitud-.514;u+=1.633)
      marca(site,along(p,q,u/longitud),along(p,q,(u+.479)/longitud),.073)
  }
  for(let i=0;i<ramales.length;i++){
    const [p,q]=ramales[i],d=distance(p,q)
    const nivel=-.004+i*.008
    const [a,b]=ribbon(site,[along(p,q,(ancho*.5-.066)/d),along(q,p,(ancho*.5-.066)/d)],ancho,asfalto,M.road,nivel)
    surface(site,[a[0],a[1],b[1],b[0]],nivel)
    for(let u=ancho;u<d-ancho;u+=1.644)marca(site,along(p,q,u/d),along(p,q,(u+.487)/d),.076)
  }
  cruce(site,stops[0],0,ancho)
  cruce(site,stops[1],Math.PI,ancho)
  salida(site,points[0],ancho)
  if(real){
    pasos(site,7.621,n,Math.PI/2,ancho)
    pasos(site,-x,8.743,0,ancho)
    pasos(site,x,-14.327,0,ancho)
    for(let j=0;j<=8;j++)marca(site,[-16.558+j*1.613,n-2.193],[-17.951+j*1.613,n-4.041],.111)
    for(const sig of [-1,1]){
      for(const [a,b] of [[n+6.11,-11.621],[-8.026,2.553],[6.121,s-6.092]])
        marca(site,[sig*(x-ancho*.5+.074),a],[sig*(x-ancho*.5+.074),b])
    }
  }else{
    pasos(site,-x,-6.948,0,ancho)
    pasos(site,x,6.947,0,ancho)
  }
  const puntos=linea=>linea.map(q=>site.p(...q))
  site.city.parqueTrafico={points:puntos(points),ramales:ramales.map(puntos),ancho,
    stops:puntos(stops),access:site.p(...trazado.access),figuras:figuras(site,trazado,real)}
  cochera(site,trazado)
}

function jardin(site,{x,n,s}){
  const {city,p,a,tree}=site
  const real=city.survey
  for(const k of [-1,1]){
    const rumbo=k<0?Math.PI:0
    const punto=real?[k*(x-2.573),k>0?16.854:-19.237]:[k*(x-2.368),k*8.944]
    city.prop('sign',...p(...punto),a+rumbo,.09).limit=10
  }
  if(!real){
    for(const k of [-1,1]){
      const z=k*9.739
      isla(site,[[-2.295,z-4.253],[.447,z-4.253],[2.207,z-2.273],[2.207,z+4.417],[-2.295,z+4.417]],0x819350,-.011)
      arboles(site,[[-.229,z+1.768,5.212,'estrecha']])
      flores(site,[-1.756,z+3.592],[1.551,z+3.592])
      tree(-.061,z-4.976,'bench',.953,0)
    }
    cartel(site,-3.371,13.114,Math.PI/2,'EDUCACIÓN VIAL','REGIONES',azul)
    return
  }
  for(const k of [-1,1]){
    const g=(u,v)=>[u*k,v]
    for(const [a,b] of [[n+4.069,-13.737],[-6.314,.651],[8.93,s-3.87]]){
      isla(site,[g(4.115,a),g(15.71,a),g(16.582,a+.977),g(16.582,b-1.339),g(15.376,b),g(4.115,b),g(3.819,b-1.25)],0x809750,-.009)
      flores(site,g(4.877,a+.854),g(7.522,a+.854),k<0?0xcf467b:0xf2bc51)
    }
    tree(k*11.782,7.351,'bench',.95,0)
    tree(k*10.947,-12.554,'bench',.95,Math.PI)
    arboles(site,[[k*11.227,-18.139,5.632,'estrecha'],[k*8.471,-2.619,7.088],
      [k*12.751,16.726,8.627],[k*6.265,18.728,7.853]])
    city.prop('sign',...p(...g(3.268,-7.153)),a+k*Math.PI/2,.089).sign='yield'
  }
  cartel(site,-23.681,6.657,Math.PI/2,'PARQUE INFANTIL','DE TRÁFICO',azul)
  pergola(site,23.784,-11.49,Math.PI/2,4,3.713,2.409,azul)
  arboles(site,[[-24.914,-18.874,6.4,'estrecha'],[-23.382,-25.268,7.23],[-22.532,26.813,6.73]])
}

function aula(m,b,city,detalle){
  return volumen(m,b,city,0xf6e9d8,({i,w,base,low,wall})=>{
    wall()
    paño(m,0,(base+1.345+low)*.5,.02,w,base+1.345-low,0xc0ad99,M.ashlar)
    const entrada=i===1,n=entrada?5:Math.floor(w/4.027)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      if(entrada && j===2){
        paño(m,x,base+1.186,.066,2.897,3.491,azul,M.metal)
        for(const t of [-1,1])paño(m,x+t*.644,base+1.763,.093,1.12,1.788,0x344653,M.glass)
        m.box(x,base+3.18,.743,4.972,.173,1.619,teja,M.ashlar)
        m.box(0,base+3.774,.129,11.377,.893,.311,azul,M.metal)
        letters(m,'PARQUE INFANTIL DE TRÁFICO',[0,base+3.794,.301],[1,0],10.931,.676,blanco)
      }else ventana(m,x,base+2.106,.054,2.135,1.479,azul,0x42546a,detalle,3,true)
      ventana(m,x,b.height-2.553,.054,2.135,1.914,azul,0x42546a,detalle,3,true)
    }
    m.box(0,b.height-.211,.097,w+.096,.251,.362,teja,M.ashlar)
  })
}

export function* parqueTrafico(world){
  const {city}=world,real=city.survey,trazado=plano(real)
  if(real){
    const b=parcela(city,1342.6,-619.3,'')
    if(b)b.modelo=aula
  }
  const sitio=plaza(world,recinto,s=>pista(s,trazado),real?42:25)
  yield
  plaza(world,recinto,s=>jardin(s,trazado),real?37:21,219)
  visita(sitio,'Regiones Devastadas','ParqueTrafico','Parque Infantil de Tráfico',
    real?[-22.772,-8.315]:[8.94,14.611],real?[-16.432,-15.713]:[-1.412,2.474],real?.061:.012,11.62,
    'educación vial circuito señalización calle de la Merced')
}
