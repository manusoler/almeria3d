import { balconera, vuelo } from './escaparates-centro.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { quintoToro } from './quinto-toro.js'
import { vistaBarrio } from './vistas-barrio.js'

const piedra=0xd0b698,moldura=0xffedd5,aluminio=0xbeb9b0,hierro=0x333333

function aplacado(m,w,y,nivel,detalle){
  paño(m,0,(y+nivel)/2,0,w,nivel-y,0xe3cbae,M.marble,[0,0,w/3,(nivel-y)/3])
  m.box(0,nivel,.049,w,.107,.166,piedra,M.marble)
  if(!detalle)return
  for(let i=1;i<=8;i++)paño(m,0,nivel-i*.691,.018,w,.018,0xa18b72)
  for(let i=1;i<w/1.26;i++)paño(m,w/2-i*1.26,(y+nivel)/2,.019,.012,nivel-y,0xc3aa8e)
}

function viviendas({m,i,w,y,top,base,detalle,cota,filas,nivel}){
  const inicio=base+5.967
  aplacado(m,w,y,inicio,detalle)
  if(i===2){
    // El portal y el escaparate de la oficina tienen un altillo acristalado.
    const ancho=filas[0].l/2
    for(let j=0;j<2;j++){
      const x=-w/2+(j+.5)*ancho,z=cota(x),d=ancho-.448
      paño(m,x,z+1.23,.037,d,3.376,hierro,M.metal)
      paño(m,x,z+1.444,.05,d-.219,2.669,j?0x3e3430:0xc4baa6,j?M.window:M.services,[0,.004,1,.246])
      for(const s of [-1,0,1])m.box(x+s*d*.496,z+1.402,.07,.07,2.816,.135,aluminio,M.metal)
      if(detalle){
        if(j){
          for(const s of [-1,1])m.box(x+s*.779,z+1.402,.094,.084,2.816,.094,hierro,M.metal)
          m.box(x,z+.236,.129,d,.324,.09,0x806454,M.metal)
          m.box(x,z+2.239,.124,d,.096,.117,hierro,M.metal)
          m.box(x+d*.412,z+1.417,.141,.221,.378,.095,0x987653,M.metal)
        }
        for(const s of [-1,1])m.box(x+s*.119,z+1.243,.173,.05,.569,.107,aluminio,M.chrome)
      }
    }
  }
  const n=Math.max(2,Math.round(w/3.221)),d=w/n,h=(top-inicio-.205)/4
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*d,v=cota(x)
    if(i!==2 || j<2){
      const lo=Math.max(v+3.015,nivel+.057),alto=inicio-lo-.249
      paño(m,x,lo+alto*.5,.056,d-.285,alto,0x985e3a,M.iroko)
      paño(m,x,lo+alto*.5,.078,d-.446,alto-.171,0x474440,M.window)
      if(detalle)for(const s of [-1,1])paño(m,x+s*d/6,lo+alto*.5,.095,.059,alto,0x89503c)
      if(i===2 && j===1)m.box(x,inicio-.695,.171,d+.266,1.129,.224,0x271f29,M.metal)
    }
    for(let k=0;k<4;k++){
      const u=inicio+k*h+.212,r=d*(j%3===0?.735:.526)
      paño(m,x,u+h*.368,.041,r+.212,h*.79,piedra)
      paño(m,x,u+h*.364,.063,r,h*.741,0x353c3e,M.window)
      if(detalle){
        paño(m,x,u+h*.375,.079,.065,h*.735,aluminio,M.metal)
        const persiana=((j*7+k*5)%8)*.21
        if(persiana)paño(m,x,u+h*.74-persiana/2,.095,r,persiana,0xf1dfd0,M.shutter,[0,0,r,persiana])
      }
      vuelo(m,x,u,r+.141,.183,piedra,detalle)
    }
  }
  paño(m,0,(inicio+top)/2,0,w,top-inicio,0xf1dacb,M.buffBrick,[0,0,w/3.205,(top-inicio)/3.205])
  m.box(0,top-.109,.076,w,.229,.378,moldura,M.marble)
}

function balcones({m,w,y,cota,top,base,detalle}){
  const arranque=base+3.818,d=w/8,h=(top-arranque-.21)/2
  aplacado(m,w,y,arranque,detalle)
  paño(m,0,(top+arranque)/2,0,w,top-arranque,0xf6e8d4,M.plaster)
  for(let j=0;j<8;j++){
    const x=(j-3.5)*d,z=cota(x),alto=arranque-z-.408
    const puerta=j===2 || j===6
    paño(m,x,z+alto*.5,.044,1.877,alto+.292,0xc8ab88,M.marble)
    paño(m,x,z+alto*.5,.067,1.641,alto,puerta?0x65523d:0x878884,puerta?M.iroko:M.shutter,[0,0,1.019,alto])
    m.box(x,z+.063,.107,1.68,.176,.283,moldura,M.marble)
    if(puerta && detalle)for(const s of [-1,1]){
      paño(m,x+s*.387,z+alto*.481,.089,.696,alto*.812,0x804d36,M.iroko)
      paño(m,x+s*.387,z+alto*.693,.108,.547,alto*.302,0x35322d,M.window)
      m.box(x+s*.124,z+1.169,.138,.047,.162,.083,0xc99c59,M.metal)
    }
    for(const k of [0,1]){
      const v=arranque+k*h+.075
      balconera(m,x,v,1.139,h*.752,moldura,detalle,(k*3+j)%7!==4)
      vuelo(m,x,v,1.651,k?.327:.496,piedra,detalle)
      if(detalle)m.box(x,v+h*.831,.113,.325,.215,.233,piedra,M.marble)
    }
  }
  m.box(0,top-.144,.152,w+.067,.253,.54,piedra,M.marble)
}

export function juanLeal(city,finca){
  const casa=finca(116.54,25.69),t=casa?.facades?.get(2)?.find(o=>o.title==='El Quinto Toro')
  if(!t || t.r-t.l<8.497)return
  casa.frentesCentro=[viviendas,viviendas,viviendas]
  quintoToro(city,t)
  const vecina=finca(111.89,4.59)
  if(vecina && !vecina.facades)(vecina.frentesCentro??=[])[5]=balcones
  const f=frente(contorno(casa),2),p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
  vistaBarrio(city,'Centro',{key:'JuanLeal',description:'Calle Juan Leal',
    access:p(-1.85,1.206),face:p(2.393,.017),hour:10.45,pitch:-.214})
}
