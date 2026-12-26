import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { estante } from './opticas-paseo.js'

const gris=0x9d9792,blanco=0xfaf8ee,hierro=0x343338,verde=0x1de68b,cristal=0x445359
const lados=[-1,1]

function banderola(m,x,h){
  // El canto del rótulo es un cuarto de circunferencia.
  const punto=(j,s)=>{
    const a=j*Math.PI/24
    return [x+.207*s,h-1.189*Math.cos(a),.128+1.189*Math.sin(a)]
  }
  for(const s of lados){
    const c=[x+.207*s,h,.128]
    for(let i=0;i<12;i++){
      const a=punto(i,s),b=punto(i+1,s)
      m.tri(c,s<0?a:b,s<0?b:a,0x0c9d61,M.backlit,[s,0,0])
      m.tube(a,b,.026,.026,hierro,M.metal,4,false)
    }
    letters(m,'OA',[x+.214*s,h-.352,.593],[0,-s],.687,.432,0x153831)
  }
  for(let i=0;i<12;i++)m.quad(punto(i,-1),punto(i,1),punto(i+1,1),punto(i+1,-1),gris,M.metal)
  m.box(x,h,.715,.46,.084,1.193,gris,M.metal)
}

function puerta(m,x,w,h,detalle){
  paño(m,x,h/2,.081,w,h,0x263336,M.window)
  for(const s of lados){
    const u=x+s*w*.25
    paño(m,u,h/2,.096,w*.5-.073,h-.088,cristal,M.glass)
    if(detalle){
      m.box(u,h-.258,.157,w*.5,.047,.061,hierro,M.metal)
      m.box(x+s*.128,1.185,.191,.041,.568,.063,blanco,M.chrome)
      paño(m,u,.855,.119,w*.5-.044,.378,0x8e9ba0,M.glass)
    }
  }
}

function vitrina(m,x,w,h,detalle){
  paño(m,x,.748+(h-.748)*.5,.083,w,h-.748,0xd7d4cb,M.showcase,[.071,.512,.879,.737])
  m.box(x,.728,.159,w+.083,.062,.27,0xd3c5b9,M.marble)
  m.box(x,h-.039,.159,w+.072,.091,.267,blanco,M.metal)
  if(!detalle)return
  const n=Math.max(1,Math.floor(w/1.683))
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    paño(m,u,1.513,.103,w/n-.062,1.405,cristal,M.glass)
    if(w/n>1.653)m.at(pose(0,.27,.078,0),()=>estante(m,u))
    else{
      m.box(u,1.478,.147,w*.669,1.102,.086,0x7d2939,M.metal)
      paño(m,u,2.127,.211,w*.729,.396,blanco)
      letters(m,'GO',[u,2.143,.223],[1,0],.477,.275,0x8e3039)
    }
    m.box(u,h-.114,.149,w/n*.416,.038,.113,0xfff6cb,M.lamp)
  }
  for(const s of lados)m.box(x+s*w/2,(h+.735)/2,.163,.068,h-.735,.147,gris,M.metal)
}

export function opticaAlmeria(m,t,w,h,detalle){
  const y=h-.082,a=2.561,d=w*.204,x=-w*.247
  paño(m,0,y*.5-.243,.034,w,y+.53,gris,M.metal)
  if(detalle){
    // Juntas a 45 grados de los paños metálicos.
    for(let u=-w*.5-y;u<w*.5-.031;u+=.537){
      const l=Math.max(-w*.5,u-.161),r=Math.min(w*.5,u+y)
      if(r-l<.087)continue
      m.quad([l,l-u,.047],[l+.014,l-u,.047],[r+.014,r-u,.047],[r,r-u,.047],0xcfc7bd,M.metal)
    }
  }
  m.box(0,y,.094,w+.041,.067,.144,0xc0bcb6,M.metal)
  puerta(m,x,d,a,detalle)
  const l=-w*.45,r=x-d/2-.036
  vitrina(m,(l+r)/2,r-l,a,detalle)
  const v=x+d/2+.033,f=w*.463
  vitrina(m,(v+f)/2,f-v,a,detalle)
  const p=w*.162
  letters(m,'ÓPTICA ALMERÍA',[p,3.126,.094],[1,0],w*.475,.567,0x173b38)
  letters(m,'ÓPTICA ALMERÍA',[p,3.153,.143],[1,0],w*.475,.567,verde,null,M.backlit)
  if(!detalle)return true
  for(const [i,titulo] of ['CENTRO','DE LENTES','DE CONTACTO'].entries()){
    letters(m,titulo,[-w*.395,3.573-.227*i,.08],[1,0],1.907,.216,0x64c7a6)
  }
  banderola(m,x+.153,y-.052)
  for(const s of lados){
    const u=x+s*(d/2-.043)
    m.post(u,.064,.292,.767,.134,0x563832,M.metal,9,.183)
    m.post(u,.823,.292,.548,.026,0x554435,M.bark,5)
    for(let i=0;i<4;i++)m.ellipsoid(u+.091*Math.sin(i*2),1.142+.105*i,.267,.137,.158,.121,0x506637,M.grass,6,3)
  }
  return true
}

export function afflelou(m,t,w,h,detalle){
  const a=h-.821,cobre=0xa2694d,d=w*.433,x=-w*.226
  paño(m,0,h*.5-.214,.043,w,h+.439,cobre,M.metal)
  m.box(0,h-.409,.13,w,.804,.233,cobre,M.metal)
  letters(m,'ALAIN AFFLELOU',[0,h-.414,.272],[1,0],w*.67,.657,blanco,null,M.backlit)
  paño(m,x,a/2,.069,d,a,blanco,M.showcase,[.173,.505,.741,.741])
  puerta(m,x-.192,d*.638,a,detalle)
  const u=w*.227
  vitrina(m,u,w*.347,a,detalle)
  if(detalle){
    m.box(.028*w,a/2,.18,.084*w,a,.29,cobre,M.metal)
    letters(m,'ÓPTICO  AUDIÓLOGO',[u,a-.346,.412],[1,0],w*.318,.228,blanco)
    for(const j of [x+d*.392,u]){
      m.box(j,1.304,.396,.697,1.304,.043,blanco,M.metal)
      paño(m,j,1.566,.428,.629,.659,0x5298ae)
      for(let i=0;i<4;i++)paño(m,j,1.139-.098*i,.43,.337+i*.039,.043,cristal)
    }
  }
  return true
}
