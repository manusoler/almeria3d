import { M, tint } from './mesh.js'
import { pose, random } from './math.js'
import { paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'

const cal=0xe6d9bb,pizarra=0x323834,corten=0x834528,metal=0xa9a89f,vidrio=0x465854

// El vidrio deja ver los restos desde el plano de los pies. Mantener el
// foso en la malla opaca, separado del suelo, las juntas y las barandas.
function excavacion(m,g,r){
  const rng=random(1238)
  m.floor(0,-2.047,0,9.3,12,0x92745c,M.dirt,[0,0,2.1,2.6])
  for(const s of [-1,1]){
    m.box(s*4.22,-1.03,0,.8,2.06,12,0xb89c7b,M.stone)
    m.box(0,-1.03,s*4.671,8,2.06,1.53,0x926e50,M.ashlar)
    m.floor(0,0,s*4.95,9.24,2.1,cal,M.paving,[0,0,3.8,.87])
    m.floor(s*4,0,0,1.24,7.8,cal,M.paving,[0,0,1,3.2])
  }
  for(const [x,z,n,alto,a] of [[-.31,.27,12,4,.28],[-1.85,-1.94,8,3,-1.291],[2.98,2.91,7,2,.28]]){
    m.at(pose(x,-2.042,z,a),()=>{
      for(let j=0;j<alto;j++)for(let i=0;i<n;i++){
        if(j>1 && i<j*.88 || i>n-j*.79)continue
        const u=(i+(j%2)*.5-n/2)*.665
        const color=tint(0xb28964,.79+.43*rng())
        m.box(u,.187+j*.347,(rng()-.5)*.084,.636+.044*rng(),.352,.97+.145*rng(),color,M.ashlar,false)
      }
    })
  }
  for(let i=0;i<64;i++){
    const x=rng()*6.488-3.244,z=rng()*7.2-3.6
    m.ellipsoid(x,-2.033,z,.238,.108+rng()*.211,.127,tint(0xb39672,.8+rng()*.4),M.stone,5,3)
  }
  g.floor(0,0,0,6.76,7.8,0x94b6ae,M.autoGlass)
  for(const x of [-3.38,-2.36,-1.31,0,1.31,2.36,3.38])
    m.box(x,-.063,0,.031,.141,7.8,pizarra,M.metal)
  for(let i=-3;i<=3;i++)m.box(0,-.041,i*1.3,6.771,.094,.036,pizarra,M.metal)
  for(const s of [-1,1]){
    const x=s*1.294
    r.block(x,254,.082,7.32,1.088)
    for(let i=-3;i<=3;i++){
      const v=i*1.171
      m.box(x,.541,v,.055,1.093,.055,pizarra,M.metal)
      m.box(x,.018,v,.173,.035,.194,metal,M.metal)
      if(i<3)pañoBaranda(g,x,v+.025,v+1.146)
    }
    m.tube([x,1.068,-3.647],[x,1.068,3.647],.039,.039,0xb99068,M.iroko,7)
    m.box(s*2.83,-.155,0,.036,.051,7.81,0xffd497,M.light)
  }
}

function pañoBaranda(m,x,a,b){
  m.quad([x,.142,b],[x,.142,a],[x,.949,a],[x,.949,b],0xb8c3b9,M.balustrade)
}

function salida(m,nombre,w){
  paño(m,0,1.587,0,w,3.178,0xb7af97,M.marble)
  m.box(0,1.232,.057,2.372,2.46,.125,pizarra,M.metal)
  for(const s of [-1,1]){
    paño(m,s*.569,1.204,.126,1.097,2.299,vidrio,M.glass)
    m.box(s*.113,1.094,.181,.036,.571,.054,metal,M.chrome)
  }
  m.box(0,2.625,.084,1.013,.259,.128,0x166143,M.metal)
  letters(m,'SALIDA',[0,2.619,.166],[1,0],.967,.249,cal,null,M.backlit)
  letters(m,nombre,[0,2.975,.066],[1,0],w-.39,.241,pizarra)
}

function frente(m,w){
  for(const s of [-1,1]){
    const d=w/2-1.752
    m.box(s*(w/2-d/2),2.011,-5.985,d,4.302,.069,corten,M.metal)
  }
  m.box(0,3.551,-5.985,3.52,1.216,.069,corten,M.metal)
  // El tímpano ajusta la abertura al perfil de la bóveda de la escalera.
  for(let i=0;i<14;i++){
    const p=(j,alto)=>{
      const a=j*Math.PI/14
      return [-1.752*Math.cos(a),alto??1.976+1.046*Math.sin(a),-5.938]
    }
    m.quad(p(i),p(i+1),p(i+1,3.073),p(i,3.073),corten,M.metal)
  }
}

function vestibulo(m,r,roof,g){
  const rng=random(222)
  const w=9.24
  excavacion(m,g,r)
  for(const s of [-1,1]){
    const x=s*w/2
    r.block(s*(r.w+w/2)/2,254,r.w-w/2,12)
    m.at(pose(x,0,0,s*Math.PI/2),()=>{
      paño(m,0,2.076,0,12,4.174,s<0?0xaf8e6c:vidrio,s<0?M.stone:M.glass)
      if(s>0)for(let i=-4;i<=4;i++){
        m.box(i*1.362,2.015,.048,.062,4.027,.081,pizarra,M.metal)
        paño(m,i*1.362,1.27,.026,1.35,.067,cal,M.plaster)
      }
      else{
        for(let i=-5;i<=5;i++)for(let j=0;j<9;j++){
          const u=i*.987+j%2*.486,h=.364+rng()*.064
          if(i>=2 && j>6 || i<=-1 && j>6+i*.844)continue
          m.box(u,.185+j*.383,.248*rng(),.967,h,.336,tint(0xb39472,.82+.35*rng()),M.ashlar,false)
        }
        m.box(0,1.39,.488,3.011,.686,.114,pizarra,M.metal)
        letters(m,'PUERTA DE PURCHENA',[0,1.49,.554],[1,0],2.766,.268,cal)
        letters(m,'RESTOS DE LA MURALLA',[0,1.245,.554],[1,0],2.566,.169,cal)
      }
    })
    for(let i=-2;i<=2;i++){
      const u=s*3.25,v=i*2.218
      roof.box(u,4.013,v,.231,.194,.233,pizarra,M.metal)
      roof.box(u,3.905,v,.184,.023,.174,0xffe6b4,M.light)
    }
    roof.box(s*3.25,4.127,0,.087,.081,12,pizarra,M.metal)
  }
  r.block(-4.329,254,.642,12)
  r.block(3.54,254.28,1.06,3.17,1.037)
  m.box(3.54,.5,.28,1.06,1,3.17,corten,M.metal)
  m.box(3.54,1.019,.28,1.094,.063,3.234,cal,M.marble)
  m.box(3.318,1.245,.451,.067,.312,.571,pizarra,M.metal)
  m.box(3.306,1.146,.451,.067,.283,.147,pizarra,M.metal)
  m.at(pose(3.004,.682,.28,Math.PI/2),()=>letters(m,'INFORMACIÓN',[0,0,.015],[1,0],2.184,.292,cal))
  roof.box(0,4.211,0,w,.121,12,cal,M.marble)
  frente(m,w)
  letters(m,'REFUGIOS',[0,3.579,-5.911],[1,0],4.732,.742,cal)
  letters(m,'1937',[3.113,1.611,-5.91],[1,0],2.035,.856,cal)
  m.at(pose(0,0,5.981,Math.PI),()=>{
    salida(m,'PLAZA MANUEL PÉREZ GARCÍA',w)
    paño(m,0,3.655,0,w,1.011,cal,M.marble)
  })
  r.person(-2.885,251.895,-1.34,2)
}

export function pabellones(m,r,roof,g){
  const vest=pose(0,9,254)
  m.at(vest,()=>roof.at(vest,()=>g.at(vest,()=>vestibulo(m,r,roof,g))))
  for(const s of [-1,1]){
    r.block(s*(r.w+2.113)/2,-254,r.w-2.113,12)
    m.box(s*2.153,10.597,-254,.081,3.39,12,cal,M.marble)
    m.box(s*2.089,9.391,-254,.05,.79,12,corten,M.metal)
    for(const z of [-252,-256])roof.box(s*1.33,12.127,z,.114,.051,1.352,0xffdea6,M.light)
  }
  roof.box(0,12.251,-254,4.26,.087,12,0xcec5af,M.marble)
  m.floor(0,9,-254,4.231,12,0xddd4c1,M.paving,[0,0,2.116,6])
  m.at(pose(0,9,-259.969,0),()=>salida(m,'CALLE GENERAL TAMAYO',4.235))
  m.at(pose(0,9,-254,Math.PI),()=>frente(m,4.23))
}
