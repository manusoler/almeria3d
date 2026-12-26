import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { cristalera } from './ventanas.js'

const azul=0x304c64,cal=0xfcf9f0,naranja=0xe3793f,acero=0x94948e,negro=0x29272b
const dorado=0xcab496,vidrio=0x3e5964,marino=0x212740

// Los paños blancos y azules de la clínica doblan por Terriza.
// En el chaflán hay dos banderolas y las bandas naranjas se unen.
function cristales(m,w,h,detalle,puerta){
  const n=puerta?4:3,d=w/n
  paño(m,0,h/2-.155,.022,w,h+.315,azul,M.metal)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*d,l=d-.267
    const acceso=i===1 && puerta
    const pie=acceso?.057:.884
    const y=h-.883
    if(acceso)paño(m,x,(y+pie)/2,.048,l,y-pie,0xaab8c0,M.services,[.34,.754,.614,.994])
    else{
      paño(m,x,(y+pie)/2,.048,l,y-pie,0x697f89,M.window)
      paño(m,x,y-.213,.063,l,.374,0x858e91,M.shutter)
    }
    paño(m,x,y+.167,.072,l,.318,naranja,M.metal)
    if(!acceso)paño(m,x,pie/2-.053,.068,l,pie+.084,cal,M.metal)
    if(!detalle)continue
    for(const s of [-1,1])m.box(x+s*l*.5,y/2,.081,.052,y,.073,acero,M.metal)
    paño(m,x,1.252,.103,l-.082,.062,cal)
    if(!acceso)letters(m,'CENTRO LÁSER',[x,1.51,.112],[1,0],l*.865,.099,cal)
    else m.box(x+l*.37,1.23,.139,.04,.497,.13,acero,M.chrome)
  }
  m.box(0,h-.297,.082,w,.556,.183,cal,M.metal)
  const l=Math.min(w-1,4.724)
  letters(m,'CENTRO LÁSER',[0,h-.248,.183],[1,0],l,.283,azul)
  letters(m,'ALMERÍA',[0,h-.461,.184],[1,0],1.454,.129,naranja)
  if(detalle)for(const s of [-1,1]){
    const p=(u,v)=>[s*(l*.5+u),h-.321+v,.188]
    m.tri(p(.128,0),p(.476,.187),p(.391,0),naranja)
    m.tri(p(.128,0),p(.391,0),p(.476,-.153),azul)
  }
}

export function laser(m,t,w,h,detalle){
  cristales(m,w,h,detalle,true)
  m.box(w/2-.426,h-.343,.487,.133,.557,.881,cal,M.metal)
  if(detalle)for(const s of [-1,1]){
    letters(m,'LÁSER',[w/2-.426+s*.081,h-.297,.49],[0,-s],.791,.163,azul)
    letters(m,'ALMERÍA',[w/2-.426+s*.082,h-.492,.49],[0,-s],.713,.118,naranja)
  }
  return true
}

export function lateralLaser(m,w,cota,nivel,detalle){
  const x=3.149-w/2,y=cota(x)
  m.at(pose(x,y,0,0),()=>cristales(m,6.298,nivel-y-.069,detalle,false))
  for(let i=0;i<2;i++){
    const u=6.376+(i+.5)*(w-6.376)/2-w/2,alto=nivel-cota(u)
    paño(m,u,nivel-alto/2-.116,.033,(w-6.63)/2,alto+.203,0x939393,M.shutter)
  }
  if(detalle){
    paño(m,w*.5-.874,nivel-.342,.082,1.317,.389,cal,M.marble)
    letters(m,'TERRIZA',[w*.5-.874,nivel-.348,.093],[1,0],1.11,.208,negro)
  }
}

export function portalAlto(m,t,w,h,detalle){
  const once=t.number==='11'
  const color=once?0x978878:0xe4d6c3
  const ancho=w-.635
  paño(m,0,h/2-.139,.027,w,h+.273,color,M.marble,[0,0,w/2,h/2])
  paño(m,0,1.281,.071,ancho+.169,2.638,negro)
  cristalera(m,0,.052,ancho,2.476,once?0x433730:dorado,0x26373e,detalle)
  if(detalle){
    for(const s of [-1,1]){
      const x=s*(ancho/2+.088)
      m.box(x,1.277,.102,.136,2.641,.194,color,M.marble)
      m.box(x,2.694,.134,.137,.099,.156,cal,M.lamp)
    }
    m.box(w/2-.163,1.26,.092,.183,.342,.085,acero,M.metal)
  }
  letters(m,t.number,[0,2.798,.076],[1,0],.46,.234,negro)
  return true
}

// La planta baja del 11 conserva dos huecos con perfil azul marino.
export function once(m,x,w,y,h,detalle){
  m.at(pose(x,y,0,0),()=>{
    paño(m,0,h/2-.165,.023,w,h+.327,marino,M.marble)
    const paso=w*.5,ancho=paso-.338
    for(const s of [-1,1]){
      const u=s*paso*.5
      paño(m,u,(h-.51)/2,.042,ancho,h-.508,s<0?0xc7bcb3:vidrio,s<0?M.shutter:M.glass,[0,0,ancho/2,2])
      m.box(u,h-.687,.104,ancho+.097,.34,.213,cal,M.shutter)
      if(s>0)paño(m,u,h*.471,.064,ancho-.072,h-.932,0x91857c,M.workshops,[.059,.007,.381,.244])
      if(!detalle)continue
      if(s>0){
        const maderas=[0xcd965b,0x7d4830,0xe1b26c,0x8c7965,0xa36b38,0xc3ac91]
        for(const [k,c] of maderas.entries()){
          const alto=.848+.069*(k%3)
          paño(m,u+ancho*((k+.5)/6-.5),.213+alto/2,.081,ancho*.147,alto,c,M.iroko,[0,0,.31,1.74])
        }
        m.box(u,.169,.124,ancho,.131,.218,negro,M.metal)
      }else m.box(u,.123,.066,ancho,.048,.083,acero,M.metal)
    }
  })
}

export function vitrinaAzul(m,x,w,y,h,detalle){
  m.at(pose(x,y,0,0),()=>{
    paño(m,0,h/2-.194,.033,w,h+.388,marino,M.marble)
    const n=w>5?3:1,ancho=w/n
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*ancho
      const a=i/n
      paño(m,u,h*.442,.054,ancho-.274,h*.688,0xa59884,M.workshops,[a+.016,.005,a+1/n-.016,.244])
      if(!detalle)continue
      if(!i && n>1){
        m.box(u,h*.442,.123,.039,h*.688,.083,dorado,M.metal)
        for(const s of [-1,1])m.box(u+s*.089,1.122,.202,.04,.369,.086,acero,M.chrome)
      }
      paño(m,u,h*.121,.109,ancho-.282,.327,marino,M.metal)
      for(const s of [-1,1]){
        m.box(u+s*(ancho*.5-.132),h*.428,.087,.051,h*.701,.082,dorado,M.metal)
        m.box(u,h*(.43+.345*s),.085,ancho-.214,.051,.081,dorado,M.metal)
      }
    }
    for(const altura of [.821,.926])paño(m,0,h*altura,.074,w-.113,.022,dorado)
  })
}
