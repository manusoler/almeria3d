import { M, tint } from './mesh.js'
import { pose, random } from './math.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { hospital } from './refugios-hospital.js'

const cal=0xe6d6ac,madera=0x845431,acero=0x958d81,metal=0x423e34
const teja=0xab5332,anil=0x294350,crudo=0xffebc3

// Sólo piezas y materiales propios. La cartela de cada estancia se lee
// desde el paso común y las repisas tienen la misma huella al acercarse.
function rotulo(m,titulo,x,y,z,w,c=metal){
  m.box(x,y,z,w,.452,.057,c,M.metal)
  letters(m,titulo,[x,y,z+.04],[1,0],w-.157,.313,crudo)
}

function cantara(m,x,y,z,c){
  m.at(pose(x,y,z,0),()=>{
    m.loft([[0,.067,.067],[.023,.081,.081],[.177,.124,.124],[.244,.113,.113],
      [.286,.05,.05],[.323,.05,.05],[.327,.066,.066],[.349,.066,.066]],c,M.marble,10)
    m.post(0,.334,0,.014,.055,0x2a2119,M.plaster,10)
    for(const s of [-1,1]){
      const p=i=>[s*(.057+.104*Math.sin(i*Math.PI/6)+.056*i/6),.301-.135*i/6,0]
      for(let j=0;j<6;j++)m.tube(p(j),p(j+1),.012,.012,c,M.marble,6,false)
    }
  })
}

function lata(m,x,y,z,h,c){
  m.post(x,y,z,h,.08,c,M.metal,9)
  m.post(x,y+.017,z,h-.034,.083,acero,M.chrome,9)
  m.post(x,y+h*.233,z,h*.471,.084,cal,M.plaster,9)
  m.post(x,y+h,z,.012,.077,metal,M.metal,9)
}

function despensa(m,bloque){
  const rng=random(12)
  for(const s of [-1,1]){
    for(const x of [.61,2.411])m.box(s*x,.925,-1.499,.056,1.854,.063,metal,M.metal)
    for(const h of [.474,.962,1.486]){
      m.box(s*1.52,h,-1.689,1.914,.051,.572,madera,M.iroko)
      for(let i=0;i<5;i++){
        const u=(i*.349+.814)*s,c=tint(teja,.8+rng()*.491)
        if(h>.94 && rng()>.48)cantara(m,u,h+.023,-1.714,c)
        else if(rng()<.584){
          lata(m,u,h+.023,-1.531,.208,c)
          lata(m,u+.128,h+.023,-1.761,.243,metal)
        }else{
          m.ellipsoid(u,h+.127,-1.652,.163,.117,.204,tint(cal,.73+rng()*.265),M.linen,8,4)
        }
      }
    }
    bloque(s*1.519,-1.704,1.935,.633,1.866)
    m.box(s*2.694,1.174,-.11,.566,.069,2.613,madera,M.iroko)
    bloque(s*2.698,-.11,.564,2.628,1.637)
    for(let i=0;i<4;i++){
      const z=i*.571-1.024
      if(i%2)cantara(m,s*2.686,1.209,z,0xc28350)
      else lata(m,s*2.718,1.209,z,.236,teja)
      m.box(s*2.813,1.017,z,.321,.24,.051,metal,M.metal)
    }
  }
  for(const [x,z] of [[-1.607,.194],[-1.217,.759],[1.835,-.437]]){
    bloque(x,z,.71,.526,.549)
    for(const s of [-1,1]){
      for(let j=0;j<4;j++){
        m.box(x,.066+j*.117,z+s*.24,.73,.106,.036,madera,M.iroko)
        m.box(x+s*.332,.069+j*.117,z,.043,.109,.463,0xa97346,M.iroko)
      }
    }
    m.ellipsoid(x,.422,z,.277,.098,.213,cal,M.linen,9,5)
  }
  m.box(0,.925,-1.221,.843,.063,.825,0x996c49,M.iroko)
  for(const s of [-1,1])for(const t of [-1,1])m.box(s*.35,.462,-1.221+t*.351,.055,.924,.055,madera,M.iroko)
  m.post(0,.961,-1.224,.037,.294,0xb6b0a1,M.metal,16,.341)
  cantara(m,-.126,1,-1.271,teja)
  lata(m,.135,1,-1.13,.196,acero)
  bloque(0,-1.221,.853,.832,1.262)
  rotulo(m,'DESPENSA',0,2.212,-1.973,2.199)
}

function panel(m,bloque,tipo){
  const plano=tipo==='plano'
  const titulo=plano?'PASEO DE ALMERÍA':'GUILLERMO LANGLE'
  m.box(0,1.311,-1.947,4.244,1.854,.071,anil,M.metal)
  rotulo(m,titulo,0,1.935,-1.868,3.825,anil)
  if(plano){
    paño(m,0,1.224,-1.874,3.732,.041,crudo,M.plaster)
    const salas=['PLAZA','DESPENSA','ENFERMERÍA','QUIRÓFANO','TAMAYO']
    for(let i=0;i<salas.length;i++){
      const s=i%2?-1:1,x=(i-2)*.819
      paño(m,x,1.219,-1.857,.101,.101,0xf2bc69,M.light)
      paño(m,x,1.222+s*.109,-1.863,.022,.174,cal)
      letters(m,salas[i],[x,1.222+s*.305,-1.833],[1,0],1.062,.193,crudo)
    }
    letters(m,'GALERÍA PRINCIPAL',[0,.647,-1.879],[1,0],3.89,.187,cal)
  }else{
    letters(m,'REFUGIOS DE ALMERÍA',[0,1.466,-1.857],[1,0],3.623,.267,crudo)
    letters(m,'1937',[0,1.035,-1.857],[1,0],1.373,.455,crudo)
    letters(m,'BAJO EL PASEO',[0,.612,-1.857],[1,0],3.115,.223,cal)
    // Sección a escala de la galería. La mitad del tubo se deja abierta.
    bloque(0,-.418,2.514,.931,1.272)
    m.box(0,.398,-.418,2.514,.796,.931,0xa15432,M.iroko)
    m.box(0,.811,-.418,2.581,.036,.973,cal,M.marble)
    for(const s of [-1,1]){
      m.box(s*.306,1.022,-.427,.059,.391,.823,0xb8a789,M.marble)
      m.box(s*.231,.894,-.413,.098,.124,.821,cal,M.marble)
    }
    const p=(j,z)=>[.306*Math.cos(j*Math.PI/16),1.211+.181*Math.sin(j*Math.PI/16),z]
    for(let i=0;i<16;i++){
      m.tube(p(i,-.04),p(i+1,-.04),.026,.026,cal,M.marble,6,false)
      m.quad(p(i,-.84),p(i+1,-.84),p(i+1,-.04),p(i,-.04),0xdaaf7a,M.marble)
    }
  }
  for(const s of [-1,1]){
    m.box(s*1.746,.251,-.643,.877,.501,.412,0xac9f87,M.marble)
    bloque(s*1.746,-.643,.877,.412,.514)
  }
}

function ramal(m,bloque){
  rotulo(m,'RAMAL LATERAL',0,2.291,-1.939,3.109)
  paño(m,0,.956,-2,2.433,1.956,0x251e19)
  for(let i=-6;i<=6;i++)m.box(i*.197,.989,-1.94,.027,1.989,.043,metal,M.metal)
  for(const y of [.123,1.123,1.916])m.box(0,y,-1.922,2.457,.069,.061,metal,M.metal)
  m.box(0,.956,-1.863,.068,1.938,.066,acero,M.metal)
  for(const s of [-1,1]){
    m.box(s*2.113,.492,-1.636,1.193,.984,.779,0xc2b591,M.stone)
    bloque(s*2.113,-1.636,1.193,.779,.984)
  }
  m.post(2.136,.962,-1.622,.613,.056,metal,M.metal)
  m.post(2.136,1.55,-1.622,.35,.138,0xbb3b2b,M.metal,12,.216)
}

export function camara(m,roof,r,z,s,tipo,ancho,exterior){
  const centro=(ancho+exterior)/2,d=exterior-ancho
  const giro=pose(s*centro,0,z,s*Math.PI/2)
  const bloque=(u,v,w,f,h)=>r.block(s*(centro-v),z+s*u,f,w,h)
  const clinica=tipo==='quirofano' || tipo==='enfermeria'
  m.at(giro,()=>{
    m.floor(0,0,0,6,d,clinica?0xd0cec2:0xbba687,clinica?M.tile:M.plaster,[0,0,3,d*.5])
    paño(m,0,1.472,-d/2,6,2.962,0xc6b293,M.plaster,[0,0,2.2,1.04])
    for(const lado of [-1,1]){
      m.at(pose(lado*3,0,0,lado*Math.PI/2),()=>{
        paño(m,0,1.463,0,d,2.94,0xada088,M.plaster)
      })
      m.box(lado*2.776,1.061,1.896,.421,2.122,.284,0xc4ac84,M.ashlar)
      bloque(lado*2.776,1.896,.421,.284,2.122)
    }
    m.box(0,2.493,1.977,6,1.054,.129,0x948471,M.plaster)
    if(clinica)hospital(m,bloque,tipo==='quirofano')
    else if(tipo==='despensa')despensa(m,bloque)
    else if(tipo==='galeria')ramal(m,bloque)
    else panel(m,bloque,tipo)
  })
  roof.at(giro,()=>{
    const techo=clinica?0xd7d3c8:0xb4a68f
    roof.box(0,2.974,0,6,.081,d,techo,M.plaster)
    for(const i of [-1,0,1]){
      const v=i*1.546
      roof.box(0,2.877,v,6.014,.196,.152,0x71624f,M.plaster)
      if(!i && tipo==='quirofano')continue
      roof.box(0,2.729,v,1.23,.09,.186,metal,M.metal)
      roof.box(0,2.687,v,1.152,.06,.154,clinica?0xfff1d6:0xffcb78,M.light)
    }
  })
}
