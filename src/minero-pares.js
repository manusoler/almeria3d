import { maquina } from './alzados-escorpio.js'
import { cierre, galeria } from './alzados-minero.js'
import { balconera, vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xffecd4,ocre=0xc9976b,crema=0xeed4b2,antracita=0x343338,gris=0xa79d94
const granito=0x78665c,azul=0x566270,rojo=0xb36151

// Los carteles de las viviendas cuelgan de los cables interiores.
export function fuentevictoria(m,t,w,h,detalle){
  const alto=h-.625
  paño(m,0,(h-.51)/2,.046,w,h+.51,granito,M.marble,[0,0,w/3.109,1.343])
  for(const s of [-1,0,1]){
    const x=s*w*.333,d=w/3-.469
    ventana(m,x,alto/2,.081,d,alto,antracita,azul,detalle,s?3:2)
    if(detalle && s)for(const k of [-1,0,1]){
      const u=x+k*.554
      m.box(u,alto/2,.151,.018,alto,.021,cal,M.metal)
      for(let j=0;j<5;j++){
        const y=.654+j*.472
        paño(m,u,y,.167,.432,.367,0xefecdf)
        paño(m,u,y+.053,.179,.374,.168,(j+k+1)%3?azul:ocre)
        paño(m,u,y-.088,.179,.334,.036,antracita)
      }
    }
  }
  m.box(.117,1.384,.178,.043,.645,.056,cal,M.chrome)
  letters(m,'FUENTEVICTORIA',[0,h-.284,.143],[1,0],4.126,.293,cal)
  return true
}

export function garajes({m,w,y,nivel,top,cota,detalle}){
  const u=-w/2,h=(top-nivel)/4
  paño(m,0,(top+y)/2,0,w,top-y,0xbda991)
  // Las dos filas de miradores sobresalen al otro lado de las dos
  // persianas de cochera que se ven desde la puerta del café.
  paño(m,u+6.6,(nivel+y)*.5,.018,13.2,nivel-y,granito,M.marble,[0,0,3.98,1.462])
  for(const x of [u+5.663,u+10.452]){
    const b=cota(x),d=nivel-b
    cierre(m,x,b,4.212,d-.776,0x927966)
    paño(m,x,nivel-.494,.073,4.191,.298,antracita,M.rail,[0,0,2.1,.778])
  }
  for(let i=0;i<4;i++){
    const v=nivel+i*h
    for(const s of [-1,1]){
      galeria(m,u+6.663+s*4.479,v+.259,2.928,h-.536,azul,detalle)
      const x=u+6.663+s*1.179
      ventana(m,x,v+h*.506,.033,1.014,1.379,granito,azul,detalle)
      if(i===0)paño(m,x,v+h*.517,.109,.851,1.172,gris,M.shutter)
    }
  }
  const a=u+19.695
  paño(m,a,(top+nivel)/2,.012,12.919,top-nivel,rojo)
  for(let i=0;i<3;i++){
    const v=nivel+i*h
    for(let k=0;k<4;k++){
      const x=a+(k-1.5)*3.156
      balconera(m,x,v,1.546,2.523,crema,detalle,k!==0)
      if(i)vuelo(m,x,v,1.915,.545,crema,detalle)
    }
    if(!i)vuelo(m,a,v,12.795,.714,crema,detalle)
  }
  m.box(a,top-h,.121,13.228,.251,.396,crema,M.marble)
  paño(m,a,top-h/2,.027,12.923,h-.124,crema)
  for(const x of [u+28.637,u+32.414]){
    cierre(m,x,cota(x),3.466,nivel-cota(x)-.337,0xbeb9ac)
    for(let j=0;j<4;j++)ventana(m,x,nivel+h*(j+.5),.041,2.002,1.477,cal,azul,detalle)
  }
}

export function paresMinero({m,w,y,nivel,top,cota,detalle}){
  const u=-w/2,h=(top-nivel)/2
  paño(m,0,(top+y)/2,0,w,top-y,crema)
  // Del primer balcón que asoma hacia Javier Sanz al último de Caverna.
  for(let i=0;i<5;i++){
    const x=u+2.356+i*3.761
    balconera(m,x,nivel+.031,1.344,h-.789,0xd9aa7e,detalle,i%2===0)
    vuelo(m,x-(i?0:.187),nivel+.031,i?2.104:5.173,i?.584:.812,gris,detalle)
    if(i)ventana(m,x,nivel+h*1.493,.047,1.422,1.206,gris,azul,detalle)
  }
  m.box(u+9.885,top-.161,.134,19.762,.223,.384,ocre,M.marble)
  paño(m,u+2.736,(nivel+y)/2,.016,5.463,nivel-y,0xcf865a)
  paño(m,u+7.385,(nivel+y)/2,.016,3.844,nivel-y,0x395878)
  for(const [x,d,mat] of [[2.981,3.588,M.workshops],[7.395,3.127,M.services],[14.354,3.912,M.showcase],
                          [23.251,2.613,M.workshops],[26.547,3.083,M.showcase]]){
    const a=u+x,b=cota(a),alto=nivel-b-.632
    paño(m,a,b+alto/2-.186,.039,d,alto+.359,antracita)
    paño(m,a,b+alto/2,.051,d-.223,alto-.171,0xeee7db,mat,[.082,.503,.921,.746])
    m.box(a,b+alto*.5,.087,.074,alto,.133,antracita,M.metal)
    m.box(a,b+alto+.056,.156,d,.114,.297,granito,M.metal)
  }
  placaCalle(m,u+1.232,nivel-.387,'MINERO')
  const x=u+24.196
  paño(m,x,(top+y)/2,.019,w-19.776,top-y,0xcfc0ad)
  for(let j=0;j<3;j++)for(let k=0;k<4;k++){
    const a=x+(k-1.5)*2.112,b=nivel+h*(j+.5)*.666
    ventana(m,a,b,.059,1.528,1.01,gris,azul,detalle)
    if(k>1 || j===1)paño(m,a,b+.067,.134,1.35,.673,0xbeb3a4,M.shutter)
    if(detalle && j<2 && k===1)maquina(m,a,b-.757)
  }
}
