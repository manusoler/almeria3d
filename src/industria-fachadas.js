import { letters } from './lettering.js'
import { M, tint } from './mesh.js'
import { panel } from './viviendas.js'

const blanco=0xf5f4ed,negro=0x323d43,cristal=0x365568,cinc=0xb3b6b1,amarillo=0xf0b741

function ventanas(m,x,y,w,h,n,v=.078){
  panel(m,x,y,v,w,h,cristal,M.window)
  for(let i=1;i<n;i++)panel(m,x+(i/n-.5)*w,y,v+.013,.058,h,blanco,M.metal)
}

function puerta(m,x,y,h,c){
  const alto=Math.min(2.237,h)
  panel(m,x,y-.146,.059,1.256,alto+.168,negro,M.metal)
  panel(m,x,y-.143,.077,1.101,alto+.103,c,M.metal)
  panel(m,x,y+alto*.52,.094,.871,alto*.379,cristal,M.window)
  panel(m,x+.421,y+.811,.103,.071,.328,blanco,M.metal)
}

function cartel(m,nombre,x,y,w,h,c){
  const alto=Math.min(h,1.71,2.18*w/nombre.length)
  const largo=Math.min(w,alto*nombre.length*.606+.871)
  panel(m,x,y-alto*.5,.221,largo,alto,c,M.metal)
  letters(m,nombre,[x,y,.238],[1,0],largo-.37,alto*.998,blanco,null,M.backlit)
}

// Las oficinas interrumpen la hilera de portones. El zócalo de fábrica,
// los vidrios y la puerta forman una sola crujía dentro de la nave.
function oficina(m,plan,x,y,w,h,rotulo){
  const {acento,nombre,k}=plan
  const techo=Math.min(h-.767,3.015)
  panel(m,x,y-.253,.046,w-.118,h+.151,k%2?0xd4cab9:blanco,M.plaster,[0,0,w/4,h/4])
  panel(m,x,y-.187,.067,2.421,techo+.19,acento,M.metal)
  for(const s of [-1,1]){
    const ancho=(w-3.397)*.5
    const u=x+s*(1.456+ancho*.5)
    if(ancho>1.148){
      panel(m,u,y+.44,.081,ancho+.184,techo-.423,acento,M.metal)
      ventanas(m,u,y+.537,ancho,techo-.624,Math.ceil(ancho/1.26),.096)
    }
    panel(m,x+s*.548,y+.126,.091,1.018,techo-.239,cristal,M.window)
    panel(m,x+s*.129,y+.862,.103,.057,.628,blanco,M.metal)
    m.box(x+s*(w*.5-.147),y+h*.5-.123,.081,.224,h+.217,.164,acento,M.metal,false)
  }
  m.box(x,y+techo+.125,.118,w-.541,.236,.319,acento,M.metal)
  const libre=h-techo-.334
  const letrero=rotulo?Math.min(libre-.054,1.496):0
  const resto=libre-letrero
  if(resto>1.171){
    const hueco=Math.min(2.118,resto-.491),e=y+techo+resto*.5+.164
    panel(m,x,e-hueco*.5-.061,.084,w-.753,hueco+.122,acento,M.metal)
    ventanas(m,x,e-hueco*.5,w-.927,hueco,Math.ceil(w/1.471),.103)
    m.box(x,e-hueco*.5-.053,.128,w-.611,.115,.297,acento,M.metal)
  }
  if(rotulo){
    const centro=y+techo+.185+libre*.5+(resto>1.171?resto*.5:0)
    if(k%2===0)panel(m,x,centro-letrero*.5,.191,w-.251,letrero,acento,M.metal)
    cartel(m,nombre,x,centro,w-.763,letrero,acento)
  }
}

function porton(m,x,y,w,h,c,uso){
  const hojas=uso==='agricola'?2:Math.max(2,Math.ceil(w/2.446))
  panel(m,x,y-.172,.051,w,h+.171,c,M.siding,[0,0,w,h*4])
  for(let j=1;j<hojas;j++)panel(m,x+w*(j/hojas-.5),y-.132,.072,.077,h+.132,negro,M.metal)
  if(uso==='agricola'){
    const hierro=tint(c,1.343)
    for(const s of [-1,1]){
      const u=x+s*(w*.5-.036),v=x+s*.079
      m.quad([u,y+.116,.081],[v,y+h-.241,.081],[v,y+h-.105,.081],[u,y+.252,.081],hierro,M.metal)
      for(const q of [.193,.807])panel(m,u-.217*s,y+q*h,.097,.477,.094,negro,M.metal)
    }
  }else if(h>2.218 || uso==='hangar')ventanas(m,x,y+h*.645,w-.318,.362,hojas*2)
  for(const s of [-1,1])panel(m,x+s*.112,y+.816,.093,.058,.367,cinc,M.metal)
}

function muelle(m,x,y,w,h,c,j){
  const boca=w-.367
  panel(m,x,y+.654,.073,boca,h-.65,c,M.shutter,[0,0,boca,h*.827])
  panel(m,x,y-.182,.064,boca,.832,cinc,M.metal)
  panel(m,x,y+.114,.084,boca-.926,.512,negro,M.rubber)
  panel(m,x,y+.268,.091,boca-1.082,.302,cinc,M.metal)
  for(const s of [-1,1]){
    const u=x+s*(w*.5-.092)
    m.box(u,y+h*.5,.09,.181,h+.096,.176,negro,M.rubber,false)
    for(let i=0;i<3;i++)panel(m,u,y+.331+.362*i,.188,.169,.171,amarillo,M.paint)
  }
  panel(m,x,y+h-.384,.183,w,.412,negro,M.rubber)
  letters(m,String(j+1).padStart(2,'0'),[x,y+h-.178,.196],[1,0],.832,.542,blanco)
  ventanas(m,x,y+h*.623,w*.591,.278,3)
}

function alero(m,x,y,w,c){
  m.floor(x,y,.092,w,.206,c,M.metal)
  panel(m,x,y-.142,.182,w,.155,c,M.metal)
}

// El centro del portón se apoya en la cota de su propia acera, incluso
// en una nave larga con varias bocas y distinta altura a cada lado.
export function entradaNave(m,plan,x,y,w,alto,j,n,detalle,suelo){
  const {uso,acento,claro,k,nombre,publico}=plan
  const trabajo=uso==='almacen' || uso==='taller'
  const recepcion=trabajo && (publico || n>1 && (nombre || k%4===0)) && w>5.604
  const oficinaAqui=recepcion && !j && alto>3.122
  const rotulo=nombre && j===(recepcion?0:Math.floor(n/2)) && alto>2.661 && w>5.6
  if(oficinaAqui && detalle)return oficina(m,plan,x,y,w,alto,rotulo)
  if(publico && j){
    if(detalle)lateralNave(m,plan,x,y,w,alto,j)
    return
  }
  const carga=!publico && uso==='almacen' && alto>3.957 && w>5.869
  const peaton=uso!=='hangar' && uso!=='cochera' && j===0 && w>7.662 && alto>2.495
  const ancho=Math.min(uso==='hangar'?21.3:carga?4.581:uso==='agricola'?6.625:5.52,
    w*(peaton?.541:uso==='hangar'?.916:.726))
  const u=x+(peaton?w*.104:0)
  // El paso de peatones y el eje de carga pueden distar varios metros.
  // Mantenemos horizontal el dintel y tomamos cada umbral por separado.
  if(u!==x){
    const cota=suelo(u)
    alto+=y-cota
    y=cota
  }
  const h=Math.min(carga?4.11:uso==='hangar'?6.343:3.902,alto-(rotulo?Math.min(1.231,alto*.218):.487))
  if(!detalle){
    if(oficinaAqui)panel(m,x,y+.371,.046,w-.83,Math.min(2.514,alto-.883),cristal,M.window)
    else if(carga && plan.extensa){
      panel(m,u,y-.09,.046,ancho,h+.092,negro,M.rubber)
      panel(m,u,y+.348,.073,ancho-.36,h-.742,claro,M.shutter,[0,0,ancho,h*.72])
      panel(m,u,y+h*.623,.093,ancho*.541,.278,cristal,M.window)
      letters(m,String(recepcion && j?j:j+1).padStart(2,'0'),[u,y+h-.178,.096],[1,0],.832,.542,blanco)
    }
    else panel(m,u,y-.185,.036,ancho,h+.185,acento,M.shutter,[0,0,ancho,h*.72])
    return
  }
  panel(m,u,y-.191,.041,ancho+.256,h+.329,negro,M.metal)
  const puertaClara=k%3?claro:cinc
  if(carga)muelle(m,u,y,ancho,h,puertaClara,recepcion && j?j-1:j)
  else if(uso==='cochera' || uso==='taller' && k%2)
    panel(m,u,y-.169,.065,ancho,h+.174,puertaClara,M.shutter,[0,0,ancho,h*.73])
  else porton(m,u,y,ancho,h,acento,uso)
  if(peaton){
    const a=x-w*.353,cota=suelo(a),libre=y+alto-cota
    if(trabajo && w>9.77 && libre>3.46){
      panel(m,a,cota-.157,.046,w*.242,libre+.097,acento,M.metal)
      ventanas(m,a,cota+2.455,w*.204,Math.min(1.576,libre-2.971),3)
    }
    if(libre>2.206)puerta(m,a,cota,libre-.263,acento)
  }
  if(rotulo){
    cartel(m,nombre,x,y+h+(alto-h)*.532,w-.374,alto-h-.182,acento)
  }
  if(uso==='cochera'){
    panel(m,u,y+.066,.091,ancho,.118,negro,M.metal)
    panel(m,u,y+.882,.096,.228,.076,cinc,M.metal)
    return
  }
  if(!rotulo && alto>h+.972)ventanas(m,x,y+h+.243,w-.734,Math.min(1.373,alto-h-.556),Math.ceil(w/1.683))
  if(h>2.587){
    m.box(u,y+h+.146,.113,ancho+.497,.092,.271,acento,M.metal)
    panel(m,u,y+h+.095,.265,.863,.091,0xfbe9af,M.lamp)
  }
}

export function lateralNave(m,plan,x,y,w,alto,j){
  const {uso,acento,k}=plan
  if(w>3.28 && alto>3.26 && uso!=='cochera'){
    const h=Math.min(1.02,alto*.158)
    if((k+j)%5===0 && w>6.36){
      for(const s of [-1,1]){
        const u=x+s*w*.216
        panel(m,u,y+alto-h-.543,.066,w*.316,h+.068,negro,M.metal)
        panel(m,u,y+alto-h-.51,.086,w*.309,h,cinc,M.briseSoleil,[0,0,w*.309,1.571*h])
      }
    }else ventanas(m,x,y+alto-h-.519,w-.686,h,Math.ceil(w/2.441))
  }else if(w>4.65 && alto>2.329 && uso==='agricola'){
    panel(m,x,y+alto-.827,.051,1.686,.437,negro,M.metal)
    for(let i=0;i<3;i++)panel(m,x,y+alto-.817+i*.143,.076,1.734,.081,cinc,M.metal)
  }
  if(w>5 && !(j%2))panel(m,x-w*.5+.169,y-.153,.066,.171,alto+.164,acento,M.metal)
}

export function cornisaNave(m,plan,w,alto,principal){
  const {acento,uso}=plan
  const h=principal && uso!=='agricola'?.394:.137
  if(principal || w>4.2)panel(m,w*.5,alto-h,.054,w,h,acento,M.metal)
  if(w>3.1)alero(m,w*.5,alto,w,acento)
}
