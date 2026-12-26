import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

function montura(m,x,y,z,k){
  const color=[0x3c2a23,0xa28149,0x2a2a27,0x91352c,0x584754][k%5]
  m.box(x,y+.008,z,.046,.012,.013,color,M.metal)
  for(const s of [-1,1]){
    m.ellipsoid(x+s*.054,y,z,.045,.033,.021,color,M.metal,6,3)
    m.ellipsoid(x+s*.054,y,z+.006,.04,.027,.02,k%3===0?0x514f48:0x9ca5a3,M.glass,6,3)
  }
}

export function estante(m,x){
  for(let i=0;i<4;i++){
    const y=.637+.308*i
    m.box(x,y,.173,1.569,.059,.241,0xefe9d4,M.marble)
    paño(m,x,y-.02,.298,1.448,.023,0xffefd7,M.lamp)
    for(let k=0;k<4;k++){
      const u=x+(k-1.5)*.352
      m.box(u,y+.076,.127,.106,.106,.117,0xcac9b9,M.marble)
      montura(m,u,y+.133,.196,3*i+k)
    }
  }
}

// Óptica Central tiene los pies de exposición en la vitrina larga de
// poniente. Al otro lado de la puerta se repite el letrero en azul.
export function opticaCentral(m,t,w,h,detalle){
  const y=h-.574,metal=0x262925,lima=0xd5e532,blanco=0xfffaeb
  paño(m,0,h/2-.229,.022,w,h+.458,metal,M.metal)
  m.box(0,h-.291,.156,w,.568,.307,metal,M.metal)
  letters(m,'ÓPTICA CENTRAL',[.143,h-.29,.336],[1,0],w*.623,.511,lima,null,M.backlit)
  const puerta=w*.137
  for(const [x,a] of [[-w*.242,w*.489],[w*.357,w*.254]]){
    paño(m,x,y/2,.037,a,y-.157,0xfff9df,M.showcase,[.212,.503,.806,.742])
    m.box(x,y-.05,.242,a,.094,.36,blanco,M.lamp)
    m.box(x,.133,.193,a,.176,.35,metal,M.metal)
    if(x>0){
      m.box(x,y-.233,.183,a,.325,.247,0x243b6b,M.metal)
      letters(m,'ÓPTICA CENTRAL',[x,y-.225,.324],[1,0],a-.227,.169,lima)
    }
    if(!detalle)continue
    const n=x<0?4:2
    for(let i=0;i<n;i++){
      const u=x+(i+.5-n/2)*a/n,d=1.003+.123*((i+2)%3)
      m.box(u,d*.5,.16,.383,d,.226,0xddd4c3,M.marble)
      m.box(u,d,.169,.857,.051,.244,blanco,M.marble)
      for(let j=0;j<3;j++)montura(m,u+(j-1)*.243,d+.076,.224,i+j)
      if(i%2===0){
        m.box(u,d+.243,.131,.094,.467,.114,0xb1a488,M.chrome)
        m.box(u,d+.467,.161,.543,.039,.249,blanco)
        montura(m,u,d+.541,.218,n+i)
      }
    }
    for(const s of [-1,1])m.box(x+s*a*.5,y/2,.157,.068,y,.228,metal,M.metal)
  }
  paño(m,puerta,y/2,.064,w*.167,y,0x425560,M.glass)
  m.box(puerta,y-.161,.112,w*.168,.298,.128,0xc0caca,M.glass)
  letters(m,'CITA PREVIA',[puerta,y-.142,.187],[1,0],w*.147,.134,0x274884)
  for(const s of [-1,1])m.box(puerta+s*.126,1.112,.162,.042,.977,.071,0x987b49,M.metal)
  return true
}

export function optica(m,t,w,h,detalle){
  const cap=h-.735,vano=1.853
  const color=t.colorRotulo??0xc22935,negro=0x343032
  paño(m,0,h*.5-.243,.019,w,h+.486,0xe4ded3,M.marble)
  m.box(0,h-.375,.124,w-.045,.773,.293,negro,M.metal)
  m.box(0,h-.372,.209,Math.min(w-.197,6.53),.718,.193,color,M.metal)
  letters(m,t.title,[0,h-.374,.318],[1,0],w-.39,.612,0xfff8ea,null,M.backlit)
  paño(m,0,cap*.5,.073,vano,cap,0x394751,M.glass)
  const d=(w-vano-.24)*.5
  for(const s of [-1,1]){
    const x=s*(d+vano+.082)/2
    paño(m,x,cap*.5,.071,d,cap,0xf4eee2,M.showcase,[.164,.506,.816,.741])
    if(!detalle)continue
    for(const k of [-1,1])m.box(x+k*(d/2-.039),cap/2,.154,.097,cap,.279,negro,M.metal)
    m.box(s*.105,1.111,.131,.042,.746,.091,0xdedbc8,M.chrome)
    m.box(x,.134,.173,d,.281,.312,negro,M.marble)
    m.box(x,cap-.069,.151,d-.176,.052,.249,0xffe6c6,M.lamp)
    if(d>1.753)estante(m,x)
  }
  return true
}
