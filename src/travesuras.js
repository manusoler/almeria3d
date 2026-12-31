import { compresor } from './alzados-picos.js'
import { bloqueJaen, estancoFerrocarril } from './bajos-jaen.js'
import { escaparates } from './escaparates-centro.js'
import { vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const blanco=0xfffbf3,hierro=0x2d2927,plata=0xc5c5bf,piedra=0xe7d2b7,berenjena=0x593773
const azul=0x1858ad,cielo=0x79c6ec,sol=0xffc42c,rosa=0xbf5863

export function portal65(m,t,w,h,detalle){
  const d=1.647,alto=2.613
  paño(m,0,h*.5-.183,.033,w,h+.439,piedra,M.marble,[0,0,w/2,h/2])
  paño(m,0,alto*.5,.047,d+.246,alto+.318,0x897663)
  paño(m,0,alto*.5,.067,d,alto,0x423930,M.metal)
  for(const s of [-1,1]){
    const x=s*d*.243
    paño(m,x,alto*.472,.096,d/2-.078,alto*.731,0x4a4b4c,M.glass)
    paño(m,x,alto-.217,.096,d/2-.078,.264,0x586365,M.window)
    if(detalle){
      m.box(s*(d+.074)*.5,alto/2,.137,.092,alto,.264,piedra,M.marble)
      m.box(s*.114,1.219,.189,.041,.874,.064,0xc0a074,M.chrome)
      for(const v of [.842,1.618])m.box(s*.114,v,.156,.041,.048,.118,plata,M.metal)
    }
  }
  m.box(0,alto+.145,.148,d+.312,.282,.312,piedra,M.marble)
  letters(m,t.number,[0,alto+.147,.32],[1,0],.348,.286,hierro)
  m.box(0,.087,.164,d+.192,.161,.316,blanco,M.marble)
  if(detalle){
    m.box(0,alto-.045,.188,.411,.059,.258,blanco,M.lamp)
    m.box(1.191,1.362,.121,.309,.468,.138,0x60585a,M.metal)
    for(let i=0;i<5;i++)paño(m,1.191,1.214+i*.058,.196,.231,.031,plata)
    for(const s of [-1,1])for(let i=0;i<7;i++)
      paño(m,s*1.217,.363+i*.381,.041,w*.194,.011,0xb39c88)
  }
  return true
}

// Centro con cierre perforado y dos escaparates distintos. A la izquierda
// hay un armario refrigerado de dos hojas y a la derecha un mostrador.
export function travesuras(m,t,w,h,detalle){
  const alto=h-1.026,d=2.047,lado=(w-d)/2,x=(d+lado)/2
  paño(m,0,h*.5-.17,.026,w,h+.42,blanco,M.marble,[0,0,w/3,h/3])
  for(const s of [-1,1])vitrina(m,s*x,.113,lado-.424,alto-.198,detalle,0x39463d,M.services,2,.5+s*.221)
  paño(m,0,alto*.5,.062,d+.091,alto,0x453031,M.metal)
  if(detalle){
    for(let i=0;i<23;i++){
      const y=(i+.5)*alto/23
      paño(m,0,y,.094,d,alto/47,rosa,M.metal)
      paño(m,0,y-.029,.101,d,.013,0xdc8790,M.metal)
    }
    for(let i=-6;i<=6;i++)paño(m,i*d/13,alto*.5,.083,.045,alto,rosa,M.metal)
  }else paño(m,0,alto*.5,.087,d,alto,rosa,M.rejilla,[0,0,13,23])
  m.box(0,alto+.529,.099,w-.062,1.057,.23,blanco,M.marble)
  const cursiva=pose(0,alto+.584,.249)
  cursiva[4]=.239
  m.at(cursiva,()=>letters(m,'TRAVESURAS',[0,0,0],[1,0],4.558,.695,berenjena))
  letters(m,'DULCES',[0,alto+.909,.26],[1,0],2.614,.223,berenjena)
  letters(m,'CAFETERÍA · PASTELERÍA · TAPAS · COPAS',[0,alto+.183,.26],[1,0],6.882,.295,berenjena)
  if(!detalle)return true
  const vit=lado-.954
  for(const s of [-1,1]){
    const u=s*3.247
    m.tube([u,h-.213,.207],[u,h-.036,.754],.018,.018,hierro,M.metal,4,false)
    m.box(u,h-.065,.754,.311,.096,.144,0x60585a,M.metal)
    m.box(u,h-.116,.743,.231,.028,.106,blanco,M.lamp)
    m.box(s*(d+.074)/2,alto*.5,.128,.071,alto,.162,plata,M.metal)
    letters(m,s===1?'CAFETERÍA':'PASTELERÍA',[s*x,alto-.411,.201],[1,0],vit,.261,blanco)
  }
  for(const u of [-x-vit/2,-x,-x+vit/2])m.box(u,1.241,.166,.079,1.697,.102,0xd4e0c9,M.metal)
  for(const y of [.381,2.067])m.box(-x,y,.166,vit+.097,.129,.124,0xe3e6cb,M.metal)
  for(const y of [.647,.968,1.289,1.61,1.937])paño(m,-x,y,.112,vit-.084,.042,0xdce9d2)
  m.box(-x,.24,.152,vit+.079,.298,.188,0xcbbb99,M.metal)
  m.box(x,.381,.137,vit+.316,.51,.184,0xdce2d4,M.metal)
  m.box(x,.676,.157,vit+.352,.064,.211,blanco,M.marble)
  return true
}

function marquesina(m,w,alto,rayas,detalle){
  const n=rayas?13:1,y=alto-.254,d=.857
  for(let i=0;i<n;i++){
    const l=w*(i/n-.5),r=l+w/n,c=rayas?i%2?blanco:0x5ca7dc:azul
    m.quad([l,y,d],[r,y,d],[r,alto,.111],[l,alto,.111],c,M.cloth)
    m.quad([l,alto-.019,.11],[r,alto-.019,.11],[r,y-.019,d],[l,y-.019,d],c,M.cloth)
    paño(m,(l+r)/2,y-.064,d,r-l,.13,c,M.cloth)
    if(rayas)m.quad([l,y-.119,d],[l+.054,y-.168,d],[r-.054,y-.168,d],[r,y-.119,d],c,M.cloth)
  }
  if(!detalle)return
  for(const s of [-1,1]){
    const x=(w/2-.053)*s
    m.tube([x,y-.361,.149],[x,y-.044,d],.021,.021,plata,M.metal,4,false)
  }
  paño(m,0,y-.114,d+.012,w,.021,rayas?azul:blanco)
}

// Las dos banderolas se leen desde ambos extremos de la acera.
function banderola(m,x,y,pescado){
  const d=pescado?.433:.586,h=pescado?1.314:.971
  for(const s of [-1,1])m.box(x,y+s*h*.336,.31,.033,.031,.436,hierro,M.metal)
  m.box(x,y,.677,.106,h,d,pescado?hierro:azul,M.metal)
  for(const s of [-1,1])m.at(pose(x-s*.063,y,.677,s*Math.PI/2),()=>{
    paño(m,0,0,0,d-.046,h-.052,pescado?sol:blanco)
    if(pescado){
      for(const [j,l] of [...'PESCADERÍA'].entries())letters(m,l,[0,(4.5-j)*.119,.014],[1,0],.217,.199,hierro)
    }else{
      caramelo(m,0,.135,.021,.149,rosa)
      letters(m,'RINCÓN',[0,-.139,.021],[1,0],d-.068,.166,azul)
      letters(m,'GOLOSO',[0,-.291,.021],[1,0],d-.068,.166,azul)
    }
  })
}

// Cierre de rombos sobre el tablero de chapa. Recortar las tiras a
// la altura del faldón y al ancho de las dos guías del escaparate.
function rombos(m,d,h){
  for(const s of [-1,1])for(let x=-d/2-h+.81;x<d/2;x+=.163){
    const a=Math.max(0,-d/2-x),b=Math.min(h-.781,d/2-x)
    const p=(u,v)=>[s*(x+u+v),.781+u,.107]
    m.quad(p(a,-.017),p(a,.017),p(b,.017),p(b,-.017),blanco,M.metal,undefined,[0,0,1])
  }
}

export function marChica(m,t,w,h,detalle){
  const alto=h-1.144,d=w-.796
  paño(m,0,h*.5-.182,.026,w,h+.391,blanco,M.marble,[0,0,1.623,h/2])
  paño(m,0,alto*.5,.048,d+.177,alto+.082,0x64645b,M.metal)
  paño(m,0,alto*.5,.076,d,alto,0x938776,M.grocers,[.174,.504,.731,.749])
  if(detalle)rombos(m,d,alto)
  else paño(m,0,alto*.5,.111,d,alto,0xedece3,M.rejilla,[0,0,22,23])
  paño(m,0,.398,.125,d,.786,blanco,M.shutter,[0,0,d,.786])
  m.box(0,alto+.557,.151,w-.127,1.084,.318,0x94662f,M.metal)
  paño(m,0,alto+.557,.327,w-.215,.977,sol,M.plain)
  letters(m,'PESCADERÍA',[0,alto+.736,.347],[1,0],w-.39,.562,hierro)
  letters(m,'LA MAR CHICA',[0,alto+.348,.347],[1,0],w-.592,.442,hierro)
  marquesina(m,w-.234,alto+.058,true,detalle)
  if(detalle){
    for(const s of [-1,1])m.box(s*(d+.044)/2,alto*.5,.116,.084,alto,.114,plata,M.metal)
    for(let i=0;i<3;i++)paño(m,0,.137+i*.241,.167,d,.041,plata,M.metal)
    paño(m,-w/2+.143,1.034,.137,.183,.245,0xc45c47)
    banderola(m,w/2-.114,alto+.493,true)
  }
  return true
}

function caramelo(m,x,y,z,r,c){
  for(const s of [-1,1]){
    const a=x+s*r*.69,b=x+s*r*1.615
    m.quad([a,y-s*r*.315,z],[b,y-s*r*.794,z],[b,y+s*r*.794,z],[a,y+s*r*.315,z],c,M.metal)
  }
  m.ellipsoid(x,y,z,r,r,.043,c,M.plaster,9,5)
  m.ellipsoid(x-r*.266,y+r*.328,z+.036,r*.291,r*.219,.014,blanco,M.plaster,6,3)
}

export function goloso(m,t,w,h,detalle){
  const alto=h-1.036,d=1.842
  paño(m,0,h*.5-.198,.026,w,h+.446,cielo,M.porcelain)
  for(let i=0;i<11;i++)paño(m,0,.192+.302*i,.04,w,.019,0xc0e4ee)
  vitrina(m,0,.078,d,alto-.072,detalle,blanco,M.grocers,3,.582,true)
  paño(m,0,.371,.097,d-.133,.582,0xb6b8b2,M.shutter,[0,0,d,.64])
  for(const s of [-1,1]){
    const x=s*(d/2+w/2)*.5
    paño(m,x,alto-.628,.066,.614,.874,blanco)
    paño(m,x,alto-.628,.089,.549,.814,0x335ca1)
    if(detalle){
      caramelo(m,x,alto-.541,.124,.144,s===1?sol:rosa)
      for(let i=0;i<3;i++)paño(m,x,alto-.743-.066*i,.117,.376,.028,blanco)
    }
  }
  m.box(0,alto+.517,.139,w-.067,.989,.301,azul,M.metal)
  paño(m,0,alto+.517,.303,w-.215,.852,blanco,M.plain)
  letters(m,'EL RINCÓN GOLOSO',[0,alto+.521,.331],[1,0],w-1.162,.582,azul)
  for(const s of [-1,1])caramelo(m,(w/2-.341)*s,alto+.498,.358,.137,s===1?0x5ba949:rosa)
  if(detalle){
    for(let i=0;i<12;i++)
      paño(m,(i-5.5)*.274,alto+.212,.354,.258,.049,[rosa,sol,0x61b54b,azul][i%4])
    banderola(m,w/2-.178,alto+.47,false)
  }
  marquesina(m,w-.121,alto+.047,false,detalle)
  m.box(0,.028,.139,w,.164,.203,0x9ca6a8,M.granito)
  return true
}

// El mirador de ladrillo avanza sobre el portal y la pescadería.
// La acera sube hacia el este, los forjados mantienen la misma cota.
export function bloqueFerrocarril({m,b,w,y,top,nivel,plantas,detalle,cota,filas,semilla}){
  const ladrillo=0xe0aa80,alto=top-nivel
  paño(m,0,(y+nivel)/2,0,w,nivel-y,piedra,M.marble,[0,0,w/3,(nivel-y)/3])
  const frente=[{l:0,r:7.26},...filas,{l:26.73,r:31.84}].sort((a,b)=>a.l-b.l)
  escaparates(m,w,cota,nivel,frente,semilla,detalle)
  for(const [u,d] of [[3.63,7.26],[29.285,5.11]]){
    const x=u-w/2,h=nivel-cota(x)+.341
    if(u<5 && b.frentesCentro[5]===bloqueJaen){
      m.at(pose(x,cota(x),0),()=>estancoFerrocarril(m,d,nivel-cota(x)-.152,detalle))
      continue
    }
    paño(m,x,nivel-h/2,.016,d,h,blanco,M.plaster,[0,0,d/3,h/3])
    ventana(m,x,nivel-1.833,.047,d*.634,1.174,plata,0x53504a,detalle,4)
    paño(m,x,nivel-1.833,.154,d*.634,1.174,0xb7af98,M.rail,[0,0,d*.63,1])
    if(u<5)paño(m,x,nivel-h/2,.171,d*.65,h-.302,0xcac5be,M.shutter,[0,0,d*.65,h])
  }
  paño(m,0,nivel+alto/2,0,w,alto,ladrillo,M.buffBrick,[0,0,w/2.5,alto/2.5])
  const n=6,paso=w/n,h=(alto-.17)/(plantas-1)
  for(let i=0;i<n;i++){
    const u=i*paso-w*.5,x=u+3.038-.962,d=6.054
    if(i>0){
      m.box(x,nivel+alto/2,.328,d,alto,.687,ladrillo,M.buffBrick)
      paño(m,x,nivel+alto/2,.685,d,alto,ladrillo,M.buffBrick,[0,0,d/2.5,alto/2.5])
      m.box(x,nivel+.018,.367,d+.117,.14,.772,0xedd7bb,M.marble)
    }
    for(let j=0;j<plantas-1;j++){
      const v=nivel+(j+.531)*h
      for(const [k,a] of [1.961,5.673,9.094,13.114].entries()){
        const u2=u+a,z=i>0 && k===0?.717:.036
        const d=k===0?3.756:k===1?1.588:k===2?2.283:3.71
        const p=k===0 || k===3?4:2
        ventana(m,u2,v,z,d,1.774,blanco,0x555863,detalle,p)
        const f=(i*17+j*7+3*k)%11
        if(f)paño(m,u2,v+.78-f*.076,z+.116,d-.193,f*.152,0xedece2,M.shutter,[0,0,d,f*.152])
        if(!detalle)continue
        if(!j)paño(m,u2,v-.097,z+.198,d,1.591,plata,M.rail,[0,0,d,1])
        if(k===2 && f%4===0)compresor(m,u2+1.669,v-.506)
      }
    }
  }
  m.box(0,top-.12,.224,w,.228,1.142,blanco,M.marble)
}
