import { alturaZocalo, sobreZocalo } from './fincas.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { M } from './mesh.js'
import { bodegaGitanilla, cajasFruta, fruteriaPlaceta } from './placeta-fruta.js'
import { cafeSandra, marMar } from './placeta-sandra.js'
import { facadeLabel } from './portales.js'

const calle='Plaza de los Derechos Humanos',cerco=0x594a44,teja=0xbb907f
function viviendas({m,w,y,top,plantas,detalle}){
  const h=(top-y-.169)/plantas
  paño(m,0,(y+top)/2,0,w,top-y,teja,M.brick,[0,0,w/3,(top-y)/3])
  // Miradores corridos. A la derecha del café, dos huecos separados
  // por un machón de ladrillo sobre la puerta de la comunidad.
  for(const [u,d] of [[-14.47,6.476],[-7.493,5.972],[-1.115,5.454],[3.359,2.638],[6.425,2.361],[12.784,9.435]]){
    const ancho=d-.764,n=Math.ceil(ancho/1.334),paso=ancho/n
    m.box(u,(top+y)/2,.29,d,top-y,.607,teja,M.brick)
    paño(m,u,(top+y)/2,.596,d,top-y,teja,M.brick,[0,0,d/3,(top-y)/3])
    for(let i=0;i<plantas;i++){
      const v=y+h*i
      paño(m,u,v+h*.517,.602,ancho+.172,h*.526,cerco,M.metal)
      paño(m,u,v+h*.521,.615,ancho,h*.486,0x697984,M.window)
      if(!detalle)continue
      for(let j=0;j<n;j++){
        const x=u+(j-(n-1)*.5)*paso
        m.box(x-paso/2,v+h*.51,.634,.048,h*.513,.062,cerco,M.metal)
        const r=(i*19+j*7+Math.round(u+33))%9
        if(r<6)paño(m,x,v+h*(.764-r*.044),.661,paso-.017,h*(.018+r*.088),0xd6c6b3,M.shutter)
      }
      m.box(u,v+.746,.634,ancho+.185,.072,.191,0xd4cab6,M.marble)
      if(n>2 && i%4===1)m.box(u+.55,v+.374,.768,.738,.567,.443,0xe9e5d6,M.metal)
    }
  }
  m.box(0,top-.106,.337,w+.093,.213,.793,cerco,M.metal)
}

function bajos({m,w,top,y}){
  paño(m,0,(y+top)/2,0,w,top-y,0xe8c5a5,M.marble)
  m.box(0,top-.068,.126,w,.134,.337,cerco,M.metal)
}

function portal(city,b,l,r,n){
  alta(city,b,5,l,r,'door','',n,portalRambla,calle)
}

export function localesPlaceta(city){
  const finca=fincasCentro(city),real=city.survey
  const b=real?finca(-71.37,-582.22):finca(-131.06,-610.864)
  const c=real?b:finca(-147.454,-610.242)
  if(!b || !c)return
  const i=real?5:1,w=frente(contorno(b),i).w,otro=frente(contorno(c),i).w
  const fila=b.facades?.get(i)
  if(real?(w<35.99 || fila?.length!==1 || fila[0].title!=='Sandra'):
     (w<12.36 || otro<9.825 || fila?.length || c.facades?.get(i)?.length))return

  let sandra
  if(real){
    // Conservar la ficha del mapa y su posición anterior para la partida.
    sandra=fila[0]
    sandra.anterior={p:sandra.wall,nombre:facadeLabel(sandra)}
    colocar(sandra,b,i,10.431,19.351)
    Object.assign(sandra,{street:calle,number:'3',modelo:cafeSandra})
    portal(city,b,7.236,10.406,'1')
    portal(city,b,19.38,23.44,'3')
    // Juan del Olmo está más alto que Pablo Iglesias. Ganar altura
    // libre en la frutería manteniendo la cubierta a su cota.
    alturaZocalo(city,b,4.173)
    for(const t of sobreZocalo(city,b)){
      if(Math.hypot(t.cx+71.53,t.cz+583.33)>.085)continue
      t.frentesCentro=[,,viviendas]
    }
    b.frentesCentro=[,,,,,bajos]
  }else{
    // El plano sencillo deja el paso al coche entre dos manzanas.
    sandra=alta(city,b,i,5.624,w-.099,'cafe','Sandra','3',cafeSandra,calle)
  }
  const bodega=alta(city,b,i,.1,real?7.216:5.598,'cafe','Bodega La Gitanilla','1',bodegaGitanilla,calle)
  const mar=alta(city,c,i,real?23.469:.107,real?27.975:3.446,'store','Mar-Mar','',marMar,calle)
  const fruta=alta(city,c,i,real?28.001:3.477,otro-.095,'fresh','Frutería de la plaza de los Derechos Humanos','',fruteriaPlaceta,calle)
  sandra.nombres=['Cafetería Sandra','Café Bar Sandra']
  bodega.nombres=['La Gitanilla']
  fruta.aliases='frutas y verduras Juan del Olmo placeta'
  cajasFruta(city,fruta)
  return {sandra,bodega,mar,fruta}
}
