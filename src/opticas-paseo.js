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
